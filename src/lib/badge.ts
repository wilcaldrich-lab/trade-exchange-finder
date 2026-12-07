import { siteUrl } from "./site";

/** Stable public paths for the hosted badge images (files in /public). */
export const BADGE_FILES = {
  dark: { svg: "/badge.svg", png: "/badge.png" },
  light: { svg: "/badge-light.svg", png: "/badge-light.png" },
} as const;

export type BadgeTheme = keyof typeof BADGE_FILES;

export const BADGE_WIDTH = 180;
export const BADGE_HEIGHT = 60;
export const BADGE_ALT = "Listed on Trade Exchange Finder";

/** UTM tags so badge referrals show up separately in analytics. */
export const BADGE_UTM = "utm_source=badge&utm_medium=referral&utm_campaign=listed-badge";

/** Slugs are lowercase letters, digits and hyphens (see slugify). Anything else is rejected. */
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isBadgeSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= 80 && SAFE_SLUG.test(slug);
}

/** The listing page a badge links to, with UTM tags. Without a slug it links to the directory home page. */
export function badgeTargetUrl(slug?: string | null, origin: string = siteUrl()): string {
  const base = origin.replace(/\/$/, "");
  const path = slug && isBadgeSlug(slug) ? `/exchange/${slug}` : "/";
  return `${base}${path}?${BADGE_UTM}`;
}

export function badgeImageUrl(theme: BadgeTheme = "dark", format: "svg" | "png" = "svg", origin: string = siteUrl()): string {
  return `${origin.replace(/\/$/, "")}${BADGE_FILES[theme][format]}`;
}

/**
 * The embed snippet an exchange pastes on its own site: a plain followed link
 * around the hosted badge image, with descriptive alt text.
 */
export function badgeSnippet(
  slug?: string | null,
  theme: BadgeTheme = "dark",
  format: "svg" | "png" = "svg",
  origin: string = siteUrl(),
): string {
  const href = badgeTargetUrl(slug, origin);
  const src = badgeImageUrl(theme, format, origin);
  return `<a href="${href}"><img src="${src}" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}" alt="${BADGE_ALT}" style="border:0"></a>`;
}

/** Same markup on one line per tag, for a textarea that is easy to read and copy. */
export function badgeSnippetMultiline(
  slug?: string | null,
  theme: BadgeTheme = "dark",
  format: "svg" | "png" = "svg",
  origin: string = siteUrl(),
): string {
  return badgeSnippet(slug, theme, format, origin).replace("><img", ">\n  <img").replace(/><\/a>$/, ">\n</a>");
}
