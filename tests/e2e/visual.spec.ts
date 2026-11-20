import { test, expect } from "@playwright/test";
test("portrait hero stays visible with reduced motion and without WebGL", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Building digital experiences",
  );
  await expect(
    page.locator('section[aria-labelledby="hero-title"] img'),
  ).toBeVisible();
  await expect(page.locator(".webgl canvas")).toHaveCount(0);
  await page.screenshot({ path: ".local/hero.png" });
  expect(errors).toEqual([]);
});
