import "dotenv/config";
import { z } from "zod";
import { createPrismaClient } from "../src/shared/db/prisma";
import { seedDatabase } from "./seed-database";

const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    ADMIN_EMAIL: z.email(),
    ADMIN_PASSWORD: z.string().min(8),
  })
  .parse(process.env);

const prisma = createPrismaClient(env.DATABASE_URL);

async function main() {
  await seedDatabase(prisma, { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
  console.log(`Seeded: ${await prisma.project.count()} projects.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
