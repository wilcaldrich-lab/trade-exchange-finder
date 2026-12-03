import assert from "node:assert/strict";
import test from "node:test";
import { loadSeedExchanges } from "../src/lib/catalog";
import { decorate } from "../src/lib/directory";
import { daysUntilTuesday, heroStats } from "../src/lib/hero-stats";

test("hero stats are counted from the listings, nothing else", () => {
  const { views } = decorate(loadSeedExchanges());
  const stats = heroStats(views);
  assert.equal(stats.exchanges, views.length);
  assert.equal(stats.countries, new Set(views.map((v) => v.country?.toUpperCase()).filter(Boolean)).size);
  assert.ok(stats.publishFees <= stats.exchanges);
  assert.ok(stats.cities > 0 && stats.cities <= stats.exchanges);
  for (const network of stats.networks) {
    assert.equal(network.count, views.filter((v) => v.networks.includes(network.name)).length);
  }
});

test("countdown counts whole days to Tuesday in New York", () => {
  assert.equal(daysUntilTuesday(new Date("2026-12-01T17:00:00Z")), 0); // Tuesday
  assert.equal(daysUntilTuesday(new Date("2026-12-02T17:00:00Z")), 6); // Wednesday
  assert.equal(daysUntilTuesday(new Date("2026-12-03T17:00:00Z")), 5); // Thursday
  assert.equal(daysUntilTuesday(new Date("2026-12-07T17:00:00Z")), 1); // Monday
  assert.equal(daysUntilTuesday(new Date("2026-12-02T03:00:00Z")), 0); // 10pm Tuesday in New York is already Wednesday in UTC
});
