import { DomainError } from "@/shared/kernel/domain-error";
import type { ProjectRepository } from "../application/ports/project.repository";
import type { Project } from "../domain/entities/project";
import type { Slug } from "../domain/value-objects/slug";

export class InMemoryProjectRepository implements ProjectRepository {
  private readonly bySlug = new Map<string, Project>();

  async findBySlug(slug: Slug) {
    return this.bySlug.get(slug.value) ?? null;
  }

  async list({ publishedOnly = false }: { publishedOnly?: boolean } = {}) {
    return [...this.bySlug.values()]
      .filter((p) => !publishedOnly || p.published)
      .sort((a, b) => a.order - b.order || a.slug.value.localeCompare(b.slug.value));
  }

  async add(project: Project) {
    if (this.bySlug.has(project.slug.value)) {
      throw new DomainError("CONFLICT", `Slug already in use: "${project.slug.value}"`);
    }
    this.bySlug.set(project.slug.value, project);
  }

  async save(project: Project) {
    if (!this.bySlug.has(project.slug.value)) {
      throw new DomainError("NOT_FOUND", `Project not found: "${project.slug.value}"`);
    }
    this.bySlug.set(project.slug.value, project);
  }

  async remove(slug: Slug) {
    if (!this.bySlug.delete(slug.value)) {
      throw new DomainError("NOT_FOUND", `Project not found: "${slug.value}"`);
    }
  }
}
