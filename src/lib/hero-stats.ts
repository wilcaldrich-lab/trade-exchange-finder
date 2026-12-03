import { publishesFees, type ExchangeView } from "@/lib/exchange";

export type HeroStats = {
  exchanges: number;
  countries: number;
  usStates: number;
  cities: number;
  publishFees: number;
  networks: { name: string; count: number }[];
};

/** Every figure here is counted from the listings themselves. Nothing is estimated. */
export function heroStats(views: ExchangeView[]): HeroStats {
  const countries = new Set<string>();
  const usStates = new Set<string>();
  const cities = new Set<string>();
  const networks = new Map<string, number>();
  let publishFees = 0;
  for (const exchange of views) {
    if (exchange.country) countries.add(exchange.country.toUpperCase());
    if (exchange.state_slug) usStates.add(exchange.state_slug);
    if (exchange.city) {
      const place = [exchange.city, exchange.state_region, exchange.country].filter(Boolean).join("|");
      cities.add(place.toLowerCase());
    }
    if (publishesFees(exchange)) publishFees += 1;
    for (const network of exchange.networks) networks.set(network, (networks.get(network) || 0) + 1);
  }
  return {
    exchanges: views.length,
    countries: countries.size,
    usStates: usStates.size,
    cities: cities.size,
    publishFees,
    networks: [...networks.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

/**
 * Whole days until the next Tuesday in New York (0 on Tuesday). The weekly note
 * goes out on Tuesdays, so this is the only schedule fact the countdown uses.
 */
export function daysUntilTuesday(now: Date): number {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "America/New_York" }).format(now);
  const index = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  if (index < 0) return 0;
  return (2 - index + 7) % 7;
}
