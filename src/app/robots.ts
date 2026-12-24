import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/shared/config/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/pt/admin", "/api/", "/login", "/pt/login"],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
