import { databaseUrl, logError, query } from "@/lib/db";
import { cleanPath, cleanReferrer } from "@/lib/urls";
import { cleanUtm } from "@/lib/utm";

export type PageviewCampaign = {
  utmSource?: string;
  utmCampaign?: string;
};

function isMissingRelation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "42P01";
}

export async function recordPageview(
  pathname: string | null,
  referrer: string | null,
  campaign: PageviewCampaign = {},
): Promise<void> {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return;
  if (!databaseUrl()) return;
  const path = cleanPath(pathname);
  if (path.startsWith("/api") || path.startsWith("/go") || path.startsWith("/_next")) return;
  const cleanedReferrer = cleanReferrer(referrer);
  try {
    await query(
      `INSERT INTO pageviews (path, referrer, day, count)
       VALUES ($1, $2, CURRENT_DATE, 1)
       ON CONFLICT (path, referrer, day)
       DO UPDATE SET count = pageviews.count + 1`,
      [path, cleanedReferrer],
    );
  } catch (error) {
    await logError(error, path);
  }

  const utmSource = cleanUtm(campaign.utmSource);
  const utmCampaign = cleanUtm(campaign.utmCampaign);
  if (!utmSource && !utmCampaign) return;
  try {
    await query(
      `INSERT INTO pageview_campaigns (path, referrer, utm_source, utm_campaign, day, count)
       VALUES ($1, $2, $3, $4, CURRENT_DATE, 1)
       ON CONFLICT (path, referrer, utm_source, utm_campaign, day)
       DO UPDATE SET count = pageview_campaigns.count + 1`,
      [path, cleanedReferrer, utmSource, utmCampaign],
    );
  } catch (error) {
    // Migration 011 may not be applied yet. The normal pageview above is already stored.
    if (isMissingRelation(error)) return;
    await logError(error, path);
  }
}
