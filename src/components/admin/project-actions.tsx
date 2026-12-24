"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { SmallButton } from "./fields";

export function DeleteProjectButton({ slug, title }: { slug: string; title: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();

  function remove() {
    start(async () => {
      const response = await fetch(`/api/v1/projects/${slug}`, { method: "DELETE" }).catch(
        () => null,
      );
      dialog.current?.close();
      if (!response?.ok) {
        toast.error(t("deleteError"), { description: t("deleteErrorDescription") });
        return;
      }
      toast.success(t("deleted"), { description: t("deletedDescription") });
      start(() => router.refresh()); // keeps the spinner until the list updates
    });
  }

  return (
    <>
      <SmallButton
        className="text-muted border-transparent"
        loading={pending}
        onClick={() => dialog.current?.showModal()}
      >
        {t("delete")}
      </SmallButton>
      <ConfirmDialog
        ref={dialog}
        title={t("confirmDeleteTitle")}
        description={t("confirmDeleteDescription", { title })}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        loading={pending}
        onConfirm={remove}
      />
    </>
  );
}

export function LogoutButton() {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <SmallButton
      loading={busy}
      onClick={async () => {
        setBusy(true);
        const response = await fetch("/api/v1/auth/logout", { method: "POST" }).catch(() => null);
        if (!response?.ok) {
          toast.error(t("logoutError"), { description: t("logoutErrorDescription") });
          setBusy(false);
          return;
        }
        toast.success(t("loggedOut"), { description: t("loggedOutDescription") });
        router.replace("/login");
        router.refresh();
      }}
    >
      {t("logout")}
    </SmallButton>
  );
}
