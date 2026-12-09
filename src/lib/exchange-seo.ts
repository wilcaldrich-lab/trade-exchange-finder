import type { Exchange } from "@/lib/exchange";
import { NOT_PUBLISHED } from "@/lib/format";
import { countryName, locationLine } from "@/lib/places";
import { fitDescription } from "@/lib/seo";

export function exchangeSummary(exchange: Exchange): string {
  const text = exchange.description?.replace(/\s+/g, " ").trim();
  if (text) return fitDescription(text);
  const place = locationLine(exchange);
  if (place !== NOT_PUBLISHED) return `${exchange.name} in ${place}. Business barter exchange listing.`;
  return `${exchange.name}. Business barter exchange listing.`;
}

/** The layout adds " | Trade Exchange Finder" (23 characters), so keep the page part short enough that the whole title fits in about 65. */
const TITLE_ROOM = 42;

/** "Name: barter exchange in City, Country" so a search for the place can match the listing. */
export function exchangeTitle(exchange: Exchange): string {
  const country = exchange.country && exchange.country.toUpperCase() !== "US" ? countryName(exchange.country) : exchange.state_region;
  const tries = [
    [exchange.city, country],
    [exchange.city],
    [country],
  ].map((parts) => parts.filter((part): part is string => Boolean(part)).join(", "));
  for (const where of tries) {
    if (!where) continue;
    const full = `${exchange.name}: barter exchange in ${where}`;
    if (full.length <= TITLE_ROOM) return full;
  }
  for (const where of tries) {
    if (!where) continue;
    const short = `${exchange.name}, ${where}`;
    if (short.length <= TITLE_ROOM) return short;
  }
  return exchange.name;
}
