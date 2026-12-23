import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/components/ui/cn";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { CheckListItem } from "@/components/ui/check-list-item";
import { GitHubButton } from "@/components/ui/github-button";
import { arrowRightIcon } from "@/components/ui/icons";
import type { ProjectRowRepository } from "@/components/ui/project-row";
import type { ProjectDetails } from "@/modules/portfolio/application/dtos";

const sectionTitle = "mb-4 text-sm font-bold tracking-widest uppercase";

type ProjectCardProps = {
  project: ProjectDetails;
  repositories: ProjectRowRepository[];
};

/** The selected project: name, description, features, tech stack and image. */
export function ProjectCard({ project, repositories }: ProjectCardProps) {
  const t = useTranslations("Home");
  const imageUrl = project.coverUrl ?? project.thumbUrl;

  return (
    <article className="border-line grid border-b md:grid-cols-12">
      <div
        className={cn(
          "space-y-10 p-8 md:p-12",
          imageUrl ? "border-line md:col-span-7 md:border-r" : "md:col-span-12",
        )}
      >
        <div>
          <h2 className="mb-4 text-4xl font-medium tracking-tighter md:text-5xl">
            {project.title}
          </h2>
          <p className="max-w-2xl text-lg leading-relaxed">{project.description}</p>
        </div>

        <Reveal>
          <div>
            <h3 className={sectionTitle}>{t("features")}</h3>
            <ul className="space-y-4">
              {project.features.map((feature) => (
                <CheckListItem key={feature}>{feature}</CheckListItem>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div>
            <h3 className={sectionTitle}>{t("techStack")}</h3>
            <dl className="border-line grid border-t border-l sm:grid-cols-2">
              {project.techStack.map((item) => (
                <div
                  key={item.name}
                  className="border-line hover:bg-raised border-r border-b p-4 transition-colors"
                >
                  <dt className="mb-2 font-mono text-xs tracking-widest uppercase">{item.name}</dt>
                  <dd className="text-muted text-sm leading-relaxed">{item.howItWasUsed}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <Reveal delay={300} className="flex flex-wrap items-center gap-3">
          <Button href={`/projects/${project.slug}`} icon={arrowRightIcon}>
            {t("viewCaseStudy")}
          </Button>
          {repositories.map((repository) => (
            <GitHubButton
              key={repository.url}
              href={repository.url}
              label={repository.label}
              accessibleLabel={repository.accessibleLabel}
            />
          ))}
        </Reveal>
      </div>

      {imageUrl && (
        <div className="bg-band relative min-h-72 md:col-span-5">
          <div className="absolute inset-8">
            <Image
              src={imageUrl}
              alt={project.images[0]?.alt ?? project.title}
              fill
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover grayscale transition-all duration-700 hover:grayscale-0"
            />
          </div>
        </div>
      )}
    </article>
  );
}
