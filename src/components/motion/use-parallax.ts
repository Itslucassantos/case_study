"use client";

import { useEffect, type RefObject } from "react";

type Item = { element: HTMLElement; speed: number };

// One scroll listener, throttled with requestAnimationFrame, drives every parallax element.
const items = new Set<Item>();
let frame = 0;

function update() {
  frame = 0;
  for (const { element, speed } of items) {
    element.style.transform = `translate3d(0, ${window.scrollY * speed}px, 0)`;
  }
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(update);
}

/** Moves the element at `scrollY × speed` (use 0.03 to 0.1). Does nothing with reduced motion. */
export function useParallax(ref: RefObject<HTMLElement | null>, speed: number) {
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const item = { element, speed };
    if (items.size === 0) window.addEventListener("scroll", onScroll, { passive: true });
    items.add(item);
    element.style.willChange = "transform";
    onScroll();
    return () => {
      items.delete(item);
      element.style.willChange = "";
      element.style.transform = "";
      if (items.size === 0) window.removeEventListener("scroll", onScroll);
    };
  }, [ref, speed]);
}
