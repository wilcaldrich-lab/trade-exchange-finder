import { NOT_PUBLISHED } from "@/lib/format";
import { slugify } from "@/lib/slug";

const US_STATES: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
};

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  TH: "Thailand",
  GB: "United Kingdom",
  SG: "Singapore",
  IT: "Italy",
  BR: "Brazil",
  BE: "Belgium",
  AU: "Australia",
  NZ: "New Zealand",
  CH: "Switzerland",
  IN: "India",
  MX: "Mexico",
  NL: "Netherlands",
  JP: "Japan",
  TR: "Turkey",
  PL: "Poland",
  PT: "Portugal",
  SE: "Sweden",
  EG: "Egypt",
};

/** Non-US regions in the directory, including postal codes and the published name. */
const REGION_NAMES: Record<string, string> = {
  "CA:ON": "Ontario",
  "CA:ONTARIO": "Ontario",
  "TH:BANGKOK": "Bangkok",
  "GB:NORTH YORKSHIRE": "North Yorkshire",
  "GB:DORSET": "Dorset",
  "IT:LOMBARDY": "Lombardy",
  "IT:SARDINIA": "Sardinia",
  "IT:VENETO": "Veneto",
  "IT:ABRUZZO": "Abruzzo",
  "NL:UTRECHT": "Utrecht",
  "JP:TOKYO": "Tokyo",
  "BR:SP": "São Paulo",
  "BR:SAO PAULO": "São Paulo",
  "BR:MG": "Minas Gerais",
  "BR:MINAS GERAIS": "Minas Gerais",
  "BE:BRUSSELS": "Brussels",
  "BE:FLANDERS": "Flanders",
  "CA:AB": "Alberta",
  "CA:ALBERTA": "Alberta",
  "CH:BASEL-STADT": "Basel-Stadt",
  "IN:MAHARASHTRA": "Maharashtra",
  "IN:DELHI": "Delhi",
  "TR:ISTANBUL": "Istanbul",
  "SE:OSTERGOTLAND": "Östergötland",
  "SE:ÖSTERGÖTLAND": "Östergötland",
  "MX:CDMX": "Mexico City",
  "MX:MEXICO CITY": "Mexico City",
};

export function stateName(state: string | null | undefined, country: string | null | undefined): string | null {
  if (!state || !state.trim()) return null;
  const countryCode = (country || "").toUpperCase();
  const code = state.trim().toUpperCase();
  const folded = code.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  if (countryCode === "US") {
    if (US_STATES[code]) return US_STATES[code];
    const byName = Object.entries(US_STATES).find(([, name]) => name.toUpperCase() === folded);
    if (byName) return byName[1];
  }
  return REGION_NAMES[`${countryCode}:${code}`] || REGION_NAMES[`${countryCode}:${folded}`] || state.trim();
}

export function stateSlug(state: string | null | undefined, country?: string | null): string {
  const name = stateName(state, country);
  return name ? slugify(name) : "";
}

export function stateLabel(state: string | null | undefined, country: string | null | undefined): string {
  return stateName(state, country) || NOT_PUBLISHED;
}

let regionNames: Intl.DisplayNames | null | undefined;

/** English name for any ISO country code, so a new country is never shown as a bare code. */
function isoCountryName(code: string): string | null {
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    } catch {
      regionNames = null;
    }
  }
  const name = regionNames?.of(code);
  return name && name !== code && name !== "Unknown Region" ? name : null;
}

export function countryName(code: string | null | undefined): string {
  if (!code) return NOT_PUBLISHED;
  const upper = code.toUpperCase();
  return COUNTRY_NAMES[upper] || isoCountryName(upper) || upper;
}

export function locationLine(input: {
  city: string | null;
  state_region: string | null;
  country: string | null;
}): string {
  const state = input.state_region
    ? input.country?.toUpperCase() === "US"
      ? input.state_region.toUpperCase()
      : stateLabel(input.state_region, input.country)
    : null;
  const country =
    input.country && input.country.toUpperCase() !== "US" ? countryName(input.country) : null;
  const parts = [input.city, state, country].filter((part): part is string => Boolean(part));
  return parts.length ? parts.join(", ") : NOT_PUBLISHED;
}
