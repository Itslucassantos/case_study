"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/** A cell with a soft radial glow that follows the mouse. The colors come from the theme. */
export function Flashlight({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div ref={ref} onPointerMove={onMove} className={cn("flashlight relative", className)}>
      {children}
    </div>
  );
}
