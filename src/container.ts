import { createPrismaClient } from "@/shared/db/prisma";
import { getEnv } from "@/shared/config/env";

/**
 * Composition root: the only place that builds infrastructure and wires it to the ports.
 * Use cases are added here as they are created (see plan, phases 2-4).
 */
let prisma: ReturnType<typeof createPrismaClient> | undefined;

export function getPrisma() {
  prisma ??= createPrismaClient(getEnv().DATABASE_URL);
  return prisma;
}
