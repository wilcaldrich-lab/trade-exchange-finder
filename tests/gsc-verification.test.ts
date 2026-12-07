import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("root layout publishes the Google Search Console verification tag", () => {
  const source = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
  assert.match(source, /verification:\s*\{\s*google:\s*"IqDa0Q_2UJAB7Mpaxlo-n6XybBofGDbfwrqLUyv5DmA"/);
});
