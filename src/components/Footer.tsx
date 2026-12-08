import Link from "next/link";
import { SignupForm } from "@/components/SignupForm";
import { getExchanges } from "@/lib/catalog";
import { regionGroups } from "@/lib/regions";

export async function Footer() {
  const regions = regionGroups(await getExchanges()).filter((group) => group.indexable);
  return (
    <footer className="mt-auto border-t border-line bg-card">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-[1.2fr_0.8fr]">
        <div className="terminal px-4 py-4">
          <p className="kicker">Join the network</p>
          <p className="mt-1 font-display text-2xl leading-tight">The weekly barter note</p>
          <p className="mt-1 max-w-md text-sm text-muted">
            Every Tuesday: five barter exchanges worth a look, plus any fee changes. No rented lists.
          </p>
          <div className="mt-3 max-w-md">
            <SignupForm source="footer" />
          </div>
        </div>
        <div className="text-sm">
          <p className="kicker">Directory</p>
          <ul className="mt-2 space-y-1.5">
            <li><Link href="/" className="underline decoration-line underline-offset-4 hover:text-pine-ink">All exchanges</Link></li>
            <li><Link href="/countries" className="underline decoration-line underline-offset-4 hover:text-pine-ink">Browse by country</Link></li>
            <li><Link href="/guide" className="underline decoration-line underline-offset-4 hover:text-pine-ink">How business barter works</Link></li>
            <li><Link href="/submit" className="underline decoration-line underline-offset-4 hover:text-pine-ink">Submit a listing</Link></li>
            <li><Link href="/badge" className="underline decoration-line underline-offset-4 hover:text-pine-ink">Listed-on badge</Link></li>
            <li><Link href="/sponsor" className="underline decoration-line underline-offset-4 hover:text-pine-ink">Sponsor</Link></li>
            <li><Link href="/privacy" className="underline decoration-line underline-offset-4 hover:text-pine-ink">Privacy</Link></li>
          </ul>
          {regions.length ? (
            <>
              <p className="kicker mt-4">Regions</p>
              <ul className="mt-2 space-y-1.5">
                {regions.map((group) => (
                  <li key={group.region.slug}>
                    <Link href={`/regions/${group.region.slug}`} className="underline decoration-line underline-offset-4 hover:text-pine-ink">
                      {group.region.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="mt-4 text-muted">
            Figures stay blank until an exchange publishes them. Canonical site: barterexchanges.org.
          </p>
          <p className="kicker caret mt-4" aria-hidden="true">End of transmission</p>
        </div>
      </div>
    </footer>
  );
}
