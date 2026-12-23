import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const HOST = "calcwisehub.com";
const KEY = "c7e4a9b2f8d14c6e9a3b5d7f1e2c4a68";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(https:\/\/calcwisehub\.com[^<]+)<\/loc>/g)].map((m) => m[1]);

console.log(`Submitting ${urls.length} canonical URLs via IndexNow...`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  }),
});

console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
const text = await res.text();
if (text) console.log(text);
