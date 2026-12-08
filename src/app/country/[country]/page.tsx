import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CountView } from "@/components/CountView";
import { DirectoryPage } from "@/components/DirectoryPage";
import { getExchanges } from "@/lib/catalog";
import { CountryContext } from "@/components/CountryContext";
import { buildCountrySeo } from "@/lib/country-seo";
import { countryGroups, decorate } from "@/lib/directory";
import { shareMetadata } from "@/lib/og";
import { countryTrail, regionForCountry, regionGroups } from "@/lib/regions";
import { pageAlternates } from "@/lib/seo";

type Params = { params: Promise<{ country: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function loadCountry(country: string) {
  const code = country.toLowerCase();
  const all = await getExchanges();
  const exchanges = countryGroups(all).get(code);
  if (!exchanges?.length) return null;
  const seo = buildCountrySeo(code, exchanges);
  const groups = regionGroups(all);
  const region = regionForCountry(code);
  return {
    groups,
    regionGroup: region ? groups.find((group) => group.region.id === region.id) || null : null,
    trail: countryTrail(code, groups),
    slug: code,
    label: seo.label,
    seo,
    others: decorate(all).countries.filter((place) => place.slug !== code),
    redirectTo: country === code ? null : `/country/${code}`,
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { country } = await params;
  const group = await loadCountry(country);
  if (group?.redirectTo) permanentRedirect(group.redirectTo);
  if (!group) return { title: "Country not listed" };
  const { title, description } = group.seo;
  const path = `/country/${group.slug}`;
  return {
    title,
    description,
    alternates: pageAlternates(path),
    ...shareMetadata({ title, description, url: path }),
  };
}

export default async function CountryPage({ params, searchParams }: Params) {
  const { country } = await params;
  const group = await loadCountry(country);
  if (group?.redirectTo) permanentRedirect(group.redirectTo);
  if (!group) notFound();
  return (
    <>
      <CountView />
      <DirectoryPage
        searchParams={searchParams}
        heading={`Barter exchanges in ${group.label}`}
        lede={group.seo.lede}
        canonical={`/country/${group.slug}`}
        lockCountry={group.slug}
        newsletterSource={`country:${group.slug}`}
      />
      <CountryContext seo={group.seo} slug={group.slug} otherCountries={group.others} regionGroup={group.regionGroup} groups={group.groups} trail={group.trail} />
    </>
  );
}
