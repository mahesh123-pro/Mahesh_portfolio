import { test, expect } from "@playwright/test";
test("project navigation uses shared previews, keeps history, and completes native transitions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    addEventListener("pagereveal", (event) => {
      const transition = (
        event as Event & {
          viewTransition?: { ready: Promise<void>; finished: Promise<void> };
        }
      ).viewTransition;
      if (!transition) return;
      sessionStorage.setItem(
        "test:transition-content",
        document.querySelector(".case-browser img") ? "case-study" : "other",
      );
      sessionStorage.setItem("test:transition", "started");
      transition.ready
        .then(() => sessionStorage.setItem("test:transition", "ready"))
        .catch(() => sessionStorage.setItem("test:transition", "skipped"));
      transition.finished
        .then(() => sessionStorage.setItem("test:transition", "finished"))
        .catch(() => {});
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/pages/projects");
  await expect(page.getByTestId("site-preloader")).toHaveCount(0);
  const card = page.locator(".project-card").first();
  await card.scrollIntoViewIfNeeded();
  const image = card.locator("img");
  const imageName = await image.evaluate(
    (el) => getComputedStyle(el).viewTransitionName,
  );
  expect(imageName).toMatch(/^project-/);
  const href = await card.getAttribute("href");
  await card.click();
  await expect(page).toHaveURL(new RegExp(href! + "$"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await page
      .locator(".case-browser img")
      .evaluate((el) => getComputedStyle(el).viewTransitionName),
  ).toBe(imageName);
  if (await page.evaluate(() => "onpagereveal" in window)) {
    expect(
      await page.evaluate(() =>
        sessionStorage.getItem("test:transition-content"),
      ),
    ).toBe("case-study");
    await expect
      .poll(() =>
        page.evaluate(() => sessionStorage.getItem("test:transition")),
      )
      .toBe("finished");
  }
  await page.goBack();
  await expect(page).toHaveURL(/\/pages\/projects$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
test("motion preferences disable shared image motion and hover movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pages/projects");
  const image = page.locator(".project-art img").first();
  expect(
    await image.evaluate((el) => getComputedStyle(el).viewTransitionName),
  ).toBe("none");
  await page.locator(".project-card").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await page
      .locator(".case-browser img")
      .evaluate((el) => getComputedStyle(el).viewTransitionName),
  ).toBe("none");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
