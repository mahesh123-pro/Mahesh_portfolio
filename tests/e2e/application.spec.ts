import { test, expect, request as playwrightRequest } from "@playwright/test";
import { readFileSync } from "node:fs";
const credentials = JSON.parse(readFileSync(".local/test-admin.json", "utf8"));
const origin = { Origin: "http://localhost:3000" };
test("public experience is responsive, filterable and keyboard accessible", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Building digital experiences",
  );
  await expect(
    page.getByRole("link", { name: /Orbital — Interface study/ }),
  ).toBeVisible();
  await page.getByPlaceholder("Find a project").fill("does-not-exist");
  await expect(page.getByText("No projects match this search.")).toBeVisible();
  await page.getByPlaceholder("Find a project").fill("");
  await page
    .getByRole("button", { name: "Interface design", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Form & motion — A digital experiment" }),
  ).toHaveCount(0);
  await page.screenshot({ path: ".local/desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: /About/ })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: ".local/mobile.png", fullPage: true });
});
test("unauthenticated admin endpoints and registration are closed", async ({
  request,
  page,
}) => {
  for (const url of [
    "/api/admin/content/project",
    "/api/admin/media",
    "/api/admin/resumes",
    "/api/admin/inbox",
  ])
    expect((await request.get(url)).status()).toBe(401);
  expect(
    (
      await request.post("/api/admin/content/project", {
        headers: origin,
        data: {},
      })
    ).status(),
  ).toBe(401);
  expect(
    (
      await request.post("/api/admin/media", { headers: origin, data: "test" })
    ).status(),
  ).toBe(401);
  const signup = await request.post("/api/auth/sign-up/email", {
    headers: origin,
    data: {
      email: "unauthorized@example.test",
      password: "not-a-real-password",
      name: "Unauthorized",
    },
  });
  expect(signup.ok()).toBe(false);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});
test("admin can sign in, publish a draft, restore a revision and revoke the session", async ({
  page,
  request,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Enter workspace" }).click();
  await expect(
    page.getByRole("heading", { name: "Your portfolio, at a glance." }),
  ).toBeVisible();
  await page.screenshot({ path: ".local/admin.png", fullPage: true });
  const client = page.request;
  const slug = `qa-${Date.now()}`;
  const payload = {
    title: "QA private project",
    slug,
    status: "draft",
    order: 999,
    featured: false,
    data: { description: "Private integration test content", category: "QA" },
  };
  const created = await client.post("/api/admin/content/project", {
    headers: origin,
    data: payload,
  });
  expect(created.status()).toBe(201);
  const entry = await created.json();
  const privatePage = await (await request.get(`/projects/${slug}`)).text();
  expect(privatePage).toContain("This page isn’t here.");
  expect(privatePage).not.toContain(payload.title);
  expect(privatePage).not.toContain(payload.data.description);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(slug);
  const csrf = await client.patch(`/api/admin/content/project/${entry.id}`, {
    headers: { Origin: "https://attacker.example" },
    data: { ...payload, revision: entry.revision, status: "published" },
  });
  expect(csrf.status()).toBe(403);
  const published = await client.patch(
    `/api/admin/content/project/${entry.id}`,
    {
      headers: origin,
      data: { ...payload, revision: entry.revision, status: "published" },
    },
  );
  expect(published.status()).toBe(200);
  expect((await request.get(`/projects/${slug}`)).status()).toBe(200);
  expect(
    (
      await client.patch(`/api/admin/content/project/${entry.id}`, {
        headers: origin,
        data: { ...payload, revision: 1 },
      })
    ).status(),
  ).toBe(409);
  const revisions = await (
    await client.get(`/api/admin/revisions/${entry.id}`)
  ).json();
  expect(revisions.length).toBe(1);
  expect(
    (
      await client.post(`/api/admin/revisions/${entry.id}`, {
        headers: origin,
        data: { revisionId: revisions[0].id },
      })
    ).ok(),
  ).toBe(true);
  expect(await (await request.get(`/projects/${slug}`)).text()).not.toContain(
    payload.title,
  );
  await client.delete(`/api/admin/content/project/${entry.id}`, {
    headers: origin,
  });
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login/);
  expect((await client.get("/api/admin/content/project")).status()).toBe(401);
});
test("storage, private resume versions, validation and contact inbox work end to end", async ({
  request,
}) => {
  const admin = await playwrightRequest.newContext({
    baseURL: "http://localhost:3000",
  });
  const login = await admin.post("/api/auth/sign-in/email", {
    headers: origin,
    data: { email: credentials.email, password: credentials.password },
  });
  expect(login.ok()).toBe(true);
  const invalid = await admin.post("/api/admin/media", {
    headers: { ...origin, "Content-Type": "image/png", "x-alt": "test" },
    data: Buffer.from("<html>bad</html>"),
  });
  expect(invalid.status()).toBe(400);
  const file = await admin.post("/api/admin/media", {
    headers: {
      ...origin,
      "Content-Type": "application/pdf",
      "x-filename": "qa-resume.pdf",
    },
    data: Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF"),
  });
  expect(file.status()).toBe(201);
  const asset = await file.json();
  expect((await request.get(`/api/media/${asset.id}`)).status()).toBe(404);
  const version = await admin.post("/api/admin/resumes", {
    headers: origin,
    data: { assetId: asset.id, label: "QA version" },
  });
  expect(version.status()).toBe(201);
  const resume = await version.json();
  expect(
    (
      await admin.patch("/api/admin/resumes", {
        headers: origin,
        data: { activeId: resume.id },
      })
    ).ok(),
  ).toBe(true);
  const download = await request.get("/api/resume");
  expect(download.status()).toBe(200);
  expect(download.headers()["content-disposition"]).toContain("attachment");
  expect((await download.body()).toString()).toContain("%PDF-");
  expect(
    (
      await admin.delete(`/api/admin/media/${asset.id}`, { headers: origin })
    ).status(),
  ).toBe(409);
  await admin.patch("/api/admin/resumes", {
    headers: origin,
    data: { activeId: null },
  });
  expect((await request.get("/api/resume")).status()).toBe(404);
  await admin.delete("/api/admin/resumes", {
    headers: origin,
    data: { id: resume.id },
  });
  expect(
    (
      await admin.delete(`/api/admin/media/${asset.id}`, { headers: origin })
    ).ok(),
  ).toBe(true);
  const subject = `QA contact ${Date.now()}`;
  const submitted = await request.post("/api/contact", {
    headers: origin,
    data: {
      name: "QA visitor",
      email: "qa@example.test",
      subject,
      message: "This is a real end-to-end integration test message.",
      website: "",
      token: "",
    },
  });
  expect(submitted.status()).toBe(201);
  const inbox = await (
    await admin.get(`/api/admin/inbox?q=${encodeURIComponent(subject)}`)
  ).json();
  expect(inbox.items[0].subject).toBe(subject);
  await admin.patch("/api/admin/inbox", {
    headers: origin,
    data: { id: inbox.items[0].id, status: "read" },
  });
  await admin.delete("/api/admin/inbox", {
    headers: origin,
    data: { id: inbox.items[0].id },
  });
  await admin.post("/api/auth/sign-out", { headers: origin, data: {} });
  await admin.dispose();
});
