import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { adminDenied } from "../src/lib/admin";
import { isJsonRequest } from "../src/lib/http";
import { POST as signupPost } from "../src/app/api/signup/route";
import { POST as submitPost } from "../src/app/api/submit/route";
import { POST as sponsorPost } from "../src/app/api/sponsor-inquiry/route";

function source(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("only application/json counts as a JSON request", () => {
  const make = (type?: string) =>
    new Request("https://barterexchanges.org/api/signup", {
      method: "POST",
      headers: type ? { "content-type": type } : {},
      body: "{}",
    });
  assert.equal(isJsonRequest(make("application/json")), true);
  assert.equal(isJsonRequest(make("application/json; charset=utf-8")), true);
  assert.equal(isJsonRequest(make("text/plain")), false);
  assert.equal(isJsonRequest(make("application/x-www-form-urlencoded")), false);
  assert.equal(isJsonRequest(make("multipart/form-data; boundary=x")), false);
});

test("public form endpoints reject cross-site form posts before doing any work", async () => {
  for (const handler of [signupPost, submitPost, sponsorPost]) {
    const response = await handler(
      new Request("https://barterexchanges.org/api/x", {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: JSON.stringify({ email: "someone@barter.co" }),
      }),
    );
    assert.equal(response.status, 415);
  }
});

test("admin auth rate limits repeated failed tokens per IP", () => {
  const previous = process.env.ADMIN_TOKEN;
  process.env.ADMIN_TOKEN = "correct-token-value";
  try {
    const request = (token: string) =>
      new Request("https://barterexchanges.org/api/admin/stats", {
        headers: { authorization: `Bearer ${token}`, "x-vercel-forwarded-for": "203.0.113.77" },
      });
    const statuses: number[] = [];
    for (let index = 0; index < 12; index += 1) statuses.push(adminDenied(request("wrong"))?.status ?? 200);
    assert.deepEqual(statuses.slice(0, 10), Array(10).fill(401));
    assert.equal(statuses[11], 429);
    // A different IP with the right token still gets through.
    const ok = new Request("https://barterexchanges.org/api/admin/stats", {
      headers: { authorization: "Bearer correct-token-value", "x-vercel-forwarded-for": "203.0.113.78" },
    });
    assert.equal(adminDenied(ok), null);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = previous;
  }
});

test("signup confirmation mail has a shared cooldown per address", () => {
  const route = source("src/app/api/signup/route.ts");
  assert.match(route, /UPDATE signups SET confirm_sent_at = now\(\)/);
  assert.match(route, /confirm_sent_at < now\(\) - interval '15 minutes'/);
  const sql = source("db/migrations/007_signup_confirm_cooldown.sql");
  assert.match(sql, /ADD COLUMN IF NOT EXISTS confirm_sent_at TIMESTAMPTZ/);
  assert.match(sql, /VALUES \('007_signup_confirm_cooldown'\)/);
});
