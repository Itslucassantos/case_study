import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { cn } from "@/components/ui/cn";
import { Button } from "@/components/ui/button";
import { CheckListItem } from "@/components/ui/check-list-item";
import { GitHubButton } from "@/components/ui/github-button";
import { arrowRightUpIcon } from "@/components/ui/icons";
import type { ProjectDetails as ProjectDetailsDto } from "@/modules/portfolio/application/dtos";
import { Reveal } from "@/components/motion/reveal";
import { stagger } from "@/components/motion/stagger";
import { Parallax } from "@/components/motion/parallax";
import { CaseStudy } from "./case-study";
import { toRepositoryButtons } from "./repositories";
import { VideoEmbed } from "./video-embed";

const sectionTitle = "mb-4 text-sm font-bold tracking-widest uppercase";

/** The project page: header, source code, features, stack, media and the case study. */
export async function ProjectDetails({ project }: { project: ProjectDetailsDto }) {
  const t = await getTranslations("Project");
  const repositoryText = await getTranslations("Repository");
  const repositories = project.links.filter((link) => link.repositoryName !== null);
  const buttons = toRepositoryButtons(project, repositoryText);
  const imageUrl = project.coverUrl ?? project.thumbUrl;
  const video = project.video;

  return (
    <article>
      <header className="border-line border-b p-8 md:p-12">
        <Button variant="outline" href="/#work" className="mb-10 px-5! py-2! text-xs">
          {t("back")}
        </Button>
        <h1 className="mb-6 text-5xl font-semibold tracking-tighter md:text-7xl">
          {project.title}
        </h1>
        <p className="max-w-3xl text-lg leading-relaxed md:text-2xl">{project.description}</p>
        {video && (
          <a
            href={video.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-subtle hover:border-fg mt-6 inline-flex items-center gap-2 border-b text-sm transition-colors"
          >
            {t("watchDemo")}
          </a>
        )}
      </header>

      <section aria-labelledby="source-code" className="border-line border-b">
        <h2
          id="source-code"
          className="border-line bg-band text-muted border-b px-8 py-4 font-mono text-xs tracking-widest uppercase md:px-12"
        >
          {t("sourceCode")}
        </h2>
        <ul className="grid md:grid-cols-3">
          {repositories.map((repository, index) => (
            <li
              key={repository.url}
              className="border-line border-b p-8 last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0"
            >
              <Reveal delay={stagger(index)} className="flex flex-col gap-4">
                <span className="font-mono text-sm break-all">{repository.repositoryName}</span>
                <span className="text-muted text-sm">{t("repositoryRole")}</span>
                <GitHubButton
                  href={repository.url}
                  label={buttons[index]?.label ?? ""}
                  accessibleLabel={buttons[index]?.accessibleLabel}
                  className="self-start"
                />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <div className="border-line grid border-b md:grid-cols-12">
        <div
          className={cn(
            "space-y-10 p-8 md:p-12",
            imageUrl ? "border-line md:col-span-7 md:border-r" : "md:col-span-12",
          )}
        >
          <Reveal>
            <section>
              <h2 className={sectionTitle}>{t("features")}</h2>
              <ul className="space-y-4">
                {project.features.map((feature) => (
                  <CheckListItem key={feature}>{feature}</CheckListItem>
                ))}
              </ul>
            </section>
          </Reveal>
          <Reveal delay={150}>
            <section>
              <h2 className={sectionTitle}>{t("techStack")}</h2>
              <dl className="border-line grid border-t border-l sm:grid-cols-2">
                {project.techStack.map((item) => (
                  <div
                    key={item.name}
                    className="border-line hover:bg-raised border-r border-b p-4 transition-colors"
                  >
                    <dt className="mb-2 font-mono text-xs tracking-widest uppercase">
                      {item.name}
                    </dt>
                    <dd className="text-muted text-sm leading-relaxed">{item.howItWasUsed}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </Reveal>
        </div>
        {imageUrl && (
          <div className="bg-band relative min-h-72 md:col-span-5">
            <div className="absolute inset-8 overflow-hidden">
              <div className="absolute inset-x-0 -top-8 -bottom-8">
                <Parallax speed={0.03}>
                  <div className="relative size-full">
                    <Image
                      src={imageUrl}
                      alt={project.images[0]?.alt ?? t("imageAlt", { project: project.title })}
                      fill
                      priority
                      sizes="(min-width: 768px) 42vw, 100vw"
                      className="object-cover grayscale transition-all duration-700 hover:grayscale-0"
                    />
                  </div>
                </Parallax>
              </div>
            </div>
          </div>
        )}
      </div>

      {video && (
        <Reveal>
          <section
            aria-labelledby="video"
            className="border-line grid gap-8 border-b p-8 md:grid-cols-12 md:p-12"
          >
            <h2 id="video" className="text-3xl font-medium tracking-tight md:col-span-4">
              {t("video")}
            </h2>
            <div className="md:col-span-8">
              {video.embedUrl ? (
                <VideoEmbed
                  embedUrl={video.embedUrl}
                  title={t("videoTitle", { project: project.title })}
                  playLabel={t("playVideo")}
                  posterUrl={imageUrl}
                />
              ) : (
                <Button
                  variant="outline"
                  href={video.originalUrl}
                  icon={arrowRightUpIcon}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("watchDemo")}
                </Button>
              )}
            </div>
          </section>
        </Reveal>
      )}

      {project.images.length > 0 && (
        <Reveal>
          <section aria-labelledby="gallery" className="border-line border-b p-8 md:p-12">
            <h2 id="gallery" className={sectionTitle}>
              {t("gallery")}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {project.images.map((image) => (
                <li
                  key={image.url}
                  className="border-line relative aspect-video overflow-hidden border"
                >
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 640px) 45vw, 100vw"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}

      <div className="border-line bg-band text-muted border-b px-8 py-4 font-mono text-xs tracking-widest uppercase md:px-12">
        {t("caseStudy")}
      </div>
      {project.caseStudy ? (
        <CaseStudy
          content={project.caseStudy}
          labels={{
            navLabel: t("caseStudyNav"),
            context: t("context"),
            process: t("process"),
            challenges: t("challenges"),
            outcome: t("outcome"),
          }}
        />
      ) : (
        <p className="text-muted p-8 text-sm md:p-12">{t("noCaseStudy")}</p>
      )}
    </article>
  );
}
