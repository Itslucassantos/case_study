import { useTranslations } from "next-intl";
import { TextLink } from "@/components/ui/text-link";

export default function NotFound() {
  const t = useTranslations("States");

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-medium tracking-tight">{t("notFoundTitle")}</h1>
      <p className="text-muted text-sm">{t("notFoundText")}</p>
      <TextLink href="/">{t("backHome")}</TextLink>
    </main>
  );
}
