import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DeleteProjectButton, LogoutButton } from "@/components/admin/project-actions";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getPortfolio } from "@/container";
import { cn } from "@/components/ui/cn";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const t = await getTranslations("Admin");
  const projects = await getPortfolio().listAllProjects.execute();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <div className="border-line bg-band flex flex-wrap items-end justify-between gap-4 border-b p-8 md:p-12">
          <div>
            <span className="text-muted mb-2 block font-mono text-xs tracking-widest uppercase">
              {t("eyebrow")}
            </span>
            <h1 className="text-4xl font-medium tracking-tight">{t("title")}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button href="/admin/projects/new">{t("newProject")}</Button>
            <LogoutButton />
          </div>
        </div>
        {projects.length === 0 ? (
          <p className="text-muted p-12 text-sm">{t("empty")}</p>
        ) : (
          <ul>
            {projects.map((project) => (
              <li
                key={project.slug}
                className="border-line hover:bg-raised flex flex-wrap items-center justify-between gap-4 border-b p-6 transition-colors md:px-12"
              >
                <div>
                  <Link
                    href={`/admin/projects/${project.slug}`}
                    className="text-xl font-medium tracking-tight"
                  >
                    {project.title}
                  </Link>
                  <p className="text-muted mt-1 flex gap-3 font-mono text-xs">
                    <span className={cn(project.published && "text-fg font-bold")}>
                      {project.published ? t("published") : t("draft")}
                    </span>
                    <span>{project.hasCaseStudy ? t("caseStudyYes") : t("caseStudyNo")}</span>
                    <span>/{project.slug}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {project.published && (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="border-subtle border-b text-sm"
                    >
                      {t("view")}
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    href={`/admin/projects/${project.slug}`}
                    className="px-5! py-1.5! text-xs"
                  >
                    {t("edit")}
                  </Button>
                  <DeleteProjectButton slug={project.slug} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
