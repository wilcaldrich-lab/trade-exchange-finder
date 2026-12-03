"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

let previousPath: string | null = null;

/**
 * Counts a real page view from the browser, after the page loads. The count is
 * sent by JavaScript, so crawlers that only download HTML are never counted.
 * Mounted only on pages that exist, so 404s do not insert. Changing a search
 * filter keeps the same path, so it does not fire again.
 */
export function CountView() {
  const pathname = usePathname();
  useEffect(() => {
    const referrer = previousPath ? `${window.location.origin}${previousPath}` : document.referrer;
    previousPath = pathname;
    void fetch("/api/pv", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: pathname, referrer }),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);
  return null;
}
