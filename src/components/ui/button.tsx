import type { IconProps } from "@iconify/react/offline";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "./cn";
import { Icon } from "./icon";
import { PendingSweep } from "./pending-sweep";
import { ButtonLabel } from "./spinner";

const variants = {
  primary: "rounded-md bg-invert px-6 py-3 text-invert-fg hover:bg-invert/85",
  outline:
    "rounded-full border border-fg px-8 py-3 uppercase tracking-widest hover:bg-invert hover:text-invert-fg",
} as const;

type Look = {
  variant?: keyof typeof variants;
  icon?: IconProps["icon"];
  children: ReactNode;
  /** Shows a spinner instead of the label and blocks clicks. Buttons only, not links. */
  loading?: boolean;
};

type ButtonProps = Look &
  (
    ({ href: string } & ComponentProps<typeof Link>) | ({ href?: never } & ComponentProps<"button">)
  );

/** A link when it has an href, a button otherwise. */
export function Button({
  variant = "primary",
  icon,
  className,
  children,
  loading,
  ...props
}: ButtonProps) {
  const classes = cn(
    "group relative inline-flex cursor-pointer overflow-hidden items-center justify-center gap-2 text-sm font-medium transition-all",
    variants[variant],
    className,
  );
  const content = (
    <>
      {children}
      {icon && (
        <Icon
          icon={icon}
          className={cn(
            "text-lg transition-transform",
            variant === "primary" && "group-hover:translate-y-1",
          )}
        />
      )}
    </>
  );

  if (props.href !== undefined) {
    return (
      <Link {...props} className={classes}>
        {content}
        <PendingSweep />
      </Link>
    );
  }
  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
      className={classes}
    >
      <ButtonLabel loading={loading}>{content}</ButtonLabel>
    </button>
  );
}
