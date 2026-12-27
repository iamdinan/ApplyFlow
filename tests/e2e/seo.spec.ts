import { expect, test } from "@playwright/test";
import { SITE_URL } from "../../src/lib/site";

test("public pages are indexable, with a canonical link and a preview image", async ({ page }) => {
  for (const [path, title] of [
    ["/", "ApplyFlow: Job Application Tracker"],
    ["/sign-in", "Sign in · ApplyFlow"],
    ["/privacy", "Privacy policy · ApplyFlow"],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute("href", path === "/" ? SITE_URL : SITE_URL + path);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  }
});

test("private pages are noindex", async ({ request }) => {
  const html = await (await request.get("/dashboard", { maxRedirects: 0 })).text();
  expect(html).toContain('<meta name="robots" content="noindex, nofollow"/>');
});

test("robots.txt points to a sitemap of the public pages", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(`${SITE_URL}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${SITE_URL}/privacy</loc>`);
  expect(sitemap).not.toContain("/dashboard");
});
