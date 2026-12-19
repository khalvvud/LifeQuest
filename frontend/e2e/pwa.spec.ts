import { test, expect } from "@playwright/test";
test("production navigation falls back offline", async ({ page, context }) => {
  test.skip(!process.env.PWA_TEST, "Requires production preview on port 4173");
  await page.goto("http://127.0.0.1:4173/");
  await expect(page.getByText("Try the demo")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForTimeout(1300);
  await page.screenshot({ path: "test-results/landing.png" });
  await page.reload();
  await context.setOffline(true);
  await page.goto("http://127.0.0.1:4173/quests");
  await expect(page.getByText(/offline/)).toBeVisible();
});
