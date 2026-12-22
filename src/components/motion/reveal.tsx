"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { useInView } from "./use-in-view";
import { useReducedMotion } from "./use-reduced-motion";

type RevealProps = {
  children: ReactNode;
  /** Stagger in milliseconds. */
  delay?: 0 | 100 | 200 | 300 | 500 | 700;
  /** `blur` is the richer variant used on detail pages. */
  variant?: "rise" | "blur";
  className?: string;
};

const delays = {
  0: "",
  100: "delay-100",
  200: "delay-200",
  300: "delay-300",
  500: "delay-500",
  700: "delay-700",
} as const;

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
    if (!element || reduced) return;
    const { top } = element.getBoundingClientRect();
    if (top > window.innerHeight * 0.85) setState("hidden");
  }, [reduced]);

  const show = useCallback(() => setState("shown"), []);
  useInView(ref, show, state === "hidden");

  return (
    <div
      ref={ref}
      className={cn(
        "ease-out-expo transition-[opacity,transform,filter] duration-1000",
        delays[delay],
        state === "hidden" &&
          (variant === "blur" ? "translate-y-8 opacity-0 blur-md" : "translate-y-8 opacity-0"),
        className,
      )}
    >
      {children}
    </div>
  );
}
