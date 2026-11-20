import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("intro adapts to themes and narrow screens, and skip restores access", async ({
  page,
}) => {
  // Extend only the intro's two timers; keep React hydration on real time.
  await page.addInitScript(() => {
    const original = window.setTimeout.bind(window);
    window.setTimeout = ((
      handler: TimerHandler,
      delay?: number,
      ...args: unknown[]
    ) =>
      original(
        handler,
        delay === 900 || delay === 2200 ? 60000 : delay,
        ...args,
      )) as typeof window.setTimeout;
  });
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    const loader = page.getByTestId("site-preloader");
    await expect(loader).toHaveAttribute("data-phase", "loading");
    await page.addStyleTag({
      content: ".site-preloader { animation: none !important; }",
    });
    for (const viewport of [
      { width: 1440, height: 1000 },
      { width: 390, height: 844 },
      { width: 320, height: 568 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(viewport);
      const bounds = await page
        .getByRole("button", { name: "Skip intro" })
        .boundingBox();
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        animation.pause();
        animation.currentTime = 850;
      }),
    );
    const audit = await new AxeBuilder({ page })
      .include(".site-preloader")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(audit.violations).toEqual([]);
    await page.screenshot({ path: `.local/preloader-${scheme}-mobile.png` });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: `.local/preloader-${scheme}-desktop.png` });
    await page.getByRole("button", { name: "Skip intro" }).click();

    await expect(loader).toHaveCount(0);
    await expect(page.locator(".portfolio-content")).not.toHaveAttribute(
      "inert",
    );
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).not.toBe("hidden");
    await expect(page.locator("main")).toBeFocused();
    await page.reload();
    await expect(loader).toHaveCount(0);
    await page.evaluate(() => sessionStorage.removeItem("mahesh:welcome:v1"));
  }
});
test("intro exits automatically and Escape dismisses it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("site-preloader")).toHaveAttribute(
    "data-phase",
    "loading",
  );

  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await page.evaluate(() => sessionStorage.removeItem("mahesh:welcome:v1"));
  await page.reload();
  await expect(page.getByTestId("site-preloader")).toHaveAttribute(
    "data-phase",
    "loading",
  );
  await page.keyboard.press("Escape");

  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
});
test("reduced motion and admin pages bypass the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await expect(page.locator(".portfolio-content")).not.toHaveAttribute("inert");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/admin/login");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
});
