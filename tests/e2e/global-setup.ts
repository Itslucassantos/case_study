import "dotenv/config";
import { execSync } from "node:child_process";
import { ADMIN } from "./admin";

/** Resets the test database and seeds it, with every project published. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !/_test(\?|$)/.test(url)) {
    throw new Error("TEST_DATABASE_URL must point to a database ending in _test");
  }
  const env = {
    ...process.env,
    DATABASE_URL: url,
    DIRECT_URL: url,
    E2E_ADMIN_EMAIL: ADMIN.email,
    E2E_ADMIN_PASSWORD: ADMIN.password,
  };
  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
  execSync("npx tsx tests/e2e/seed.ts", { env, stdio: "pipe" });
}
