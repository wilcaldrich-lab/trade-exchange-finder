import { publishesFees, type Exchange } from "@/lib/exchange";
import { countryName, stateName } from "@/lib/places";
import { META_DESCRIPTION_MAX, sentencesOf } from "@/lib/seo";
import { isSafeHttpUrl } from "@/lib/urls";

export const EXCHANGE_TITLE_MAX = 60;
export const EXCHANGE_DESCRIPTION_MAX = 160;

function balanced(text: string): boolean {
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0 && (text.match(/"/g) || []).length % 2 === 0;
}

const DANGLING_END = /\b(?:a|an|the|and|or|of|in|on|at|to|for|with|by|from|as|that|which|is|are|its|their|including|since|such|like|short|not|than|rather|also|has|have|can)$/i;

/** Shortens a stored description at a clause boundary. */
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
  return best ? best + "." : null;
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function joinPlace(parts: (string | null | undefined)[]): string {
  const out: string[] = [];
  for (const part of parts) {
    const value = part?.trim();
    if (!value) continue;
    if (out.some((existing) => existing.toLowerCase() === value.toLowerCase())) continue;
    out.push(value);
  }
  return out.join(", ");
}

function regionOf(exchange: Exchange): string | null {
  if (!exchange.state_region) return null;
  const us = exchange.country?.toUpperCase() === "US";
  return us && exchange.state_region.length === 2
    ? exchange.state_region.toUpperCase()
    : stateName(exchange.state_region, exchange.country);
}

type Place = { text: string; penalty: number };

function locations(exchange: Exchange): Place[] {
  const city = exchange.city;
  const state = regionOf(exchange);
  const country = exchange.country
    ? exchange.country.toUpperCase() === "US"
      ? "USA"
      : countryName(exchange.country)
    : null;
  const options: [ (string | null)[], number ][] = [
    [[city, state, country], 0],
    [[city, state], 4],
    [[city, country], 5],
    [[state, country], 40],
    [[city], 45],
    [[country || state], 50],
  ];
  // For non-US listings, country matters more than the province or region.
  if (exchange.country && exchange.country.toUpperCase() !== "US") {
    options[1][1] = 12;
    options[2][1] = 3;
  }
  const seen = new Set<string>();
  const result: Place[] = [];
  for (const [parts, penalty] of options) {
    const text = joinPlace(parts);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    const included = text.toLowerCase().split(", ");
    const has = (value: string | null) => !value || included.includes(value.toLowerCase());
    const usLocation = exchange.country?.toUpperCase() === "US";
    const areaPresent = usLocation ? has(state) || has(country) : has(country) || (!country && has(state));
    const adjusted = !has(city) || !areaPresent ? Math.max(penalty, 40) : penalty;
    result.push({ text, penalty: adjusted });
  }
  return result.length ? result : [{ text: "", penalty: 0 }];
}

function endSentence(text: string): string {
  const clean = text.trim().replace(/[,;:]+$/, "");
  if (!clean) return clean;
  return /[.!?]["')\]]*$/.test(clean) ? clean : clean + ".";
}

function hasWebsite(exchange: Exchange): boolean {
  return Boolean(exchange.website && isSafeHttpUrl(exchange.website));
}

function callsToAction(exchange: Exchange): string[] {
  const web = hasWebsite(exchange);
  const contact = Boolean(exchange.phone || exchange.email);
  const fees = publishesFees(exchange);
  const out: string[] = [];
  if (fees && contact) out.push("Compare published fees and contact details.");
  if (fees && web) out.push("Compare published fees and visit its website.");
  if (fees) out.push("See its published fees before you join.");
  if (web && contact) {
    out.push("See how it works and get in touch.");
    out.push("Find contact details and its website.");
    out.push("See contacts and website.");
  } else if (web) {
    out.push("See listing details and find its website.");
    out.push("Find its website here.");
  } else if (contact) {
    out.push("See listing details and contact information.");
    out.push("Find its contact details here.");
  }
  out.push("Compare it with other exchanges.");
  out.push("See details and compare.");
  out.push("Explore this listing before you join.");
  return out;
}

/** Research notes stay on the listing page but are poor search-snippet copy. */
const RESEARCH_NOTE =
  /already-listed|\bdistinct from\b|\bproposed as\b|redirect|\b(?:site|website|home ?page|about page|news page|footer|contact page|contact block|official site)\b.*\b(?:says|said|describes|identifies|lists|states|shows|published)|\b(?:address|phone number)\b.*\b(?:published|printed)\b|\bnot independently\b|\bbot-challenge\b|\binterstitial\b|\bThe site address\b|\bIRTA directory still\b/i;

function cleanSentences(exchange: Exchange): string[] {
  const raw = exchange.description?.replace(/\s+/g, " ").trim() || "";
  if (!raw) return [];
  return sentencesOf(raw)
    .map((sentence) => {
      let text = sentence.trim();
      text = text.replace(/,?\s*(?:on its own site|distinct from)\b.*$/i, (match) =>
        /already-listed|distinct from|on its own site/i.test(match) ? "" : match,
      );
      text = text.replace(/\balready-listed\s+/gi, "");
      text = text.replace(/\busing our proprietary\b/gi, "using its proprietary");
      if (RESEARCH_NOTE.test(text)) return "";
      return endSentence(text);
    })
    .filter(Boolean);
}

function withoutParentheses(text: string): string {
  return text.replace(/\s*\([^()]*\)/g, "").replace(/\s+/g, " ").trim();
}

/** Find the predicate of the opening sentence so every snippet starts with the listing's exact name. */
function predicateOf(exchange: Exchange, sentence: string): string | null {
  const name = exchange.name;
  if (sentence.toLowerCase().startsWith(name.toLowerCase())) {
    const rest = sentence.slice(name.length).replace(/^\s*\([^()]*\)/, "");
    if (/^\s+[a-z]/.test(rest)) return rest;
    // "CTX Club, short for California Trade Exchange, is ..."
    const appositive = rest.match(/^,\s*(?:short for|also known as|or)\s+[^,]+,\s+((?:is|are)\s+.*)$/i);
    if (appositive) return " " + appositive[1];
    return null;
  }
  const match = sentence.match(/^(.{2,90}?)\s+(is|are|presents itself|describes itself|calls itself|enables|runs|brings|connects|operates|offers|allows|helps)\s+(.+)$/);
  if (!match) return null;
  const subject = match[1].replace(/\s*\([^()]*\)/g, "").replace(/,\s*short for\s+.*$/i, "");
  const words = (value: string) =>
    value.toLowerCase().split(/[^a-z0-9\u00c0-\u024f]+/).filter((word) => word.length >= 2);
  const nameWords = words(name);
  const shared = words(subject).some((word) => nameWords.includes(word));
  if (!shared || subject.length > 60) return null;
  return " " + match[2] + " " + match[3];
}

function attachLocation(exchange: Exchange, body: string, place: string): string {
  const predicate = predicateOf(exchange, body);
  if (predicate !== null) {
    if (!place) return exchange.name + predicate;
    if (exchange.name.includes("(")) {
      const definition = predicate.match(/^\s+is\s+((?:a|an|the)\s+.*)$/i);
      if (definition) return exchange.name + " — " + place + ": " + definition[1];
      return exchange.name + ", " + place + "," + (predicate.startsWith(",") ? predicate.slice(1) : predicate);
    }
    return exchange.name + " (" + place + ")" + predicate;
  }
  const prefix = endSentence(place ? exchange.name + " in " + place : exchange.name);
  return body ? prefix + " " + body : prefix;
}

/** Cuts at clause boundaries that leave a complete statement. */
function fragments(sentence: string, minimum: number): string[] {
  const out: string[] = [];
  const boundary =
    /\s*[,;:]\s+|\s+(?=(?:that|which|where|on which|in which|so that|so they|so member|listed in|based in|rather than|and now|connecting|enabling|allowing)\b)/gi;
  for (const match of sentence.matchAll(boundary)) {
    const index = match.index ?? 0;
    const piece = sentence.slice(0, index).trim();
    if (piece.length < minimum || !balanced(piece) || DANGLING_END.test(piece)) continue;
    const separator = match[0].trim();
    const rest = sentence.slice(index + match[0].length);
    if (separator === ",") {
      // Avoid cutting a geographic name or a list in half.
      if (!/^(?:with|which|where|who|and (?:can|serves|offers)|based in|established in|founded in|formerly|rather than|including)\b/i.test(rest)) {
        continue;
      }
    }
    if (/,\s*short for\b/i.test(piece) && !/\b(?:is|are)\b/.test(piece)) continue;
    out.push(endSentence(piece));
  }
  return unique(out);
}

type Body = { text: string; penalty: number };

export function exchangeSummary(exchange: Exchange): string {
  const sentences = cleanSentences(exchange);
  const first = sentences[0] || "";
  const firstWithName =
    first && predicateOf(exchange, first) !== null
      ? exchange.name + predicateOf(exchange, first)
      : first;
  const minimum = exchange.name.length + 18;

  const variants = (sentence: string, min: number, later = false): Body[] => {
    const compact = withoutParentheses(sentence);
    const result: Body[] = [];
    for (const value of unique([sentence, compact])) {
      result.push({ text: value, penalty: value === sentence ? 0 : 1 });
      const parts = fragments(value, min);
      if (!later) {
        const withIndex = value.indexOf(" with ");
        if (withIndex >= min) {
          const prefix = value.slice(0, withIndex).trim();
          if (balanced(prefix) && !DANGLING_END.test(prefix)) {
            result.push({ text: endSentence(prefix), penalty: 18 });
          }
        }
      }
      for (const part of parts) {
        result.push({ text: part, penalty: (later ? 5 : 8) + (value === sentence ? 0 : 1) });
      }
    }
    return result;
  };

  const bodies: Body[] = [];
  if (firstWithName) {
    const heads = variants(firstWithName, minimum);
    for (const head of heads) {
      bodies.push(head);
      if (head.penalty >= 5) continue;
      // Consider the next few sentences, preferring statements about how trading works.
      for (let index = 1; index < Math.min(sentences.length, 4); index++) {
        const next = sentences[index];
        const useful = /\b(?:members?|businesses|companies|participants|clients|credits|trade|trades|trading|barter|goods|services)\b/i.test(next);
        if (!useful) continue;
        for (const extra of variants(next, 25, true)) {
          bodies.push({
            text: head.text + " " + extra.text,
            penalty: head.penalty + extra.penalty + (index - 1) * 2,
          });
        }
      }
    }
  }

  const ctas = callsToAction(exchange);
  let best = "";
  let bestScore = -Infinity;
  const places = locations(exchange);

  const orderedPlaces = [
    places.filter((place) => place.penalty < 25),
    places.filter((place) => place.penalty >= 25),
  ];
  for (const group of orderedPlaces) {
    for (const place of group) {
      for (const body of bodies) {
        const attached = endSentence(attachLocation(exchange, body.text, place.text));
        for (const cta of ctas) {
          const text = attached + " " + cta;
          if (text.length > EXCHANGE_DESCRIPTION_MAX || /…|\.\.\./.test(text)) continue;
          if (text.match(/"/g)?.length && (text.match(/"/g) || []).length % 2 !== 0) continue;
          // Prefer informative listing content over a long call to action.
          const content = attached.length;
          const generic = cta === "Compare it with other exchanges." || cta === "Explore this listing before you join." || cta === "See details and compare." ? 10 : 0;
          const score =
            content * 0.8 +
            Math.min(cta.length, 48) * 0.25 -
            body.penalty -
            place.penalty -
            generic;
          if (score > bestScore) {
            best = text;
            bestScore = score;
          }
        }
      }
    }
    if (best) return best;
  }
  if (best) return best;

  for (const place of places) {
    const prefix = endSentence(place.text ? exchange.name + " in " + place.text : exchange.name);
    const line = prefix + " Business barter exchange listing. Explore this listing before you join.";
    if (line.length <= EXCHANGE_DESCRIPTION_MAX) return line;
  }
  return endSentence(exchange.name.slice(0, EXCHANGE_DESCRIPTION_MAX - 1).trim());
}

/** Full search title. The exchange page uses it as an absolute title, so the layout adds nothing. */
export function exchangeTitle(exchange: Exchange): string {
  const name = exchange.name.trim();
  const us = exchange.country?.toUpperCase() === "US";
  const state = regionOf(exchange);
  const area = us ? state : exchange.country ? countryName(exchange.country) : state;
  const places = unique([joinPlace([exchange.city, area]), joinPlace([exchange.city]), joinPlace([area])]);

  const namedAsTrade = /barter|trade|trading|exchange|permuta/i.test(name);
  const first = cleanSentences(exchange)[0] || "";
  const type = !namedAsTrade && /barter/i.test(first) && !/rather than a classic/i.test(first) ? "Barter Exchange" : "";
  const fullBrand = " | Trade Exchange Finder";
  const shortBrand = " | Trade Finder";
  const actions = hasWebsite(exchange)
    ? [": Website & Details", ": Website & Info", ": Website"]
    : exchange.phone || exchange.email
      ? [": Contacts & Details", ": Contact Info", ": Contacts"]
      : [": Listing Details", ": Details"];

  // Prefer the most complete location, then the fullest branding that fits.
  for (const place of places) {
    const located = place.toLowerCase() === name.toLowerCase() ? name : name + " — " + place;
    const candidates: string[] = [];
    if (type) {
      candidates.push(name + " — " + type + " in " + place + fullBrand);
      candidates.push(name + " — " + type + " in " + place + shortBrand);
    }
    candidates.push(located + fullBrand);
    if (type) candidates.push(name + " — " + type + " in " + place);
    for (const action of actions.slice(0, 2)) candidates.push(located + action);
    candidates.push(located + shortBrand);
    candidates.push(located + actions[2]);
    candidates.push(located);
    for (const candidate of candidates) {
      if (candidate.length <= EXCHANGE_TITLE_MAX) return candidate;
    }
  }

  for (const brand of [fullBrand, shortBrand, ""]) {
    const candidate = name + brand;
    if (candidate.length <= EXCHANGE_TITLE_MAX) return candidate;
  }
  // Preserve the exact name when it is the only way to identify an unusually long listing.
  return name;
}
