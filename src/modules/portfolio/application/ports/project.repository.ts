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
  /** Replaces the stored project that has the same id. Rejects with NOT_FOUND when it is gone. */
  save(project: Project): Promise<void>;
  /** Rejects with NOT_FOUND when the project does not exist. */
  remove(slug: Slug): Promise<void>;
}

export interface ProjectRepository extends ProjectReader, ProjectWriter {}
