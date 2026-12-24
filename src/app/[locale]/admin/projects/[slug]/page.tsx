import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FormHeader } from "@/components/admin/form-header";
import { ProjectForm } from "@/components/admin/project-form";
import { SiteHeader } from "@/components/layout/site-header";
import { getPortfolio } from "@/container";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations("Admin");
  const result = await getPortfolio().getProjectForEdit.execute(slug);
  if (!result.ok) notFound();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <FormHeader
          backLabel={t("backToList")}
          title={t("editTitle")}
          subtitle={`/${slug}`}
          view={
            result.value.published ? { href: `/projects/${slug}`, label: t("view") } : undefined
          }
        />
        <ProjectForm initial={result.value} />
      </main>
    </div>
  );
}
