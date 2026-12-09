import Link from "next/link";
import type { RegionGroup } from "@/lib/regions";

/**
 * Links to the region hubs that are worth visiting (two or more listed countries),
 * plus the all-countries index. A region with fewer listings is reached through its
 * country page, so these links never lead to a page we keep out of search.
 */
export function RegionChips({ groups, currentSlug = null }: { groups: RegionGroup[]; currentSlug?: string | null }) {
  const linked = groups.filter((group) => group.indexable && group.region.slug !== currentSlug);
  return (
    <ul className="flex flex-wrap gap-2">
      {linked.map((group) => (
        <li key={group.region.slug}>
          <Link href={`/regions/${group.region.slug}`} className="chip">
            {group.region.name}
            <span className="font-mono text-cyan">{group.exchanges.length}</span>
          </Link>
        </li>
      ))}
      <li>
        <Link href="/countries" className="chip">
          All countries
        </Link>
      </li>
    </ul>
  );
}
