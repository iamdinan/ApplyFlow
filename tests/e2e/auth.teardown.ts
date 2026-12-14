import { test as teardown } from "@playwright/test";
import { like } from "drizzle-orm";
import { user } from "../../src/db/schema";
import { TEST_EMAIL_DOMAIN, withTestDb } from "./test-db";

teardown("delete test users", async () => {
  // The setup has already reported a missing database.
  teardown.skip(!process.env.TEST_DATABASE_URL, "TEST_DATABASE_URL is not set");

  // Sessions and applications (with their history) cascade with the user.
  await withTestDb((db) => db.delete(user).where(like(user.email, `%${TEST_EMAIL_DOMAIN}`)));
});
