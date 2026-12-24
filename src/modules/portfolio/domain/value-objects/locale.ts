import { invalid } from "../errors";

export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function parseLocale(value: string): Locale {
  const locale = LOCALES.find((l) => l === value);
  if (!locale) throw invalid(`Unsupported locale: "${value}"`);
  return locale;
}
