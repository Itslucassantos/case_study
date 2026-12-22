import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import { Project, type ProjectInput } from "../../domain/entities/project";
import { Slug } from "../../domain/value-objects/slug";
import type { ProjectRepository } from "../ports/project.repository";

/** Everything but the identity: the slug is part of the public URL, so it never changes. */
export type UpdateProjectInput = Omit<ProjectInput, "id" | "slug">;

const notFound = (slug: string) =>
  err(new DomainError("NOT_FOUND", `Project not found: "${slug}"`));

export class UpdateProject {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(
    slug: string,
    input: UpdateProjectInput,
  ): Promise<Result<{ slug: string }, DomainError>> {
    let parsed: Slug;
    try {
      parsed = Slug.create(slug);
    } catch {
      return notFound(slug); // a malformed slug cannot match any project
    }
    try {
      const current = await this.projects.findBySlug(parsed);
      if (!current) return notFound(slug);
      const project = Project.create({ ...input, id: current.id, slug: current.slug.value });
      await this.projects.save(project);
      return ok({ slug: project.slug.value });
    } catch (error) {
      if (error instanceof DomainError) return err(error);
      throw error;
    }
  }
}
