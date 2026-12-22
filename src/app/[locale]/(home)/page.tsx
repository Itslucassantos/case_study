import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/site-header";
import { HeroCarousel } from "@/components/motion/hero-carousel";
import { ScrollMask } from "@/components/motion/scroll-mask";
import { MaskedText } from "@/components/motion/masked-text";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { CvButtons } from "@/components/portfolio/cv-buttons";
import { ProjectCard } from "@/components/portfolio/project-card";
import { ProjectThumbList } from "@/components/portfolio/project-thumb-list";
import { toRepositoryButtons } from "@/components/portfolio/repositories";
import { Button } from "@/components/ui/button";
import { GitHubButton } from "@/components/ui/github-button";
import { arrowRightUpIcon } from "@/components/ui/icons";
import { ProjectRow } from "@/components/ui/project-row";
import { SectionHeader } from "@/components/ui/section-header";
import { getPortfolio } from "@/container";
import { marqueeItems, profile, technologyCount } from "@/content/profile";
import { alternatesFor } from "@/i18n/alternates";
import { parseLocale } from "@/modules/portfolio/domain/value-objects/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternatesFor(await getLocale(), "/") };
}

export default async function HomePage() {
  const locale = parseLocale(await getLocale());
  const t = await getTranslations("Home");
  const header = await getTranslations("Header");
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
        <section className="border-line grid border-b md:grid-cols-12">
          <ScrollMask className="space-y-8 p-8 md:col-span-12 md:p-16">
            <span className="text-muted inline-flex items-center gap-2 font-mono text-xs tracking-widest uppercase">
              <span className="pulse-dot bg-fg size-2 rounded-full" />
              {t("available")}
            </span>
            <h1 className="text-6xl leading-none font-semibold tracking-tighter md:text-8xl">
              <span className="sr-only">{t("heading", { name: profile.name })}. </span>
              <MaskedText>{t("heroTitleA")}</MaskedText>
              <MaskedText className="text-subtle" delayMs={150}>
                {t("heroTitleB")}
              </MaskedText>
            </h1>
            <p className="text-muted max-w-3xl text-lg leading-relaxed">{t("heroText")}</p>
            <div className="flex flex-wrap gap-3">
              <GitHubButton
                href={profile.githubUrl}
                label={header("github")}
                accessibleLabel={header("githubProfile", { name: profile.name })}
              />
              <CvButtons locale={locale} />
            </div>
          </ScrollMask>
          <div className="border-line grid border-t md:col-span-12 md:grid-cols-12">
            <HeroCarousel
              className="min-h-72 md:col-span-9 md:min-h-96"
              labels={{
                cta: t("slideCta"),
                slide: t("slide"),
                previous: t("previousSlide"),
                next: t("nextSlide"),
              }}
              slides={projects.map((project) => ({
                key: project.slug,
                title: project.title,
                description: project.description,
                imageUrl: project.coverUrl ?? project.thumbUrl,
                tech: project.techStack.slice(0, 4).map((item) => item.name),
                href: `/projects/${project.slug}`,
              }))}
            />
            <dl className="border-line grid grid-cols-2 md:col-span-3 md:grid-cols-1 md:grid-rows-2 md:border-l">
              {[
                [t("statProjects"), projects.length],
                [t("statTechnologies"), technologyCount],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border-line hover:bg-raised flex flex-col justify-between border-b p-6 transition-colors last:border-b-0 md:p-8"
                >
                  <dt className="text-muted font-mono text-xs tracking-widest uppercase">
                    {label}
                  </dt>
                  <dd className="text-6xl font-semibold tracking-tighter">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Marquee>
          <ul className="text-muted flex items-center py-4 font-mono text-xs tracking-widest uppercase">
            {marqueeItems.map((item) => (
              <li key={item} className="flex items-center whitespace-nowrap">
                <span className="px-5">{item}</span>
                <span aria-hidden="true" className="text-subtle">
                  ·
                </span>
              </li>
            ))}
          </ul>
        </Marquee>

        {projects.length === 0 ? (
          <div className="p-12 text-center md:p-24">
            <h2 className="text-4xl font-medium tracking-tight">{t("emptyTitle")}</h2>
            <p className="text-muted mt-4 text-sm">{t("emptyText")}</p>
          </div>
        ) : (
          <>
            <ProjectThumbList
              label={t("selectProject")}
              items={projects.map((project) => ({
                slug: project.slug,
                title: project.title,
                imageUrl: project.thumbUrl,
                tags: project.techStack.slice(0, 2).map((item) => item.name),
                meta: [
                  t("thumbRepos", {
                    count: project.links.filter((link) => link.repositoryName).length,
                  }),
                  project.caseStudy ? t("thumbCaseStudy") : null,
                ]
                  .filter(Boolean)
                  .join(" · "),
                panel: (
                  <ProjectCard
                    project={project}
                    repositories={toRepositoryButtons(project, repositoryText)}
                  />
                ),
              }))}
            />

            <section id="work" className="scroll-mt-20">
              <Reveal>
                <SectionHeader eyebrow={t("listEyebrow")} title={t("listTitle")} />
              </Reveal>
              {projects.map((project, index) => (
                <Reveal key={project.slug}>
                  <ProjectRow
                    index={index + 1}
                    title={project.title}
                    description={project.description}
                    href={`/projects/${project.slug}`}
                    imageUrl={project.coverUrl ?? project.thumbUrl}
                    features={project.features}
                    tags={project.techStack.map((item) => item.name)}
                    ctaLabel={t("viewCaseStudy")}
                    repositories={toRepositoryButtons(project, repositoryText)}
                  />
                </Reveal>
              ))}
              <Reveal className="flex justify-center p-12">
                <Button
                  variant="outline"
                  href={profile.githubUrl}
                  icon={arrowRightUpIcon}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("moreOnGitHub")}
                </Button>
              </Reveal>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
