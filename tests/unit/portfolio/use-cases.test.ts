import { beforeEach, describe, expect, it } from "vitest";
import { CreateProject } from "@/modules/portfolio/application/use-cases/create-project";
import { GetProjectBySlug } from "@/modules/portfolio/application/use-cases/get-project-by-slug";
import { ListProjects } from "@/modules/portfolio/application/use-cases/list-projects";
import { InMemoryProjectRepository } from "@/modules/portfolio/infrastructure/in-memory-project.repository";
import { projectInput } from "./project-input";

let repo: InMemoryProjectRepository;
let create: CreateProject;

beforeEach(() => {
  repo = new InMemoryProjectRepository();
  let id = 0;
  create = new CreateProject(repo, () => `id-${++id}`);
});

const add = (slug: string, published = true, order?: number) =>
  create.execute({ ...projectInput(), slug, published, order });

describe("CreateProject", () => {
  it("derives the slug from the English title", async () => {
    const result = await create.execute({ ...projectInput(), slug: undefined });
    expect(result).toEqual({ ok: true, value: { id: "id-1", slug: "demo-project" } });
  });

  it("appends new projects at the end", async () => {
    await add("first", true, 5);
    await add("second");
    const all = await repo.list();
    expect(all.map((p) => p.order)).toEqual([5, 6]);
  });

  it("reports a taken slug and invalid data as errors", async () => {
    await add("taken");
    expect(await add("taken")).toMatchObject({ ok: false, error: { code: "CONFLICT" } });
    expect(await create.execute({ ...projectInput(), features: [] })).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
  });

  it("lets unexpected failures through", async () => {
    repo.add = () => Promise.reject(new Error("database down"));
    await expect(add("any")).rejects.toThrow("database down");
  });
});

describe("ListProjects", () => {
  it("returns published projects in order, in the requested locale", async () => {
    await add("b-second", true, 1);
    await add("a-first", true, 0);
    await add("draft", false);
    const list = await new ListProjects(repo).execute({ locale: "pt" });
    expect(list.map((p) => p.slug)).toEqual(["a-first", "b-second"]);
    expect(list[0]).toMatchObject({ title: "Projeto Demo", links: [{ repositoryName: "demo" }] });
  });
});

describe("GetProjectBySlug", () => {
  it("falls back to English where Portuguese is missing", async () => {
    await add("demo");
    const result = await new GetProjectBySlug(repo).execute({ slug: "demo", locale: "pt" });
    expect(result).toMatchObject({
      ok: true,
      value: {
        features: ["Um", "Two", "Three"],
        techStack: [{ name: "Prisma", howItWasUsed: "ORM" }],
        video: null,
        caseStudy: null,
      },
    });
  });

  it("maps images, video and case study", async () => {
    await create.execute({
      ...projectInput(),
      published: true,
      videoUrl: "https://youtu.be/xyz",
      images: [{ url: "https://img.example.com/a.png", alt: { en: "Screen" } }],
      caseStudy: { en: { context: "c", process: "p", challenges: "d" } },
    });
    const result = await new GetProjectBySlug(repo).execute({ slug: "demo-project" });
    expect(result).toMatchObject({
      ok: true,
      value: {
        images: [{ alt: "Screen" }],
        video: { provider: "youtube" },
        caseStudy: { context: "c", outcome: null },
      },
    });
  });

  it.each(["draft", "missing", "Not A Slug"])("returns NOT_FOUND for %j", async (slug) => {
    await add("draft", false);
    const result = await new GetProjectBySlug(repo).execute({ slug });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });
});
