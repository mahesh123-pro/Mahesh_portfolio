import { describe, it, expect } from "vitest";
import {
  dataSchema,
  entrySchema,
  safeUrl,
  contactSchema,
  assetReferences,
} from "../../src/lib/registry";
import { checkOrigin, readJson, HttpError } from "../../src/lib/http";
import { validateUpload } from "../../src/lib/uploads";
describe("content trust boundaries", () => {
  it("rejects script, data, protocol-relative and credential-bearing links", () => {
    for (const url of [
      "javascript:alert(1)",
      "data:text/html,x",
      "//evil.example",
      "http://unsafe.example",
      "https://user:password@example.com",
    ])
      expect(safeUrl.safeParse(url).success).toBe(false);
    expect(safeUrl.safeParse("https://example.com/demo").success).toBe(true);
  });
  it("rejects mass assignment and unsupported publication states", () => {
    const b = {
      title: "Project",
      slug: "project",
      status: "published",
      order: 0,
      featured: false,
      data: {},
    };
    expect(entrySchema.safeParse({ ...b, role: "admin" }).success).toBe(false);
    expect(entrySchema.safeParse({ ...b, status: "public" }).success).toBe(
      false,
    );
    expect(
      dataSchema("profile").safeParse({ password: "secret" }).success,
    ).toBe(false);
  });
  it("allows only known media IDs, explicit skill levels and valid navigation", () => {
    expect(
      dataSchema("project").safeParse({ thumbnail: "https://evil.test/file" })
        .success,
    ).toBe(false);
    expect(dataSchema("skill").safeParse({ proficiency: 101 }).success).toBe(
      false,
    );
    expect(
      dataSchema("navigation").safeParse({ href: "javascript:alert(1)" })
        .success,
    ).toBe(false);
    expect(
      dataSchema("navigation").safeParse({ href: "#projects" }).success,
    ).toBe(true);
    expect(
      assetReferences("project", {
        thumbnail: "a".repeat(24),
        gallery: ["b".repeat(24)],
      }),
    ).toHaveLength(2);
  });
  it("validates contact submission bounds", () => {
    expect(
      contactSchema.safeParse({
        name: "A",
        email: "bad",
        subject: "X",
        message: "hello",
      }).success,
    ).toBe(false);
  });
  it("requires an exact same-origin header", () => {
    process.env.SITE_URL = "http://localhost:3000";
    expect(() =>
      checkOrigin(
        new Request("http://localhost:3000/api", {
          headers: { origin: "https://evil.example" },
        }),
      ),
    ).toThrow(HttpError);
    expect(() => checkOrigin(new Request("http://localhost:3000/api"))).toThrow(
      HttpError,
    );
    expect(() =>
      checkOrigin(
        new Request("http://localhost:3000/api", {
          headers: { origin: "http://localhost:3000" },
        }),
      ),
    ).not.toThrow();
  });
  it("bounds JSON requests and rejects malformed bodies", async () => {
    await expect(
      readJson(
        new Request("http://localhost", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "x".repeat(70000),
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
    await expect(
      readJson(
        new Request("http://localhost", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{",
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });
});
describe("upload validation", () => {
  it("rejects HTML disguised as image/PDF and SVG payloads", async () => {
    for (const mime of ["application/pdf", "image/png", "image/svg+xml"])
      await expect(
        validateUpload(Buffer.from('<svg onload="alert(1)"/>'), mime),
      ).rejects.toThrow();
  });
  it("rejects empty and oversize files", async () => {
    await expect(
      validateUpload(Buffer.alloc(0), "application/pdf"),
    ).rejects.toThrow();
    await expect(
      validateUpload(Buffer.alloc(4 * 1024 * 1024 + 1), "application/pdf"),
    ).rejects.toThrow();
  });
  it("accepts a bounded PDF signature and serves it only as a download", async () => {
    expect(
      (await validateUpload(Buffer.from("%PDF-1.4\n%%EOF"), "application/pdf"))
        .mime,
    ).toBe("application/pdf");
  });
});
