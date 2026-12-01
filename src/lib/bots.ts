export const BOT_UA =
  /bot|crawl|spider|slurp|curl|wget|python|httpx|axios|node-fetch|undici|go-http|java\/|okhttp|libwww|scrapy|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|check|scan|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|skype/i;

/** True for crawlers, scripts, link checkers, and headless browsers. */
export function isLikelyBot(input: { userAgent: string; acceptLanguage: string | null }): boolean {
  if (!input.userAgent || BOT_UA.test(input.userAgent)) return true;
  // Real browsers always send Accept-Language. Scripted sweeps often do not.
  if (!input.acceptLanguage) return true;
  return false;
}

/** Same-page RSC request: the browser is already on this path, so a filter or search changed, not the page. */
export function isSamePageRefresh(pathname: string, isRsc: boolean, referer: string | null): boolean {
  if (!isRsc || !referer) return false;
  try {
    return new URL(referer).pathname === pathname;
  } catch {
    return false;
  }
}

