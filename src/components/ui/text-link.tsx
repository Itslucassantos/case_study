import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "./cn";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "border-subtle text-muted hover:border-fg hover:text-fg border-b pb-0.5 text-sm font-medium transition-colors",
        className,
      )}
    />
  );
}
