import { expect, test } from "@playwright/test";

test("landing page shows the hero", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your whole job search");
});

test("header Sign in leads to the sign-in page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("Get started leads to the sign-in page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("See what's inside scrolls to features, also when clicked again", async ({ page }) => {
  await page.goto("/");
  const features = page.getByRole("heading", { name: "Built for every step of the search" });
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(features).not.toBeInViewport();
    await page.getByRole("link", { name: "See what's inside" }).click();
    await expect(features).toBeInViewport();
  }
});
