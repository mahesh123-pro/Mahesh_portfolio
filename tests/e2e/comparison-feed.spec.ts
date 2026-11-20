import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("comparison limits selection, shares links and restores the selected projects", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/compare");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await page.getByRole("checkbox", { name: /^AgencyOS / }).check();
  await page.getByRole("checkbox", { name: /^NexusERP / }).check();
  await page.getByRole("checkbox", { name: /^WorkPilot / }).check();
  await expect(
    page.getByRole("checkbox", { name: /^KrishiUnnati / }),
  ).toBeDisabled();
  await expect(page.getByRole("table")).toBeVisible();
  await page
    .getByRole("button", { name: "Share shortlist", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Shortlist link copied");
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(shared).searchParams.get("projects")).toBe(
    "agencyos,nexuserp,workpilot",
  );
  await page.goto(shared);
  await expect(
    page.getByRole("checkbox", { name: /^AgencyOS / }),
  ).toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: /^NexusERP / }),
  ).toBeChecked();
  await page
    .getByRole("button", {
      name: "Remove WorkPilot from comparison",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("checkbox", { name: /^KrishiUnnati / }),
  ).toBeEnabled();
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 1000 });
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
    await page.screenshot({
      path: `.local/comparison-${scheme}-mobile.png`,
      fullPage: false,
    });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator("table").scrollIntoViewIfNeeded();
  await page.screenshot({ path: ".local/comparison-desktop.png" });
});
test("saved-project filter uses browser bookmarks and unknown query slugs are ignored", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("mahesh:welcome:v1", "seen"),
  );
  await page.goto("/compare?projects=agencyos,agencyos,unpublished-project");
  await expect(
    page.getByRole("checkbox", { name: /^AgencyOS / }),
  ).toBeChecked();
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(1);
  await page.evaluate(() =>
    localStorage.setItem(
      "mahesh:saved-projects:v1",
      JSON.stringify(["agencyos"]),
    ),
  );
  await page.reload();
  await page
    .getByRole("button", { name: "Saved projects only", exact: true })
    .click();
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Clear selection", exact: true })
    .click();
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Build your own view of the work." }),
  ).toBeVisible();
});
test("RSS is valid XML with published article links and discovery metadata", async ({
  page,
  request,
}) => {
  const response = await request.get("/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const xml = await response.text();
  await page.goto("/pages/writing");
  await expect(
    page.getByRole("link", { name: /Subscribe to engineering notes via RSS/ }),
  ).toHaveAttribute("href", "/feed.xml");
  const result = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "application/xml");
    return {
      errors: document.querySelectorAll("parsererror").length,
      items: document.querySelectorAll("item").length,
      links: [...document.querySelectorAll("item > link")].map(
        (link) => link.textContent,
      ),
    };
  }, xml);
  expect(result.errors).toBe(0);
  expect(result.items).toBeGreaterThan(0);
  expect(
    result.links.every((link) =>
      link?.startsWith("https://www.maheshkumar.tech/writing/"),
    ),
  ).toBe(true);
});
