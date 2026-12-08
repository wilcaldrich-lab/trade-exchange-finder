import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountView } from "@/components/CountView";
import { JsonLd } from "@/components/JsonLd";
import { RegionChips } from "@/components/RegionChips";
import { SectorHead } from "@/components/SectorHead";
import { getExchanges } from "@/lib/catalog";
import { countryTerms } from "@/lib/country-seo";
import { shareMetadata } from "@/lib/og";
import { buildRegionSeo } from "@/lib/region-seo";
import { regionBySlug, regionGroups } from "@/lib/regions";
import { pageAlternates } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { locationLine } from "@/lib/places";

type Params = { params: Promise<{ region: string }> };

async function loadRegion(slug: string) {
  const region = regionBySlug(slug);
  if (!region) return null;
  const groups = regionGroups(await getExchanges());
  const group = groups.find((candidate) => candidate.region.id === region.id);
  if (!group) return null;
  return { group, groups, seo: buildRegionSeo(group) };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { region } = await params;
  const loaded = await loadRegion(region);
  if (!loaded) return { title: "Region not found", robots: { index: false, follow: false } };
  const { group, seo } = loaded;
  const path = `/regions/${group.region.slug}`;
  return {
    title: seo.title,
    description: seo.description,
    alternates: pageAlternates(path),
    // A region with fewer than two listed countries would repeat its country page, so it stays out of search.
    robots: group.indexable ? undefined : { index: false, follow: true },
    ...shareMetadata({ title: seo.title, description: seo.description, url: path }),
  };
}

export default async function RegionPage({ params }: Params) {
  const { region } = await params;
  const loaded = await loadRegion(region);
  if (!loaded) notFound();
  const { group, groups, seo } = loaded;
  const path = `/regions/${group.region.slug}`;

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Directory", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Countries", item: absoluteUrl("/countries") },
      { "@type": "ListItem", position: 3, name: seo.name, item: absoluteUrl(path) },
    ],
  };
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: seo.title,
    url: absoluteUrl(path),
    numberOfItems: group.exchanges.length,
    itemListElement: group.exchanges.map((exchange, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/exchange/${exchange.slug}`),
      name: exchange.name,
    })),
  };
  const faqLd = seo.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: seo.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }
    : null;

  return (
    <div className="vault-page mx-auto w-full max-w-5xl px-4 py-6">
      <CountView />
      <JsonLd data={breadcrumbs} />
      {group.exchanges.length ? <JsonLd data={itemList} /> : null}
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <nav aria-label="Breadcrumb" className="kicker">
        <Link href="/" className="hover:text-ink">Directory</Link>
        {" · "}
        <Link href="/countries" className="hover:text-ink">Countries</Link>
        {" · "}
        <span aria-current="page">{seo.name}</span>
      </nav>
      <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-tight sm:text-5xl">Barter exchanges in {seo.name}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{seo.lede}</p>

      {group.countries.length ? (
        <section className="mt-8" aria-label={`Countries in ${seo.name}`}>
          <SectorHead index="01" title={`Countries in ${seo.name}`} sub="Every country here has at least one listed exchange." />
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {group.countries.map((country) => {
              const terms = countryTerms(country.code);
              return (
                <li key={country.code} className="market-card px-4 py-3.5">
                  <p className="kicker">
                    {country.exchanges.length} {country.exchanges.length === 1 ? "exchange" : "exchanges"}
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-tight">
                    <Link href={`/country/${country.slug}`} className="hover:text-pine-ink hover:underline">
                      {country.label}
                    </Link>
                  </h3>
                  {country.cities.length ? <p className="mt-1 text-sm text-muted">Based in {country.cities.join(", ")}</p> : null}
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {country.exchanges.map((exchange) => (
                      <li key={exchange.slug}>
                        <Link href={`/exchange/${exchange.slug}`} className="font-bold underline decoration-line underline-offset-4 hover:text-pine-ink">
                          {exchange.name}
                        </Link>
                        <span className="text-muted"> · {locationLine(exchange).replace(`, ${country.label}`, "")}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-muted">Also called: {terms.join(" · ")}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section className="market-card mt-8 px-4 py-4" aria-label={`No listings in ${seo.name}`}>
          <p className="kicker">No listings yet</p>
          <p className="mt-2 leading-relaxed">
            No business barter exchange in {seo.name} is listed yet. {group.region.scope}
          </p>
          <p className="mt-3 text-sm">
            Know one?{" "}
            <Link href="/submit" className="font-bold underline underline-offset-4">Submit a listing</Link>.
          </p>
        </section>
      )}

      <section className="mt-10" aria-label={`About barter exchanges in ${seo.name}`}>
        <SectorHead index="02" title={`Barter in ${seo.name}`} sub="What the directory says about this region." />
        <div className="mt-3 max-w-3xl space-y-3 leading-relaxed">
          {seo.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="text-sm text-muted">{group.region.scope}</p>
          <p>
            <Link href="/guide" className="underline decoration-line underline-offset-4 hover:text-pine-ink">
              How business barter works
            </Link>
          </p>
        </div>

        {seo.faq.length ? (
          <>
            <h2 className="mt-8 font-display text-2xl leading-tight">Questions about barter exchanges in {seo.name}</h2>
            <dl className="mt-3 max-w-3xl space-y-4">
              {seo.faq.map((item) => (
                <div key={item.q}>
                  <dt className="font-bold">{item.q}</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}

        <h2 className="mt-8 font-display text-2xl leading-tight">Other regions</h2>
        <div className="mt-3">
          <RegionChips groups={groups} currentSlug={group.region.slug} />
        </div>
        <p className="mt-4 text-sm">
          Know an exchange in {seo.name} that is not listed?{" "}
          <Link href="/submit" className="font-bold underline underline-offset-4">Submit a listing</Link>.
        </p>
      </section>
    </div>
  );
}
