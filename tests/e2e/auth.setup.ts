import { createHmac, randomUUID } from "node:crypto";
import { expect, test as setup } from "@playwright/test";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { session, user } from "../../src/db/schema";
import { STORAGE_STATE } from "../../playwright.config";
import { TEST_EMAIL_DOMAIN, withTestDb } from "./test-db";

// Stands in for Google sign-in: seeds a user and a session, then gives the
// browser the signed session cookie Better Auth would have set.
setup("sign in a test user", async ({ page, context, baseURL }) => {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");

  const userId = randomUUID();
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await withTestDb(async (db) => {
    await migrate(db, { migrationsFolder: "drizzle" });
    await db.insert(user).values({
      id: userId,
      name: "E2E User",
      email: `${userId}${TEST_EMAIL_DOMAIN}`,
      emailVerified: true,
    });
    await db
      .insert(session)
      .values({ id: randomUUID(), token, userId, expiresAt, updatedAt: new Date() });
  });

  const signature = createHmac("sha256", secret).update(token).digest("base64");
  await context.addCookies([
    {
      name: "better-auth.session_token",
      value: encodeURIComponent(`${token}.${signature}`),
      url: baseURL,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);

  // Fail here, not in the tests, if the app doesn't accept the session.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await context.storageState({ path: STORAGE_STATE });
});
