"use client";

import { useLinkStatus } from "next/link";

/**
 * Put inside a `Link`. While the next page is loading, a band of light sweeps across the link.
 * It only shows when there is a wait (a page that was not prefetched yet), so fast navigations
 * stay quiet.
 */
export function PendingSweep() {
  const { pending } = useLinkStatus();
  return pending ? <span aria-hidden="true" className="link-sweep" /> : null;
}
