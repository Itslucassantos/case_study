import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/admin/login-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function LoginPage() {
  const t = await getTranslations("Login");
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="p-8 md:p-24">
        <span className="text-muted mb-2 block font-mono text-xs tracking-widest uppercase">
          {t("eyebrow")}
        </span>
        <h1 className="mb-10 text-5xl font-semibold tracking-tighter">{t("title")}</h1>
        <LoginForm />
      </main>
    </div>
  );
}
