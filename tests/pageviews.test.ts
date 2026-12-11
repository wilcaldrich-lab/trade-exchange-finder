import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { config, isHumanPageRequest, shouldCountView } from "../src/proxy";
import { isSamePageRefresh } from "../src/lib/bots";
import { isCountablePath, shouldAcceptBeacon } from "../src/lib/pageview-beacon";
import { recordPageview } from "../src/lib/pageviews";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith(".ts") || full.endsWith(".tsx") ? [full] : [];
  });
}

test("document and RSC navigations count, empty dest and bots do not", () => {
  const visit = { pathname: "/guide", dest: "document", isRsc: false, prefetch: false, userAgent: "Mozilla/5.0" };
  assert.equal(shouldCountView(visit), true);
  assert.equal(shouldCountView({ ...visit, dest: null, isRsc: true }), true);
  assert.equal(shouldCountView({ ...visit, dest: null, isRsc: false }), false);
  assert.equal(shouldCountView({ ...visit, prefetch: true }), false);
  assert.equal(shouldCountView({ ...visit, pathname: "/api/signup" }), false);
  assert.equal(shouldCountView({ ...visit, pathname: "/go/house" }), false);
  for (const userAgent of ["Googlebot/2.1", "curl/8.0", "wget", "python-requests/2.31", "HeadlessChrome", "AdsBot", "SitePreview"]) {
    assert.equal(shouldCountView({ ...visit, userAgent }), false, userAgent);
  }
});

test("static files are not counted, and the proxy still sees robots and the sitemap", () => {
  const visit = { pathname: "/robots.txt", dest: "document", isRsc: false, prefetch: false, userAgent: "Mozilla/5.0" };
  for (const pathname of ["/robots.txt", "/sitemap.xml", "/favicon.ico", "/icon.png"]) {
    assert.equal(shouldCountView({ ...visit, pathname }), false, pathname);
  }
  assert.match(config.matcher.join(" "), /_next\/static/);
  assert.doesNotMatch(config.matcher.join(" "), /xml/);
});

test("404 path produces no insert", () => {
  const callers = walk("src")
    .filter((file) => readFileSync(file, "utf8").includes("recordPageview("))
    .map((file) => file.split(path.sep).join("/"))
    .sort();
  assert.deepEqual(callers, ["src/app/api/pv/route.ts", "src/lib/pageviews.ts"]);

  const notFound = readFileSync("src/app/not-found.tsx", "utf8");
  assert.doesNotMatch(notFound, /CountView|recordPageview/);
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.doesNotMatch(layout, /recordPageview|CountView/);

  for (const page of ["src/app/state/[state]/page.tsx", "src/app/country/[country]/page.tsx", "src/app/exchange/[slug]/page.tsx"]) {
    const source = readFileSync(page, "utf8");
    const notFoundAt = source.lastIndexOf("notFound()");
    const countAt = source.indexOf("<CountView");
    assert.ok(notFoundAt >= 0 && countAt > notFoundAt, page);
  }
});

test("recordPageview does not insert outside production", async () => {
  const previousEnv = process.env.VERCEL_ENV;
  const previousDb = process.env.DATABASE_URL;
  process.env.VERCEL_ENV = "preview";
  process.env.DATABASE_URL = "postgres://user:pass@127.0.0.1:1/none";
  try {
    await recordPageview("/missing-page", null);
  } finally {
    if (previousEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previousEnv;
    if (previousDb === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousDb;
  }
});

test("scripted sweeps without Accept-Language are not counted", () => {
  const visit = { pathname: "/state/texas", dest: "document", isRsc: false, prefetch: false, userAgent: "Mozilla/5.0 Chrome/131" };
  assert.equal(shouldCountView({ ...visit, acceptLanguage: "en-US,en;q=0.9" }), true);
  assert.equal(shouldCountView({ ...visit, acceptLanguage: null }), false);
  assert.equal(shouldCountView({ ...visit, acceptLanguage: "en", userAgent: "" }), false);
  for (const userAgent of ["Lighthouse", "UptimeRobot/2.0", "Mozilla/5.0 (compatible; link-checker)", "facebookexternalhit/1.1", "node-fetch", "Playwright"]) {
    assert.equal(shouldCountView({ ...visit, acceptLanguage: "en", userAgent }), false, userAgent);
  }
});

test("typing in search on the same page is not a new pageview, but is still human for search logging", () => {
  const typed = {
    pathname: "/",
    dest: "empty",
    isRsc: true,
    prefetch: false,
    userAgent: "Mozilla/5.0 Chrome/131",
    acceptLanguage: "en-US",
    referer: "https://barterexchanges.org/?q=tex",
  };
  assert.equal(shouldCountView(typed), false);
  assert.equal(isHumanPageRequest(typed), true);
  assert.equal(shouldCountView({ ...typed, referer: "https://barterexchanges.org/state/texas" }), true);
  assert.equal(shouldCountView({ ...typed, referer: null }), true);
  assert.equal(isSamePageRefresh("/", true, "not a url"), false);
});

test("sponsor /go clicks skip bots", () => {
  const source = readFileSync("src/app/go/[sponsor]/route.ts", "utf8");
  assert.equal((source.match(/if \(shouldLogSponsorClick\(request\)\) await logSponsorClick/g) || []).length, 2);
  assert.doesNotMatch(source.replace(/if \(shouldLogSponsorClick\(request\)\) await logSponsorClick/g, ""), /logSponsorClick\(slug/);
});

test("pageviews are counted from the browser beacon, not from the server render", () => {
  const component = readFileSync("src/components/CountView.tsx", "utf8");
  assert.match(component, /^"use client"/);
  assert.match(component, /\/api\/pv/);
  assert.doesNotMatch(component, /recordPageview|next\/headers/);
});

test("beacon accepts only countable paths from same-origin browsers", () => {
  const browser = new Headers({ "user-agent": "Mozilla/5.0 Chrome/131", "accept-language": "en-US", "sec-fetch-site": "same-origin" });
  assert.equal(shouldAcceptBeacon(browser), true);
  assert.equal(shouldAcceptBeacon(new Headers({ "user-agent": "Mozilla/5.0 Chrome/131", "accept-language": "en-US" })), true);
  assert.equal(shouldAcceptBeacon(new Headers({ "user-agent": "Mozilla/5.0 Chrome/131" })), false);
  assert.equal(shouldAcceptBeacon(new Headers({ "user-agent": "HeadlessChrome/131", "accept-language": "en" })), false);
  assert.equal(shouldAcceptBeacon(new Headers({ "user-agent": "Mozilla/5.0", "accept-language": "en", "sec-fetch-site": "cross-site" })), false);
  for (const ok of ["/", "/sponsor", "/submit", "/guide", "/privacy", "/badge", "/exchange/itex", "/state/texas", "/country/gb", "/countries", "/regions/europe", "/regions/asia-pacific"]) {
    assert.equal(isCountablePath(ok), true, ok);
  }
  for (const bad of ["", "/api/pv", "/go/x", "/exchange/", "/exchange/a/b", "/exchange/UP", "//evil.com", "/random", "/countries/it", "/regions", "/regions/a/b", "/regions/Europe", 5, null, "/exchange/" + "a".repeat(200)]) {
    assert.equal(isCountablePath(bad), false, String(bad));
  }
});

test("beacon route answers 204 and ignores bad input", async () => {
  const { POST } = await import("../src/app/api/pv/route");
  const headers = { "content-type": "application/json", "user-agent": "Mozilla/5.0 Chrome/131", "accept-language": "en" };
  for (const init of [
    { headers: { ...headers, "content-type": "text/plain" }, body: "{}" },
    { headers, body: "not json" },
    { headers, body: JSON.stringify({ path: "/api/admin/stats" }) },
    { headers: { ...headers, "user-agent": "curl/8" }, body: JSON.stringify({ path: "/" }) },
  ]) {
    const response = await POST(new Request("https://barterexchanges.org/api/pv", { method: "POST", ...init }));
    assert.equal(response.status, 204);
  }
});
