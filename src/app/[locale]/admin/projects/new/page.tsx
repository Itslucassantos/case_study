import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProjectForm } from "@/components/admin/project-form";
import { SiteHeader } from "@/components/layout/site-header";
import { TextLink } from "@/components/ui/text-link";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function NewProjectPage() {
  const t = await getTranslations("Admin");
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <div className="border-line bg-band border-b p-8 md:p-12">
          <TextLink href="/admin/projects">{t("backToList")}</TextLink>
          <h1 className="mt-4 text-4xl font-medium tracking-tight">{t("createTitle")}</h1>
        </div>
        <ProjectForm />
      </main>
    </div>
  );
}
