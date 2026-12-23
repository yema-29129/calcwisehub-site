import { sitemapUrls } from "./sitemap-urls.mjs";

const token = process.env.BAIDU_PUSH_TOKEN?.trim();
if (!token) {
  console.log("Baidu submission skipped: BAIDU_PUSH_TOKEN is not set.");
} else {
  const site = process.env.BAIDU_SITE_URL?.trim() || "https://calcwisehub.com";
  const endpoint = new URL("http://data.zz.baidu.com/urls");
  endpoint.search = new URLSearchParams({ site, token });
  const urls = sitemapUrls();
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      body: urls.join("\n"),
      signal: AbortSignal.timeout(30000),
      redirect: "error",
    });
    console.log(`Baidu: ${urls.length} URLs, HTTP ${res.status} ${res.statusText}`);
    if (!res.ok) process.exitCode = 1;
    else {
      const result = await res.json();
      console.log(`Accepted: ${Number(result.success) || 0}. Remaining quota: ${Number(result.remain) || 0}.`);
      if (result.error || result.success !== urls.length) process.exitCode = 1;
    }
  } catch {
    // The push token is embedded in the request URL. Do not print it in CI.
    console.error("Baidu submission failed. Check connectivity, credentials and the response format.");
    process.exitCode = 1;
  }
}
