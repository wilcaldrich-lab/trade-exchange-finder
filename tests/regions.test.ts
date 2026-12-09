import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { loadSeedExchanges } from "../src/lib/catalog";
import { countryGroups } from "../src/lib/directory";
import { toExchange, type Exchange } from "../src/lib/exchange";
import { exchangeSummary, exchangeTitle } from "../src/lib/exchange-seo";
import { pageAlternates, fitDescription, META_DESCRIPTION_MAX, OG_LOCALE } from "../src/lib/seo";
import { shareMetadata } from "../src/lib/og";
import { countryName } from "../src/lib/places";
import { buildRegionSeo } from "../src/lib/region-seo";
import { REGIONS, countryTrail, regionBySlug, regionForCountry, regionGroups, unregionedCountries } from "../src/lib/regions";

const exchanges = loadSeedExchanges();

function make(overrides: Record<string, unknown>): Exchange {
  const made = toExchange({ name: "Test Exchange", slug: "test-exchange", ...overrides });
  assert.ok(made);
  return made;
}

test("every country in the catalog belongs to exactly one region", () => {
  assert.deepEqual(unregionedCountries(exchanges), []);
  const seen = new Map<string, string>();
  for (const region of REGIONS) {
    for (const code of region.codes.split(" ")) {
      assert.match(code, /^[A-Z]{2}$/, code);
      assert.equal(seen.has(code), false, `${code} is in ${seen.get(code)} and ${region.id}`);
      seen.set(code, region.id);
    }
  }
  const groups = regionGroups(exchanges);
  const placed = groups.reduce((sum, group) => sum + group.exchanges.length, 0);
  assert.equal(placed, exchanges.filter((exchange) => exchange.country).length);
});

test("region assignments follow the documented choices", () => {
  const pick = (code: string) => regionForCountry(code)?.slug;
  assert.equal(pick("US"), "north-america");
  assert.equal(pick("CA"), "north-america");
  assert.equal(pick("MX"), "latin-america");
  assert.equal(pick("BR"), "latin-america");
  assert.equal(pick("GB"), "europe");
  assert.equal(pick("CH"), "europe");
  assert.equal(pick("TR"), "middle-east");
  assert.equal(pick("EG"), "africa");
  assert.equal(pick("AU"), "asia-pacific");
  assert.equal(pick("IN"), "asia-pacific");
  assert.equal(pick("jp"), "asia-pacific");
  assert.equal(regionForCountry("ZZ"), null);
  assert.equal(regionForCountry(null), null);
  assert.equal(regionBySlug("europe")?.name, "Europe");
  assert.equal(regionBySlug("atlantis"), null);
  assert.deepEqual(REGIONS.map((region) => region.slug), ["north-america", "europe", "asia-pacific", "latin-america", "africa", "middle-east"]);
});

test("a hub is indexable only when it compares two or more listed countries", () => {
  const one = regionGroups([make({ country: "EG", city: "Cairo" }), make({ slug: "b", country: "EG" })]);
  const africa = one.find((group) => group.region.slug === "africa");
  assert.equal(africa?.exchanges.length, 2);
  assert.equal(africa?.indexable, false);
  const two = regionGroups([make({ country: "EG" }), make({ slug: "b", country: "ZA" })]);
  assert.equal(two.find((group) => group.region.slug === "africa")?.indexable, true);
  const none = regionGroups([]);
  assert.equal(none.length, REGIONS.length);
  assert.ok(none.every((group) => !group.indexable && group.exchanges.length === 0));
});

test("region copy is built only from the listings it is given", () => {
  for (const group of regionGroups(exchanges)) {
    const seo = buildRegionSeo(group);
    assert.ok(seo.description.length <= META_DESCRIPTION_MAX, `${group.region.slug}: ${seo.description.length}`);
    assert.ok(seo.title.length + " | Trade Exchange Finder".length <= 66, seo.title);
    const text = JSON.stringify(seo);
    assert.equal(seo.count, group.exchanges.length);
    assert.doesNotMatch(text, /undefined|NaN|null/);
    if (!group.exchanges.length) {
      assert.match(seo.lede, /No exchanges are listed/);
      assert.deepEqual(seo.faq, []);
      continue;
    }
    assert.match(seo.intro[0], new RegExp(`lists ${group.exchanges.length} business barter`));
    for (const country of group.countries) assert.ok(text.includes(country.label), `${country.label} named`);
  }
});

test("an empty region says so honestly", () => {
  const empty = regionGroups([]).find((group) => group.region.slug === "africa");
  assert.ok(empty);
  const seo = buildRegionSeo(empty);
  assert.match(seo.intro[0], /no listed business barter exchange in Africa/i);
  assert.match(seo.description, /No business barter exchanges are listed in Africa yet/);
  assert.ok(seo.description.length <= META_DESCRIPTION_MAX);
});

test("country trail adds the region only when its hub is indexable", () => {
  const groups = regionGroups(exchanges);
  const europe = countryTrail("it", groups);
  assert.deepEqual(europe.map((step) => step.path), ["/countries", "/regions/europe"]);
  const lone = regionGroups([make({ country: "EG" })]);
  assert.deepEqual(countryTrail("EG", lone).map((step) => step.path), ["/countries"]);
  assert.deepEqual(countryTrail(null, groups).map((step) => step.path), ["/countries"]);
});

test("countryName names any ISO code, not only the listed ones", () => {
  assert.equal(countryName("ZA"), "South Africa");
  assert.equal(countryName("za"), "South Africa");
  assert.equal(countryName("US"), "United States");
  assert.equal(countryName("ZZ"), "ZZ");
  assert.equal(countryName("USA"), "USA");
});

test("alternates and og:locale describe an English-only site", () => {
  const alt = pageAlternates("/country/it");
  assert.equal(alt.canonical, "/country/it");
  assert.deepEqual(alt.languages, { en: "/country/it", "x-default": "/country/it" });
  assert.equal(OG_LOCALE, "en_US");
  assert.equal(shareMetadata({ title: "T", description: "D", url: "/" }).openGraph.locale, "en_US");
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.match(layout, /locale: "en_US"/);
  assert.match(layout, /<html lang="en"/);
});

test("fitDescription never cuts a sentence in half when a whole one fits", () => {
  const text = "First sentence is short. Second sentence is also fairly short and tidy. " + "Third ".repeat(40) + "ends here.";
  const fitted = fitDescription(text);
  assert.ok(fitted.length <= META_DESCRIPTION_MAX);
  assert.equal(fitted, "First sentence is short. Second sentence is also fairly short and tidy.");
  const long = fitDescription("word ".repeat(80));
  assert.ok(long.length <= META_DESCRIPTION_MAX);
  assert.ok(long.endsWith("…"));
  assert.equal(fitDescription("Short and sweet."), "Short and sweet.");
});

test("every exchange has a title and description that fit a search result", () => {
  for (const exchange of exchanges) {
    const title = exchangeTitle(exchange);
    // A name that is already long is used as is. Anything we add must fit.
    assert.ok(title === exchange.name || title.length + " | Trade Exchange Finder".length <= 66, `${exchange.slug}: ${title}`);
    assert.ok(title.startsWith(exchange.name.slice(0, 20)) || exchange.name.length > 40, title);
    const description = exchangeSummary(exchange);
    assert.ok(description.length <= META_DESCRIPTION_MAX, `${exchange.slug}: ${description.length}`);
    assert.ok(description.length > 20, exchange.slug);
  }
});

test("hub pages exist, are counted, and keep thin regions out of search", () => {
  for (const file of ["src/app/regions/[region]/page.tsx", "src/app/countries/page.tsx"]) {
    assert.ok(existsSync(file), file);
    const source = readFileSync(file, "utf8");
    assert.match(source, /<CountView \/>/, file);
    assert.match(source, /pageAlternates\(/, file);
    assert.match(source, /BreadcrumbList/, file);
    assert.match(source, /shareMetadata\(/, file);
  }
  const region = readFileSync("src/app/regions/[region]/page.tsx", "utf8");
  assert.match(region, /robots: group\.indexable \? undefined : \{ index: false, follow: true \}/);
  assert.match(region, /notFound\(\)/);
  assert.match(region, /FAQPage/);
  assert.match(region, /ItemList/);
});

test("home, footer, header, and exchange pages link to the hubs", () => {
  assert.match(readFileSync("src/components/DirectoryPage.tsx", "utf8"), /Browse by region/);
  assert.match(readFileSync("src/components/Footer.tsx", "utf8"), /\/regions\/\$\{group\.region\.slug\}/);
  assert.match(readFileSync("src/components/Footer.tsx", "utf8"), /href="\/countries"/);
  assert.match(readFileSync("src/components/Header.tsx", "utf8"), /href="\/countries"/);
  const exchange = readFileSync("src/app/exchange/[slug]/page.tsx", "utf8");
  assert.match(exchange, /countryTrail\(/);
  assert.match(exchange, /\/regions\/\$\{regionGroup\.region\.slug\}/);
  assert.match(readFileSync("src/components/CountryContext.tsx", "utf8"), /\/regions\/\$\{regionGroup\.region\.slug\}/);
});

test("the country list on the catalog matches the region groups", () => {
  const countries = countryGroups(exchanges);
  const fromRegions = regionGroups(exchanges).flatMap((group) => group.countries.map((country) => country.slug));
  assert.deepEqual(new Set(fromRegions), new Set(countries.keys()));
  assert.equal(fromRegions.length, countries.size);
});

test("fitDescription keeps abbreviations like S.r.l. and U.S. inside one sentence", () => {
  const abrex =
    "Abrex is an Abruzzo commercial-credit circuit (Sardex-style) that works like a business barter exchange. It is operated by Abrex S.r.l. Member businesses exchange goods and services using credits.";
  const fitted = fitDescription(abrex);
  assert.equal(fitted, "Abrex is an Abruzzo commercial-credit circuit (Sardex-style) that works like a business barter exchange.");
  assert.doesNotMatch(fitDescription("Based in the U.S. " + "word ".repeat(40) + "Done."), /^\w\.$/);
});

test("no exchange description ends in a dangling fragment", () => {
  for (const exchange of exchanges) {
    const description = exchangeSummary(exchange);
    assert.doesNotMatch(description, /(?:^|\s)[A-Za-z]\.$/, `${exchange.slug}: ${description}`);
    assert.match(description, /[.!?…)]$/, `${exchange.slug}: ${description}`);
  }
});

test("static page descriptions fit a search result", () => {
  for (const file of ["src/app/guide/page.tsx", "src/app/badge/page.tsx", "src/app/submit/page.tsx", "src/app/sponsor/page.tsx", "src/app/privacy/page.tsx"]) {
    const source = readFileSync(file, "utf8");
    const match = source.match(/const description =\s*\n?\s*"((?:[^"\\]|\\.)*)"/);
    assert.ok(match, file);
    assert.ok(match[1].length <= META_DESCRIPTION_MAX, `${file}: ${match[1].length}`);
  }
});
