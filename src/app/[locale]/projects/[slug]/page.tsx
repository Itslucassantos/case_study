import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { SiteHeader } from "@/components/layout/site-header";
import { ProjectDetails } from "@/components/portfolio/project-details";
import { alternatesFor } from "@/i18n/alternates";
import { getPortfolio } from "@/container";
import { parseLocale } from "@/modules/portfolio/domain/value-objects/locale";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const locale = parseLocale(await getLocale());
  const result = await getPortfolio().getProjectBySlug.execute({ slug, locale });
  return result.ok ? result.value : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await load((await params).slug);
  if (!project) return {};
  const locale = await getLocale();
  const image = project.coverUrl ?? project.thumbUrl;
  return {
    title: project.title,
    description: project.description,
    alternates: alternatesFor(locale, `/projects/${project.slug}`),
    openGraph: {
      type: "article",
      title: project.title,
      description: project.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = await load((await params).slug);
  if (!project) notFound();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <ProjectDetails project={project} />
      </main>
    </div>
  );
}
