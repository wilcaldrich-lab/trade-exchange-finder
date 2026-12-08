import { SignupForm } from "@/components/SignupForm";

const HEADLINE = "Get the weekly barter note";
const VALUE =
  "Every Tuesday: five barter exchanges worth a look, plus any fee changes we spot. Free, one email a week, unsubscribe anytime.";

export function NewsletterCta({ source }: { source: string }) {
  const headingId = `roundup-${source.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`;

  return (
    <section aria-labelledby={headingId} className="newsletter-cta market-card reveal px-4 py-4 sm:px-6 sm:py-5">
      <div className="newsletter-cta-bar" aria-hidden="true" />
      <div className="coin-stack" aria-hidden="true">
        <span className="coin coin-lg" />
        <span className="coin coin-lg" />
        <span className="coin coin-lg" />
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 lg:max-w-xl">
          <p className="kicker">
            <span className="live-dot" aria-hidden="true" />
            Encrypted channel open
          </p>
          <h2 id={headingId} className="mt-2 font-display text-[1.7rem] leading-tight sm:text-4xl">
            Join the network
          </h2>
          <p className="newsletter-sub">{HEADLINE}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{VALUE}</p>
        </div>
        <div className="w-full min-w-0 lg:max-w-md lg:shrink-0">
          <SignupForm source={source} buttonLabel="Send me the note" />
        </div>
      </div>
    </section>
  );
}
