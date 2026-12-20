import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { DomainError } from "@/shared/kernel/domain-error";
import type { ProjectRepository } from "../application/ports/project.repository";
import type { Project } from "../domain/entities/project";
import type { Slug } from "../domain/value-objects/slug";
import { projectInclude, toCreateInput, toDomain } from "./mappers";

export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBySlug(slug: Slug) {
    const row = await this.prisma.project.findUnique({
      where: { slug: slug.value },
      include: projectInclude,
    });
    return row && toDomain(row);
  }

  async list({ publishedOnly = false }: { publishedOnly?: boolean } = {}) {
    const found = await this.prisma.project.findMany({
      where: publishedOnly ? { published: true } : undefined,
      orderBy: [{ order: "asc" }, { slug: "asc" }],
      include: projectInclude,
    });
    return found.map(toDomain);
  }

  async add(project: Project) {
    try {
      await this.prisma.project.create({ data: toCreateInput(project) });
    } catch (error) {
      // P2002: unique constraint. The slug is the only one a new project can collide on.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new DomainError("CONFLICT", `Slug already in use: "${project.slug.value}"`);
      }
      throw error;
    }
  }
}
