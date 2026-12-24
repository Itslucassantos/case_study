import type { Project, ProjectInput } from "../domain/entities/project";
import type { CaseStudyContent } from "../domain/entities/case-study";
import type { Locale } from "../domain/value-objects/locale";
import type { LinkKind } from "../domain/value-objects/project-link";
import type { VideoProvider } from "../domain/value-objects/video-link";

export type CreateProjectInput = Omit<ProjectInput, "id" | "slug"> & {
  /** Derived from the English title when omitted. */
  slug?: string;
};

export type LinkView = { kind: LinkKind; url: string; repositoryName: string | null };

export type ProjectSummary = {
  slug: string;
  title: string;
  description: string;
  thumbUrl: string | null;
  coverUrl: string | null;
  featured: boolean;
  links: LinkView[];
};

export type ProjectDetails = ProjectSummary & {
  features: string[];
  techStack: { name: string; howItWasUsed: string }[];
  images: { url: string; alt: string }[];
  video: { provider: VideoProvider; embedUrl: string | null; originalUrl: string } | null;
  caseStudy: CaseStudyContent | null;
};

export function toSummary(project: Project, locale: Locale): ProjectSummary {
  const { title, description } = project.translations.resolve(locale);
  return {
    slug: project.slug.value,
    title,
    description,
    thumbUrl: project.thumbUrl,
    coverUrl: project.coverUrl,
    featured: project.featured,
    links: project.links.map(({ kind, url, repositoryName }) => ({ kind, url, repositoryName })),
  };
}

export function toDetails(project: Project, locale: Locale): ProjectDetails {
  const { video, caseStudy } = project;
  return {
    ...toSummary(project, locale),
    features: project.features.map((f) => f.text.resolve(locale)),
    techStack: project.techStack.map((i) => ({
      name: i.name,
      howItWasUsed: i.howItWasUsed.resolve(locale),
    })),
    images: project.images.map((i) => ({ url: i.url, alt: i.alt.resolve(locale) })),
    video: video && {
      provider: video.provider,
      embedUrl: video.embedUrl,
      originalUrl: video.originalUrl,
    },
    caseStudy: caseStudy && { ...caseStudy.content.resolve(locale) },
  };
}
