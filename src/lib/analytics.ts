const GA_ID = /^G-[A-Z0-9]+$/;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

/** GA location for a signup source. Directory cards report the page kind. */
export function newsletterEventLocation(source: string): string {
  if (source === "home" || source === "footer" || source === "sponsor") return source;
  const split = source.indexOf(":");
  const kind = split === -1 ? "" : source.slice(0, split);
  if (kind === "state" || kind === "country" || kind === "exchange") return kind;
  return "home";
}

/** Fire newsletter_signup when GA is configured. No-ops without NEXT_PUBLIC_GA_ID. */
export function trackNewsletterSignup(source: string) {
  if (typeof window === "undefined") return;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId || !GA_ID.test(gaId)) return;
  const location = newsletterEventLocation(source);
  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag === "function") {
    w.gtag("event", "newsletter_signup", { location });
    return;
  }
  w.dataLayer.push(["event", "newsletter_signup", { location }]);
}
