"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { PlaceholderTile } from "@/components/ui/placeholder-tile";

export type ProjectThumb = {
  slug: string;
  title: string;
  imageUrl: string | null;
  /** Main technologies, shown on the tile while the project has no image. */
  tags: string[];
  /** One line under the title, for example "2 repositories · Case study". */
  meta: string;
  panel: ReactNode;
};

export function ProjectThumbList({ label, items }: { label: string; items: ProjectThumb[] }) {
  const [selected, setSelected] = useState(items[0]?.slug);

  return (
    <>
      <ul aria-label={label} className="border-line flex overflow-x-auto border-b">
        {items.map((item, index) => {
          const active = item.slug === selected;
          return (
            <li key={item.slug} className="border-line flex w-48 shrink-0 border-r md:flex-1">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(item.slug)}
                className={cn(
                  "group hover:bg-raised flex w-full cursor-pointer flex-col gap-2 p-3 text-left transition-colors focus-visible:-outline-offset-2",
                  active && "bg-raised",
                )}
              >
                <span
                  className={cn(
                    "relative block aspect-video w-full overflow-hidden transition-all",
                    !active && "opacity-60 grayscale group-hover:opacity-100",
                  )}
                >
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt="" fill sizes="240px" className="object-cover" />
                  ) : (
                    <PlaceholderTile number={String(index + 1).padStart(2, "0")} tags={item.tags} />
                  )}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className={cn("text-sm font-medium", !active && "text-muted")}>
                    {item.title}
                  </span>
                  <span className="text-muted font-mono text-[11px] tracking-wide uppercase">
                    {item.meta}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {items.find((item) => item.slug === selected)?.panel ?? items[0]?.panel}
    </>
  );
}
