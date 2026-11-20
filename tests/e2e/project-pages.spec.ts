import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("shared gallery views restore filters, sorting and layout", async ({ page }) => {
  await page.goto("/projects?q=StudyOS&sort=az&view=list");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "Search projects" })).toHaveValue("StudyOS");
  await expect(page.locator(".project-entry")).toHaveCount(1);
  await expect(page.locator(".project-grid")).toHaveAttribute("data-view", "list");
  await expect(page.getByLabel("Sort projects")).toHaveValue("az");
  await page.getByRole("button", { name: "Share this view" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Filtered project link copied|Copy this link/ })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect.poll(() => page.locator(".project-entry").count()).toBeGreaterThan(1);
  await page.getByLabel("Sort projects").selectOption("az");
  const names = await page.locator(".project-copy h3").allTextContents();
  expect(names).toEqual([...names].sort((a,b) => a.localeCompare(b)));
  await page.setViewportSize({ width: 320, height: 1000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))).toEqual([]);
  await page.getByLabel("Sort projects").scrollIntoViewIfNeeded();
  await page.screenshot({path:".local/gallery-features-mobile.png"});
  await page.emulateMedia({colorScheme:"dark"});
  await page.reload();
  await expect(page.getByLabel("Sort projects")).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations.map(v=>v.id)).toEqual([]);
});

test("new project collections have real imagery, distinct entries and working case studies", async ({
  page,
}) => {
  const collections: string[][] = [];
  for (const route of ["/client-work", "/personal-projects"]) {
    await page.goto(route);
    await expect(page.getByTestId("site-preloader")).toHaveCount(0);
    const cards = page.locator("main .project-card");
    await expect(cards.first()).toBeVisible();
    const paths = await page
      .locator("main .project-card")
      .evaluateAll((cards) =>
        cards.map(
          (c) =>
            c.getAttribute("href") ||
            c.querySelector("a")?.getAttribute("href") ||
            "",
        ),
      );
    expect(paths.every((path) => path.startsWith("/projects/"))).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
    collections.push(paths);
    const image = cards.first().locator("img");
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    await cards.first().click();
    await expect(page).toHaveURL(/\/projects\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(
    collections[0].filter((path) => collections[1].includes(path)),
  ).toEqual([]);
});

for (const route of ["/client-work", "/personal-projects", "/architecture", "/connect", "/colophon", "/services", "/library", "/explore", "/accessibility"]) {
  test(`${route} supports mobile, themes, keyboard navigation and accessible content`, async ({
    page,
  }) => {
    for (const theme of ["dark", "light"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(route);
      await expect(page.getByTestId("site-preloader")).toHaveCount(0);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page
          .getByRole("navigation", { name: "Explore the portfolio" })
          .locator('[aria-current="page"]'),
      ).toHaveAttribute("href", route);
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
        path: `.local/new-page-${route.slice(1)}-${theme}.png`,
      });
    }
    if (route === "/explore") {
      for (const href of ["/library", "/services", "/architecture", "/connect", "/accessibility"]) {
        await expect(page.locator(`main section ul a[href="${href}"]`)).toHaveCount(1);
      }
    }
    if (route === "/architecture") {
      const note = page.locator('main article[id^="architecture-"]').first();
      await expect(note).toBeVisible();
      const decision = note.locator("details").first();
      if (await decision.count()) {
        await decision.locator("summary").focus();
        await page.keyboard.press("Enter");
        await expect(decision).toHaveAttribute("open", "");
      }
    }
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.screenshot({
      path: `.local/new-page-${route.slice(1)}-mobile.png`,
    });
  });
}

