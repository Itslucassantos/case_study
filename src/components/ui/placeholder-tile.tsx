"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useScrollDepth } from "@/components/motion/use-scroll-depth";
import { cn } from "./cn";

type PlaceholderTileProps = {
  number: string;
  title?: string;
  /** Short mono chips along the bottom edge, for example the main technologies. */
  tags?: string[];
  className?: string;
};

/** How far a layer moves: with the pointer (x, y) and with the page scroll (s), in pixels. */
const depth = (x: number, y: number, s: number) =>
  ({ "--dx": `${x}px`, "--dy": `${y}px`, "--ds": `${s}px` }) as CSSProperties;

/**
 * Stands in for a project image until one is added. A large outlined number, glass chips and a
 * glow sit on separate layers that shift at different speeds with the pointer and the scroll, which
 * gives the tile depth. A shine sweeps across when an ancestor with `group` is hovered.
 */
export function PlaceholderTile({ number, title, tags, className }: PlaceholderTileProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useScrollDepth(ref, !reduced);

  function onMove(event: PointerEvent<HTMLSpanElement>) {
    const element = ref.current;
    if (!element || reduced) return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty(
      "--px",
      (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3),
    );
    element.style.setProperty(
      "--py",
      (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3),
    );
  }

  function onLeave() {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "field flex size-full flex-col justify-between p-3 text-left md:p-4",
        className,
      )}
    >
      <span
        style={depth(-22, -16, 20)}
        className="depth pointer-events-none absolute -inset-1/4 -z-10 bg-[radial-gradient(circle_at_50%_50%,var(--field-beam),transparent_55%)] opacity-60"
      />

      <span
        style={depth(12, 5, -12)}
        className="depth ease-out-expo block origin-top-left text-5xl leading-none font-semibold tracking-tighter text-transparent [-webkit-text-stroke:1px_var(--fg)] group-hover:scale-105 group-hover:text-(--fg)/10"
      >
        {number}
      </span>

      {tags && tags.length > 0 && (
        <span
          style={depth(-5, -3, -6)}
          className="depth flex max-h-6 flex-wrap gap-1.5 overflow-hidden"
        >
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
