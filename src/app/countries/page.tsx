import type { Metadata } from "next";
import Link from "next/link";
import { CountView } from "@/components/CountView";
import { JsonLd } from "@/components/JsonLd";
import { SectorHead } from "@/components/SectorHead";
import { getExchanges } from "@/lib/catalog";
import { shareMetadata } from "@/lib/og";
import { regionGroups, unregionedCountries } from "@/lib/regions";
import { fitDescription, pageAlternates } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { countryGroups } from "@/lib/directory";
import { countryName } from "@/lib/places";

const title = "Barter exchanges by country and region";

async function summary() {
  const exchanges = await getExchanges();
  const countries = countryGroups(exchanges);
  return { exchanges, countries, groups: regionGroups(exchanges), orphans: unregionedCountries(exchanges) };
}

export async function generateMetadata(): Promise<Metadata> {
  const { exchanges, countries } = await summary();
  const description = fitDescription(
    `Browse ${exchanges.length} business barter and trade exchanges in ${countries.size} countries, grouped by region. Open a country to compare cities, networks, and published fees.`,
  );
  return {
    title,
    description,
    alternates: pageAlternates("/countries"),
    ...shareMetadata({ title, description, url: "/countries" }),
  };
}

export default async function CountriesPage() {
  const { exchanges, countries, groups, orphans } = await summary();
  const listed = groups.filter((group) => group.countries.length);
  const empty = groups.filter((group) => !group.countries.length);
  const orphanCountries = orphans.map((code) => ({ code, slug: code.toLowerCase(), count: countries.get(code.toLowerCase())?.length || 0 }));
  const allSlugs = [...groups.flatMap((group) => group.countries.map((country) => country.slug)), ...orphanCountries.map((country) => country.slug)];

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Directory", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Countries", item: absoluteUrl("/countries") },
    ],
  };
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    url: absoluteUrl("/countries"),
    numberOfItems: allSlugs.length,
    itemListElement: allSlugs.map((slug, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/country/${slug}`),
      name: `Barter exchanges in ${countryName(slug)}`,
    })),
  };

  return (
    <div className="vault-page mx-auto w-full max-w-5xl px-4 py-6">
      <CountView />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={itemList} />
      <nav aria-label="Breadcrumb" className="kicker">
        <Link href="/" className="hover:text-ink">Directory</Link>
        {" · "}
        <span aria-current="page">Countries</span>
      </nav>
      <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-tight sm:text-5xl">Barter exchanges by country</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
        {exchanges.length} business barter and trade exchanges in {countries.size} countries, grouped by region. Every country below has at least one listed exchange.{empty.length ? " Regions with no listing yet are named at the bottom." : ""}
      </p>

      {listed.map((group, index) => (
        <section key={group.region.slug} className="mt-8" aria-label={group.region.name}>
          <SectorHead
            index={String(index + 1).padStart(2, "0")}
            title={group.region.name}
            sub={`${group.exchanges.length} ${group.exchanges.length === 1 ? "exchange" : "exchanges"} in ${group.countries.length} ${group.countries.length === 1 ? "country" : "countries"}`}
          />
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.countries.map((country) => (
              <li key={country.code}>
                <Link href={`/country/${country.slug}`} className="chip">
                  {country.label}
                  <span className="font-mono text-cyan">{country.exchanges.length}</span>
                </Link>
              </li>
            ))}
          </ul>
          {group.indexable ? (
            <p className="mt-3 text-sm">
              <Link href={`/regions/${group.region.slug}`} className="font-bold underline underline-offset-4">
                Compare all of {group.region.name}
              </Link>
            </p>
          ) : null}
          <p className="mt-2 text-xs text-muted">{group.region.scope}</p>
        </section>
      ))}

      {orphanCountries.length ? (
        <section className="mt-8" aria-label="Other countries">
          <SectorHead index={String(listed.length + 1).padStart(2, "0")} title="Other countries" />
          <ul className="mt-3 flex flex-wrap gap-2">
            {orphanCountries.map((country) => (
              <li key={country.code}>
                <Link href={`/country/${country.slug}`} className="chip">
                  {countryName(country.code)}
                  <span className="font-mono text-cyan">{country.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {empty.length ? (
        <section className="market-card mt-10 px-4 py-4" aria-label="Regions with no listings yet">
          <p className="kicker">No listings yet</p>
          <p className="mt-2 leading-relaxed">
            No exchange is listed in {empty.map((group) => group.region.name).join(", ").replace(/, ([^,]*)$/, " or $1")} yet.
          </p>
        </section>
      ) : null}

      <p className="mt-8 text-sm">
        Know an exchange in a country that is not listed?{" "}
        <Link href="/submit" className="font-bold underline underline-offset-4">Submit a listing</Link>.{" "}
        <Link href="/guide" className="underline decoration-line underline-offset-4">How business barter works</Link>.
      </p>
    </div>
  );
}
