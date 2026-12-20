import { DEFAULT_LOCALE, type Locale } from "../../domain/value-objects/locale";
import { toSummary, type ProjectSummary } from "../dtos";
import type { ProjectReader } from "../ports/project.repository";

export class ListProjects {
  constructor(private readonly projects: ProjectReader) {}

  async execute({ locale = DEFAULT_LOCALE }: { locale?: Locale } = {}): Promise<ProjectSummary[]> {
    const projects = await this.projects.list({ publishedOnly: true });
    return projects.map((p) => toSummary(p, locale));
  }
}
