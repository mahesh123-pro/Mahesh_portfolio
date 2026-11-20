import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("connection pages are discoverable, responsive and accessible in both themes", async ({
  page,
}) => {
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of ["/feedback", "/start-project", "/meet", "/privacy"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${path} ${width}`,
        ).toBe(true);
      }
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        audit.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
        `${path} ${scheme}`,
      ).toEqual([]);
    }
  }
});
test("feedback allows anonymity, project briefs are structured, and privacy opt out persists", async ({
  page,
}) => {
  await page.goto("/feedback");
  await page
    .getByRole("button", { name: "Send feedback", exact: true })
    .click();
  await expect(page.locator('input[name="name"]')).not.toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator('input[name="email"]')).not.toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator('textarea[name="message"]')).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.goto("/start-project");
  await expect(
    page.getByRole("combobox", { name: "Project type", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Budget range (INR)", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Preferred timeline", exact: true }),
  ).toBeVisible();
  await page.goto("/meet");
  await expect(
    page.getByText("A request, then a confirmation.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Time zone", { exact: true })).toBeVisible();
  await page.goto("/privacy");
  await page
    .getByRole("button", { name: "Disable anonymous counts", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Allow anonymous counts", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Allow anonymous counts", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("portfolio:analytics-opt-out"),
    ),
  ).toBe("1");
});
