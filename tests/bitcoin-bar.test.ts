import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BITCOIN_ADDRESS, BITCOIN_URI } from "../src/lib/bitcoin";

const read = (path: string) => readFileSync(path, "utf8");

test("the Bitcoin address is exactly the one William gave", () => {
  assert.equal(BITCOIN_ADDRESS, "bc1qt558ajmrg2nuh6cc5q79fwuwazl3ltqq63n0x9");
  assert.equal(BITCOIN_URI, "bitcoin:bc1qt558ajmrg2nuh6cc5q79fwuwazl3ltqq63n0x9");
});

test("the address lives in one constant and is not repeated elsewhere in src", () => {
  const files = ["src/components/BitcoinBar.tsx", "src/components/BitcoinCopyButton.tsx", "src/app/layout.tsx"];
  for (const file of files) assert.doesNotMatch(read(file), /bc1qt558ajmrg2nuh6cc5q79fwuwazl3ltqq63n0x9/, file);
});

test("the bar is in the root layout, above the sponsor bar and the header", () => {
  const layout = read("src/app/layout.tsx");
  const bar = layout.indexOf("<BitcoinBar />");
  assert.ok(bar > 0, "BitcoinBar is mounted");
  assert.ok(bar < layout.indexOf("<SponsorBar"), "above the sponsor bar");
  assert.ok(bar < layout.indexOf("<Header />"), "above the header");
});

test("the bar has the requested copy, a bitcoin: link, and a client copy button", () => {
  const bar = read("src/components/BitcoinBar.tsx");
  assert.match(bar, /Support this free directory with Bitcoin/);
  assert.match(bar, /href=\{BITCOIN_URI\}/);
  assert.match(bar, /\{BITCOIN_ADDRESS\}/);
  assert.match(bar, /<BitcoinCopyButton/);
  const button = read("src/components/BitcoinCopyButton.tsx");
  assert.match(button, /^"use client"/);
  assert.match(button, /navigator\.clipboard/);
  assert.match(button, /"Copied"/);
  // The bar itself must stay a server component so the address is in the HTML without JavaScript.
  assert.doesNotMatch(bar, /"use client"/);
});

test("the bar styles let the address wrap on small screens", () => {
  const css = read("src/app/globals.css");
  const block = css.slice(css.indexOf(".btc-address {"), css.indexOf(".btc-address:hover"));
  assert.match(block, /overflow-wrap: anywhere/);
  assert.match(block, /word-break: break-all/);
});
