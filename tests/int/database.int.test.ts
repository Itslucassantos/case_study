import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/shared/db/prisma";

const prisma = createPrismaClient(process.env.TEST_DATABASE_URL ?? "");

describe("database (integration)", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("connects and runs a query", async () => {
    const rows = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    expect(rows[0]?.ok).toBe(1);
  });

  it("persists and reads a user, enforcing unique emails", async () => {
    await prisma.user.create({ data: { email: "a@example.com", passwordHash: "hash" } });
    expect(await prisma.user.count()).toBe(1);
    await expect(
      prisma.user.create({ data: { email: "a@example.com", passwordHash: "other" } }),
    ).rejects.toThrow();
  });
});
