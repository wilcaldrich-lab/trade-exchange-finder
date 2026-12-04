"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ExchangeCard } from "@/components/ExchangeCard";
import { compareExchangeNames, NETWORK_OPTIONS, sortExchangesByName, type ExchangeView } from "@/lib/exchange";
import type { PlaceLink } from "@/lib/directory";
import { filterExchanges, toQuery, type Filters } from "@/lib/search";

const SEARCH_URL_DELAY_MS = 600;

export function ExchangeBrowser({
  exchanges,
  initial,
  states,
  countries,
  showState = true,
  showCountry = true,
  featuredSlug = null,
}: {
  exchanges: ExchangeView[];
  initial: Filters;
  states: PlaceLink[];
  countries: PlaceLink[];
  showState?: boolean;
  showCountry?: boolean;
  featuredSlug?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState(initial);
  const initialKey = toQuery(initial);
  const written = useRef(initialKey);

  useEffect(() => {
    if (initialKey === written.current) return;
    if (window.location.search === written.current) return;
    written.current = initialKey;
    setFilters(initial);
  }, [initial, initialKey]);

  // Results filter in the browser. The URL update is a server round trip, so typing waits for a pause.
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (urlTimer.current) clearTimeout(urlTimer.current);
  }, []);

  function writeUrl(query: string) {
    if (window.location.search !== query) router.replace(`${pathname}${query}`, { scroll: false });
  }

  function commit(next: Filters, delayMs = 0) {
    const query = toQuery(next);
    written.current = query;
    setFilters(next);
    if (urlTimer.current) clearTimeout(urlTimer.current);
    urlTimer.current = null;
    if (delayMs > 0) urlTimer.current = setTimeout(() => writeUrl(query), delayMs);
    else writeUrl(query);
  }

  const results = useMemo(() => {
    const filtered = sortExchangesByName(filterExchanges(exchanges, filters));
    if (!featuredSlug) return filtered;
    return [...filtered].sort((a, b) => {
      const featured = Number(b.slug === featuredSlug) - Number(a.slug === featuredSlug);
      return featured || compareExchangeNames(a.name, b.name);
    });
  }, [exchanges, filters, featuredSlug]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    commit(filters);
  }

  return (
    <div>
      <form action={pathname} method="get" onSubmit={onSubmit} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="q">
            Search by name, city, state, or description
          </label>
          <input
            id="q"
            name="q"
            value={filters.q}
            onChange={(event) => commit({ ...filters, q: event.target.value }, SEARCH_URL_DELAY_MS)}
            placeholder="Search name, city, state, or description"
            className="h-11 min-w-0 flex-1 border border-line bg-card px-3 text-base"
          />
          <button type="submit" className="btn-ghost h-11 shrink-0 px-3 text-sm">
            Search
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:overflow-x-auto sm:pb-1">
          {showState ? (
            <label className="sr-only" htmlFor="state">
              State
            </label>
          ) : null}
          {showState ? (
            <select
              id="state"
              name="state"
              value={filters.state}
              onChange={(event) => commit({ ...filters, state: event.target.value })}
              className="h-11 w-full min-w-0 border border-line bg-card px-2 text-sm sm:w-36 sm:shrink-0"
            >
              <option value="">All states</option>
              {states.map((state) => (
                <option key={state.slug} value={state.slug}>
                  {state.label} ({state.count})
                </option>
              ))}
            </select>
          ) : null}
          {showCountry ? (
            <select
              id="country"
              name="country"
              aria-label="Country"
              value={filters.country}
              onChange={(event) => commit({ ...filters, country: event.target.value })}
              className="h-11 w-full min-w-0 border border-line bg-card px-2 text-sm sm:w-40 sm:shrink-0"
            >
              <option value="">All countries</option>
              {countries.map((country) => (
                <option key={country.slug} value={country.slug}>
                  {country.label} ({country.count})
                </option>
              ))}
            </select>
          ) : null}
          <select
            id="network"
            name="network"
            aria-label="Network"
            value={filters.network}
            onChange={(event) => commit({ ...filters, network: event.target.value })}
            className="h-11 w-full min-w-0 border border-line bg-card px-2 text-sm sm:w-40 sm:shrink-0"
          >
            <option value="">All networks</option>
            {NETWORK_OPTIONS.map((network) => (
              <option key={network} value={network}>
                {network}
              </option>
            ))}
          </select>
          <label className="flex h-11 min-w-0 items-center gap-2 border border-line bg-card px-2 text-sm sm:shrink-0">
            <input
              type="checkbox"
              name="fees"
              value="1"
              checked={filters.fees}
              onChange={(event) => commit({ ...filters, fees: event.target.checked })}
            />
            Publishes fees
          </label>
        </div>
      </form>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-muted" aria-live="polite">
        <span className="live-dot" aria-hidden="true" />
        <span className="text-cyan" aria-hidden="true">Scan complete // </span>
        <span className="text-pine">{results.length}</span>
        {results.length === 1 ? " exchange" : " exchanges"}
        {results.length !== exchanges.length ? ` of ${exchanges.length}` : ""}
      </p>
      {results.length ? (
        <div className="mt-3 flex flex-col gap-3">
          {results.map((exchange) => (
            <ExchangeCard key={exchange.slug} exchange={exchange} featured={exchange.slug === featuredSlug} />
          ))}
        </div>
      ) : (
        <p className="terminal mt-4 px-4 py-5 text-sm">
          <span className="kicker kicker-alert">No match</span>
          <span className="mt-1 block">No exchanges match. Try a city or state name, or clear a filter.</span>
        </p>
      )}
    </div>
  );
}
