"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { readUtmFromSearch } from "@/lib/utm";

let previousPath: string | null = null;

/**
 * Counts a real page view from the browser, after the page loads. The count is
 * sent by JavaScript, so crawlers that only download HTML are never counted.
 * Mounted only on pages that exist, so 404s do not insert. Changing a search
 * filter keeps the same path, so it does not fire again.
 *
 * The path itself stays bare (the server rejects query strings). utm_source and
 * utm_campaign are sent separately so badge links (utm_source=badge) can be counted.
 */
export function CountView() {
  const pathname = usePathname();
  useEffect(() => {
    const referrer = previousPath ? `${window.location.origin}${previousPath}` : document.referrer;
    previousPath = pathname;
    const { utmSource, utmCampaign } = readUtmFromSearch(window.location.search);
    void fetch("/api/pv", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer,
        utm_source: utmSource || undefined,
        utm_campaign: utmCampaign || undefined,
      }),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);
  return null;
}
