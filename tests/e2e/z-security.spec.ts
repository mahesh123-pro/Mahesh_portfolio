import "../../scripts/env";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
const credentials = JSON.parse(readFileSync(".local/test-admin.json", "utf8"));
const origin = { Origin: "http://localhost:3000" };
const db = new PrismaClient();
test.afterAll(async () => {
  await db.$disconnect();
});
test("revoking the administrator role denies an existing session", async ({
  request,
}) => {
  if (!process.env.DATABASE_URL?.includes("127.0.0.1"))
    throw Error("Local database required.");
  const login = await request.post("/api/auth/sign-in/email", {
    headers: origin,
    data: { email: credentials.email, password: credentials.password },
  });
  expect(login.ok()).toBe(true);
  try {
    await db.user.update({
      where: { id: credentials.id },
      data: { role: "viewer" },
    });
    expect((await request.get("/api/admin/content/project")).status()).toBe(
      403,
    );
    expect(
      (
        await request.post("/api/admin/media", {
          headers: origin,
          data: "file",
        })
      ).status(),
    ).toBe(403);
  } finally {
    await db.user.update({
      where: { id: credentials.id },
      data: { role: "admin" },
    });
    await request.post("/api/auth/sign-out", { headers: origin, data: {} });
  }
});
test("login and public contact enforce database-backed rate limits", async ({
  request,
}) => {
  if (!process.env.DATABASE_URL?.includes("127.0.0.1"))
    throw Error("Local database required.");
  let loginStatus = 0;
  for (let i = 0; i < 6; i++)
    loginStatus = (
      await request.post("/api/auth/sign-in/email", {
        headers: origin,
        data: {
          email: "nonexistent@example.test",
          password: "wrong-password-value",
        },
      })
    ).status();
  expect(loginStatus).toBe(429);
  let contactStatus = 0;
  for (let i = 0; i < 6; i++)
    contactStatus = (
      await request.post("/api/contact", {
        headers: origin,
        data: {
          name: "Spam check",
          email: "spam@example.test",
          subject: "Rate check",
          message: "This honeypot payload should never be stored.",
          website: "bot.example",
          token: "",
        },
      })
    ).status();
  expect(contactStatus).toBe(429);
});
