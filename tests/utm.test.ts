import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cleanUtm, readUtmFromSearch } from "../src/lib/utm";
import { isConnectionLost } from "../src/lib/db";

test("utm values are normalized and junk is dropped", () => {
  assert.equal(cleanUtm("badge"), "badge");
  assert.equal(cleanUtm(" Badge "), "badge");
  assert.equal(cleanUtm("listed-badge"), "listed-badge");
  assert.equal(cleanUtm(""), "");
  assert.equal(cleanUtm("bad value"), "");
  assert.equal(cleanUtm("<script>"), "");
  assert.equal(cleanUtm("a".repeat(81)), "");
  assert.equal(cleanUtm(12), "");
});

test("badge landing query keeps utm_source and utm_campaign", () => {
  const utm = readUtmFromSearch("?utm_source=badge&utm_medium=referral&utm_campaign=listed-badge");
  assert.deepEqual(utm, { utmSource: "badge", utmCampaign: "listed-badge" });
  assert.deepEqual(readUtmFromSearch(""), { utmSource: "", utmCampaign: "" });
});

test("browser beacon sends utm fields separately from the path", () => {
  const component = readFileSync("src/components/CountView.tsx", "utf8");
  assert.match(component, /window\.location\.search/);
  assert.match(component, /utm_source/);
  assert.match(component, /utm_campaign/);
  const route = readFileSync("src/app/api/pv/route.ts", "utf8");
  assert.match(route, /utm_source/);
  assert.match(route, /pageview_campaigns|recordPageview/);
});

test("campaign migration is additive and does not change the pageviews unique key", () => {
  const sql = readFileSync("db/migrations/011_pageview_campaigns.sql", "utf8");
  assert.match(sql, /CREATE TABLE IF NOT EXISTS pageview_campaigns/);
  assert.doesNotMatch(sql, /ALTER TABLE pageviews/i);
  assert.doesNotMatch(sql, /DROP /i);
});

test("connection-lost errors are recognized", () => {
  assert.equal(isConnectionLost(new Error("Connection terminated unexpectedly")), true);
  assert.equal(isConnectionLost(new Error("syntax error")), false);
  const coded = Object.assign(new Error("boom"), { code: "ECONNRESET" });
  assert.equal(isConnectionLost(coded), true);
});
