import { test, expect } from "@playwright/test";
test("create character, earn points, win a battle and purchase a title", async ({
  page,
}) => {
  const id = "Hero" + Date.now();
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 6000 });
  const fill = async (name: string, value: string) =>
    page.locator('[name="' + name + '"]').fill(value, { timeout: 5000 });
  page.on("pageerror", (e) => console.log(e.message));
  page.on("response", async (r) => {
    if (r.status() >= 400)
      console.log(r.url(), r.status(), (await r.text()).slice(0, 250));
  });
  await page.goto("/register");
  await fill("email", id + "@lifequest.test");
  await fill("password", "TestOnly-" + id);
  await click("Create account");
  await fill("username", id);
  await page.getByText("Study", { exact: true }).click();
  await click("Begin adventure");
  await expect(page.getByText("Welcome back, " + id + "!")).toBeVisible();
  await page.locator('aside a[href="/battles"]').click();
  await click("New boss");
  await fill("name", "Final Project Titan");
  await fill("description", "Finish the competition");
  await fill("deadline", "2027-12-30");
  await fill("max_hp", "250");
  await click("Create boss");
  await click("Add");
  await fill("name", "Build LifeQuest");
  await page.locator("[name=difficulty]").selectOption("Legendary");
  await click("Create quest");
  await click("Complete Build LifeQuest");
  await expect(page.getByText("Victory!", { exact: true })).toBeVisible();
  await click("Continue");
  await page.locator('aside a[href="/skills"]').click();
  await click("Focus");
  await click("Unlock · 1 point");
  await expect(page.getByText("Unlocked", { exact: true })).toBeVisible();
  await page.locator('aside a[href="/shop"]').click();
  await click("Buy · 200 Gold");
  await click("Confirm purchase");
  await expect(page.getByText("Owned")).toBeVisible();
  await page.locator('aside a[href="/inventory"]').click();
  await click("Equip");
  await click("Confirm");
  await expect(page.getByText("Unequip")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Unequip")).toBeVisible();
});
