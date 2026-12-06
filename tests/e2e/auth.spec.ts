import { expect, test } from "@playwright/test";

test("auth API is mounted", async ({ request }) => {
  const res = await request.get("/api/auth/ok");
  expect(res.ok()).toBe(true);
});

test("landing page links to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/sign-in");
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toHaveAttribute(
    "href",
    "/sign-in",
  );

  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

for (const path of [
  "/dashboard",
  "/board",
  "/applications/new",
  "/settings",
  "/applications/00000000-0000-4000-8000-000000000000",
  "/applications/00000000-0000-4000-8000-000000000000/edit",
]) {
  test(`${path} redirects to sign-in when signed out`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });
}

test("sign-in page shows an error from the OAuth callback", async ({
  page,
}) => {
  await page.goto("/sign-in?error=access_denied");
  await expect(page.getByText("Couldn't sign you in")).toBeVisible();
});
