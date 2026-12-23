import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FormHeader } from "@/components/admin/form-header";
import { ProjectForm } from "@/components/admin/project-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function NewProjectPage() {
  const t = await getTranslations("Admin");
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <FormHeader backLabel={t("backToList")} title={t("createTitle")} />
        <ProjectForm />
      </main>
    </div>
  );
}
