import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("portfolio search works with keyboard, focus restoration and mobile layouts", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: "Search portfolio",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const input = dialog.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("AgencyOS");
  await expect(dialog.getByRole("link", { name: /AgencyOS/ })).toBeVisible();
  await input.fill("there-is-no-such-project-382019");
  await expect(dialog.getByRole("status")).toContainText("No matches");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(dialog).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  const audit = await new AxeBuilder({ page })
    .include("dialog")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});
test("saved projects persist across reloads and case-study link copying works", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const save = page.getByRole("button", { name: /^Save / }).first();
  await expect(save).toBeVisible();
  const title = (await save.getAttribute("aria-label"))!.slice(5);
  await save.click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: `Unsave ${title}`, exact: true }),
  ).toBeVisible();
  const gallery = page
    .getByRole("button", { name: "Saved projects", exact: true })
    .first();
  await gallery.click();
  await expect(
    page.getByRole("button", { name: "Showing saved projects" }).first(),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/projects/agencyos");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page
    .getByRole("button", { name: "Copy project link", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Link copied" }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "/projects/agencyos",
  );
});
