"use client";

import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";

type Item = { id: string; title: string };

/** Dot navigation fixed to the side of the page. It highlights the section being read. */
export function CaseStudyNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const { id } of items) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      aria-label={label}
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col gap-4 xl:flex"
    >
      {items.map(({ id, title }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={title}
          aria-current={active === id ? "true" : undefined}
          title={title}
          className={cn(
            "size-2.5 rounded-full border transition-all",
            active === id ? "border-fg bg-fg scale-125" : "border-subtle hover:border-fg",
          )}
        />
      ))}
    </nav>
  );
}
