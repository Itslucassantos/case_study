import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import { Project } from "../../domain/entities/project";
import { Slug } from "../../domain/value-objects/slug";
import type { CreateProjectInput } from "../dtos";
import type { ProjectRepository } from "../ports/project.repository";

export class CreateProject {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly newId: () => string,
  ) {}

  async execute(
    input: CreateProjectInput,
  ): Promise<Result<{ id: string; slug: string }, DomainError>> {
    try {
      const slug = input.slug ?? Slug.fromTitle(input.translations.en?.title ?? "").value;
      const order = input.order ?? (await this.nextOrder());
      const project = Project.create({ ...input, id: this.newId(), slug, order });
      // The repository enforces slug uniqueness, so there is no check-then-write race.
      await this.projects.add(project);
      return ok({ id: project.id, slug: project.slug.value });
    } catch (error) {
      if (error instanceof DomainError) return err(error);
      throw error;
    }
  }

  private async nextOrder(): Promise<number> {
    const all = await this.projects.list();
    return all.reduce((next, p) => Math.max(next, p.order + 1), 0);
  }
}
