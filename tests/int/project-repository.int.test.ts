import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { CreateProject } from "@/modules/portfolio/application/use-cases/create-project";
import { Slug } from "@/modules/portfolio/domain/value-objects/slug";
import { PrismaProjectRepository } from "@/modules/portfolio/infrastructure/prisma-project.repository";
import { createPrismaClient } from "@/shared/db/prisma";
import { projectInput } from "../unit/portfolio/project-input";

const prisma = createPrismaClient(process.env.TEST_DATABASE_URL ?? "");
const repository = new PrismaProjectRepository(prisma);
const create = new CreateProject(repository, () => crypto.randomUUID());

const full = {
  ...projectInput(),
  videoUrl: "https://youtu.be/xyz",
  thumbUrl: "https://img.example.com/thumb.png",
  images: [{ url: "https://img.example.com/a.png", publicId: "a", alt: { en: "Screen" } }],
  caseStudy: { en: { context: "c", process: "p", challenges: "d", outcome: "o" } },
};

describe("PrismaProjectRepository (integration)", () => {
  beforeEach(async () => {
    await prisma.project.deleteMany();
  });

  afterAll(async () => {
    await prisma.project.deleteMany();
    await prisma.$disconnect();
  });

  it("saves and rebuilds the whole aggregate, keeping the order of children", async () => {
    await create.execute(full);
    const project = await repository.findBySlug(Slug.create("demo-project"));

    expect(project?.translations.resolve("pt").title).toBe("Projeto Demo");
    expect(project?.features.map((f) => f.text.resolve("en"))).toEqual(["One", "Two", "Three"]);
    expect(project?.techStack[0]?.name).toBe("Prisma");
    expect(project?.links[0]?.repositoryName).toBe("demo");
    expect(project?.images[0]?.publicId).toBe("a");
    expect(project?.caseStudy?.content.resolve("pt").outcome).toBe("o");
    expect(project?.video?.provider).toBe("youtube");
    expect(project?.thumbUrl).toBe(full.thumbUrl);
  });

  it("returns null for an unknown slug", async () => {
    expect(await repository.findBySlug(Slug.create("missing"))).toBeNull();
  });

  it("lists by order and can leave drafts out", async () => {
    await create.execute({ ...projectInput(), slug: "second", published: true, order: 2 });
    await create.execute({ ...projectInput(), slug: "first", published: true, order: 1 });
    await create.execute({ ...projectInput(), slug: "draft", order: 0 });

    const slugs = async (publishedOnly: boolean) =>
      (await repository.list({ publishedOnly })).map((p) => p.slug.value);
    expect(await slugs(false)).toEqual(["draft", "first", "second"]);
    expect(await slugs(true)).toEqual(["first", "second"]);
  });

  it("reports a taken slug as a conflict", async () => {
    await create.execute(projectInput());
    expect(await create.execute(projectInput())).toMatchObject({
      ok: false,
      error: { code: "CONFLICT" },
    });
  });
});
