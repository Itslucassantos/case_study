import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import type { ProjectInput } from "../../domain/entities/project";
import { Slug } from "../../domain/value-objects/slug";
import type { ProjectReader } from "../ports/project.repository";

/** A project with all its locales, drafts included, ready to fill the edit form. */
export class GetProjectForEdit {
  constructor(private readonly projects: ProjectReader) {}

  async execute(slug: string): Promise<Result<ProjectInput, DomainError>> {
    try {
      const project = await this.projects.findBySlug(Slug.create(slug));
      if (project) return ok(project.toInput());
    } catch {
      // a malformed slug cannot match any project
    }
    return err(new DomainError("NOT_FOUND", `Project not found: "${slug}"`));
  }
}
