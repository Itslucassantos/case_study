import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ProjectForm } from "@/components/admin/project-form";
import { SiteHeader } from "@/components/layout/site-header";
import { TextLink } from "@/components/ui/text-link";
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
        <div className="border-line bg-band border-b p-8 md:p-12">
          <TextLink href="/admin/projects">{t("backToList")}</TextLink>
          <h1 className="mt-4 text-4xl font-medium tracking-tight">{t("editTitle")}</h1>
        </div>
        <ProjectForm initial={result.value} />
      </main>
    </div>
  );
}
