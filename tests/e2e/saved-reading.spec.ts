import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

test("saved workspace filters, exports, compares and removes real bookmarks", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("qa:saved-seeded")) {
      localStorage.setItem(
        "mahesh:saved-projects:v1",
        JSON.stringify([
          "agencyos",
          "nexuserp",
          "workpilot",
          "not-a-published-project",
        ]),
      );
      localStorage.setItem("qa:saved-seeded", "1");
    }
  });
  await page.goto("/saved");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(3);
  const name = (await cards.first().getByRole("heading").innerText()).trim();
  await page
    .getByRole("searchbox", { name: "Search saved projects" })
    .fill(name);
  await expect(cards).toHaveCount(1);
  await page.getByRole("searchbox").fill("no-matching-technology-xyz");
  await expect(
    page.getByRole("heading", { name: "No matching projects." }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download shortlist" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(
    "bakki-mahesh-project-shortlist.txt",
  );
  const path = await download.path();
  const body = readFileSync(path!, "utf8");
  expect(body).toContain("/projects/agencyos");
  expect(body).not.toContain("not-a-published-project");
  for (const check of await page.getByRole("checkbox").all())
    await check.check();
  await expect(
    page.getByRole("link", { name: "Compare selected (3)" }),
  ).toHaveAttribute("href", /\/compare\?projects=/);
  await cards
    .first()
    .getByRole("button", { name: /^Unsave / })
    .click();
  await expect(cards).toHaveCount(2);
  await page.reload();
  await expect(cards).toHaveCount(2);
  await page
    .getByRole("link", { name: "Compare selected" })
    .count()
    .then((count) => expect(count).toBe(0));
});

test("saved workspace has accessible themes, mobile layouts and an empty state", async ({
  page,
}) => {
  await page.goto("/saved");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Make room for a few favorites." }),
  ).toBeVisible();
  for (const theme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  }
  await page.screenshot({ path: ".local/saved-empty.png" });
  await page.evaluate(() =>
    localStorage.setItem(
      "mahesh:saved-projects:v1",
      '["agencyos","nexuserp","workpilot"]',
    ),
  );
  await page.reload();
  await expect(page.locator("main article")).toHaveCount(3);
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.screenshot({ path: ".local/saved-mobile.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("article reading preferences change typography, persist and reset", async ({
  page,
}) => {
  await page.goto("/writing/saving-messages-before-sending-notifications");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  const paragraph = page.locator(".article-prose > p").first();
  const initial = await paragraph.evaluate((el) =>
    parseFloat(getComputedStyle(el).fontSize),
  );
  await page.getByText("Reading preferences", { exact: true }).click();
  await page.getByRole("button", { name: "Larger text", exact: true }).click();
  await page
    .getByRole("button", { name: "Relaxed spacing", exact: true })
    .click();
  expect(
    await paragraph.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThan(initial);
  await page.reload();
  await page.getByText("Reading preferences", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Larger text", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: "Relaxed spacing", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.setViewportSize({ width: 320, height: 1000 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({ path: ".local/reading-mobile.png" });
  await page.getByRole("button", { name: "Reset preferences" }).click();
  await expect(
    page.getByRole("button", { name: "Standard text", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    await paragraph.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBe(initial);
});
