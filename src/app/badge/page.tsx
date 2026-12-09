import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CopySnippet } from "@/components/CopySnippet";
import { CountView } from "@/components/CountView";
import {
  BADGE_FILES,
  BADGE_HEIGHT,
  BADGE_WIDTH,
  badgeSnippetMultiline,
} from "@/lib/badge";
import { shareMetadata } from "@/lib/og";
import { pageAlternates } from "@/lib/seo";

const title = "Listed on Trade Exchange Finder badge";
const description =
  "A free “Listed on Trade Exchange Finder” badge for listed barter exchanges. Copy the embed code to show it on your site, with a link to your listing.";

export const metadata: Metadata = {
  title,
  description,
  alternates: pageAlternates("/badge"),
  ...shareMetadata({ title, description, url: "/badge" }),
};

function BadgePreview({ src, caption, surface }: { src: string; caption: string; surface: string }) {
  return (
    <figure className="flex flex-col items-start gap-2">
      <div className="flex w-full items-center justify-center border border-line p-4" style={{ background: surface }}>
        <Image unoptimized src={src} width={BADGE_WIDTH} height={BADGE_HEIGHT} alt={`${caption} badge`} className="h-auto w-[180px]" />
      </div>
      <figcaption className="term-label">{caption}</figcaption>
    </figure>
  );
}

export default function BadgePage() {
  return (
    <article className="vault-page mx-auto w-full max-w-2xl px-4 py-6">
      <CountView />
      <p className="kicker">For listed exchanges</p>
      <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
        “Listed on Trade Exchange Finder” badge
      </h1>
      <p className="mt-4 text-lg leading-relaxed">
        If your barter or trade exchange is in our directory, you are welcome to show this free badge on your website.
        It links back to your listing, so visitors can see the details we publish about you.
      </p>

      <h2 className="mt-8 font-display text-2xl leading-tight">The badge</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <BadgePreview src={BADGE_FILES.dark.svg} caption="Dark (default)" surface="#e9ecef" />
        <BadgePreview src={BADGE_FILES.light.svg} caption="Light" surface="#ffffff" />
      </div>
      <p className="mt-3 text-sm text-muted">
        180 × 60 pixels, SVG, with a PNG fallback. Files:{" "}
        <a href={BADGE_FILES.dark.svg} className="underline underline-offset-4">badge.svg</a>,{" "}
        <a href={BADGE_FILES.dark.png} className="underline underline-offset-4">badge.png</a>,{" "}
        <a href={BADGE_FILES.light.svg} className="underline underline-offset-4">badge-light.svg</a>,{" "}
        <a href={BADGE_FILES.light.png} className="underline underline-offset-4">badge-light.png</a>.
      </p>

      <h2 className="mt-8 font-display text-2xl leading-tight">Embed code</h2>
      <p className="mt-3 leading-relaxed">
        Every exchange page has its own embed code, with a link to that exchange’s listing. Open your listing and look
        for “Is this your exchange?”. The generic code below links to the directory home page. To point it at your
        listing, replace the home page address with your listing address, for example{" "}
        <code className="font-mono text-sm">https://barterexchanges.org/exchange/your-exchange</code>, and keep the part
        after the <code className="font-mono text-sm">?</code>.
      </p>
      <div className="mt-3 grid gap-4">
        <CopySnippet code={badgeSnippetMultiline(null, "dark")} label="Dark badge (SVG)" />
        <CopySnippet code={badgeSnippetMultiline(null, "light")} label="Light badge (SVG)" />
        <CopySnippet code={badgeSnippetMultiline(null, "dark", "png")} label="Dark badge (PNG fallback)" />
      </div>

      <h2 className="mt-8 font-display text-2xl leading-tight">Good to know</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
        <li>The badge is free. Using it is optional and does not change how a listing is shown.</li>
        <li>Please link to your own listing rather than changing the badge image.</li>
        <li>
          Spot something wrong in your listing?{" "}
          <Link href="/submit" className="font-bold underline underline-offset-4">Send a correction</Link>. It is reviewed before anything changes.
        </li>
      </ul>
    </article>
  );
}
