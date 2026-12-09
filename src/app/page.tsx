import type { Metadata } from "next";
import { CountView } from "@/components/CountView";
import { DirectoryPage } from "@/components/DirectoryPage";
import { JsonLd } from "@/components/JsonLd";
import { getExchanges } from "@/lib/catalog";
import { countryGroups } from "@/lib/directory";
import { shareMetadata } from "@/lib/og";
import { siteUrl } from "@/lib/site";
import { fitDescription, pageAlternates } from "@/lib/seo";

const homeTitle = "Trade Exchange Finder: compare business barter exchanges worldwide";

export async function generateMetadata(): Promise<Metadata> {
  const exchanges = await getExchanges();
  const countries = countryGroups(exchanges).size;
  const description = fitDescription(
    `Compare ${exchanges.length} business barter and trade exchanges in ${countries} countries, including the US, UK, Canada, Australia, and Italy. See which fees are published.`,
  );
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
    </>
  );
}
