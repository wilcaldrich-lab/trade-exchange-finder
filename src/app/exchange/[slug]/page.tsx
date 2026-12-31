import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { ReactNode } from "react";
import { CountView } from "@/components/CountView";
import { JsonLd } from "@/components/JsonLd";
import { ListedBadgeSection } from "@/components/ListedBadgeSection";
import { NewsletterCta } from "@/components/NewsletterCta";
import { getExchanges, resolveExchange } from "@/lib/catalog";
import { NOT_PUBLISHED, formatCashFee, formatCount, formatDate, published } from "@/lib/format";
import { telHref } from "@/lib/phone";
import { countryName, locationLine, stateLabel } from "@/lib/places";
import { countryTerms } from "@/lib/country-seo";
import { absoluteUrl } from "@/lib/site";
import { isSafeHttpUrl, websiteLabel } from "@/lib/urls";
import { exchangeSummary, exchangeTitle } from "@/lib/exchange-seo";
import { OG_LOCALE, pageAlternates } from "@/lib/seo";
import { countryTrail, regionForCountry, regionGroups } from "@/lib/regions";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { exchange, redirectTo } = await resolveExchange(slug);
  if (redirectTo) permanentRedirect(redirectTo);
  if (!exchange) return { title: "Exchange not listed" };
  const description = exchangeSummary(exchange);
  const path = `/exchange/${exchange.slug}`;
  const image = `${path}/opengraph-image`;
  const title = exchangeTitle(exchange);
  return {
    title: { absolute: title },
    description,
    alternates: pageAlternates(path),
    openGraph: { type: "website", siteName: "Trade Exchange Finder", locale: OG_LOCALE, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

function Fact({ label, children, quote = false }: { label: string; children: ReactNode; quote?: boolean }) {
  return (
    <div className="bg-card px-3 py-3">
      <dt className="term-label">{label}</dt>
      <dd className={quote ? "term-value term-value-num" : "term-value"}>{children}</dd>
    </div>
  );
}

export default async function ExchangePage({ params }: Params) {
  const { slug } = await params;
  const { exchange, redirectTo } = await resolveExchange(slug);
  if (redirectTo) permanentRedirect(redirectTo);
  if (!exchange) notFound();
  const website = exchange.website && isSafeHttpUrl(exchange.website) ? exchange.website : null;
  const place = locationLine(exchange);
  const linkedSources = exchange.source_urls.filter((url) => isSafeHttpUrl(url));
  const countryCode = exchange.country ? exchange.country.toLowerCase() : null;
  const related = countryCode
    ? (await getExchanges())
        .filter((other) => other.slug !== exchange.slug && other.country?.toLowerCase() === countryCode)
        .slice(0, 6)
    : [];
  const groups = countryCode ? regionGroups(await getExchanges()) : [];
  const trail = countryCode ? countryTrail(exchange.country, groups) : [];
  const regionGroup = countryCode ? groups.find((group) => group.region.id === regionForCountry(exchange.country)?.id) || null : null;
  const trailStart = 2 + trail.length;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Directory", item: absoluteUrl("/") },
      ...trail.map((step, index) => ({ "@type": "ListItem", position: index + 2, name: step.name, item: absoluteUrl(step.path) })),
      ...(countryCode
        ? [{ "@type": "ListItem", position: trailStart, name: `Barter exchanges in ${countryName(exchange.country)}`, item: absoluteUrl(`/country/${countryCode}`) }]
        : []),
      { "@type": "ListItem", position: countryCode ? trailStart + 1 : 2, name: exchange.name, item: absoluteUrl(`/exchange/${exchange.slug}`) },
    ],
  };
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: exchange.name,
    url: website || absoluteUrl(`/exchange/${exchange.slug}`),
    description: exchange.description || undefined,
  };
  if (exchange.city || exchange.state_region || exchange.country) {
    jsonLd.address = {
      "@type": "PostalAddress",
      addressLocality: exchange.city || undefined,
      addressRegion: exchange.state_region || undefined,
      addressCountry: exchange.country || undefined,
    };
  }
  if (exchange.year_founded) jsonLd.foundingDate = String(exchange.year_founded);
  if (exchange.country) jsonLd.areaServed = { "@type": "Country", name: countryName(exchange.country) };
  jsonLd.mainEntityOfPage = absoluteUrl(`/exchange/${exchange.slug}`);
  if (exchange.phone) jsonLd.telephone = exchange.phone;
  if (exchange.email) jsonLd.email = exchange.email;

  return (
    <article className="vault-page mx-auto w-full max-w-3xl px-4 py-6">
      <CountView />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbs} />
      <nav aria-label="Breadcrumb" className="kicker">
        <Link href="/" className="hover:text-ink">Directory</Link>
        {trail.map((step) => (
          <span key={step.path}>
            {" · "}
            <Link href={step.path} className="hover:text-ink">{step.name}</Link>
          </span>
        ))}
        {countryCode ? (
          <>
            {" · "}
            <Link href={`/country/${countryCode}`} className="hover:text-ink">{countryName(exchange.country)}</Link>
          </>
        ) : null}
        {place !== NOT_PUBLISHED ? ` · ${place}` : ""}
      </nav>
      <h1 className="mt-2 break-words font-display text-3xl leading-tight tracking-tight sm:text-5xl">{exchange.name}</h1>
      {exchange.networks.length ? (
        <ul className="mt-3 flex flex-wrap gap-1">
          {exchange.networks.map((network) => (
            <li key={network} className="pill">
              {network}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">Networks: {NOT_PUBLISHED}</p>
      )}
      <p className="mt-4 break-words text-lg leading-relaxed">{published(exchange.description)}</p>
      {website ? (
        <p className="mt-4">
          <a href={website} className="btn-ghost as-written inline-flex h-11 items-center px-4 text-sm" rel="noopener noreferrer">
            Visit {websiteLabel(website)}
          </a>
        </p>
      ) : (
        <p className="mt-4 text-sm">Website: {NOT_PUBLISHED}</p>
      )}

      <h2 className="mt-8 font-display text-2xl leading-tight">Published facts</h2>
      <dl className="fact-grid mt-3 grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
        <Fact label="City">{published(exchange.city)}</Fact>
        <Fact label="State or region">{exchange.state_region ? stateLabel(exchange.state_region, exchange.country) : NOT_PUBLISHED}</Fact>
        <Fact label="Country">{exchange.country ? `${countryName(exchange.country)} (${exchange.country})` : NOT_PUBLISHED}</Fact>
        <Fact label="Phone" quote={Boolean(exchange.phone)}>
          {exchange.phone ? (
            <a className="underline decoration-pine underline-offset-4" href={telHref(exchange.phone, exchange.country)}>
              {exchange.phone}
            </a>
          ) : (
            NOT_PUBLISHED
          )}
        </Fact>
        <Fact label="Email">
          {exchange.email ? (
            <a className="break-all underline decoration-cyan underline-offset-4" href={`mailto:${exchange.email}`}>
              {exchange.email}
            </a>
          ) : (
            NOT_PUBLISHED
          )}
        </Fact>
        <Fact label="Year founded" quote={exchange.year_founded !== null}>{published(exchange.year_founded)}</Fact>
        <Fact label="Approximate members" quote={exchange.approx_member_count !== null}>{formatCount(exchange.approx_member_count)}</Fact>
        <Fact label="Member count notes">{published(exchange.member_count_notes)}</Fact>
        <Fact label="Cash fee" quote={exchange.cash_fee_percent !== null}>{formatCashFee(exchange.cash_fee_percent)}</Fact>
        <Fact label="Monthly dues">{published(exchange.monthly_dues)}</Fact>
        <Fact label="Annual dues">{published(exchange.annual_dues)}</Fact>
        <Fact label="Joining fee">{published(exchange.joining_fee)}</Fact>
        <Fact label="Fee notes">{published(exchange.fees_notes)}</Fact>
        <Fact label="Website response when checked" quote={exchange.website_http_status !== null}>{published(exchange.website_http_status)}</Fact>
        <Fact label="Last checked">{formatDate(exchange.last_checked)}</Fact>
      </dl>

      <h2 className="mt-8 font-display text-2xl leading-tight">Sources</h2>
      {linkedSources.length ? (
        <ul className="mt-3 space-y-2 text-sm">
          {linkedSources.map((url) => (
            <li key={url}>
              <a href={url} className="break-all text-pine underline underline-offset-4" rel="noopener noreferrer">
                {url}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm">{NOT_PUBLISHED}</p>
      )}
      <p className="mt-6 text-sm">
        See a mistake? <Link href={`/submit?slug=${exchange.slug}`} className="font-bold underline underline-offset-4">Send a correction</Link>. It is reviewed before anything changes.
      </p>
      <ListedBadgeSection slug={exchange.slug} name={exchange.name} />
      {countryCode ? (
        <section className="mt-8" aria-label={`More barter exchanges in ${countryName(exchange.country)}`}>
          <h2 className="font-display text-2xl leading-tight">More barter exchanges in {countryName(exchange.country)}</h2>
          {related.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((other) => (
                <li key={other.slug}>
                  <Link href={`/exchange/${other.slug}`} className="chip">{other.name}</Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-3 text-sm">
            <Link href={`/country/${countryCode}`} className="font-bold underline underline-offset-4">
              See all barter exchanges in {countryName(exchange.country)}
            </Link>
            . Related terms: {countryTerms(exchange.country).join(" · ")}.
          </p>
          {regionGroup?.indexable ? (
            <p className="mt-2 text-sm">
              <Link href={`/regions/${regionGroup.region.slug}`} className="font-bold underline underline-offset-4">
                Compare barter exchanges across {regionGroup.region.name}
              </Link>
              {" "}({regionGroup.exchanges.length} listed in {regionGroup.countries.length} countries).
            </p>
          ) : null}
        </section>
      ) : null}
      <div className="mt-8">
        <NewsletterCta source={`exchange:${exchange.slug}`} />
      </div>
    </article>
  );
}
