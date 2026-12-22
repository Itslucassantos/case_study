import "dotenv/config";
import { createPrismaClient } from "../../src/shared/db/prisma";
import { seedDatabase } from "../../prisma/seed-database";

// Run with tsx by global-setup.ts. Only ever touches the database named in TEST_DATABASE_URL.
const url = process.env.TEST_DATABASE_URL;
if (!url || !/_test(\?|$)/.test(url)) throw new Error("TEST_DATABASE_URL must end in _test");

const prisma = createPrismaClient(url);

async function main() {
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await seedDatabase(prisma, {
    email: process.env.E2E_ADMIN_EMAIL!,
    password: process.env.E2E_ADMIN_PASSWORD!,
  });
  await prisma.project.updateMany({ data: { published: true } });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
