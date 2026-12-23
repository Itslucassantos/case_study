import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import { Slug } from "../../domain/value-objects/slug";
import type { ProjectRepository } from "../ports/project.repository";

export class DeleteProject {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(slug: string): Promise<Result<void, DomainError>> {
    try {
      await this.projects.remove(Slug.create(slug));
      return ok(undefined);
    } catch (error) {
      if (error instanceof DomainError) {
        // A malformed slug cannot match any project.
        return err(
          error.code === "VALIDATION" ? new DomainError("NOT_FOUND", error.message) : error,
        );
      }
      throw error;
    }
  }
}
