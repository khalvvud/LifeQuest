import { test, expect } from "@playwright/test";
test("demo navigation and responsive layouts", async ({ page }) => {
  page.on("pageerror", (error) => console.log(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.url(), r.status());
  });
  await page.goto("/");
  await expect(page.getByText("Try the demo")).toBeVisible();
  await page.getByText("Try the demo").click();
  await expect(page.getByText(/Welcome back, ShadowKnight/)).toBeVisible({
    timeout: 15000,
  });
  await page.waitForTimeout(1600);
  await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await page.screenshot({ path: "test-results/desktop.png", fullPage: true });
  for (const path of [
    "quests",
    "battles",
    "skills",
    "achievements",
    "shop",
    "inventory",
    "statistics",
    "profile",
    "settings",
    "dashboard",
  ]) {
    await page.locator('aside a[href="/' + path + '"]').click();
    await expect(
      page
        .locator(".content article,.content .cards>div,.content .banner")
        .first(),
    ).toBeVisible();
    await expect(page.locator("body")).not.toContainText("NaN");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Navigation" }).click();
  await page.locator("aside").getByText("Logout").click();
  await expect(page.getByLabel("Password")).toBeVisible();
});
