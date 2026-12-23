"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { useInView } from "./use-in-view";
import { useReducedMotion } from "./use-reduced-motion";

type RevealProps = {
  children: ReactNode;
  /** Extra delay in milliseconds, on top of the base delay. Use `stagger(index)` in lists. */
  delay?: number;
  /** `blur` is the richer variant used on detail pages. */
  variant?: "rise" | "blur";
  className?: string;
};

/** Pause between the element entering the screen and the start of its animation. */
const BASE_DELAY_MS = 250;

/**
 * Fades content in when it scrolls into view. The content is visible in the server HTML, and it is
 * hidden only after hydration and only if it starts below the fold, so crawlers and visitors
 * without JavaScript always see everything.
 */
export function Reveal({ children, delay = 0, variant = "rise", className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [state, setState] = useState<"visible" | "hidden" | "shown">("visible");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (reduced) return;
    const { top } = element.getBoundingClientRect();
    if (top > window.innerHeight * 0.85) setState("hidden");
  }, [reduced]);

  // The preference is only known after hydration, so it can arrive after the element was hidden.
  const hidden = state === "hidden" && !reduced;

  const show = useCallback(() => setState("shown"), []);
  useInView(ref, show, hidden);

  return (
    <div
      ref={ref}
      style={hidden ? undefined : { transitionDelay: `${BASE_DELAY_MS + delay}ms` }}
      className={cn(
        "ease-out-expo transition-[opacity,transform,filter]",
        // Hiding happens instantly (the element is off-screen), only showing is animated.
        hidden ? "duration-0" : "duration-1000",
        hidden &&
          (variant === "blur" ? "translate-y-8 opacity-0 blur-md" : "translate-y-8 opacity-0"),
        className,
      )}
    >
      {children}
    </div>
  );
}
