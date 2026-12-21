"use client";

import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/components/ui/cn";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("Header");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="border-line flex rounded-full border p-0.5">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          hrefLang={locale}
          aria-current={locale === current ? "true" : undefined}
          className={cn(
            "rounded-full px-3 py-1.5 font-mono text-xs uppercase transition-colors",
            locale === current ? "bg-invert text-invert-fg" : "text-muted hover:text-fg",
          )}
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
