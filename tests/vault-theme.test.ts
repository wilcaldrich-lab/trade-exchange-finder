import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? sourceFiles(full) : [full];
  });
}

test("the vault look is inspired-by only: no film brand, faction or character names in the source", () => {
  const banned = /star\s*wars|lucasfilm|disney|banking\s*clan|intergalactic|muun|san\s*hill|jedi|sith|mandalorian|tatooine|coruscant|hutt|republic\s+credit/i;
  for (const file of sourceFiles("src")) {
    assert.doesNotMatch(read(file), banned, `${file} mentions a protected name`);
  }
});

test("only freely licensed Google fonts are loaded for the theme", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /Cinzel/);
  assert.doesNotMatch(layout, /Star ?Jedi|Distant Galaxy|Trajan/i);
});

test("effects are lighter on small screens and stop for reduced motion", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /@media \(max-width: 639px\)[^{]*\{[^}]*\.fx-stars-near/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.fx-stars,[^{]*\{[^}]*animation: none !important/);
  const small = css.slice(css.indexOf("@media (max-width: 899px)"));
  assert.match(small, /\.hero-door \*\s*\{\s*animation: none !important/);
});

test("the hero keeps its real heading, links, and decorative parts hidden from assistive tech", () => {
  const hero = read("src/components/Hero.tsx");
  assert.match(hero, /<h1 id="hero-title"/);
  assert.match(hero, /href="#floor"/);
  assert.match(hero, /href="#network"/);
  assert.match(hero, /className="hero-door" aria-hidden="true"/);
  assert.match(read("src/components/VaultDoor.tsx"), /aria-hidden="true"/);
  assert.match(read("src/components/FxBackground.tsx"), /className="fx" aria-hidden="true"/);
});

test("site hooks survive the redesign: verification tag, analytics, pageview counter, sponsor links", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /verification:\s*\{\s*google:/);
  assert.match(layout, /<GoogleAnalytics \/>/);
  assert.match(read("src/app/page.tsx"), /<CountView \/>/);
  assert.match(read("src/app/badge/page.tsx"), /<CountView \/>/);
  assert.match(read("src/components/SponsorBar.tsx"), /\/go\/\$\{sponsor\.slug\}/);
});
