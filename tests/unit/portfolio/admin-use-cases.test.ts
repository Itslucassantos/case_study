import { beforeEach, describe, expect, it } from "vitest";
import { CreateProject } from "@/modules/portfolio/application/use-cases/create-project";
import { DeleteProject } from "@/modules/portfolio/application/use-cases/delete-project";
import { GetProjectForEdit } from "@/modules/portfolio/application/use-cases/get-project-for-edit";
import { ListAllProjects } from "@/modules/portfolio/application/use-cases/list-all-projects";
import { UpdateProject } from "@/modules/portfolio/application/use-cases/update-project";
import { Project } from "@/modules/portfolio/domain/entities/project";
import { InMemoryProjectRepository } from "@/modules/portfolio/infrastructure/in-memory-project.repository";
import { projectInput } from "./project-input";

let repo: InMemoryProjectRepository;
const { id: _id, slug: _slug, ...editable } = projectInput();
void _id;
void _slug;

beforeEach(async () => {
  repo = new InMemoryProjectRepository();
  await new CreateProject(repo, () => "id-1").execute({ ...projectInput(), published: false });
});

describe("Project.toInput", () => {
  it("round-trips through Project.create", () => {
    const original = Project.create({
      ...projectInput(),
      videoUrl: "https://youtu.be/xyz",
      caseStudy: { en: { context: "c", process: "p", challenges: "d" } },
    });
    expect(Project.create(original.toInput()).toInput()).toEqual(original.toInput());
  });
});

describe("UpdateProject", () => {
  it("replaces the content and keeps the id and slug", async () => {
    const result = await new UpdateProject(repo).execute("demo-project", {
      ...editable,
      translations: { en: { title: "Renamed", description: "New" } },
      published: true,
    });
    expect(result).toEqual({ ok: true, value: { slug: "demo-project" } });
    const stored = (await repo.list())[0]!;
    expect(stored.id).toBe("id-1");
    expect(stored.translations.resolve("en").title).toBe("Renamed");
    expect(stored.published).toBe(true);
  });

  it("refuses to publish a project without a repository link", async () => {
    const result = await new UpdateProject(repo).execute("demo-project", {
      ...editable,
      links: [],
      published: true,
    });
    expect(result.ok).toBe(false);
    expect((await repo.list())[0]!.published).toBe(false);
  });

  it("answers NOT_FOUND for an unknown or malformed slug", async () => {
    for (const slug of ["missing", "Not A Slug!"]) {
      const result = await new UpdateProject(repo).execute(slug, editable);
      expect(!result.ok && result.error.code).toBe("NOT_FOUND");
    }
  });
});

describe("DeleteProject", () => {
  it("removes the project", async () => {
    expect((await new DeleteProject(repo).execute("demo-project")).ok).toBe(true);
    expect(await repo.list()).toEqual([]);
  });

  it("answers NOT_FOUND when it does not exist", async () => {
    const result = await new DeleteProject(repo).execute("missing");
    expect(!result.ok && result.error.code).toBe("NOT_FOUND");
  });
});

describe("admin reads", () => {
  it("lists drafts too", async () => {
    expect(await new ListAllProjects(repo).execute()).toEqual([
      {
        slug: "demo-project",
        title: "Demo Project",
        published: false,
        order: 0,
        hasCaseStudy: false,
      },
    ]);
  });

  it("returns every locale for editing, drafts included", async () => {
    const result = await new GetProjectForEdit(repo).execute("demo-project");
    expect(result.ok && result.value.translations.pt?.title).toBe("Projeto Demo");
  });
});
