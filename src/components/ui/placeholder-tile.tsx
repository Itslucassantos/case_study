import { cn } from "./cn";

export function PlaceholderTile({
  number,
  title,
  className,
}: {
  number: string;
  title?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-grid flex size-full flex-col justify-between bg-stone-200 p-4 text-left md:p-6 dark:bg-neutral-900",
        className,
      )}
    >
      <span className="text-muted font-mono text-xs">{number}</span>
      {title && <span className="text-muted text-2xl font-medium tracking-tight">{title}</span>}
    </span>
  );
}
