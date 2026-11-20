import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("footer stays readable and accessible across themes and screen sizes", async ({
  page,
}) => {
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/overview");
    await expect(page.getByTestId("site-preloader")).toHaveCount(0);
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(
      footer.getByRole("link", { name: "Let’s talk — start a conversation" }),
    ).toHaveAttribute("href", "/pages/contact");
    await expect(footer.locator('a[href^="mailto:"]')).toBeVisible();
    for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    const audit = await new AxeBuilder({ page })
      .include("footer.site-footer")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await footer.screenshot({ path: `.local/footer-${scheme}-desktop.png` });
    await page.setViewportSize({ width: 390, height: 1000 });
    await footer.screenshot({ path: `.local/footer-${scheme}-mobile.png` });
    await footer.evaluate((el) => {
      el.dataset.linkEffect = "Glow";
    });
    await footer
      .getByRole("link", { name: "Let’s talk — start a conversation" })
      .hover();
    await expect
      .poll(() =>
        footer
          .getByRole("link", { name: "Let’s talk — start a conversation" })
          .evaluate(
            (el) =>
              getComputedStyle(el).color !==
              getComputedStyle(el).backgroundColor,
          ),
      )
      .toBe(true);
    const hoverAudit = await new AxeBuilder({ page })
      .include("footer.site-footer")
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(hoverAudit.violations.map((v) => v.id)).toEqual([]);
  }
});

test("footer disclosure, résumé, social links and back-to-top remain usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/overview");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  const footer = page.getByRole("contentinfo");
  const more = footer.locator("summary", { hasText: "More pages" });
  if (await more.count()) {
    await more.focus();
    await page.keyboard.press("Enter");
    await expect(footer.locator("details")).toHaveAttribute("open", "");
  }
  expect(
    await footer
      .getByRole("navigation", { name: "Footer navigation" })
      .getByRole("link")
      .count(),
  ).toBeGreaterThan(0);
  await expect(footer.locator('a[href="/api/resume"]')).toBeVisible();
  const external = footer.locator('a[target="_blank"]');
  expect(await external.count()).toBeGreaterThan(0);
  for (const link of await external.all())
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await footer.locator('a[href="#main-content"]').click();
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeLessThan(100);
});
