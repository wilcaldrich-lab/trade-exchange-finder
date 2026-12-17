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

test("sponsor page explains the Stripe account name and gives a contact address", () => {
  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /const CONTACT_EMAIL = "hello@barterexchanges\.org";/);
  assert.match(page, /Payment is handled by Stripe\./);
  assert.match(page, /which may differ from Trade Exchange Finder/);
  assert.match(page, /href=\{`mailto:\$\{CONTACT_EMAIL\}`\}/);
  assert.match(source("src/app/privacy/page.tsx"), /hello@barterexchanges\.org/);
});

test("sponsor checkout still uses the two Stripe payment links", () => {
  const page = source("src/app/sponsor/page.tsx");
  assert.match(page, /href=\{FEATURED_LISTING_CHECKOUT_URL\}/);
  assert.match(page, /href=\{NEWSLETTER_SPONSOR_CHECKOUT_URL\}/);
  assert.doesNotMatch(page, /buy\.stripe\.com/);
});
