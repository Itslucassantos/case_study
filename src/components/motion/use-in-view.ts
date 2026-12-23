"use client";

import { useEffect, type RefObject } from "react";

type Callback = () => void;

// One observer for every element on the page.
let observer: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, Callback>();

function shared() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        callbacks.get(entry.target)?.();
        observer?.unobserve(entry.target);
        callbacks.delete(entry.target);
      }
    },
    { threshold: 0.15 },
  );
  return observer;
}

/** Calls `onEnter` once, the first time the element is 15% visible. */
export function useInView(ref: RefObject<Element | null>, onEnter: Callback, enabled = true) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    callbacks.set(element, onEnter);
    shared().observe(element);
    return () => {
      shared().unobserve(element);
      callbacks.delete(element);
    };
  }, [ref, onEnter, enabled]);
}
