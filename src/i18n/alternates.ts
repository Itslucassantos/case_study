import type { Metadata } from "next";
import { routing } from "./routing";

/** Canonical URL and `hreflang` links of a page, given its path without the language prefix. */
export function alternatesFor(locale: string, path: string): Metadata["alternates"] {
  const prefixed = (l: string) =>
    l === routing.defaultLocale ? path || "/" : `/${l}${path === "/" ? "" : path}`;
  return {
    canonical: prefixed(locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, prefixed(l)])),
      "x-default": prefixed(routing.defaultLocale),
    },
  };
}
