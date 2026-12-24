import { describe, expect, it } from "vitest";
import { getEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  SESSION_SECRET: "x".repeat(32),
} as unknown as NodeJS.ProcessEnv;

describe("getEnv", () => {
  it("accepts a valid environment", () => {
    expect(getEnv(valid).DATABASE_URL).toContain("postgresql://");
  });

  it("rejects a short session secret", () => {
    expect(() => getEnv({ ...valid, SESSION_SECRET: "short" })).toThrow(/Invalid environment/);
  });

  it("rejects a missing database url", () => {
    expect(() =>
      getEnv({ SESSION_SECRET: "x".repeat(32) } as unknown as NodeJS.ProcessEnv),
    ).toThrow();
  });
});
