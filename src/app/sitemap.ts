import type { MetadataRoute } from "next";
import { getExchanges } from "@/lib/catalog";
import { countryGroups, isUsGroup, stateGroups } from "@/lib/directory";
import { newestCheck } from "@/lib/country-seo";
import { regionGroups } from "@/lib/regions";
import { siteUrl } from "@/lib/site";

const SITEMAP_UPDATED = new Date("2026-11-12T00:00:00.000Z");
// /guide gained its "barter by other names" section on this date.
const GUIDE_UPDATED = new Date("2026-12-07T00:00:00.000Z");
// /badge (the "Listed on Trade Exchange Finder" badge page) was added on this date.
const BADGE_UPDATED = new Date("2026-12-07T00:00:00.000Z");


function checked(date: string | null): Date {
  return date ? new Date(`${date}T00:00:00Z`) : SITEMAP_UPDATED;
}

// Next.js 16.4.6 saves a prerendered metadata sitemap as a static file and
// ignores its revalidate setting (vercel/next.js#99055). Render on each
// request. getExchanges() already caches the catalog for 300 seconds.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteUrl();
  const exchanges = await getExchanges();
  // The home page changes whenever any listing is re-checked; the other pages are static copy.
  const pages = ["", "/guide", "/countries", "/submit", "/sponsor", "/privacy", "/badge"].map((path) => ({
    url: `${origin}${path || "/"}`,
    lastModified: path === "" ? checked(newestCheck(exchanges)) : path === "/guide" ? GUIDE_UPDATED : path === "/badge" ? BADGE_UPDATED : path === "/countries" ? checked(newestCheck(exchanges)) : SITEMAP_UPDATED,
  }));
  const listings = exchanges.map((exchange) => ({
    url: `${origin}/exchange/${exchange.slug}`,
    lastModified: checked(exchange.last_checked),
  }));
  const states = [...stateGroups(exchanges).entries()].filter(([, group]) => isUsGroup(group)).map(([slug, group]) => ({
    url: `${origin}/state/${slug}`,
    lastModified: checked(newestCheck(group.exchanges)),
  }));
  const countries = [...countryGroups(exchanges).entries()].map(([slug, group]) => ({
    url: `${origin}/country/${slug}`,
    lastModified: checked(newestCheck(group)),
  }));
  // Only region hubs that compare two or more listed countries. The others are noindex and stay out.
  const regions = regionGroups(exchanges)
    .filter((group) => group.indexable)
    .map((group) => ({
      url: `${origin}/regions/${group.region.slug}`,
      lastModified: checked(newestCheck(group.exchanges)),
    }));
  return [...pages, ...regions, ...listings, ...states, ...countries];
}
