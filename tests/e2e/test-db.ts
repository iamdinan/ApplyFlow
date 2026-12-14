import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "../../src/db/schema";

/** Every E2E user has this email domain, so the teardown can find them. */
export const TEST_EMAIL_DOMAIN = "@e2e.applyflow.test";

/** Runs `work` against the E2E database (locally the Neon `dev` branch). */
export async function withTestDb<T>(
  work: (db: NeonDatabase<typeof schema>) => Promise<T>,
): Promise<T> {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "TEST_DATABASE_URL is not set. Signed-in E2E tests need it: see .env.example.",
    );
  }
  const pool = new Pool({ connectionString });
  try {
    return await work(drizzle({ client: pool, schema }));
  } finally {
    await pool.end();
  }
}
