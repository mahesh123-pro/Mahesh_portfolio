import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const route of ["/", "/pages/about", "/overview"]) {
  test(`profile refresh ${route} keeps portraits and layouts accessible`, async ({page}) => {
    for (const scheme of ["dark", "light"] as const) {
      await page.emulateMedia({colorScheme:scheme,reducedMotion:"reduce"});
      await page.goto(route);
      await expect(page.getByTestId("site-preloader")).toHaveCount(0);
      await expect(page.getByRole("heading",{level:1})).toBeVisible();
      const image=page.locator('main img').first();
      await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
      for (const width of [320,390,768,1440]) {
        await page.setViewportSize({width,height:1000});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      }
      const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
      expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
      await page.screenshot({path:`.local/profile-refresh-${route.replaceAll('/','_')}-${scheme}.png`});
      await page.setViewportSize({width:390,height:1000});
      await page.screenshot({path:`.local/profile-refresh-${route.replaceAll('/','_')}-${scheme}-mobile.png`});
    }
  });
}
test("CMS login keeps readable controls when public theme follows a light system", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/admin/login");
  await expect(
    page.getByText("Bakki Mahesh", { exact: false }).first(),
  ).toBeVisible();
  const colors = await page.getByLabel("Email address").evaluate((el) => {
    const style = getComputedStyle(el);
    return { foreground: style.color, background: style.backgroundColor };
  });
  const luminance = (value: string) => {
    const rgb = value
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const a = luminance(colors.foreground),
    b = luminance(colors.background);
  expect(
    (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
  ).toBeGreaterThanOrEqual(4.5);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute(
    "data-color-scheme",
    "light",
  );
});
test("homepage, themes, keyboard navigation, and responsive compositions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Bakki Mahesh",
  );
  const profilePortrait = page.locator('aside[aria-label$="— profile"] img');
  await expect(profilePortrait).toBeVisible();
  await expect
    .poll(() =>
      profilePortrait.evaluate(
        (image) =>
          (image as HTMLImageElement).complete &&
          (image as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Explore all 6 skill areas" }).click();
  await expect(page.locator(".toolkit-card")).toHaveCount(6);
  await expect(page.locator(".project-entry")).toHaveCount(6);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Send message", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-color-scheme",
    "dark",
  );
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-color-scheme",
    "light",
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute(
    "data-color-scheme",
    "light",
  );
  await expect(
    page.locator('nav[aria-label="Main navigation"]'),
  ).not.toContainText("Credentials");
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    ).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" &&
              a.effect?.getTiming().iterations === Infinity,
          ).length,
    ),
  ).toBe(0);
  const mobileAudit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    mobileAudit.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
  expect(errors).toEqual([]);
});
test("projects filter, skills link to evidence, and case studies contain real screenshots", async ({
  page,
}) => {
  await page.goto("/pages/projects");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  const inputs = page.getByPlaceholder("Find a project");
  await inputs.first().fill("no-matching-project-xyz");
  await expect(
    page.getByText("No projects match this search.").first(),
  ).toBeVisible();
  await inputs.first().fill("");
  const first = page.locator(".project-card").first();
  const href = await first.getAttribute("href");
  expect(href).toMatch(/^\/projects\//);
  await first.click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".case-browser img")).toBeVisible();
  const live = page.getByRole("link", { name: "Visit live website" });
  await expect(live).toHaveAttribute("href", /^https:\/\/.*\.vercel\.app/);
  await page.goto("/pages/my-skills");
  await page
    .getByRole("button", { name: "Next.js", exact: false })
    .first()
    .click();
  await expect(page.locator(".skill-evidence-links a").first()).toBeVisible();
});
test("public pages have accessible structure and real metadata", async ({
  page,
}) => {
  for (const path of [
    "/",
    "/pages/my-skills",
    "/pages/education",
    "/pages/contact",
  ]) {
    await page.goto(path);
    await page.waitForTimeout(500);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.{25,}/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /(?:https:\/\/www\.maheshkumar\.tech|http:\/\/localhost:3400)/,
    );
    const a = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      a.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      path,
    ).toEqual([]);
  }
});
