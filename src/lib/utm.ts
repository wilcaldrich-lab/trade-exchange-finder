/** Keep utm_source / utm_campaign short and plain so junk query strings cannot fill the table. */
const UTM_VALUE = /^[a-z0-9][a-z0-9._-]{0,79}$/;

export function cleanUtm(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const value = raw.trim().toLowerCase();
  if (!value || !UTM_VALUE.test(value)) return "";
  return value;
}

export function readUtmFromSearch(search: string): { utmSource: string; utmCampaign: string } {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return {
    utmSource: cleanUtm(params.get("utm_source")),
    utmCampaign: cleanUtm(params.get("utm_campaign")),
  };
}
