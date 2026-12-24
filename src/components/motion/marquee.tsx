import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/** Two copies of the content scrolling left in a seamless loop, with faded edges. */
export function Marquee({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("marquee-mask bg-band border-line flex overflow-hidden border-y", className)}
    >
      <div className="marquee-track flex shrink-0 items-center">{children}</div>
      <div className="marquee-track flex shrink-0 items-center" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
