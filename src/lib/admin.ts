import { NextResponse } from "next/server";
import { bearerToken, tokenMatches } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export function adminDenied(request: Request): NextResponse | null {
  const token = bearerToken(request.headers.get("authorization"));
  if (!tokenMatches(token, process.env.ADMIN_TOKEN)) {
    // Slow down token guessing. Only failed attempts count against the IP.
    if (!rateLimit(`admin-fail:${clientIp(request)}`, 10, 10 * 60_000)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
