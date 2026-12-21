import { getLocale, getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/site-header";
import { ProjectCard } from "@/components/portfolio/project-card";
import { ProjectThumbList } from "@/components/portfolio/project-thumb-list";
import { toRepositoryButtons } from "@/components/portfolio/repositories";
import { Button } from "@/components/ui/button";
import { arrowRightUpIcon } from "@/components/ui/icons";
import { ProjectRow } from "@/components/ui/project-row";
import { SectionHeader } from "@/components/ui/section-header";
import { getPortfolio } from "@/container";
import { profile } from "@/content/profile";
import { parseLocale } from "@/modules/portfolio/domain/value-objects/locale";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = parseLocale(await getLocale());
  const t = await getTranslations("Home");
  const repositoryText = await getTranslations("Repository");
  const { listProjects, getProjectBySlug } = getPortfolio();

  const summaries = await listProjects.execute({ locale });

  const results = await Promise.all(
    summaries.map(({ slug }) => getProjectBySlug.execute({ slug, locale })),
  );

  const projects = results.flatMap((result) => (result.ok ? [result.value] : []));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <h1 className="sr-only">{t("heading", { name: profile.name })}</h1>

        {projects.length === 0 ? (
          <div className="p-12 text-center md:p-24">
            <h2 className="text-4xl font-medium tracking-tight">{t("emptyTitle")}</h2>
            <p className="text-muted mt-4 text-sm">{t("emptyText")}</p>
          </div>
        ) : (
          <>
            <ProjectThumbList
              label={t("selectProject")}
              items={projects.map((project, index) => ({
                slug: project.slug,
                title: project.title,
                imageUrl: project.thumbUrl,
                panel: (
                  <ProjectCard
                    project={project}
                    index={index + 1}
                    repositories={toRepositoryButtons(project, repositoryText)}
                  />
                ),
              }))}
            />

            <section id="work" className="scroll-mt-20">
              <SectionHeader eyebrow={t("listEyebrow")} title={t("listTitle")} />
              {projects.map((project, index) => (
                <ProjectRow
                  key={project.slug}
                  index={index + 1}
                  title={project.title}
                  description={project.description}
                  href={`/projects/${project.slug}`}
                  imageUrl={project.coverUrl ?? project.thumbUrl}
                  repositories={toRepositoryButtons(project, repositoryText)}
                />
              ))}
              <div className="flex justify-center p-12">
                <Button
                  variant="outline"
                  href={profile.githubUrl}
                  icon={arrowRightUpIcon}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("moreOnGitHub")}
                </Button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
