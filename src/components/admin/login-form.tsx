"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { TextField } from "./fields";

export function LoginForm() {
  const t = useTranslations("Login");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        router.replace("/admin/projects");
        router.refresh();
        return;
      }
      setError(
        response.status === 429 ? t("tooMany") : response.status === 401 ? t("error") : t("failed"),
      );
    } catch {
      setError(t("failed"));
    } finally {
      setBusy(false);
    }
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
      {error && (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {t("submit")}
      </Button>
    </form>
  );
}
