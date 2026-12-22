import type { Prisma } from "@/generated/prisma/client";
import { Project } from "../domain/entities/project";
import type { Locale } from "../domain/value-objects/locale";

const byOrder = { orderBy: { order: "asc" } } as const;

/** Everything needed to rebuild the aggregate. */
export const projectInclude = {
  translations: true,
  links: byOrder,
  features: { ...byOrder, include: { translations: true } },
  techStack: { ...byOrder, include: { translations: true } },
  images: { ...byOrder, include: { translations: true } },
  caseStudy: { include: { translations: true } },
} satisfies Prisma.ProjectInclude;

export type ProjectRow = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

/** Turns translation rows into `{ en: ..., pt: ... }`. */
function byLocale<R extends { locale: Locale }, T>(rows: R[], pick: (row: R) => T) {
  return Object.fromEntries(rows.map((r) => [r.locale, pick(r)])) as Partial<Record<Locale, T>>;
}

export function toDomain(row: ProjectRow): Project {
  return Project.create({
    id: row.id,
    slug: row.slug,
    translations: byLocale(row.translations, ({ title, description }) => ({ title, description })),
    features: row.features.map((f) => ({ text: byLocale(f.translations, (t) => t.text) })),
    techStack: row.techStack.map((i) => ({
      name: i.name,
      howItWasUsed: byLocale(i.translations, (t) => t.howItWasUsed),
    })),
    links: row.links.map(({ kind, url }) => ({ kind, url })),
    images: row.images.map((i) => ({
      url: i.url,
      publicId: i.publicId,
      alt: byLocale(i.translations, (t) => t.alt),
    })),
    caseStudy:
      row.caseStudy && row.caseStudy.translations.length > 0
        ? byLocale(row.caseStudy.translations, ({ context, process, challenges, outcome }) => ({
            context,
            process,
            challenges,
            outcome,
          }))
        : null,
    thumbUrl: row.thumbUrl,
    coverUrl: row.coverUrl,
    videoUrl: row.videoUrl,
    featured: row.featured,
    published: row.published,
    order: row.order,
  });
}

/** One translation row per locale present in the value. */
function rows<T, R>(record: Partial<Record<Locale, T>>, map: (value: T) => R) {
  return (Object.entries(record) as [Locale, T][]).map(([locale, value]) => ({
    locale,
    ...map(value),
  }));
}

export function toCreateInput(project: Project): Prisma.ProjectCreateInput {
  return {
    id: project.id,
    slug: project.slug.value,
    thumbUrl: project.thumbUrl,
    coverUrl: project.coverUrl,
    videoUrl: project.video?.originalUrl ?? null,
    featured: project.featured,
    published: project.published,
    order: project.order,
    translations: { create: rows(project.translations.toRecord(), (text) => text) },
    links: { create: project.links.map(({ kind, url }, order) => ({ kind, url, order })) },
    features: {
      create: project.features.map((f, order) => ({
        order,
        translations: { create: rows(f.text.toRecord(), (text) => ({ text })) },
      })),
    },
    techStack: {
      create: project.techStack.map((i, order) => ({
        name: i.name,
        order,
        translations: {
          create: rows(i.howItWasUsed.toRecord(), (howItWasUsed) => ({ howItWasUsed })),
        },
      })),
    },
    images: {
      create: project.images.map((i, order) => ({
        url: i.url,
        publicId: i.publicId,
        order,
        translations: { create: rows(i.alt.toRecord(), (alt) => ({ alt })) },
      })),
    },
    caseStudy: project.caseStudy
      ? {
          create: {
            translations: { create: rows(project.caseStudy.content.toRecord(), (c) => c) },
          },
        }
      : undefined,
  };
}

/** Scalar fields and nested rows to write when replacing a stored project's content. */
export function toUpdateInput(project: Project): Prisma.ProjectUpdateInput {
  const data: Prisma.ProjectCreateInput = toCreateInput(project);
  delete (data as Partial<Prisma.ProjectCreateInput>).id;
  delete (data as Partial<Prisma.ProjectCreateInput>).slug;
  return data;
}
