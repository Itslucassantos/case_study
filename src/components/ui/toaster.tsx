"use client";

import { Toaster as Sonner } from "sonner";

/** Where every toast appears. Colors come from the site tokens. */
export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#0d0d0d",
          border: "1px solid var(--line)",
          borderRadius: "1rem",
          color: "var(--fg)",
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
