import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Playwright runs outside Next.js, so load .env ourselves when it exists.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

// Not 3000: the tests start their own server, on their own database, even
// while `npm run dev` is running.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

export const STORAGE_STATE = "playwright/.auth/user.json";

const chrome = devices["Desktop Chrome"];

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // With many browsers at once, the signed-out redirects take over 10s and time out.
  workers: 2,
  // Saves and page loads wait on a remote database that can be slow to answer,
  // more so from a CI runner.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "signed-out", testIgnore: /signed-in/, use: chrome },
    { name: "setup", testMatch: /auth\.setup\.ts/, teardown: "cleanup", use: chrome },
    { name: "cleanup", testMatch: /auth\.teardown\.ts/ },
    {
      name: "signed-in",
      testMatch: /\.signed-in\.spec\.ts/,
      dependencies: ["setup"],
      use: { ...chrome, storageState: STORAGE_STATE },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      BETTER_AUTH_URL: baseURL,
      ...(testDatabaseUrl ? { DATABASE_URL: testDatabaseUrl } : {}),
    },
  },
});
