"use client";

import { useRef, type ReactNode } from "react";
import { useParallax } from "./use-parallax";

export function Parallax({ children, speed = 0.05 }: { children: ReactNode; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref, speed);
  return (
    <div ref={ref} className="size-full">
      {children}
    </div>
  );
}
