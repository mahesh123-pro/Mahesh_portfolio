import { describe, it, expect } from "vitest";
import {
  visitorSchema,
  validFutureWallTime,
} from "../../src/lib/visitor-validation";
import { inboxUpdate } from "../../src/lib/inbox-validation";
import {
  analyticsSchema,
  telemetryAllowed,
} from "../../src/lib/analytics-validation";
const base = {
  subject: "A useful conversation",
  message: "A sufficiently detailed message for this form.",
};
describe("visitor message boundaries", () => {
  it("preserves existing contact submissions and requires a reply address", () => {
    expect(
      visitorSchema.parse({
        ...base,
        name: "Mahesh",
        email: "person@example.com",
      }).kind,
    ).toBe("contact");
    expect(visitorSchema.safeParse(base).success).toBe(false);
  });
  it("accepts anonymous feedback but does not publish private notes or client-supplied status", () => {
    expect(
      visitorSchema.parse({ ...base, kind: "feedback", category: "Suggestion" })
        .email,
    ).toBe("");
    expect(
      visitorSchema.safeParse({
        ...base,
        kind: "feedback",
        category: "Suggestion",
        notes: "injected",
      }).success,
    ).toBe(false);
    expect(
      visitorSchema.safeParse({
        ...base,
        kind: "feedback",
        category: "Suggestion",
        status: "read",
      }).success,
    ).toBe(false);
  });
  it("requires a complete project brief and rejects irrelevant fields", () => {
    expect(
      visitorSchema.safeParse({
        ...base,
        kind: "project",
        name: "Client",
        email: "client@example.com",
      }).success,
    ).toBe(false);
    expect(
      visitorSchema.safeParse({
        ...base,
        kind: "project",
        name: "Client",
        email: "client@example.com",
        projectType: "Website",
        budget: "Prefer to discuss",
        timeline: "Flexible",
      }).success,
    ).toBe(true);
    expect(
      visitorSchema.safeParse({
        ...base,
        kind: "feedback",
        category: "Suggestion",
        budget: "Not decided",
      }).success,
    ).toBe(false);
  });
  it("validates meeting wall times against the selected time zone", () => {
    const now = new Date("2026-10-25T08:00:00Z");
    expect(validFutureWallTime("2026-10-25T14:00", "Asia/Kolkata", now)).toBe(
      true,
    );
    expect(validFutureWallTime("2026-10-25T13:00", "Asia/Kolkata", now)).toBe(
      false,
    );
    expect(validFutureWallTime("2026-02-30T14:00", "UTC", now)).toBe(false);
    expect(validFutureWallTime("2026-10-26T14:00", "Made/Up", now)).toBe(false);
    expect(validFutureWallTime("2028-10-26T14:00", "UTC", now)).toBe(false);
  });
});
describe("inbox and private data", () => {
  it("allows an explicit follow-up clear and private notes without a status change", () => {
    expect(
      inboxUpdate.parse({
        id: "a".repeat(24),
        notes: "Call after review",
        followUpAt: "",
      }).followUpAt,
    ).toBe("");
    expect(inboxUpdate.safeParse({ id: "a".repeat(24) }).success).toBe(false);
    expect(
      inboxUpdate.safeParse({ id: "a".repeat(24), notes: "x".repeat(4001) })
        .success,
    ).toBe(false);
  });
});
describe("aggregate analytics privacy", () => {
  it("accepts public paths and refuses query strings, emails, admin and arbitrary fields", () => {
    expect(
      analyticsSchema.safeParse({
        path: "/projects/agencyos",
        event: "project_open",
      }).success,
    ).toBe(true);
    for (const path of [
      "/admin",
      "/api/auth",
      "/pages/contact?email=person@example.com",
      "https://example.com/",
      "/pages/person@example.com",
    ])
      expect(
        analyticsSchema.safeParse({ path, event: "pageview" }).success,
      ).toBe(false);
    expect(
      analyticsSchema.safeParse({
        path: "/",
        event: "pageview",
        email: "person@example.com",
      }).success,
    ).toBe(false);
  });
  it("honors opt out, DNT and GPC", () => {
    expect(telemetryAllowed({})).toBe(true);
    expect(telemetryAllowed({ optOut: true })).toBe(false);
    expect(telemetryAllowed({ dnt: "1" })).toBe(false);
    expect(telemetryAllowed({ gpc: true })).toBe(false);
  });
});
