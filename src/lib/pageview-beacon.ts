import { isLikelyBot } from "@/lib/bots";

/** Page shapes that can be counted. Anything else is ignored, so junk paths cannot fill the table. */
const COUNTABLE_PATH = /^\/(?:|sponsor|submit|guide|privacy|badge|countries|(?:exchange|state|country|regions)\/[a-z0-9-]{1,80})$/;

export function isCountablePath(path: unknown): path is string {
  return typeof path === "string" && path.length <= 120 && COUNTABLE_PATH.test(path);
}

/**
 * A pageview beacon is accepted only from a script running in a browser tab.
 * Crawlers that fetch HTML with browser-like headers never run the page's
 * JavaScript, so they never send it. Known bot user agents and requests with no
 * Accept-Language are still dropped, and a beacon from another site is refused.
 */
export function shouldAcceptBeacon(headers: { get(name: string): string | null }): boolean {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  return !isLikelyBot({
    userAgent: headers.get("user-agent") || "",
    acceptLanguage: headers.get("accept-language"),
  });
}
