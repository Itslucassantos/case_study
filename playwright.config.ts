import "dotenv/config";
import { defineConfig } from "@playwright/test";

const PORT = 3200;
const testDatabase = process.env.TEST_DATABASE_URL ?? "";

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: false, // one shared database
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/api/v1/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // The site always runs against the throwaway test database, never the development one.
    env: {
      DATABASE_URL: testDatabase,
      DIRECT_URL: testDatabase,
      SESSION_SECRET: "e2e-only-secret-e2e-only-secret-123",
    },
  },
});
