import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Icon } from "@/components/ui/icon";
import { atomIcon, githubIcon } from "@/components/ui/icons";
import { profile } from "@/content/profile";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

const navLink = "hover:text-muted text-xs font-medium tracking-widest uppercase transition-colors";

export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="border-line bg-bg sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 md:grid md:grid-cols-3 md:px-6">
      <nav className="order-2 flex items-center gap-6 md:order-none">
        <Link href="/#work" className={navLink}>
          {t("work")}
        </Link>
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("githubProfile", { name: profile.name })}
          className={`${navLink} inline-flex items-center gap-2`}
        >
          <Icon icon={githubIcon} className="text-base" />
          {t("github")}
        </a>
      </nav>
      <Link href="/" className="group flex items-center gap-2 md:justify-self-center">
        <Icon
          icon={atomIcon}
          className="text-xl transition-transform duration-700 group-hover:rotate-180"
        />
        <span className="text-lg font-bold tracking-tighter uppercase">{profile.name}</span>
      </Link>
      <div className="flex items-center gap-3 md:justify-self-end">
        <LanguageSwitcher />
        <ThemeToggle label={t("toggleTheme")} />
      </div>
    </header>
  );
}
