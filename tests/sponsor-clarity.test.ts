import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SUBSCRIBER_STAT_MINIMUM, showSubscriberStat } from "../src/app/sponsor/page";

function source(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("sponsor page hides the subscriber count until it helps a buyer", () => {
  assert.equal(SUBSCRIBER_STAT_MINIMUM, 25);
  assert.equal(showSubscriberStat(0), false);
  assert.equal(showSubscriberStat(1), false);
  assert.equal(showSubscriberStat(24), false);
  assert.equal(showSubscriberStat(25), true);
  assert.equal(showSubscriberStat(400), true);

  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /const showSubscribers = stats \? showSubscriberStat\(stats\.subscribers\) : false;/);
  assert.match(page, /\{showSubscribers \? <Stat label="Email subscribers" value=\{stats\.subscribers\} \/> : null\}/);
  assert.match(page, /showSubscribers \? "sm:grid-cols-3" : "sm:grid-cols-2"/);
});

test("sponsor offers spell out what the buyer gets and the terms", () => {
  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /Your exchange at the top of one state or country page, linked through a counted click\./);
  assert.match(page, /You pick the state or country page after you pay\./);
  assert.match(page, /Setup within one business day of payment\./);
  assert.match(page, /Monthly subscription\. Cancel anytime, no contract\./);
  assert.match(page, /You pick the newsletter week after you pay\./);
  assert.match(page, /Weekly subscription\. Cancel anytime, no contract\./);
});

test("sponsor page says payments are handled securely by Stripe and gives a contact address", () => {
  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /const CONTACT_EMAIL = "hello@barterexchanges\.org";/);
  assert.match(page, /Payments are handled securely by Stripe\. Questions\? Email/);
  assert.match(page, /href=\{`mailto:\$\{CONTACT_EMAIL\}`\}/);
  assert.match(source("src/app/privacy/page.tsx"), /hello@barterexchanges\.org/);
  // The checkout now runs on the Trade Exchange Finder Stripe account, so no caveat about a different account name.
  assert.doesNotMatch(page, /may differ from Trade Exchange Finder/);
  assert.doesNotMatch(page, /arsenalbids/i);
});

test("every Stripe payment link in the tracked source is one of the two new Trade Exchange Finder links", async () => {
  const { execFileSync } = await import("node:child_process");
  const root = new URL("..", import.meta.url).pathname;
  const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).trim().split("\n");
  const allowed = new Set([
    "https://buy.stripe.com/bJe28s3vE8ke6m408l8Ra00",
    "https://buy.stripe.com/7sY7sM1nwdEydOw3kx8Ra01",
  ]);
  const unexpected: string[] = [];
  for (const f of files) {
    let text = "";
    try { text = readFileSync(new URL(`../${f}`, import.meta.url), "utf8"); } catch { continue; }
    for (const m of text.match(/https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+/g) ?? []) {
      if (!allowed.has(m)) unexpected.push(`${f}: ${m}`);
    }
  }
  assert.deepEqual(unexpected, []);
});

test("sponsor checkout still uses the two Stripe payment links", () => {
  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /href=\{FEATURED_LISTING_CHECKOUT_URL\}/);
  assert.match(page, /href=\{NEWSLETTER_SPONSOR_CHECKOUT_URL\}/);
  assert.doesNotMatch(page, /buy\.stripe\.com/);
});
