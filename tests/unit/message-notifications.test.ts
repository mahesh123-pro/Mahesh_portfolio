import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));
const mocks = vi.hoisted(() => ({
  updateMany: vi.fn(),
  find: vi.fn(),
  update: vi.fn(),
  content: vi.fn(),
  send: vi.fn(),
  close: vi.fn(),
}));
vi.mock("../../src/lib/db", () => ({
  db: {
    contactSubmission: {
      updateMany: mocks.updateMany,
      findUniqueOrThrow: mocks.find,
      update: mocks.update,
    },
    contentEntry: { findFirst: mocks.content },
  },
}));
vi.mock("nodemailer", () => ({
  default: {
    createTransport: () => ({ sendMail: mocks.send, close: mocks.close }),
  },
}));
import { notifySubmission } from "../../src/lib/message-notifications";
describe("owner email notifications", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.find.mockResolvedValue({
      id: "a".repeat(24),
      kind: "feedback",
      subject: "A suggestion",
      message: "Useful feedback",
      name: "",
      email: "",
    });
    mocks.update.mockResolvedValue({});
    mocks.content.mockImplementation(({ where }) =>
      Promise.resolve({
        data:
          where.kind === "settings"
            ? { emailNotifications: true }
            : { email: "owner@example.com" },
      }),
    );
  });
  it("keeps a saved message and records missing credentials without pretending an email was sent", async () => {
    vi.stubEnv("SMTP_PASSWORD", "");
    await notifySubmission("a".repeat(24));
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ notificationStatus: "not_configured" }),
      }),
    );
  });
  it("does not send twice when a delivery claim is already held or completed", async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });
    await notifySubmission("a".repeat(24));
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("records provider acceptance and never emails an anonymous visitor", async () => {
    for (const [k, v] of Object.entries({
      SMTP_HOST: "smtp.example.com",
      SMTP_PORT: "465",
      SMTP_USER: "owner",
      SMTP_PASSWORD: "test",
      NOTIFICATION_FROM: "owner@example.com",
      SITE_URL: "https://example.com",
    }))
      vi.stubEnv(k, v);
    mocks.send.mockResolvedValue({ accepted: ["owner@example.com"] });
    await notifySubmission("a".repeat(24));
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({ to: "owner@example.com", replyTo: undefined }),
    );
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ notificationStatus: "accepted" }),
      }),
    );
  });
  it("records provider failure without deleting or changing the submitted message", async () => {
    for (const [k, v] of Object.entries({
      SMTP_HOST: "smtp.example.com",
      SMTP_USER: "owner",
      SMTP_PASSWORD: "test",
      NOTIFICATION_FROM: "owner@example.com",
      SITE_URL: "https://example.com",
    }))
      vi.stubEnv(k, v);
    mocks.send.mockRejectedValue(Error("provider refused"));
    await notifySubmission("a".repeat(24));
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ notificationStatus: "failed" }),
      }),
    );
  });
});
