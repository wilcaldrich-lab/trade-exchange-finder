import { hasFeeFigure, joinList, listWithMore, newestCheck, type Faq } from "@/lib/country-seo";
import { META_DESCRIPTION_MAX } from "@/lib/seo";
import type { RegionGroup } from "@/lib/regions";

export type RegionSeo = {
  name: string;
  count: number;
  countryCount: number;
  title: string;
  description: string;
  lede: string;
  intro: string[];
  faq: Faq[];
  lastChecked: string | null;
};

function describeRegion(name: string, count: number, countries: string[]): string {
  const noun = count === 1 ? "exchange" : "exchanges";
  const head = `${count} business barter and trade ${noun} across ${countries.length} ${countries.length === 1 ? "country" : "countries"} in ${name}`;
  const tail = " Compare cities, networks, and published fees.";
  for (let n = Math.min(3, countries.length); n >= 1; n--) {
    const candidate = `${head}, including ${listWithMore(countries, n)}.${tail}`;
    if (candidate.length <= META_DESCRIPTION_MAX) return candidate;
  }
  const plain = `${head}.${tail}`;
  return plain.length <= META_DESCRIPTION_MAX ? plain : `${head}.`;
}

/** Everything on a region hub that is worded from the catalog, so it only says what the data says. */
export function buildRegionSeo(group: RegionGroup): RegionSeo {
  const name = group.region.name;
  const count = group.exchanges.length;
  const countryCount = group.countries.length;
  const noun = count === 1 ? "exchange" : "exchanges";
  const countryNames = group.countries.map((country) => country.label);
  const irta = group.exchanges.filter((exchange) => exchange.networks.includes("IRTA")).length;
  const nate = group.exchanges.filter((exchange) => exchange.networks.includes("NATE")).length;
  const withFees = group.exchanges.filter(hasFeeFigure).length;
  const lastChecked = newestCheck(group.exchanges);
  const title = `Barter & trade exchanges in ${name}`;

  if (!count) {
    return {
      name,
      count,
      countryCount,
      title,
      description: `No business barter exchanges are listed in ${name} yet. Browse the countries that are listed, or submit an exchange.`,
      lede: `No exchanges are listed in ${name} yet.`,
      intro: [
        `Trade Exchange Finder has no listed business barter exchange in ${name} at the moment. Submissions are reviewed before anything is added, so this page stays empty until a listing in the region is published.`,
      ],
      faq: [],
      lastChecked: null,
    };
  }

  const description = describeRegion(name, count, countryNames);
  const lede = `${count} listed ${count === 1 ? "business barter exchange" : "business barter and trade exchanges"} across ${countryCount} ${
    countryCount === 1 ? "country" : "countries"
  } in ${name}. Compare where each one is based, which networks it names, and the fees it has published.`;

  const perCountry = group.countries.map((country) => `${country.label} (${country.exchanges.length})`);
  const intro: string[] = [
    `Trade Exchange Finder lists ${count} business barter ${noun} in ${name}, spread across ${joinList(perCountry)}. Each country below links to its own page with every listing, and each listing shows its website, contact details, and the sources behind each figure.`,
  ];
  const facts: string[] = [];
  if (irta) facts.push(`${irta} of ${count} name${irta === 1 ? "s" : ""} IRTA as a network`);
  if (nate) facts.push(`${nate} of ${count} name${nate === 1 ? "s" : ""} NATE`);
  facts.push(
    withFees
      ? `${withFees} of ${count} ${withFees === 1 ? "has" : "have"} published at least one fee figure`
      : "none of them has published a fee figure that we could find",
  );
  intro.push(
    `${facts.join("; ").replace(/^./, (c) => c.toUpperCase())}. A blank fee means the exchange has not published it, not that it is free.${
      lastChecked ? ` The newest check in this region was ${lastChecked}.` : ""
    }`,
  );

  const faq: Faq[] = [
    {
      q: `How many barter exchanges are listed in ${name}?`,
      a: `${count} business barter or trade ${noun} ${count === 1 ? "is" : "are"} listed in ${name}, across ${joinList(perCountry)}.`,
    },
    {
      q: `Which countries does the ${name} page cover?`,
      a: `${group.region.scope} Only countries with at least one listed exchange appear on this page: ${joinList(countryNames)}.`,
    },
    {
      q: `Do barter exchanges in ${name} publish their fees?`,
      a: withFees
        ? `${withFees} of the ${count} listed exchanges in ${name} ${withFees === 1 ? "has" : "have"} published at least one fee figure, such as dues, a joining fee, or a cash commission. For the rest the listing says Not published. Ask the exchange for its current price list before you join.`
        : `None of the ${count} listed exchanges in ${name} has published a fee figure that we could find, so each listing says Not published. Ask the exchange for its current price list before you join.`,
    },
    {
      q: `Is a barter exchange in ${name} missing from the list?`,
      a: `You can send it in on the Submit a listing page. Submissions and corrections are reviewed before anything on the site changes.`,
    },
  ];

  return { name, count, countryCount, title, description, lede, intro, faq, lastChecked };
}
