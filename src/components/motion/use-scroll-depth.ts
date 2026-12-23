"use client";

import { useEffect, type RefObject } from "react";

// One scroll listener, throttled with requestAnimationFrame, for every element on the page.
const elements = new Set<HTMLElement>();
let frame = 0;

function update() {
  frame = 0;
  const middle = window.innerHeight / 2;
  for (const element of elements) {
    const rect = element.getBoundingClientRect();
    // -1 when the element is a screen above the middle of the viewport, 1 a screen below.
    const offset = (rect.top + rect.height / 2 - middle) / window.innerHeight;
    element.style.setProperty("--sy", Math.max(-1, Math.min(1, offset)).toFixed(3));
  }
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(update);
}

/**
 * Sets `--sy` (-1 to 1) on the element: where it sits relative to the middle of the screen.
 * Layers inside it can use the variable to move at different speeds while the page scrolls.
 */
export function useScrollDepth(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    if (elements.size === 0) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }
    elements.add(element);
    onScroll();
    return () => {
      elements.delete(element);
      element.style.removeProperty("--sy");
      if (elements.size === 0) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    };
  }, [ref, enabled]);
}
