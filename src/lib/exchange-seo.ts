import type { Exchange } from "@/lib/exchange";
import { NOT_PUBLISHED } from "@/lib/format";
import { countryName, locationLine } from "@/lib/places";
import { fitDescription, META_DESCRIPTION_MAX } from "@/lib/seo";

function listingLine(exchange: Exchange): string {
  const place = locationLine(exchange);
  if (place !== NOT_PUBLISHED) return `${exchange.name} in ${place}. Business barter exchange listing.`;
  return `${exchange.name}. Business barter exchange listing.`;
}

function balanced(text: string): boolean {
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

const DANGLING_END = /\b(?:a|an|the|and|or|of|in|on|at|to|for|with|by|from|as|that|which|is|are|its|their)$/i;

/**
 * When the stored description is too long and no whole sentence fits, end at the last clause
 * boundary (", ", "; ", ": ") that fits, instead of cutting mid-phrase and adding an ellipsis.
 * Returns null when no clause of at least 60 characters ends cleanly.
 */
export function clauseDescription(raw: string, max = META_DESCRIPTION_MAX): string | null {
  const text = raw.replace(/\s+/g, " ").trim();
  let best: string | null = null;
  for (const match of text.matchAll(/[,;:](?=\s)/g)) {
    const piece = text.slice(0, match.index).trim();
    if (piece.length + 1 > max) break;
    if (piece.length < 60) continue;
    if (!balanced(piece) || DANGLING_END.test(piece)) continue;
    best = piece;
  }
  return best ? `${best}.` : null;
}

export function exchangeSummary(exchange: Exchange): string {
  const text = exchange.description?.replace(/\s+/g, " ").trim();
  if (text) {
    const fitted = fitDescription(text);
    if (!fitted.endsWith("…")) return fitted;
    const clause = clauseDescription(text);
    if (clause) return clause;
    // No clean clause fits: describe the listing from its own name and place.
    const line = listingLine(exchange);
    return line.length <= META_DESCRIPTION_MAX ? line : `${exchange.name.slice(0, META_DESCRIPTION_MAX - 1).trim()}.`;
  }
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
