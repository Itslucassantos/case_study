import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { DomainError } from "@/shared/kernel/domain-error";
import type { ProjectRepository } from "../application/ports/project.repository";
import type { Project } from "../domain/entities/project";
import type { Slug } from "../domain/value-objects/slug";
import { projectInclude, toCreateInput, toDomain, toUpdateInput } from "./mappers";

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

  async save(project: Project) {
    const where = { id: project.id };
    // The children are rewritten as a whole, in one transaction, so a failure leaves the old content.
    try {
      await this.prisma.$transaction([
        this.prisma.projectTranslation.deleteMany({ where: { projectId: project.id } }),
        this.prisma.projectLink.deleteMany({ where: { projectId: project.id } }),
        this.prisma.feature.deleteMany({ where: { projectId: project.id } }),
        this.prisma.techStackItem.deleteMany({ where: { projectId: project.id } }),
        this.prisma.projectImage.deleteMany({ where: { projectId: project.id } }),
        this.prisma.caseStudy.deleteMany({ where: { projectId: project.id } }),
        this.prisma.project.update({ where, data: toUpdateInput(project) }),
      ]);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        throw new DomainError("NOT_FOUND", `Project not found: "${project.slug.value}"`);
      }
      throw error;
    }
  }

  async remove(slug: Slug) {
    const { count } = await this.prisma.project.deleteMany({ where: { slug: slug.value } });
    if (count === 0) throw new DomainError("NOT_FOUND", `Project not found: "${slug.value}"`);
  }
}
