import type { NextConfig } from "next";

const scriptSrc = ["'self'", "'unsafe-inline'", "https://www.googletagmanager.com"];
if (process.env.NODE_ENV !== "production") scriptSrc.push("'unsafe-eval'");

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSrc.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://*.googletagmanager.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  outputFileTracingIncludes: {
    "*": ["./db/migrations/**/*.sql", "./data/exchanges.json"],
    "/badge-png/[theme]": ["./public/badge.svg", "./public/badge-light.svg"],
  },
  async rewrites() {
    // PNG fallbacks for the badge. Generated from the SVG by /badge-png.
    // The route also sends CDN-Cache-Control so Vercel keeps the week-long CDN cache
    // instead of stripping s-maxage from a function response.
    return [
      { source: "/badge.png", destination: "/badge-png/dark" },
      { source: "/badge-dark.png", destination: "/badge-png/dark" },
      { source: "/badge-light.png", destination: "/badge-png/light" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
      {
        // The "Listed on Trade Exchange Finder" badge is embedded on other
        // exchanges' websites. Cache it for a day in browsers and a week at the
        // CDN, and keep serving the cached copy while a new one is fetched.
        // Deliberately no Cross-Origin-Resource-Policy, so other sites can show it.
        source: "/:badge(badge|badge-dark|badge-light).:format(svg|png)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
