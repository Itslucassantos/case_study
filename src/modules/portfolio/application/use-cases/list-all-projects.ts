import { DEFAULT_LOCALE } from "../../domain/value-objects/locale";
import type { ProjectReader } from "../ports/project.repository";

export type AdminProjectSummary = {
  slug: string;
  title: string;
  published: boolean;
  order: number;
  hasCaseStudy: boolean;
};

/** Every project, drafts included. For the admin area only. */
export class ListAllProjects {
  constructor(private readonly projects: ProjectReader) {}

  async execute(): Promise<AdminProjectSummary[]> {
    const projects = await this.projects.list();
    return projects.map((p) => ({
      slug: p.slug.value,
      title: p.translations.resolve(DEFAULT_LOCALE).title,
      published: p.published,
      order: p.order,
      hasCaseStudy: p.caseStudy !== null,
    }));
  }
}
