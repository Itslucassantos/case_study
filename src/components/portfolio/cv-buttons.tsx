import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/ui/icon";
import { downloadIcon } from "@/components/ui/icons";
import { findCv } from "@/content/cv";
import { LOCALES, type Locale } from "@/modules/portfolio/domain/value-objects/locale";

/** Download button for the CV in the site language, plus a link to the other language. */
export async function CvButtons({ locale }: { locale: Locale }) {
  const t = await getTranslations("Cv");
  const main = findCv(locale);
  const otherLocale = LOCALES.find((l) => l !== locale) ?? locale;
  const other = findCv(otherLocale);
  if (!main && !other) return null; // hidden until the PDFs are added

  return (
    <div className="flex flex-wrap items-center gap-6">
      {main && (
        <a
          href={main.href}
          download={main.fileName}
          aria-label={t("downloadLabel")}
          className="group bg-invert text-invert-fg hover:bg-invert/85 inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-medium transition-colors"
        >
          {t("download")}
          <Icon
            icon={downloadIcon}
            className="text-lg transition-transform group-hover:translate-y-1"
          />
        </a>
      )}
      {other && (
        <a
          href={other.href}
          download={other.fileName}
          aria-label={t("alsoInLabel")}
          className="border-subtle hover:border-fg border-b pb-0.5 text-sm font-medium transition-colors"
        >
          {t("alsoIn")}
        </a>
      )}
    </div>
  );
}
