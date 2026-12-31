import type { Metadata } from "next";
import Link from "next/link";
import { CountView } from "@/components/CountView";
import { DirectoryPage } from "@/components/DirectoryPage";
import { JsonLd } from "@/components/JsonLd";
import { getExchanges } from "@/lib/catalog";
import { countryGroups } from "@/lib/directory";
import { shareMetadata } from "@/lib/og";
import { siteUrl } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { HOME_TITLE, homeDescription } from "@/lib/home-seo";

const homeTitle = HOME_TITLE;

export async function generateMetadata(): Promise<Metadata> {
  const exchanges = await getExchanges();
  const countries = countryGroups(exchanges).size;
  const description = homeDescription(exchanges.length, countries);
  return {
    title: { absolute: homeTitle },
    description,
    alternates: pageAlternates("/"),
    ...shareMetadata({ title: homeTitle, description, url: "/" }),
  };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const origin = siteUrl();
  const exchanges = await getExchanges();
  const countries = countryGroups(exchanges).size;
  const usCount = exchanges.filter((exchange) => exchange.country?.toUpperCase() === "US").length;
  return (
    <>
      <CountView />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Trade Exchange Finder",
          url: origin,
          description: "A directory of business barter and trade exchanges around the world.",
          inLanguage: "en",
          publisher: { "@id": `${origin}/#organization` },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${origin}/?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${origin}/#organization`,
          name: "Trade Exchange Finder",
          url: origin,
          description: "An independent directory that compares business barter and trade exchanges. It is not an exchange and does not broker trades.",
        }}
      />
      <DirectoryPage
        searchParams={searchParams}
        heading="Find a business barter exchange"
        lede={`${exchanges.length} business barter and trade exchanges across ${countries} countries. A blank fee means the exchange has not published it.`}
        canonical="/"
        showBrowse
        hero
        newsletterSource="home"
      />
      <section aria-labelledby="home-about" className="mx-auto w-full max-w-5xl px-4 pb-10">
        <h2 id="home-about" className="font-display text-2xl leading-tight">
          Finding a barter exchange or trade exchange
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Trade Exchange Finder is an independent worldwide directory for people looking for a business barter
          exchange, trade exchange, or barter club.{" "}
          {exchanges.length > 0
            ? `It currently lists ${exchanges.length} ${exchanges.length === 1 ? "exchange" : "exchanges"} in ${countries} ${countries === 1 ? "country" : "countries"}${usCount > 0 ? `, including ${usCount} in the United States` : ""}. `
            : ""}
          Search by name or city, or browse by{" "}
          <Link href="/countries" className="underline">
            country
          </Link>{" "}
          to find exchanges near your business or abroad.
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Open a listing to see where the exchange is based, what it does, and any contact details, membership
          figures, or fees it has published. Unpublished information is marked as such, and listings name any available
          sources so you can check the details yourself. For help comparing exchanges, read our{" "}
          <Link href="/guide" className="underline">
            guide to how business barter works
          </Link>.{" "}
          If your own exchange is missing, you can{" "}
          <Link href="/submit" className="underline">
            submit it for review
          </Link>.
        </p>
      </section>
    </>
  );
}
