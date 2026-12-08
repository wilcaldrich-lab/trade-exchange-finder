import type { Exchange } from "@/lib/exchange";
import { countryName } from "@/lib/places";

/**
 * Words people in each country use for business barter. They are shown as related
 * terms only. Nothing here is a claim about a particular exchange.
 */
const COUNTRY_TERMS: Record<string, string[]> = {
  US: ["trade exchange", "barter exchange", "reciprocal trade", "IRTA", "NATE", "trade dollars"],
  CA: ["trade exchange", "barter network", "reciprocal trade", "IRTA"],
  GB: ["trade exchange", "barter network", "reciprocal trade", "business barter"],
  AU: ["trade exchange", "barter network", "trade dollars", "business barter"],
  NZ: ["trade exchange", "barter network", "trade dollars", "business barter"],
  SG: ["barter exchange", "trade exchange", "B2B barter"],
  TH: ["barter exchange", "trade exchange", "B2B barter"],
  IN: ["barter exchange", "trade exchange", "B2B barter"],
  IT: ["circuito di credito commerciale (commercial credit circuit)", "mutual credit", "barter"],
  BR: ["permuta", "clube de permuta", "barter"],
  PT: ["permuta", "clube de permuta", "barter"],
  MX: ["trueque", "barter", "trade exchange"],
  PL: ["barter", "wymiana barterowa", "klub barterowy"],
  NL: ["ruilhandel", "barter", "trade exchange"],
  BE: ["ruilhandel (Dutch)", "troc (French)", "complementary currency", "barter"],
  SE: ["byteshandel", "barter", "trade exchange"],
  TR: ["takas", "barter", "trade exchange"],
  JP: ["バーター取引 (bātā torihiki)", "barter", "trade exchange"],
  EG: ["مقايضة (muqāyaḍa)", "barter", "trade exchange"],
  CH: ["WIR", "complementary currency", "trade exchange"],
};

const DEFAULT_TERMS = ["barter exchange", "trade exchange", "business barter"];

export function countryTerms(code: string | null | undefined): string[] {
  return COUNTRY_TERMS[(code || "").toUpperCase()] || DEFAULT_TERMS;
}

export type Faq = { q: string; a: string };

export type CountrySeo = {
  label: string;
  count: number;
  title: string;
  description: string;
  lede: string;
  intro: string[];
  terms: string[];
  faq: Faq[];
  cities: string[];
  lastChecked: string | null;
};

/** A real figure only. fees_notes can say that no figure was found, so it does not count. */
export function hasFeeFigure(exchange: Exchange): boolean {
  return exchange.cash_fee_percent !== null || Boolean(exchange.monthly_dues || exchange.annual_dues || exchange.joining_fee);
}

export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function listWithMore(names: string[], max: number): string {
  if (names.length <= max) return joinList(names);
  const rest = names.length - max;
  // "Alamo Barter, and 40 more" reads badly; a single named item uses "and" with no comma.
  if (max === 1) return `${names[0]} and ${rest} more`;
  return `${names.slice(0, max).join(", ")}, and ${rest} more`;
}

/** Google truncates meta descriptions around 155–160 characters. Stay at or under 155 and never cut mid-sentence. */
const META_DESCRIPTION_MAX = 155;

/**
 * Country meta description. Drops the old "Unpublished fees stay marked Not published."
 * clause, then names fewer exchanges (3, then 2, then 1, then none) until the whole
 * sentence fits. No ellipsis.
 */
function countryMetaDescription(count: number, label: string, names: string[]): string {
  const noun = count === 1 ? "exchange" : "exchanges";
  const head = `${count} business barter and trade ${noun} in ${label}`;
  const tail = " Compare cities, networks, and published fees.";
  for (let n = Math.min(3, names.length); n >= 1; n--) {
    const candidate = `${head}, including ${listWithMore(names, n)}.${tail}`;
    if (candidate.length <= META_DESCRIPTION_MAX) return candidate;
  }
  const fallback = `${head}.${tail}`;
  if (fallback.length <= META_DESCRIPTION_MAX) return fallback;
  // Extremely long country label: keep a complete shorter sentence.
  return `${count} business barter and trade ${noun} in ${label}.`;
}

export function newestCheck(list: Pick<Exchange, "last_checked">[]): string | null {
  const dates = list.map((exchange) => exchange.last_checked).filter((date): date is string => Boolean(date));
  return dates.length ? dates.sort()[dates.length - 1] : null;
}

/** Everything on a country page that is worded from the catalog, so it only says what the data says. */
export function buildCountrySeo(code: string, exchanges: Exchange[]): CountrySeo {
  const label = countryName(code);
  const count = exchanges.length;
  const noun = count === 1 ? "exchange" : "exchanges";
  const names = exchanges.map((exchange) => exchange.name);
  const cities = [...new Set(exchanges.map((exchange) => exchange.city).filter((city): city is string => Boolean(city)))].sort(
    (a, b) => a.localeCompare(b),
  );
  const irta = exchanges.filter((exchange) => exchange.networks.includes("IRTA")).length;
  const nate = exchanges.filter((exchange) => exchange.networks.includes("NATE")).length;
  const withFees = exchanges.filter(hasFeeFigure).length;
  const lastChecked = newestCheck(exchanges);
  const terms = countryTerms(code);

  const title = `Barter & trade exchanges in ${label}`;
  const description = countryMetaDescription(count, label, names);
  const lede = `${count} listed ${count === 1 ? "business barter exchange" : "business barter and trade exchanges"} in ${label}. Compare where each one is based, which networks it names, and the fees it has published.`;

  const intro: string[] = [];
  intro.push(
    `Trade Exchange Finder lists ${count} business barter ${noun} in ${label}: ${listWithMore(names, 6)}. ${
      cities.length ? `They are based in ${listWithMore(cities, 8)}. ` : ""
    }Open a listing to see its website, contact details, and the sources behind each figure.`,
  );
  const only = count === 1;
  const facts: string[] = [];
  if (irta) facts.push(only ? "it names IRTA as a network" : `${irta} of ${count} name${irta === 1 ? "s" : ""} IRTA as a network`);
  if (nate) facts.push(only ? "it names NATE as a network" : `${nate} of ${count} name${nate === 1 ? "s" : ""} NATE`);
  facts.push(
    withFees
      ? only
        ? "it has published at least one fee figure"
        : `${withFees} of ${count} ${withFees === 1 ? "has" : "have"} published at least one fee figure`
      : only
        ? "it has not published a fee figure that we could find"
        : "none of them has published a fee figure that we could find",
  );
  intro.push(
    `${facts.join("; ").replace(/^./, (c) => c.toUpperCase())}. A blank fee means the exchange has not published it, not that it is free.${
      lastChecked ? ` The newest check on this page was ${lastChecked}.` : ""
    }`,
  );

  const faq: Faq[] = [
    {
      q: `How many barter exchanges are listed in ${label}?`,
      a: `${count} business barter or trade ${noun} ${count === 1 ? "is" : "are"} listed in ${label}: ${listWithMore(names, 8)}.`,
    },
  ];
  if (cities.length) {
    faq.push({
      q: `Which cities in ${label} have a listed barter exchange?`,
      a: `Listed exchanges in ${label} are based in ${listWithMore(cities, 12)}. Some exchanges serve members beyond their home city, so check each listing and the exchange's own site.`,
    });
  }
  faq.push({
    q: `Do barter exchanges in ${label} publish their fees?`,
    a: only
      ? withFees
        ? `The listed exchange in ${label} has published at least one fee figure, such as dues, a joining fee, or a cash commission. Anything it has not published shows as Not published on its listing. Ask the exchange for its current price list before you join.`
        : `The listed exchange in ${label} has not published a fee figure that we could find, so its listing says Not published. Ask the exchange for its current price list before you join.`
      : withFees
        ? `${withFees} of the ${count} listed exchanges in ${label} ${withFees === 1 ? "has" : "have"} published at least one fee figure, such as dues, a joining fee, or a cash commission. For the rest the listing says Not published. Ask the exchange for its current price list before you join.`
        : `None of the ${count} listed exchanges in ${label} has published a fee figure that we could find, so each listing says Not published. Ask the exchange for its current price list before you join.`,
  });
  faq.push({
    q: `Is a barter exchange in ${label} missing from the list?`,
    a: `You can send it in on the Submit a listing page. Submissions and corrections are reviewed before anything on the site changes.`,
  });

  return { label, count, title, description, lede, intro, terms, faq, cities, lastChecked };
}
