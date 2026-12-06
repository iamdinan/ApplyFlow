import { expect, test } from "@playwright/test";

test("home redirects to the sign-in page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});
