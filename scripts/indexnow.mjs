// Tell Bing, Yandex, Seznam, Naver and other IndexNow engines which URLs changed.
// Run by hand after a deploy:  node scripts/indexnow.mjs [--dry-run]
// The key is public by design: the same value is served at /<key>.txt so engines can verify it.
const KEY = "9f914ada446ebd12ea1e96e99865b973";
const ORIGIN = "https://barterexchanges.org";
const dryRun = process.argv.includes("--dry-run");

const sitemap = await fetch(`${ORIGIN}/sitemap.xml`).then((res) => {
  if (!res.ok) throw new Error(`sitemap returned ${res.status}`);
  return res.text();
});
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const keyFile = await fetch(`${ORIGIN}/${KEY}.txt`);
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) {
  throw new Error(`${ORIGIN}/${KEY}.txt is not live yet. Deploy first.`);
}
console.log(`${urlList.length} URLs from the sitemap`);
if (dryRun) process.exit(0);

const res = await fetch("https://api.indexnow.org/IndexNow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(ORIGIN).host, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
});
console.log("IndexNow response:", res.status, res.statusText);
process.exit(res.status === 200 || res.status === 202 ? 0 : 1);
