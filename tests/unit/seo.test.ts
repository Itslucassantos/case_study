import { describe, expect, it } from "vitest";
import { alternatesFor } from "@/i18n/alternates";
import { getSiteUrl } from "@/shared/config/site-url";

describe("getSiteUrl", () => {
  it("prefers the configured URL, then Vercel, then localhost", () => {
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://me.dev/", VERCEL_URL: "x.vercel.app" }),
    ).toBe("https://me.dev");
    expect(getSiteUrl({ VERCEL_URL: "x.vercel.app" })).toBe("https://x.vercel.app");
    expect(getSiteUrl({})).toBe("http://localhost:3000");
  });
});

describe("alternatesFor", () => {
  it("keeps English unprefixed and prefixes Portuguese", () => {
    expect(alternatesFor("en", "/projects/a")).toEqual({
      canonical: "/projects/a",
      languages: { en: "/projects/a", pt: "/pt/projects/a", "x-default": "/projects/a" },
    });
    expect(alternatesFor("pt", "/")?.canonical).toBe("/pt");
    expect(alternatesFor("en", "/")?.canonical).toBe("/");
  });
});
