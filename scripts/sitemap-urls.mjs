import { readFileSync } from "node:fs";

// This site's generator emits one plain <loc> per canonical page. Never submit
// hreflang entries, discovery files, query strings or off-site destinations.
export function sitemapUrls() {
  const xml = readFileSync(new URL("../sitemap.xml", import.meta.url), "utf8");
  const urls = Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g), m => m[1]);
  if (!urls.length || new Set(urls).size !== urls.length || urls.some(
    url => !/^https:\/\/calcwisehub\.com\/(?:[a-z0-9-]+\/)*$/.test(url)
  )) throw new Error("Missing, duplicate or noncanonical URLs in sitemap.xml. Rebuild before submitting.");
  return urls;
}
