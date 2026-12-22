import { cn } from "./cn";

type PlaceholderTileProps = {
  number: string;
  title?: string;
  /** Short mono chips along the bottom edge, for example the main technologies. */
  tags?: string[];
  className?: string;
};

/**
 * Stands in for a project image until one is added. A large outlined number, glass chips and a
 * shine that sweeps across when an ancestor with the `group` class is hovered.
 */
export function PlaceholderTile({ number, title, tags, className }: PlaceholderTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "field flex size-full flex-col justify-between p-3 text-left md:p-4",
        className,
      )}
    >
      <span className="ease-out-expo block origin-top-left text-6xl leading-none font-semibold tracking-tighter text-transparent transition-all duration-700 [-webkit-text-stroke:1px_var(--fg)] group-hover:scale-105 group-hover:text-(--fg)/10">
        {number}
      </span>

      {tags && tags.length > 0 && (
        <span className="flex max-h-6 flex-wrap gap-1.5 overflow-hidden">
          {tags.map((tag) => (
            <span
              key={tag}
              className="border-fg/20 bg-bg/40 shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase backdrop-blur-md"
            >
              {tag}
            </span>
          ))}
        </span>
      )}
      {title && <span className="text-2xl font-semibold tracking-tight">{title}</span>}

      <span className="shine-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/3" />
    </span>
  );
}
