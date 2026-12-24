import type { MetadataRoute } from "next";
import { getPortfolio } from "@/container";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/shared/config/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const projects = await getPortfolio().listProjects.execute();
  const paths = ["", ...projects.map((p) => `/projects/${p.slug}`)];
  const url = (locale: string, path: string) =>
    `${base}${locale === routing.defaultLocale ? "" : `/${locale}`}${path}` || base;

  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: url(locale, path),
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, url(l, path)])),
      },
    })),
  );
}
