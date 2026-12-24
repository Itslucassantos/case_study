"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Content that leaves through a mask while the page scrolls: a soft edge sweeps up through it and
 * the content lifts slightly, so it fades away instead of just scrolling off. The progress goes
 * from 0 (at the top of the page) to 1 (the block has scrolled out). Without JavaScript, or with
 * reduced motion, the content simply stays fully visible.
 */
export function ScrollMask({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = element.offsetHeight * 1.5;
      const progress = Math.max(0, Math.min(1, window.scrollY / distance));
      element.style.setProperty("--mask-progress", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      element.style.removeProperty("--mask-progress");
    };
  }, []);

  return (
    <div ref={ref} className={cn("scroll-mask", className)}>
      {children}
    </div>
  );
}
