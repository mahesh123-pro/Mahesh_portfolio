import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
test("professional overview and factual activity are responsive and accessible", async ({
  page,
}) => {
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const route of ["/overview", "/activity"]) {
      await page.goto(route);
      await expect(page.getByTestId("site-preloader")).toHaveCount(0);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        audit.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      ).toEqual([]);
      await page.screenshot({
        path: `.local/utility-${route.slice(1)}-${scheme}.png`,
      });
      await page.setViewportSize({ width: 390, height: 1000 });
      await page.screenshot({
        path: `.local/utility-${route.slice(1)}-${scheme}-mobile.png`,
      });
    }
  }
  await page.goto("/overview");
  await expect(
    page.getByRole("link", { name: "Download résumé", exact: true }).first(),
  ).toHaveAttribute("href", "/api/resume");
  await expect(
    page.getByRole("button", { name: "Print / Save as PDF" }),
  ).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-portfolio-header]")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Print / Save as PDF" }),
  ).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({
    path: ".local/utility-overview-print.png",
    fullPage: true,
  });
});
test("activity filters distinguish published articles from preview checks", async ({
  page,
}) => {
  await page.goto("/activity?type=writing");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await expect(page.locator("main ol li").first()).toContainText(
    "ARTICLE PUBLISHED",
  );
  await expect(page.locator("main ol")).not.toContainText(
    "PUBLIC PREVIEW CHECKED",
  );
  await page
    .getByRole("link", { name: "Project previews", exact: true })
    .click();
  await expect(page).toHaveURL(/type=projects/);
  await expect(page.locator("main ol li").first()).toContainText(
    "PUBLIC PREVIEW CHECKED",
  );
  await expect(page.locator("main ol")).not.toContainText("ARTICLE PUBLISHED");
});
test("content health requires sign-in and provides administrator review links", async ({
  page,
  context,
}) => {
  await page.goto("/admin/health");
  await expect(page).toHaveURL(/\/admin\/login/);
  const credentials = readFileSync(".local/production-admin.txt", "utf8");
  const email = credentials.match(/^Email:\s*(.+)$/m)?.[1]?.trim(),
    password = credentials.match(/^Password:\s*(.+)$/m)?.[1]?.trim();
  if (!email || !password)
    throw Error("Local QA administrator credentials unavailable");
  const login = await context.request.post("/api/auth/sign-in/email", {
    headers: { Origin: "https://www.maheshkumar.tech" },
    data: { email, password },
  });
  expect(login.ok()).toBe(true);
  await page.goto("/admin/health");
  await expect(
    page.getByRole("heading", { name: "Content health", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Published-content checks",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open project collection" }).first(),
  ).toHaveAttribute("href", "/admin/content/project");
  await expect(
    page.getByText("An active résumé version is configured."),
  ).toBeVisible();
  await page.screenshot({
    path: ".local/utility-admin-health.png",
    fullPage: true,
  });
});
