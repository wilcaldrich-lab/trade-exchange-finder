import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { newsletterEventLocation, trackNewsletterSignup } from "../src/lib/analytics";
import { cleanSource } from "../src/lib/signup-source";

function source(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("signup sources stay on known pages, including directory cards", () => {
  assert.equal(cleanSource("home"), "home");
  assert.equal(cleanSource("footer"), "footer");
  assert.equal(cleanSource("sponsor"), "sponsor");
  assert.equal(cleanSource("exchange:alamo-barter"), "exchange:alamo-barter");
  assert.equal(cleanSource("country:us"), "country:us");
  assert.equal(cleanSource("state:new-york"), "state:new-york");
  assert.equal(cleanSource("state:gb-greater-london"), "state:gb-greater-london");
  assert.equal(cleanSource(undefined), "home");
  assert.equal(cleanSource(12), "home");
  assert.equal(cleanSource("country:US"), "home");
  assert.equal(cleanSource("country:"), "home");
  assert.equal(cleanSource("exchange:"), "home");
  assert.equal(cleanSource("state:../admin"), "home");
  assert.equal(cleanSource("javascript:alert(1)"), "home");
  assert.equal(cleanSource(`exchange:${"a".repeat(81)}`), "home");
  assert.equal(cleanSource(`country:${"a".repeat(80)}`), `country:${"a".repeat(80)}`);
});

test("signup route still stores the cleaned source and does not change confirm mail", () => {
  const route = source("src/app/api/signup/route.ts");
  assert.match(route, /cleanSource\(body\.source\)/);
  assert.match(route, /sendConfirmEmail\(email, link\)/);
  assert.match(route, /INSERT INTO signups \(email, source, confirmed\)/);
  assert.doesNotMatch(route, /function cleanSource/);
  assert.match(source("src/components/SignupForm.tsx"), /fetch\("\/api\/signup"/);
  assert.match(source("src/components/SignupForm.tsx"), /company_fax: fax/);
});

test("newsletter card reuses the labelled signup form", () => {
  const card = source("src/components/NewsletterCta.tsx");
  const form = source("src/components/SignupForm.tsx");
  assert.match(card, /Get the weekly barter note/);
  assert.match(
    card,
    /Every Tuesday: five barter exchanges worth a look, plus any fee changes we spot\. Free, one email a week, unsubscribe anytime\./,
  );
  assert.match(card, /<SignupForm source=\{source\} buttonLabel="Send me the note" \/>/);
  assert.match(card, /aria-labelledby=\{headingId\}/);
  assert.match(form, /<label htmlFor=\{fieldId\}/);
  assert.match(form, /type="email"/);
  assert.match(form, /autoComplete="email"/);
  assert.match(form, /aria-invalid=\{error \? true : undefined\}/);
  assert.match(form, /role="alert"/);
  assert.match(form, /role="status"/);
  assert.match(form, /Check your inbox to confirm/);
  assert.match(form, /company_fax: fax/);
  assert.match(form, /fetch\("\/api\/signup"/);
  assert.match(form, /trackNewsletterSignup\(source\)/);
  assert.match(source("src/lib/analytics.ts"), /"newsletter_signup"/);
  assert.match(source("src/lib/analytics.ts"), /location/);
  assert.match(source("src/lib/analytics.ts"), /NEXT_PUBLIC_GA_ID/);
  assert.match(source("src/app/globals.css"), /\.prompt:focus-within/);
  assert.match(source("src/app/globals.css"), /\.prompt input:focus-visible/);
  assert.match(source("src/app/globals.css"), /\.bg-pine:focus-visible/);
  assert.match(source("src/components/Footer.tsx"), /<SignupForm source="footer" \/>/);
});

test("newsletter events use a page location", () => {
  assert.equal(newsletterEventLocation("home"), "home");
  assert.equal(newsletterEventLocation("footer"), "footer");
  assert.equal(newsletterEventLocation("sponsor"), "sponsor");
  assert.equal(newsletterEventLocation("state:texas"), "state");
  assert.equal(newsletterEventLocation("state:ohio"), "state");
  assert.equal(newsletterEventLocation("country:us"), "country");
  assert.equal(newsletterEventLocation("exchange:alamo-barter"), "exchange");
  assert.equal(newsletterEventLocation("elsewhere"), "home");
});

test("newsletter signup event fires only for a real GA id", () => {
  const previous = process.env.NEXT_PUBLIC_GA_ID;
  const calls: unknown[][] = [];
  const view: { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void } = {
    dataLayer: [],
    gtag: (...args: unknown[]) => {
      calls.push(args);
    },
  };
  const globalRecord = globalThis as unknown as { window?: typeof view };
  globalRecord.window = view;
  try {
    delete process.env.NEXT_PUBLIC_GA_ID;
    trackNewsletterSignup("state:texas");
    assert.equal(calls.length, 0);

    process.env.NEXT_PUBLIC_GA_ID = "not-a-ga-id";
    trackNewsletterSignup("home");
    assert.equal(calls.length, 0);

    process.env.NEXT_PUBLIC_GA_ID = "G-TEST123";
    trackNewsletterSignup("state:texas");
    assert.deepEqual(calls, [["event", "newsletter_signup", { location: "state" }]]);

    delete view.gtag;
    trackNewsletterSignup("home");
    assert.deepEqual(view.dataLayer.at(-1), ["event", "newsletter_signup", { location: "home" }]);
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_GA_ID;
    else process.env.NEXT_PUBLIC_GA_ID = previous;
    delete globalRecord.window;
  }
});

test("home, country, and state pages place the card above the listing", () => {
  const exchange = source("src/app/exchange/[slug]/page.tsx");
  const correction = exchange.indexOf("Send a correction");
  const card = exchange.indexOf("<NewsletterCta");
  assert.ok(correction > 0 && card > correction);
  assert.doesNotMatch(exchange, /SignupForm/);
  assert.match(exchange, /source=\{`exchange:\$\{exchange\.slug\}`\}/);

  const directory = source("src/components/DirectoryPage.tsx");
  const heading = directory.indexOf("<h1");
  const cta = directory.indexOf("<NewsletterCta");
  const list = directory.indexOf("<ExchangeBrowser");
  const browse = directory.indexOf("{showBrowse ?");
  assert.ok(heading > 0 && cta > heading && list > cta && browse > list);
  assert.match(directory, /\{newsletterSource \?/);

  assert.match(source("src/app/page.tsx"), /newsletterSource="home"/);
  assert.match(source("src/app/country/[country]/page.tsx"), /newsletterSource=\{`country:\$\{group\.slug\}`\}/);
  assert.match(source("src/app/state/[state]/page.tsx"), /newsletterSource=\{`state:\$\{group\.slug\}`\}/);
  assert.doesNotMatch(source("src/app/page.tsx"), /SignupForm/);
});
