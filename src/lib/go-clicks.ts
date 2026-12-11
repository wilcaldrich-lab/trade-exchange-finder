import { isLikelyBot } from "@/lib/bots";

/** Hosts whose pages link to /go/. A real sponsor click comes from one of our own pages. */
const OWN_HOSTS = new Set(["barterexchanges.org", "www.barterexchanges.org"]);

function isOwnHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (OWN_HOSTS.has(host)) return true;
  // Local development and `next start` on a developer machine.
  return host === "localhost" || host === "127.0.0.1";
}

/** True when the Referer header names a page on this site. Missing or foreign referrers are not clicks from our pages. */
export function referrerIsOwnSite(referer: string | null): boolean {
  if (!referer) return false;
  try {
    const url = new URL(referer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    return isOwnHost(url.hostname);
  } catch {
    return false;
  }
}

function isPrefetch(headers: { get(name: string): string | null }): boolean {
  const purpose = `${headers.get("purpose") || ""} ${headers.get("sec-purpose") || ""} ${headers.get("x-purpose") || ""} ${headers.get("x-moz") || ""}`.toLowerCase();
  return purpose.includes("prefetch") || purpose.includes("preview") || headers.get("next-router-prefetch") === "1";
}

/**
 * Counts a /go/ request as a sponsor click only when it looks like a person following a link on
 * our own pages: a GET, not a prefetch, not a known bot or script, and a Referer on this site.
 * Automated sweeps and off-site probes usually send no Referer or a foreign one.
 * The redirect itself does not depend on this.
 */
export function shouldLogSponsorClick(request: { method: string; headers: { get(name: string): string | null } }): boolean {
  if (request.method.toUpperCase() !== "GET") return false;
  const headers = request.headers;
  if (isPrefetch(headers)) return false;
  if (
    isLikelyBot({
      userAgent: headers.get("user-agent") || "",
      acceptLanguage: headers.get("accept-language"),
    })
  ) {
    return false;
  }
  return referrerIsOwnSite(headers.get("referer"));
}
