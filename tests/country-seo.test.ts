import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { buildCountrySeo, countryTerms } from "../src/lib/country-seo";
import { loadSeedExchanges } from "../src/lib/catalog";
import { countryGroups } from "../src/lib/directory";

test("every listed country gets a keyworded title, a short description, and data-only FAQ answers", () => {
  const groups = countryGroups(loadSeedExchanges());
  assert.ok(groups.size >= 20);
  for (const [code, list] of groups) {
    const seo = buildCountrySeo(code, list);
    assert.match(seo.title, new RegExp(`^Barter & trade exchanges in ${seo.label}$`));
    assert.ok(seo.description.length <= 155, `${code} description is ${seo.description.length} chars`);
    assert.ok(seo.description.includes(String(list.length)));
    assert.doesNotMatch(seo.description, /…/);
    assert.doesNotMatch(seo.description, /Unpublished fees/);
    assert.match(seo.description, /Compare cities, networks, and published fees\.$/);
    assert.ok(seo.faq.length >= 3);
    assert.ok(seo.terms.length >= 3);
    for (const item of seo.faq) assert.ok(item.q.endsWith("?") && item.a.length > 20);
    // Counts in the copy must match the catalog.
    assert.ok(seo.faq[0].a.startsWith(`${list.length} `), code);
  }
});

test("fee wording follows the catalog and never invents a figure", () => {
  const list = loadSeedExchanges().filter((exchange) => exchange.country === "AU");
  const seo = buildCountrySeo("AU", list);
  const copy = [...seo.intro, ...seo.faq.map((item) => item.a)].join(" ");
  assert.doesNotMatch(copy, /\d+(\.\d+)?\s?%/);
  assert.match(copy, /Not published|not published|not that it is free/);
});

test("unknown countries fall back to generic terms", () => {
  assert.deepEqual(countryTerms("ZZ"), ["barter exchange", "trade exchange", "business barter"]);
});

test("IndexNow key file matches the key the ping script uses", () => {
  const script = readFileSync(new URL("../scripts/indexnow.mjs", import.meta.url), "utf8");
  const key = script.match(/const KEY = "([0-9a-f]{32})"/)?.[1];
  assert.ok(key);
  const file = new URL(`../public/${key}.txt`, import.meta.url);
  assert.ok(existsSync(file));
  assert.equal(readFileSync(file, "utf8"), key);
  const others = readdirSync(new URL("../public/", import.meta.url)).filter((name) => name !== `${key}.txt`);
  assert.deepEqual(others.filter((name) => !/^badge(-dark|-light)?\.svg$/.test(name)), []);
});

test("a fee note that says no figure was found does not count as a published fee", () => {
  const list = loadSeedExchanges().filter((exchange) => exchange.slug === "bartercard-australia");
  assert.equal(list.length, 1);
  assert.ok(list[0].fees_notes);
  assert.equal(list[0].cash_fee_percent, null);
  const seo = buildCountrySeo("AU", list);
  assert.match(seo.faq.find((item) => item.q.includes("publish their fees"))!.a, /has not published a fee figure/);
});

test("countries that gained a listing on 2026-12-07 count it, and fee wording counts only real figures", () => {
  const all = loadSeedExchanges();
  const au = buildCountrySeo("AU", all.filter((exchange) => exchange.country === "AU"));
  assert.equal(au.count, 2);
  assert.match(au.faq[0].a, /Bartercard Australia/);
  assert.match(au.faq[0].a, /B2B Barter/);
  assert.match(au.faq.find((item) => item.q.includes("publish their fees"))!.a, /1 of the 2 listed exchanges/);
  const nz = buildCountrySeo("NZ", all.filter((exchange) => exchange.country === "NZ"));
  assert.equal(nz.count, 2);
  assert.match(nz.faq[0].a, /Ozone/);
  const india = buildCountrySeo("IN", all.filter((exchange) => exchange.country === "IN"));
  assert.equal(india.count, 3);
  assert.match(india.faq[0].a, /Corporate Barter/);
  for (const seo of [au, nz, india]) {
    const copy = [...seo.intro, ...seo.faq.map((item) => item.a)].join(" ");
    assert.doesNotMatch(copy, /\d+(\.\d+)?\s?%/);
  }
});
