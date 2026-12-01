import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLikelyBot, isSamePageRefresh } from "@/lib/bots";

const REDIRECT_HOSTS = new Set([
  "www.barterexchanges.org",
  "tradeexchangefinder.com",
  "www.tradeexchangefinder.com",
]);

const STATIC_EXT = /\.(?:png|svg|jpg|jpeg|gif|webp|avif|ico|js|css|map|json|txt|xml|webmanifest|woff|woff2)$/i;

type ViewInput = {
  pathname: string;
  dest: string | null;
  isRsc: boolean;
  prefetch: boolean;
  userAgent: string;
  /** Defaults to "en" so older callers keep their meaning. */
  acceptLanguage?: string | null;
  referer?: string | null;
};

/** A human page load or client navigation worth reading (counting or search logging). */
export function isHumanPageRequest(input: ViewInput): boolean {
  if (input.pathname.startsWith("/api") || input.pathname.startsWith("/go")) return false;
  if (STATIC_EXT.test(input.pathname)) return false;
  if (input.prefetch) return false;
  const acceptLanguage = input.acceptLanguage === undefined ? "en" : input.acceptLanguage;
  if (isLikelyBot({ userAgent: input.userAgent, acceptLanguage })) return false;
  return input.dest === "document" || input.isRsc;
}

export function shouldCountView(input: ViewInput): boolean {
  if (!isHumanPageRequest(input)) return false;
  // Typing in search or changing a filter re-renders the same path. That is not a new pageview.
  return !isSamePageRefresh(input.pathname, input.isRsc, input.referer ?? null);
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") || request.nextUrl.host).toLowerCase().split(":")[0];
  if (REDIRECT_HOSTS.has(host)) {
    const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://barterexchanges.org");
    return NextResponse.redirect(destination, 308);
  }

  const requestHeaders = new Headers(request.headers);
  const path = request.nextUrl.pathname;
  requestHeaders.set("x-pathname", path);
  const purpose = `${request.headers.get("purpose") || ""} ${request.headers.get("sec-purpose") || ""}`.toLowerCase();
  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("next-router-segment-prefetch") === "1" ||
    purpose.includes("prefetch");
  const dest = request.headers.get("sec-fetch-dest");
  const isRsc = request.headers.get("rsc") === "1";
  const input = {
    pathname: path,
    dest,
    isRsc,
    prefetch: isPrefetch,
    userAgent: request.headers.get("user-agent") || "",
    acceptLanguage: request.headers.get("accept-language"),
    referer: request.headers.get("referer"),
  };
  requestHeaders.set("x-count-view", shouldCountView(input) ? "1" : "0");
  // Zero-result search logging still sees same-page search refreshes from humans.
  requestHeaders.set("x-human", isHumanPageRequest(input) ? "1" : "0");
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Keep host redirects on /robots.txt, /sitemap.xml, and icons. Counting those
  // paths is skipped in shouldCountView. Built assets stay out of the proxy.
  matcher: ["/((?!_next/static|_next/image).*)"],
};
