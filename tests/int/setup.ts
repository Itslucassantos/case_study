import "dotenv/config";
import { beforeAll } from "vitest";

// Safety guard: integration tests only ever run against a database whose name ends in "_test".
beforeAll(() => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is not set");
  if (!/_test(\?|$)/.test(url)) {
    throw new Error("Refusing to run: TEST_DATABASE_URL must point to a database ending in _test");
  }
  // Route handlers connect through the container, which reads DATABASE_URL.
  process.env.DATABASE_URL = url;
  process.env.SESSION_SECRET ||= "test-only-secret-test-only-secret";
});
