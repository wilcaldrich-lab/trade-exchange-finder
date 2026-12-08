import { NextResponse } from "next/server";
import { isJsonRequest, isReadError, readJson } from "@/lib/http";
import { isCountablePath, shouldAcceptBeacon } from "@/lib/pageview-beacon";
import { recordPageview } from "@/lib/pageviews";
import { cleanUtm } from "@/lib/utm";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Pageview beacon sent by the page's own JavaScript. Always answers 204 so nothing leaks to bots. */
export async function POST(request: Request) {
  try {
    if (!isJsonRequest(request) || !shouldAcceptBeacon(request.headers)) return new NextResponse(null, { status: 204 });
    if (!rateLimit(`pv:${clientIp(request)}`, 60, 60_000)) return new NextResponse(null, { status: 204 });
    const body = await readJson(request);
    if (isReadError(body) || !isCountablePath(body.path)) return new NextResponse(null, { status: 204 });
    const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 300) : null;
    await recordPageview(body.path, referrer, {
      utmSource: cleanUtm(body.utm_source),
      utmCampaign: cleanUtm(body.utm_campaign),
    });
  } catch {
    // A failed count must never break the page.
  }
  return new NextResponse(null, { status: 204 });
}
