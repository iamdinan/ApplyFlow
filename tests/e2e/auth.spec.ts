import { expect, test } from "@playwright/test";

test("auth API is mounted", async ({ request }) => {
  const res = await request.get("/api/auth/ok");
  expect(res.ok()).toBe(true);
});

test("landing page offers Google sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Sign in with Google" }),
  ).toBeVisible();
});

test("protected pages redirect to sign-in when signed out", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("sign-in page shows an error from the OAuth callback", async ({
  page,
}) => {
  await page.goto("/sign-in?error=access_denied");
  await expect(page.getByText("Couldn't sign you in")).toBeVisible();
});
