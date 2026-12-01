import { NextResponse } from "next/server";
import { signConfirmToken } from "@/lib/confirm";
import { databaseUrl, logError, query } from "@/lib/db";
import { emailBlockReason, normalizeEmail } from "@/lib/email-guard";
import { isJsonRequest, isReadError, JSON_REQUIRED_ERROR, readJson } from "@/lib/http";
import { clientIp, honeypotFilled, rateLimit } from "@/lib/rate-limit";
import { sendConfirmEmail } from "@/lib/resend-mail";
import { cleanSource } from "@/lib/signup-source";
import { siteUrl } from "@/lib/site";

/**
 * Atomically claim the right to send a confirmation email for this address.
 * The in-memory rate limit is per serverless instance; this check is shared
 * through the database, so it holds across instances and rotating IPs.
 */
async function claimConfirmSend(email: string): Promise<boolean> {
  try {
    const claimed = await query<{ email: string }>(
      `UPDATE signups SET confirm_sent_at = now()
       WHERE email = $1 AND confirmed = false
         AND (confirm_sent_at IS NULL OR confirm_sent_at < now() - interval '15 minutes')
       RETURNING email`,
      [email],
    );
    return claimed.length > 0;
  } catch (error) {
    // Before migration 007 runs, the column is missing (42703). Keep signups working.
    if (typeof error === "object" && error && "code" in error && (error as { code: string }).code === "42703") return true;
    throw error;
  }
}

/** Let the person retry right away when the send itself failed. */
async function releaseConfirmSend(email: string): Promise<void> {
  try {
    await query("UPDATE signups SET confirm_sent_at = NULL WHERE email = $1 AND confirmed = false", [email]);
  } catch {
    // Missing column before migration 007, or a transient error: the cooldown just stays.
  }
}

function savedButNotMailed(warning: string) {
  return NextResponse.json({ ok: true, saved: true, mailed: false, warning });
}

export async function POST(request: Request) {
  try {
    if (!isJsonRequest(request)) return NextResponse.json({ error: JSON_REQUIRED_ERROR }, { status: 415 });
    const body = await readJson(request);
    if (isReadError(body)) return NextResponse.json({ error: body.error }, { status: 400 });
    if (!rateLimit(`signup:${clientIp(request)}`, 6, 60_000)) {
      return NextResponse.json({ error: "Too many requests. Wait a minute and try again." }, { status: 429 });
    }
    if (honeypotFilled(body)) return NextResponse.json({ ok: true });
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const reason = emailBlockReason(email);
    if (reason) return NextResponse.json({ error: reason }, { status: 400 });
    if (!rateLimit(`signup-email:${email}`, 3, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests for that email. Try again later." }, { status: 429 });
    }
    if (!databaseUrl()) {
      return NextResponse.json({ error: "Signups are unavailable until the database is connected." }, { status: 503 });
    }
    const rows = await query<{ confirmed: boolean }>(
      `INSERT INTO signups (email, source, confirmed)
       VALUES ($1, $2, false)
       ON CONFLICT (email) DO UPDATE SET source = signups.source
       RETURNING confirmed`,
      [email, cleanSource(body.source)],
    );
    if (rows[0]?.confirmed) return NextResponse.json({ ok: true, saved: true, confirmed: true });
    if (!(await claimConfirmSend(email))) {
      // A confirmation went out recently. Say the same thing as a fresh send so the
      // form cannot be used to mail one address over and over.
      return NextResponse.json({ ok: true, saved: true, mailed: true });
    }
    const token = signConfirmToken(email);
    if (!token) {
      await logError(new Error("CONFIRM_SECRET or ADMIN_TOKEN is not set"), "/api/signup");
      await releaseConfirmSend(email);
      return savedButNotMailed("We saved your email, but the confirmation message could not be sent.");
    }
    const link = `${siteUrl()}/api/confirm?token=${encodeURIComponent(token)}`;
    const mailed = await sendConfirmEmail(email, link);
    if (!mailed.ok) {
      await logError(new Error(mailed.error || "Confirm email failed"), "/api/signup");
      await releaseConfirmSend(email);
      return savedButNotMailed("We saved your email, but the confirmation message could not be sent. Try again in a minute.");
    }
    return NextResponse.json({ ok: true, saved: true, mailed: true });
  } catch (error) {
    await logError(error, "/api/signup");
    return NextResponse.json({ error: "Could not save that signup." }, { status: 500 });
  }
}
