import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DeleteProjectButton, LogoutButton } from "@/components/admin/project-actions";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { arrowRightUpIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { getPortfolio } from "@/container";
import { cn } from "@/components/ui/cn";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const t = await getTranslations("Admin");
  const projects = await getPortfolio().listAllProjects.execute();
  const published = projects.filter((project) => project.published).length;
  const stats = [
    [t("statTotal"), projects.length],
    [t("published"), published],
    [t("statDrafts"), projects.length - published],
    [t("statCaseStudies"), projects.filter((project) => project.hasCaseStudy).length],
  ] as const;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 md:px-8 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-muted mb-2 block font-mono text-xs tracking-widest uppercase">
              {t("eyebrow")}
            </span>
            <h1 className="text-4xl font-semibold tracking-tighter md:text-5xl">{t("title")}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LogoutButton />
            <Button href="/admin/projects/new" className="rounded-full! py-2.5!">
              {t("newProject")}
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="border-line bg-band rounded-2xl border p-5">
              <dt className="text-muted font-mono text-xs tracking-widest uppercase">{label}</dt>
              <dd className="mt-3 text-4xl font-semibold tracking-tighter tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        {projects.length === 0 ? (
          <p className="border-line text-muted rounded-2xl border border-dashed p-12 text-center text-sm">
            {t("empty")}
          </p>
        ) : (
          <ul className="border-line divide-line bg-band divide-y overflow-hidden rounded-2xl border">
            {projects.map((project, index) => (
              <li
                key={project.slug}
                className="group hover:bg-raised relative flex flex-wrap items-center gap-x-5 gap-y-4 p-4 transition-colors md:px-6 md:py-5"
              >
                <span
                  aria-hidden="true"
                  className="border-line bg-bg text-muted group-hover:border-subtle group-hover:text-fg flex size-11 shrink-0 items-center justify-center rounded-xl border font-mono text-xs transition-colors"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  {/* The title link covers the whole row; the actions sit above it. */}
                  <Link
                    href={`/admin/projects/${project.slug}`}
                    className="text-lg font-medium tracking-tight after:absolute after:inset-0"
                  >
                    {project.title}
                  </Link>
                  <p className="text-muted truncate font-mono text-xs">/{project.slug}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1",
                      project.published ? "border-subtle" : "border-line text-muted border-dashed",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        project.published ? "bg-fg" : "border-muted border",
                      )}
                    />
                    {project.published ? t("published") : t("draft")}
                  </span>
                  <span className="border-line text-muted rounded-full border px-3 py-1">
                    {project.hasCaseStudy ? t("caseStudyYes") : t("caseStudyNo")}
                  </span>
                </div>
                <div className="relative z-10 ml-auto flex items-center justify-end gap-1 md:w-64">
                  {project.published && (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-muted hover:text-fg inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium tracking-widest uppercase transition-colors"
                    >
                      {t("view")}
                      <Icon icon={arrowRightUpIcon} className="text-sm" />
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    href={`/admin/projects/${project.slug}`}
                    className="border-subtle! px-4! py-1.5! text-xs"
                  >
                    {t("edit")}
                  </Button>
                  <DeleteProjectButton slug={project.slug} title={project.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
