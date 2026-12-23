import { readFileSync } from "node:fs";
import { sitemapUrls } from "./sitemap-urls.mjs";

const key = "c7e4a9b2f8d14c6e9a3b5d7f1e2c4a68";
if (readFileSync(new URL(`../${key}.txt`, import.meta.url), "utf8").trim() !== key) {
  throw new Error("IndexNow key file does not match the published key.");
}
const urlList = sitemapUrls();
const host = new URL(urlList[0]).host;
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
  signal: AbortSignal.timeout(30000),
  redirect: "error",
});
console.log(`IndexNow: ${urlList.length} URLs, HTTP ${res.status} ${res.statusText}`);
if (!res.ok) process.exitCode = 1;
