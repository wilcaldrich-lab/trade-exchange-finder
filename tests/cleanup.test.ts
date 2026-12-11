import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { logPoolError } from "../src/lib/db";
import { clauseDescription, exchangeSummary } from "../src/lib/exchange-seo";
import { loadSeedExchanges } from "../src/lib/catalog";
import { referrerIsOwnSite, shouldLogSponsorClick } from "../src/lib/go-clicks";
import { META_DESCRIPTION_MAX } from "../src/lib/seo";

const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

function req(headers: Record<string, string>, method = "GET") {
  return { method, headers: new Headers(headers) };
}

test("/go clicks are logged only when the Referer is one of our own pages", () => {
  const base = { "user-agent": BROWSER, "accept-language": "en-US" };
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "https://barterexchanges.org/" })), true);
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "https://barterexchanges.org/country/br" })), true);
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "https://www.barterexchanges.org/sponsor" })), true);
  // No referrer: direct hits, probes, and sweeps.
  assert.equal(shouldLogSponsorClick(req(base)), false);
  // Off-site referrers.
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "https://example.com/" })), false);
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "https://barterexchanges.org.evil.com/" })), false);
  assert.equal(shouldLogSponsorClick(req({ ...base, referer: "not a url" })), false);
  assert.equal(referrerIsOwnSite("javascript:alert(1)"), false);
});

test("/go clicks skip bots, HEAD requests, and prefetches even with our Referer", () => {
  const own = { referer: "https://barterexchanges.org/", "accept-language": "en-US" };
  for (const ua of ["Googlebot/2.1", "curl/8.0", "python-requests/2.31", "HeadlessChrome/131", ""]) {
    assert.equal(shouldLogSponsorClick(req({ ...own, "user-agent": ua })), false, ua);
  }
  assert.equal(shouldLogSponsorClick(req({ referer: own.referer, "user-agent": BROWSER })), false, "no accept-language");
  assert.equal(shouldLogSponsorClick(req({ ...own, "user-agent": BROWSER }, "HEAD")), false);
  assert.equal(shouldLogSponsorClick(req({ ...own, "user-agent": BROWSER, "sec-purpose": "prefetch" })), false);
  assert.equal(shouldLogSponsorClick(req({ ...own, "user-agent": BROWSER, purpose: "prefetch" })), false);
});

test("the /go route still redirects and only logs through shouldLogSponsorClick", () => {
  const source = readFileSync("src/app/go/[sponsor]/route.ts", "utf8");
  assert.equal((source.match(/if \(shouldLogSponsorClick\(request\)\) await logSponsorClick/g) || []).length, 2);
  assert.match(source, /NextResponse\.redirect\(new URL\("\/sponsor", origin\), 302\)/);
});

test("no exchange meta description ends in an ellipsis or exceeds 155 characters", () => {
  const exchanges = loadSeedExchanges();
  assert.ok(exchanges.length >= 75);
  for (const exchange of exchanges) {
    const description = exchangeSummary(exchange);
    assert.ok(description.length <= META_DESCRIPTION_MAX, `${exchange.slug}: ${description.length}`);
    assert.doesNotMatch(description, /…|\.\.\./, `${exchange.slug}: ${description}`);
    assert.match(description, /[.!?)]$/, `${exchange.slug}: ${description}`);
  }
});

test("long exchange descriptions end at a clause or fall back to the listing's own name and place", () => {
  const exchanges = loadSeedExchanges();
  const bySlug = new Map(exchanges.map((exchange) => [exchange.slug, exchange]));
  const expect: Record<string, RegExp> = {
    "barter-de-mexico": /^Barter de México .*, with broker offices or barter stores in Mexico City\.$/,
    "clube-de-permuta-portugal": /^Clube de Permuta Portugal is the European franchise of the already-listed Brazilian Clube de Permuta\.$/,
    sardex: /^Sardex \(branded SardexPay on the current site\) is an Italian complementary-currency community, based in Sardinia\.$/,
  };
  for (const [slug, pattern] of Object.entries(expect)) {
    const exchange = bySlug.get(slug);
    assert.ok(exchange, slug);
    assert.match(exchangeSummary(exchange), pattern);
  }
  for (const slug of ["americas-barter-exchange", "exchange-enterprises", "loycal", "tradaq-brasil", "united-economy"]) {
    const exchange = bySlug.get(slug);
    assert.ok(exchange, slug);
    const description = exchangeSummary(exchange);
    assert.ok(description.startsWith(`${exchange.name} in `), `${slug}: ${description}`);
    assert.match(description, /Business barter exchange listing\.$/);
  }
  assert.equal(clauseDescription("Short clause, too small."), null);
});

test("idle Neon disconnects are warnings; other pool errors stay errors", () => {
  const calls: string[] = [];
  const warn = (m: string) => calls.push(`warn:${m}`);
  const fail = (m: string) => calls.push(`error:${m}`);
  logPoolError(new Error("Connection terminated unexpectedly"), warn, fail);
  const reset = Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" });
  logPoolError(reset, warn, fail);
  logPoolError(new Error("password authentication failed"), warn, fail);
  assert.deepEqual(calls, [
    "warn:Connection terminated unexpectedly",
    "warn:read ECONNRESET",
    "error:password authentication failed",
  ]);
  const db = readFileSync("src/lib/db.ts", "utf8");
  assert.match(db, /current\.pool\.on\("error", \(error\) => \{[\s\S]*?logPoolError\(error\);/);
});
