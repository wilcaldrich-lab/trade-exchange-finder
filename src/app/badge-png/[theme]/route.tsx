/* eslint-disable @next/next/no-img-element -- Satori renders this <img> on the server to make the PNG badge, not a browser. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

// Retina size: shown at 180x60.
const WIDTH = 360;
const HEIGHT = 120;

/**
 * PNG fallback for the "Listed on Trade Exchange Finder" badge, for sites that
 * will not embed an SVG. Served at /badge.png and /badge-light.png through
 * rewrites in next.config.ts. The image is rendered from the same SVG file that
 * /badge.svg serves, so the two always match.
 */
type Params = { params: Promise<{ theme: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { theme: raw } = await params;
  if (raw !== "dark" && raw !== "light") return new Response("Not found", { status: 404 });
  const theme = raw;
  const svg = await readFile(path.join(process.cwd(), "public", theme === "light" ? "badge-light.svg" : "badge.svg"));
  const src = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    <img src={src} width={WIDTH} height={HEIGHT} alt="" />,
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
        // Vercel can drop s-maxage from Cache-Control on function responses.
        // CDN-Cache-Control is the header the CDN honors for those responses.
        "CDN-Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        "Vercel-CDN-Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
      },
    },
  );
}
