import type { ProjectRowRepository } from "@/components/ui/project-row";
import type { ProjectSummary } from "@/modules/portfolio/application/dtos";

type RepositoryKind = "REPO" | "REPO_FRONTEND" | "REPO_BACKEND" | "REPO_SHARED";

/** Translator for the "Repository" messages. */
type Translate = (
  key: RepositoryKind | "accessibleLabel",
  values?: Record<string, string>,
) => string;

export function toRepositoryButtons(
  project: Pick<ProjectSummary, "title" | "links">,
  t: Translate,
): ProjectRowRepository[] {
  return project.links
    .filter((link) => link.repositoryName !== null)
    .map((link) => {
      const label = t(link.kind as RepositoryKind);
      return {
        url: link.url,
        label,
        accessibleLabel: t("accessibleLabel", { label, project: project.title }),
      };
    });
}
