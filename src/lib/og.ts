import { OG_LOCALE } from "@/lib/seo";

/**
 * Default share image. A page that sets its own `openGraph` replaces the root one,
 * which drops the image, so pages without their own image spread these in.
 */
const image = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Trade Exchange Finder, a directory of business barter exchanges",
};

export const defaultOgImages = [image];

export function shareMetadata(input: { title: string; description: string; url: string }) {
  return {
    openGraph: {
      type: "website" as const,
      siteName: "Trade Exchange Finder",
      locale: OG_LOCALE,
      title: input.title, description: input.description, url: input.url, images: defaultOgImages },
    twitter: {
      card: "summary_large_image" as const,
      title: input.title,
      description: input.description,
      images: defaultOgImages,
    },
  };
}
