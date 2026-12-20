import { DomainError } from "@/shared/kernel/domain-error";
import { err, ok, type Result } from "@/shared/kernel/result";
import { DEFAULT_LOCALE, type Locale } from "../../domain/value-objects/locale";
import { Slug } from "../../domain/value-objects/slug";
import { toDetails, type ProjectDetails } from "../dtos";
import type { ProjectReader } from "../ports/project.repository";

export class GetProjectBySlug {
  constructor(private readonly projects: ProjectReader) {}

  async execute({
    slug,
    locale = DEFAULT_LOCALE,
  }: {
    slug: string;
    locale?: Locale;
  }): Promise<Result<ProjectDetails, DomainError>> {
    const notFound = () => err(new DomainError("NOT_FOUND", `Project not found: "${slug}"`));
    let parsed: Slug;
    try {
      parsed = Slug.create(slug);
    } catch {
      return notFound(); // a malformed slug cannot match any project
    }
    const project = await this.projects.findBySlug(parsed);
    // Drafts are invisible to the public.
    return project?.published ? ok(toDetails(project, locale)) : notFound();
  }
}
