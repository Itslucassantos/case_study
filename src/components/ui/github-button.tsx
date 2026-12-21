import { cn } from "./cn";
import { Icon } from "./icon";
import { arrowRightUpIcon, githubIcon } from "./icons";

type GitHubButtonProps = {
  href: string;
  /** Visible text, for example "View on GitHub" or "Front-end". */
  label: string;
  /** Full description for screen readers. It should contain the visible label. */
  accessibleLabel?: string;
  className?: string;
};

export function GitHubButton({ href, label, accessibleLabel, className }: GitHubButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={accessibleLabel}
      className={cn(
        "group/github border-fg hover:bg-invert hover:text-invert-fg inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-widest uppercase transition-colors",
        className,
      )}
    >
      <Icon icon={githubIcon} className="text-base" />
      {label}
      <Icon
        icon={arrowRightUpIcon}
        className="text-base transition-transform group-hover/github:translate-x-0.5 group-hover/github:-translate-y-0.5"
      />
    </a>
  );
}
