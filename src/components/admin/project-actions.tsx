"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { SmallButton } from "./fields";

export function DeleteProjectButton({ slug }: { slug: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <SmallButton
      disabled={pending}
      onClick={() => {
        if (!window.confirm(t("confirmDelete"))) return;
        start(async () => {
          await fetch(`/api/v1/projects/${slug}`, { method: "DELETE" });
          router.refresh();
        });
      }}
    >
      {t("delete")}
    </SmallButton>
  );
}

export function LogoutButton() {
  const t = useTranslations("Admin");
  const router = useRouter();
  return (
    <SmallButton
      onClick={async () => {
        await fetch("/api/v1/auth/logout", { method: "POST" });
        router.replace("/login");
        router.refresh();
      }}
    >
      {t("logout")}
    </SmallButton>
  );
}
