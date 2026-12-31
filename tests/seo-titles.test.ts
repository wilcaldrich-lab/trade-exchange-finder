import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { loadSeedExchanges } from "../src/lib/catalog";
import { toExchange } from "../src/lib/exchange";
import {
  EXCHANGE_DESCRIPTION_MAX,
  EXCHANGE_TITLE_MAX,
  exchangeSummary,
  exchangeTitle,
} from "../src/lib/exchange-seo";
import { HOME_TITLE, homeDescription } from "../src/lib/home-seo";
import { countryName } from "../src/lib/places";

test("home page title and description match the directory searches", () => {
  assert.ok(HOME_TITLE.length <= 60, HOME_TITLE);
  assert.match(HOME_TITLE, /barter exchanges/i);
  assert.match(HOME_TITLE, /trade exchanges/i);
  assert.match(HOME_TITLE, /worldwide/i);
  for (const [exchanges, countries] of [[75, 20], [100, 20], [999, 99], [1500, 150], [1, 1], [0, 0]]) {
    const description = homeDescription(exchanges, countries);
    assert.ok(description.length >= 150 && description.length <= 160, description.length + ": " + description);
    assert.match(description, /barter exchange/i);
    assert.match(description, /trade exchange/i);
    assert.match(description, /barter club/i);
  }
  const source = readFileSync("src/app/page.tsx", "utf8");
  assert.match(source, /title: \{ absolute: homeTitle \}/);
  assert.match(source, /pageAlternates\("\/"\)/);
});

test("every exchange search title and description has the expected length and format", () => {
  const titles = new Set<string>();
  for (const exchange of loadSeedExchanges()) {
    const title = exchangeTitle(exchange);
    const description = exchangeSummary(exchange);
    assert.ok(title.startsWith(exchange.name), title);
    assert.ok(title.length <= EXCHANGE_TITLE_MAX, title.length + ": " + title);
    assert.ok(description.startsWith(exchange.name), description);
    assert.ok(description.length >= 60 && description.length <= EXCHANGE_DESCRIPTION_MAX, description.length + ": " + description);
    assert.doesNotMatch(description, /…|\.\.\.|already-listed|undefined|null/);
    assert.match(description, /[.!?]$/);
    assert.match(
      description,
      /(?:See|Find|Compare|Explore|Get|Read)\b[^.]*\.$/,
      description,
    );
    if (exchange.city) assert.ok(description.includes(exchange.city), description);
    assert.ok(!titles.has(title), "duplicate title: " + title);
    titles.add(title);
  }
  const page = readFileSync("src/app/exchange/[slug]/page.tsx", "utf8");
  assert.match(page, /title: \{ absolute: title \}/);
  assert.match(page, /pageAlternates\(path\)/);
});

test("Southern Barter Exchange leads with its name and gives its location and a reason to click", () => {
  const southern = loadSeedExchanges().find((exchange) => exchange.slug === "southern-barter-exchange");
  assert.ok(southern);
  assert.equal(exchangeTitle(southern), "Southern Barter Exchange — Little Rock, AR: Website & Info");
  const description = exchangeSummary(southern);
  assert.match(description, /^Southern Barter Exchange \(Little Rock, AR/);
  assert.match(description, /1982/);
  assert.match(description, /contacts and website\.$/);
});

test("exchange titles shorten or drop the brand before dropping the location", () => {
  const make = (name: string) =>
    toExchange({ name, slug: "test", city: "Basel", state_region: "Basel-Stadt", country: "CH", description: null })!;
  const short = make("Short");
  assert.equal(exchangeTitle(short), "Short — Basel, Switzerland | Trade Exchange Finder");
  const medium = make("A medium length barter name");
  assert.ok(exchangeTitle(medium).length <= 60);
  assert.ok(exchangeTitle(medium).includes("Basel, Switzerland"));
  assert.doesNotMatch(exchangeTitle(medium), /\| Trade Exchange Finder$/);
  const long = make("A much longer barter exchange name for testing");
  assert.ok(exchangeTitle(long).startsWith(long.name));
  assert.ok(exchangeTitle(long).length <= 60);
  assert.doesNotMatch(exchangeTitle(long), /\| Trade/);

  const missing = toExchange({ name: "Unknown Exchange", slug: "unknown" })!;
  assert.equal(exchangeTitle(missing), "Unknown Exchange | Trade Exchange Finder");
  assert.match(exchangeSummary(missing), /^Unknown Exchange\./);
  assert.doesNotMatch(exchangeSummary(missing), /website|contact/i);
  assert.match(exchangeSummary(short), new RegExp(countryName("CH")));
});
