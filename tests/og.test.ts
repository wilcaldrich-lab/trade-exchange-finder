import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { defaultOgImages, shareMetadata } from "../src/lib/og";

test("share metadata always carries an image for Open Graph and X", () => {
  const meta = shareMetadata({ title: "T", description: "D", url: "/guide" });
  assert.deepEqual(meta.openGraph.images, defaultOgImages);
  assert.deepEqual(meta.twitter.images, defaultOgImages);
  assert.equal(meta.twitter.card, "summary_large_image");
  assert.equal(defaultOgImages[0].url, "/opengraph-image");
});

test("pages that override openGraph use shareMetadata or set their own image", () => {
  for (const page of [
    "src/app/guide/page.tsx",
    "src/app/submit/page.tsx",
    "src/app/sponsor/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/state/[state]/page.tsx",
    "src/app/country/[country]/page.tsx",
  ]) {
    const source = readFileSync(page, "utf8");
    assert.match(source, /shareMetadata\(/, page);
    assert.doesNotMatch(source, /openGraph: \{ title, description, url/, page);
  }
});
