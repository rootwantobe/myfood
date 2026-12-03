import { test, expect } from "@playwright/test";

test("logging and removing a portion updates daily totals and survives refresh", async ({ page }) => {
  await page.goto("/");
  const calorieCard = page.locator(".metric").filter({ has: page.getByRole("heading", { name:"Calories" }) });
  await expect(calorieCard.locator(".reading")).toHaveText("1,414 kcal");
  await page.getByRole("button", { name:"Log meal", exact:true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name:/Avocado quinoa bowl/ }).click();
  await dialog.getByLabel("Servings").fill("0.5");
  await dialog.getByRole("button", { name:"Add to food diary" }).click();
  await expect(calorieCard.locator(".reading")).toHaveText("1,649 kcal");
  await page.reload();
  await expect(calorieCard.locator(".reading")).toHaveText("1,649 kcal");
  await page.getByRole("button", { name:"Remove Avocado quinoa bowl from diary" }).click();
  await expect(calorieCard.locator(".reading")).toHaveText("1,414 kcal");
});

test("only cooked plans count toward intake, including weekly target progress", async ({ page }) => {
  await page.goto("/#planner");
  await page.getByRole("button", { name:"Plan meal", exact:true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name:/Lemon herb salmon/ }).click();
  await dialog.getByRole("button", { name:"Add to meal plan" }).click();
  await page.getByRole("link", { name:"Overview", exact:true }).click();
  await expect(page.locator(".metric").first().locator(".reading")).toHaveText("1,414 kcal");
  await page.getByRole("link", { name:"Meal planner" }).click();
  await page.getByRole("button", { name:"Mark cooked" }).click();
  await page.getByRole("link", { name:"Nutrition", exact:true }).click();
  await expect(page.locator(".target").first()).toContainText("1,938 / 2,000 kcal");
  await page.getByRole("button", { name:"Week", exact:true }).click();
  await expect(page.locator(".target").first()).toContainText("14,000 kcal");
});

test("recipes can be searched, inspected and saved on a phone", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/#recipes");
  await page.getByRole("textbox", {name:"Search recipes"}).fill("quinoa");
  await expect(page.locator(".recipe-card")).toHaveCount(1);
  await page.getByRole("button",{name:"Save Avocado quinoa bowl"}).click();
  await page.getByRole("button",{name:"Open Avocado quinoa bowl"}).click();
  await expect(page.getByRole("heading",{name:"Ingredients"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Nutrition per serving"})).toBeVisible();
  await page.getByRole("button",{name:"Close dialog"}).click();
  await page.getByRole("button",{name:"Open saved recipes"}).click();
  await expect(page.locator(".recipe-card")).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("every recipe has a photo and the dashboard fits a desktop screen", async ({ page }, testInfo) => {
  await page.setViewportSize({width:1440, height:1040});
  await page.goto("/#recipes");
  const photos = page.locator(".recipe-card img");
  await expect(photos).toHaveCount(10);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(el => el.naturalWidth), {
      message: "Recipe photograph should load: " + await photo.getAttribute("alt"),
      timeout: 20000
    }).toBeGreaterThan(0);
  }
  await page.getByRole("link",{name:"Overview",exact:true}).click();
  const dashboardPhotos=page.locator("main img");
  for (const photo of await dashboardPhotos.all()) {
    await expect.poll(()=>photo.evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
  }
  await page.screenshot({path:testInfo.outputPath("daily-overview.png"), fullPage:true});
});
