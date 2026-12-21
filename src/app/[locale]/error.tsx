"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("States");

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-medium tracking-tight">{t("errorTitle")}</h1>
      <p className="text-muted text-sm">{t("errorText")}</p>
      <Button onClick={reset}>{t("retry")}</Button>
    </main>
  );
}
