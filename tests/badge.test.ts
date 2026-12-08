import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import nextConfig from "../next.config";
import {
  BADGE_ALT,
  BADGE_HEIGHT,
  BADGE_WIDTH,
  badgeImageUrl,
  badgeSnippet,
  badgeSnippetMultiline,
  badgeTargetUrl,
  isBadgeSlug,
} from "../src/lib/badge";

const ORIGIN = "https://barterexchanges.org";
const UTM = "utm_source=badge&utm_medium=referral&utm_campaign=listed-badge";

test("badge link points at the exchange listing with the badge UTM tags", () => {
  assert.equal(badgeTargetUrl("itex", ORIGIN), `${ORIGIN}/exchange/itex?${UTM}`);
  assert.equal(badgeTargetUrl(null, ORIGIN), `${ORIGIN}/?${UTM}`);
});

test("embed snippet is a plain followed link around the hosted badge image", () => {
  const html = badgeSnippet("itex", "dark", "svg", ORIGIN);
  assert.equal(
    html,
    `<a href="${ORIGIN}/exchange/itex?${UTM}"><img src="${ORIGIN}/badge.svg" width="180" height="60" alt="Listed on Trade Exchange Finder" style="border:0"></a>`,
  );
  assert.doesNotMatch(html, /rel=/);
  assert.doesNotMatch(html, /nofollow|display:\s*none|hidden/i);
});

test("light and PNG variants use their own stable file names", () => {
  assert.equal(badgeImageUrl("light", "svg", ORIGIN), `${ORIGIN}/badge-light.svg`);
  assert.equal(badgeImageUrl("dark", "png", ORIGIN), `${ORIGIN}/badge.png`);
  assert.equal(badgeImageUrl("light", "png", ORIGIN), `${ORIGIN}/badge-light.png`);
  assert.match(badgeSnippet("itex", "light", "svg", ORIGIN), /src="https:\/\/barterexchanges\.org\/badge-light\.svg"/);
  assert.match(badgeSnippet("itex", "dark", "png", ORIGIN), /src="https:\/\/barterexchanges\.org\/badge\.png"/);
});

test("multiline snippet keeps the same markup, just broken across lines", () => {
  const multi = badgeSnippetMultiline("itex", "dark", "svg", ORIGIN);
  assert.equal(multi.replace(/\n\s*/g, ""), badgeSnippet("itex", "dark", "svg", ORIGIN));
  assert.equal(multi.split("\n").length, 3);
});

test("a slug that is not a plain slug never ends up in the link", () => {
  for (const bad of ['x"><script>', "../admin", "ITEX", "a b", "", "-lead", "trail-"]) {
    assert.equal(isBadgeSlug(bad), false, bad);
    assert.equal(badgeTargetUrl(bad, ORIGIN), `${ORIGIN}/?${UTM}`, bad);
  }
  assert.equal(isBadgeSlug("badger-barter"), true);
});

test("badge image files exist and the SVGs are self-contained", () => {
  for (const file of ["badge.svg", "badge-dark.svg", "badge-light.svg"]) {
    assert.ok(existsSync(`public/${file}`), file);
  }
  for (const file of ["badge.svg", "badge-dark.svg", "badge-light.svg"]) {
    const svg = readFileSync(`public/${file}`, "utf8");
    assert.match(svg, /<svg[^>]*width="180" height="60" viewBox="0 0 180 60"/, file);
    assert.match(svg, /<title>Listed on Trade Exchange Finder - barterexchanges\.org<\/title>/, file);
    assert.doesNotMatch(svg, /<script|<text|href=|url\((?!#)/i, file);
  }
  assert.equal(readFileSync("public/badge.svg", "utf8"), readFileSync("public/badge-dark.svg", "utf8"));
  assert.equal(BADGE_WIDTH, 180);
  assert.equal(BADGE_HEIGHT, 60);
  assert.equal(BADGE_ALT, "Listed on Trade Exchange Finder");
});

test("badge files get long cache headers and no cross-origin resource block", async () => {
  const rules = await nextConfig.headers!();
  const badgeRule = rules.find((rule) => rule.source.includes("badge"));
  assert.ok(badgeRule, "badge header rule");
  const cache = badgeRule.headers.find((header) => header.key === "Cache-Control");
  assert.match(String(cache?.value), /max-age=86400/);
  assert.match(String(cache?.value), /s-maxage=604800/);
  for (const rule of rules) {
    assert.ok(!rule.headers.some((header) => header.key.toLowerCase() === "cross-origin-resource-policy"));
  }
  const pattern = new RegExp(`^${badgeRule.source.replace(/:(\w+)\(([^)]+)\)/g, "($2)")}$`);
  for (const path of ["/badge.svg", "/badge-dark.svg", "/badge-light.svg"]) assert.match(path, pattern);
  for (const path of ["/badge.svg", "/badge-dark.svg", "/badge-light.svg", "/badge.png", "/badge-light.png"]) assert.match(path, pattern);
  for (const path of ["/badge", "/badger.svg", "/exchange/badger-barter"]) assert.doesNotMatch(path, pattern);
});

test("PNG fallbacks are rewritten to the badge PNG route", async () => {
  const rewrites = await nextConfig.rewrites!();
  const list = (Array.isArray(rewrites) ? rewrites : rewrites.afterFiles) ?? [];
  const map = new Map(list.map((rule) => [rule.source, rule.destination]));
  assert.equal(map.get("/badge.png"), "/badge-png/dark");
  assert.equal(map.get("/badge-dark.png"), "/badge-png/dark");
  assert.equal(map.get("/badge-light.png"), "/badge-png/light");
  const route = readFileSync("src/app/badge-png/[theme]/route.tsx", "utf8");
  assert.match(route, /badge-light\.svg/);
  assert.match(route, /max-age=86400/);
  assert.match(route, /s-maxage=604800/);
  assert.match(route, /CDN-Cache-Control/);
  assert.match(route, /Vercel-CDN-Cache-Control/);
});

test("exchange pages include the badge section, and JSON-LD and the view beacon stay", () => {
  const page = readFileSync("src/app/exchange/[slug]/page.tsx", "utf8");
  assert.match(page, /<ListedBadgeSection slug=\{exchange\.slug\} name=\{exchange\.name\} \/>/);
  assert.equal((page.match(/<JsonLd /g) || []).length, 2);
  assert.match(page, /<CountView \/>/);
});
