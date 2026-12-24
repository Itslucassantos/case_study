"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";

type Item = { id: string; title: string };

/** Dot navigation fixed to the side of the page. It highlights the section being read. */
export function CaseStudyNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const clicked = useRef(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // A section is being read once its top passes a line 40% down the screen. The last sections
      // may be too short to get there, so near the end of the page the line slides to the bottom.
      const height = window.innerHeight;
      const remaining = document.documentElement.scrollHeight - height - window.scrollY;
      const line = height * 0.4 + Math.max(0, height * 0.6 - remaining);
      const passed = items.filter(({ id }) => {
        const element = document.getElementById(id);
        return element !== null && element.getBoundingClientRect().top < line;
      });
      setActive((passed.at(-1) ?? items[0])?.id);
    };
    const onScroll = () => {
      // A clicked dot stays highlighted until the reader scrolls on their own.
      if (!frame && !clicked.current) frame = requestAnimationFrame(update);
    };
    const release = () => {
      clicked.current = false;
    };
    const releaseEvents = ["wheel", "touchstart", "pointerdown", "keydown"];

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    for (const name of releaseEvents) window.addEventListener(name, release, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      for (const name of releaseEvents) window.removeEventListener(name, release);
      if (frame) cancelAnimationFrame(frame);
    };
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
          onClick={() => {
            clicked.current = true;
            setActive(id);
          }}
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
