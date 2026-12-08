import type { Exchange } from "@/lib/exchange";
import { sortExchangesByName } from "@/lib/exchange";
import { countryName } from "@/lib/places";

/**
 * World regions used to group the country pages. Every country belongs to exactly one
 * region, so the same exchange never appears on two region hubs. The grouping follows
 * the United Nations geoscheme with these site choices: Mexico and the Caribbean sit
 * under Latin America, Egypt under Africa, Turkey and the Gulf under Middle East, and
 * Central Asia under Asia-Pacific. Nothing here says anything about an exchange.
 */
export type RegionId = "north-america" | "europe" | "asia-pacific" | "latin-america" | "africa" | "middle-east";

export type Region = {
  id: RegionId;
  slug: string;
  name: string;
  /** One sentence on how this site draws the region's border. Shown on the hub. */
  scope: string;
  /** ISO 3166-1 alpha-2 codes, space separated. */
  codes: string;
};

export const REGIONS: Region[] = [
  {
    id: "north-america",
    slug: "north-america",
    name: "North America",
    scope: "Here North America means the United States and Canada, plus Bermuda, Greenland, and Saint-Pierre and Miquelon. Mexico is grouped under Latin America.",
    codes: "US CA BM GL PM",
  },
  {
    id: "europe",
    slug: "europe",
    name: "Europe",
    scope: "Here Europe includes the United Kingdom, Switzerland, Russia, Cyprus, and the Caucasus countries (Armenia, Azerbaijan, Georgia). Turkey is grouped under Middle East.",
    codes:
      "AL AD AT BY BE BA BG HR CY CZ DK EE FO FI FR DE GI GR GG HU IS IE IM IT JE XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA AX SJ GE AM AZ",
  },
  {
    id: "asia-pacific",
    slug: "asia-pacific",
    name: "Asia-Pacific",
    scope: "Here Asia-Pacific means East, Southeast, South, and Central Asia, plus Australia, New Zealand, and the Pacific islands. Western Asia is grouped under Middle East.",
    codes:
      "AU NZ JP CN HK MO TW KR KP MN SG TH VN ID MY PH KH LA MM BN TL IN PK BD LK NP BT MV AF KZ UZ TM KG TJ FJ PG SB VU NC PF WS TO KI FM MH PW NR TV CK NU TK WF AS GU MP NF CX CC PN HM",
  },
  {
    id: "latin-america",
    slug: "latin-america",
    name: "Latin America",
    scope: "Here Latin America means Mexico, Central America, South America, and the Caribbean.",
    codes:
      "MX GT BZ HN SV NI CR PA CU DO HT JM PR TT BS BB LC VC GD AG DM KN AW CW SX KY TC VG VI AI MS GP MQ BL MF BQ CO VE GY SR GF EC PE BO BR PY UY AR CL FK",
  },
  {
    id: "africa",
    slug: "africa",
    name: "Africa",
    scope: "Here Africa means the whole continent, including Egypt and the rest of North Africa.",
    codes:
      "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU YT MA MZ NA NE NG RE RW SH ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW",
  },
  {
    id: "middle-east",
    slug: "middle-east",
    name: "Middle East",
    scope: "Here Middle East means Western Asia: Turkey, the Levant, Iraq, Iran, and the Arabian Peninsula. Egypt is grouped under Africa.",
    codes: "TR IL PS JO LB SY IQ IR SA AE QA KW BH OM YE",
  },
];

const BY_CODE = new Map<string, Region>();
for (const region of REGIONS) {
  for (const code of region.codes.split(" ")) BY_CODE.set(code, region);
}

export function regionForCountry(code: string | null | undefined): Region | null {
  return BY_CODE.get((code || "").toUpperCase()) || null;
}

export function regionBySlug(slug: string): Region | null {
  return REGIONS.find((region) => region.slug === slug) || null;
}

/**
 * A region hub is only worth indexing when it compares at least two countries.
 * With one country it would repeat that country's page word for word.
 */
export const MIN_INDEXABLE_COUNTRIES = 2;

export type RegionCountry = {
  code: string;
  slug: string;
  label: string;
  exchanges: Exchange[];
  cities: string[];
};

export type RegionGroup = {
  region: Region;
  exchanges: Exchange[];
  countries: RegionCountry[];
  indexable: boolean;
};

function citiesOf(list: Exchange[]): string[] {
  return [...new Set(list.map((exchange) => exchange.city).filter((city): city is string => Boolean(city)))].sort((a, b) =>
    a.localeCompare(b),
  );
}

/** Every region, in a fixed order, with the exchanges it holds. A region with no listings still appears. */
export function regionGroups(list: Exchange[]): RegionGroup[] {
  const buckets = new Map<RegionId, Map<string, Exchange[]>>();
  for (const exchange of list) {
    const region = regionForCountry(exchange.country);
    if (!region || !exchange.country) continue;
    const countries = buckets.get(region.id) || new Map<string, Exchange[]>();
    const code = exchange.country.toUpperCase();
    countries.set(code, [...(countries.get(code) || []), exchange]);
    buckets.set(region.id, countries);
  }
  return REGIONS.map((region) => {
    const countries = [...(buckets.get(region.id) || new Map<string, Exchange[]>()).entries()]
      .map(([code, exchanges]) => ({
        code,
        slug: code.toLowerCase(),
        label: countryName(code),
        exchanges: sortExchangesByName(exchanges),
        cities: citiesOf(exchanges),
      }))
      .sort((a, b) => b.exchanges.length - a.exchanges.length || a.label.localeCompare(b.label));
    return {
      region,
      countries,
      exchanges: sortExchangesByName(countries.flatMap((country) => country.exchanges)),
      indexable: countries.length >= MIN_INDEXABLE_COUNTRIES,
    };
  });
}

/** Listed countries whose code is not in any region (a typo or a territory we do not map). */
export function unregionedCountries(list: Exchange[]): string[] {
  return [...new Set(list.map((exchange) => (exchange.country || "").toUpperCase()).filter((code) => code && !BY_CODE.has(code)))];
}

export type TrailStep = { name: string; path: string };

/** Breadcrumb steps between the directory home and a country: Countries, then the region hub when it is indexable. */
export function countryTrail(code: string | null | undefined, groups: RegionGroup[]): TrailStep[] {
  const steps: TrailStep[] = [{ name: "Countries", path: "/countries" }];
  const region = regionForCountry(code);
  const group = region ? groups.find((candidate) => candidate.region.id === region.id) : null;
  if (group?.indexable) steps.push({ name: group.region.name, path: `/regions/${group.region.slug}` });
  return steps;
}
