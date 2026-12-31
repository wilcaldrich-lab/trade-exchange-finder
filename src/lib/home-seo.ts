export const HOME_TITLE = "Barter Exchanges & Trade Exchanges Worldwide Directory";

/** Search snippet for the home page, using the current size of the directory. */
export function homeDescription(exchangeCount: number, countryCount: number): string {
  const start = "Find a barter exchange, trade exchange or barter club worldwide.";
  const full =
    start +
    " Compare " +
    exchangeCount +
    " listings across " +
    countryCount +
    " countries and see locations, networks and published fees.";
  if (exchangeCount > 1 && countryCount > 1 && full.length >= 150 && full.length <= 160) return full;

  const count = exchangeCount > 0 && countryCount > 0
    ? " Browse " + exchangeCount + (exchangeCount === 1 ? " listing" : " listings") +
      " in " + countryCount + (countryCount === 1 ? " country" : " countries") +
      " by name, city or country."
    : " Browse the worldwide directory by name, city or country.";
  const endings = [
    " See locations and published fees.",
    " See details and fees.",
    " Compare listings here.",
    " Compare now.",
  ];
  const candidates = [
    full,
    ...endings.map((ending) => start + count + ending),
    start + " Compare business trading networks around the world by location, and see which fees each one publishes.",
  ];
  const ideal = candidates.find((text) => text.length >= 150 && text.length <= 160);
  if (ideal) return ideal;
  return candidates.find((text) => text.length <= 160) || start;
}
