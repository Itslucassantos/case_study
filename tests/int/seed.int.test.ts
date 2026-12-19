import { compare } from "bcryptjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/shared/db/prisma";
import { seedDatabase } from "../../prisma/seed-database";

const prisma = createPrismaClient(process.env.TEST_DATABASE_URL ?? "");
const admin = { email: "owner@example.com", password: "a-test-password" };

describe("seed (integration)", () => {
  beforeAll(async () => {
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
    await seedDatabase(prisma, admin);
  });

  afterAll(async () => {
    await prisma.project.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it("creates the admin with a hashed password", async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { email: admin.email } });
    expect(await compare(admin.password, user.passwordHash)).toBe(true);
  });

  it("creates 6 bilingual drafts, each with 3 features and a GitHub link", async () => {
    const projects = await prisma.project.findMany({
      include: {
        translations: true,
        links: true,
        features: { include: { translations: true } },
        techStack: { include: { translations: true } },
      },
    });

    expect(projects).toHaveLength(6);
    for (const project of projects) {
      expect(project.published).toBe(false);
      expect(project.translations).toHaveLength(2);
      expect(project.features).toHaveLength(3);
      expect(project.links.length).toBeGreaterThan(0);
      for (const child of [...project.features, ...project.techStack]) {
        expect(child.translations).toHaveLength(2);
      }
    }
    expect(projects.filter((p) => p.videoUrl)).toHaveLength(2);
  });

  it("can run again without duplicating or overwriting", async () => {
    await prisma.project.update({ where: { slug: "app-tasks" }, data: { published: true } });
    await seedDatabase(prisma, admin);

    expect(await prisma.project.count()).toBe(6);
    expect(await prisma.user.count()).toBe(1);
    const edited = await prisma.project.findUniqueOrThrow({ where: { slug: "app-tasks" } });
    expect(edited.published).toBe(true);
  });
});
