import type { Metadata } from "next";
import { CountView } from "@/components/CountView";
import { SponsorForm } from "@/components/SponsorForm";
import { getLiveStats } from "@/lib/stats";
import { FEATURED_LISTING_CHECKOUT_URL, NEWSLETTER_SPONSOR_CHECKOUT_URL } from "@/lib/stripe-links";
import { shareMetadata } from "@/lib/og";
import { pageAlternates } from "@/lib/seo";

const title = "Sponsor the directory";
const description = "Featured state listing at $49 a month, or a newsletter slot at $25 a week. Pay on Stripe, or write with a question first.";

/** Public contact address, the same one the privacy page lists. */
const CONTACT_EMAIL = "hello@barterexchanges.org";

/**
 * Show the subscriber count only once it helps a buyer. A count of one or a
 * handful reads as "nobody reads this" next to a paid newsletter slot.
 */
export const SUBSCRIBER_STAT_MINIMUM = 25;

export function showSubscriberStat(subscribers: number): boolean {
  return subscribers >= SUBSCRIBER_STAT_MINIMUM;
}

export const metadata: Metadata = {
  title,
  description,
  alternates: pageAlternates("/sponsor"),
  ...shareMetadata({ title, description, url: "/sponsor" }),
};

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="market-card reveal px-4 py-3">
      <p className="term-label">{label}</p>
      <p className="mt-1 font-mono text-4xl text-pine tabular-nums">{value.toLocaleString("en-US")}</p>
    </div>
  );
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function isPaidReturn(value: string | string[] | undefined): boolean {
  return value === "1" || (Array.isArray(value) && value.includes("1"));
}

export default async function SponsorPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const paid = isPaidReturn(params.paid);
  const stats = await getLiveStats();
  const showSubscribers = stats ? showSubscriberStat(stats.subscribers) : false;
  return (
    <div className="vault-page mx-auto w-full max-w-3xl px-4 py-6">
      <CountView />
      {paid ? (
        <p className="terminal mb-6 px-4 py-3 text-sm leading-relaxed" role="status">
          Payment received. Thanks! I&apos;ll email you within one business day to set up your placement.
        </p>
      ) : null}
      <p className="kicker">Open channel // Sponsor</p>
      <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">Put your exchange in front of owners who are already looking</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Two placements. Pay on Stripe, or send an inquiry if you have a question first.
      </p>

      <section className="mt-6" aria-label="Live directory stats">
        {stats ? (
          <div className={`grid gap-3 ${showSubscribers ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <Stat label="Listings in the database" value={stats.exchanges} />
            {showSubscribers ? <Stat label="Email subscribers" value={stats.subscribers} /> : null}
            <Stat label="Pageviews, last 30 days" value={stats.pageviews30d} />
          </div>
        ) : (
          <p className="terminal px-4 py-3 text-sm">
            Live totals are unavailable until the database is connected. This page will not substitute a guessed number.
          </p>
        )}
        <p className="mt-2 text-xs text-muted">Counts are read from the database when this page loads.</p>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="market-card market-card-featured reveal flex flex-col px-4 py-4">
          <p className="kicker kicker-alert">Transmission 01</p>
          <h2 className="font-display text-2xl leading-tight">Featured state listing</h2>
          <p className="mt-2 font-mono text-4xl text-pine">$49<span className="text-lg text-muted">/month</span></p>
          <p className="mt-2 text-sm leading-relaxed">
            Your exchange at the top of one state or country page, linked through a counted click.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
            <li>You pick the state or country page after you pay.</li>
            <li>Setup within one business day of payment.</li>
            <li>Monthly subscription. Cancel anytime, no contract.</li>
          </ul>
          <div className="mt-4 sm:mt-auto sm:pt-4">
            <a href={FEATURED_LISTING_CHECKOUT_URL} rel="noopener" className="flex h-12 items-center justify-center bg-pine px-4 text-xs">
              Start for $49/mo
            </a>
          </div>
        </div>
        <div className="market-card reveal flex flex-col px-4 py-4">
          <p className="kicker">Transmission 02</p>
          <h2 className="font-display text-2xl leading-tight">Newsletter slot</h2>
          <p className="mt-2 font-mono text-4xl text-cyan">$25<span className="text-lg text-muted">/week</span></p>
          <p className="mt-2 text-sm leading-relaxed">
            One “Sponsored by” line in the weekly note of five exchanges.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
            <li>You pick the newsletter week after you pay.</li>
            <li>Weekly subscription. Cancel anytime, no contract.</li>
          </ul>
          <div className="mt-4 sm:mt-auto sm:pt-4">
            <a href={NEWSLETTER_SPONSOR_CHECKOUT_URL} rel="noopener" className="flex h-12 items-center justify-center bg-pine px-4 text-xs">
              Start for $25/week
            </a>
          </div>
        </div>
      </section>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        After you pay, William will email within one business day to set up the placement (which state or country page, or which newsletter week). Cancel anytime from the link in your Stripe receipt.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Payment is handled by Stripe. The Stripe checkout page and your receipt show the name of the Stripe account that runs this directory, which may differ from Trade Exchange Finder. Questions? Email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-pine underline underline-offset-4">{CONTACT_EMAIL}</a>.
      </p>

      <section className="mt-8 max-w-xl">
        <SponsorForm />
      </section>
    </div>
  );
}
