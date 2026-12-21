"use client";

import { useTheme } from "next-themes";
import { Icon } from "@/components/ui/icon";
import { moonIcon, sunIcon } from "@/components/ui/icons";

/** Both icons are rendered and CSS picks one, so the server and client markup always match. */
export function ThemeToggle({ label = "Toggle theme" }: { label?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="border-line bg-raised/60 hover:bg-raised inline-flex size-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-colors"
    >
      <Icon icon={moonIcon} className="text-lg dark:hidden" />
      <Icon icon={sunIcon} className="hidden text-lg dark:block" />
    </button>
  );
}
