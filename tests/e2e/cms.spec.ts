import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
const credentials = JSON.parse(readFileSync(".local/test-admin.json", "utf8"));
const origin = { Origin: "http://localhost:3000" };
test("CMS editing form saves real content and private preview renders it", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Enter workspace" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/content/project");
  await page.getByRole("button", { name: "New entry" }).click();
  const title = `QA editor ${Date.now()}`;
  const slug = `qa-editor-${Date.now()}`;
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Slug", { exact: true }).fill(slug);
  await page
    .getByLabel("Short description", { exact: true })
    .fill("A project entered through the real content editor.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Saved as draft.").last()).toBeVisible();
  const { items } = await (
    await page.request.get(
      `/api/admin/content/project?q=${encodeURIComponent(title)}`,
    )
  ).json();
  expect(items[0].status).toBe("draft");
  await page.goto(`/admin/preview/projects/${items[0].id}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto("/admin/media");
  await expect(
    page.getByRole("heading", { name: "Media library" }),
  ).toBeVisible();
  await page.goto("/admin/resumes");
  await expect(
    page.getByRole("heading", { name: "Resume versions" }),
  ).toBeVisible();
  await page.goto("/admin/inbox");
  await expect(page.getByRole("heading", { name: "Your inbox" })).toBeVisible();
  await page.request.delete(`/api/admin/content/project/${items[0].id}`, {
    headers: origin,
  });
  const violations = (
    await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()
  ).violations;
  expect(violations).toEqual([]);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login/);
});
test("public and login pages meet automated WCAG A/AA checks", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
      .violations,
  ).toEqual([]);
  await page.goto("/admin/login");
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
      .violations,
  ).toEqual([]);
});
