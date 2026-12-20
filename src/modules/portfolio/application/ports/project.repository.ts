import type { Project } from "../../domain/entities/project";
import type { Slug } from "../../domain/value-objects/slug";

export interface ProjectReader {
  findBySlug(slug: Slug): Promise<Project | null>;
  /** Sorted by `order`, then slug. */
  list(filter?: { publishedOnly?: boolean }): Promise<Project[]>;
}

export interface ProjectWriter {
  /** Rejects with a CONFLICT DomainError when the slug is taken. */
  add(project: Project): Promise<void>;
}

export interface ProjectRepository extends ProjectReader, ProjectWriter {}
