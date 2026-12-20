import "dotenv/config";
import { execSync } from "node:child_process";

/** Runs once before the integration tests: brings the test database up to date. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  // Same guard as setup.ts: never migrate anything but a test database.
  if (!url || !/_test(\?|$)/.test(url)) {
    throw new Error("TEST_DATABASE_URL must point to a database ending in _test");
  }
  try {
    execSync("npx prisma migrate deploy", {
      env: { ...process.env, DATABASE_URL: url, DIRECT_URL: url },
      stdio: "pipe",
    });
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: Buffer; stderr?: Buffer };
    throw new Error(
      `Could not migrate the test database. Is it running? Start it with "npm run db:test:up".\n${stdout}${stderr}`,
    );
  }
}
