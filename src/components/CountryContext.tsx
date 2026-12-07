import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SectorHead } from "@/components/SectorHead";
import type { PlaceLink } from "@/lib/directory";
import type { CountrySeo } from "@/lib/country-seo";
import { absoluteUrl } from "@/lib/site";

export function CountryContext({
  seo,
  slug,
  otherCountries,
}: {
  seo: CountrySeo;
  slug: string;
  otherCountries: PlaceLink[];
}) {
  const path = `/country/${slug}`;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Directory", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: `Barter exchanges in ${seo.label}`, item: absoluteUrl(path) },
    ],
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: seo.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <section className="mx-auto w-full max-w-5xl px-4 pb-8" aria-label={`About barter exchanges in ${seo.label}`}>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqLd} />
      <SectorHead index="02" title={`Barter in ${seo.label}`} sub="What the directory says about this country." />
      <div className="mt-3 max-w-3xl space-y-3 leading-relaxed">
        {seo.intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <span className="kicker">Related terms</span> {seo.terms.join(" · ")}.{" "}
          <Link href="/guide" className="underline decoration-line underline-offset-4 hover:text-pine-ink">
            How business barter works
          </Link>
        </p>
      </div>

      <h2 className="mt-8 font-display text-2xl leading-tight">Questions about barter exchanges in {seo.label}</h2>
      <dl className="mt-3 max-w-3xl space-y-4">
        {seo.faq.map((item) => (
          <div key={item.q}>
            <dt className="font-bold">{item.q}</dt>
            <dd className="mt-1 leading-relaxed text-muted">{item.a}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-8 font-display text-2xl leading-tight">Barter exchanges in other countries</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {otherCountries.map((country) => (
          <li key={country.slug}>
            <Link href={`/country/${country.slug}`} className="chip">
              {country.label}
              <span className="font-mono text-cyan">{country.count}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        Know an exchange in {seo.label} that is not listed?{" "}
        <Link href="/submit" className="font-bold underline underline-offset-4">Submit a listing</Link>.
      </p>
    </section>
  );
}
