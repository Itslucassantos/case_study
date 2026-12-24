"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { TextField } from "./fields";

export function LoginForm() {
  const t = useTranslations("Login");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (key: "tooMany" | "error" | "failed") =>
    toast.error(t(key), { description: t(`${key}Description`) });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        toast.success(t("welcome"), { description: t("welcomeDescription") });
        router.replace("/admin/projects");
        router.refresh();
        return; // still busy: the spinner stays until the next page replaces this form
      }
      fail(response.status === 429 ? "tooMany" : response.status === 401 ? "error" : "failed");
    } catch {
      fail("failed");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-6">
      <TextField label={t("email")} type="email" value={email} onChange={setEmail} required />
      <TextField
        label={t("password")}
        type="password"
        value={password}
        onChange={setPassword}
        required
      />
      <Button type="submit" loading={busy}>
        {t("submit")}
      </Button>
    </form>
  );
}
