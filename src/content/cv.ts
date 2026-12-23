import { existsSync } from "node:fs";
import path from "node:path";
import { profile } from "@/content/profile";
import type { Locale } from "@/modules/portfolio/domain/value-objects/locale";

/** The CV for a language, or null while the PDF has not been added to `public/cv/`. */
export function findCv(locale: Locale): { href: string; fileName: string } | null {
  const { file } = profile.cv[locale];
  const onDisk = existsSync(path.join(process.cwd(), "public", "cv", file));
  return onDisk ? { href: `/cv/${file}`, fileName: file } : null;
}
