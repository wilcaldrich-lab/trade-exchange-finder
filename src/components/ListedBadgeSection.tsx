import Image from "next/image";
import Link from "next/link";
import { CopySnippet } from "@/components/CopySnippet";
import { BADGE_FILES, BADGE_HEIGHT, BADGE_WIDTH, badgeSnippetMultiline } from "@/lib/badge";

/**
 * "Is this your exchange?" block on each listing: shows the free "Listed on Trade
 * Exchange Finder" badge and the embed code that links back to this listing.
 */
export function ListedBadgeSection({ slug, name }: { slug: string; name: string }) {
  const snippet = badgeSnippetMultiline(slug, "dark");
  return (
    <section className="terminal mt-8 px-4 py-4" aria-labelledby="listed-badge-heading">
      <h2 id="listed-badge-heading" className="font-display text-2xl leading-tight">Is this your exchange?</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Show that {name} is listed here with a free “Listed on Trade Exchange Finder” badge on your website.
        The badge links to this listing.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
        <div className="flex flex-col gap-2">
          <Image unoptimized
            src={BADGE_FILES.dark.svg}
            width={BADGE_WIDTH}
            height={BADGE_HEIGHT}
            alt="Listed on Trade Exchange Finder badge, dark version"
            className="h-auto w-[180px]"
          />
          <Image unoptimized
            src={BADGE_FILES.light.svg}
            width={BADGE_WIDTH}
            height={BADGE_HEIGHT}
            alt="Listed on Trade Exchange Finder badge, light version"
            className="h-auto w-[180px]"
          />
        </div>
        <CopySnippet code={snippet} label="Paste this on your website" />
      </div>
      <p className="mt-3 text-sm">
        Prefer the light badge or a PNG? See <Link href="/badge" className="font-bold underline underline-offset-4">the badge page</Link>.
        {" "}Run this exchange?{" "}
        <Link href={`/submit?slug=${encodeURIComponent(slug)}`} className="font-bold underline underline-offset-4">
          Claim or fix your listing
        </Link>
        .
      </p>
    </section>
  );
}
