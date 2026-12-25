// Cloudflare Pages Middleware:
// 1. Emit HTTP 410 Gone before static asset lookup and _redirects for retired machine-translated
//    locales and retired non-financial / utility calculator slugs to prevent Soft 404s.
// 2. Redirect the www domain to the canonical host and normalize the legacy English prefix.
// 3. Ensure preview/mirror domains (e.g. *.pages.dev) always emit X-Robots-Tag: noindex, nofollow
//    while preserving full indexability on the canonical domain https://calcwisehub.com.

const RETIRED_LOCALE_RE = /^\/(ar|de|es|fr|hi|ja|ko|pt|ru)(?:\/|$)/i;
const CALC_SLUG_RE = /^\/(?:(?:en|zh)\/)?calculators\/([^/]+)(?:\/|$)/i;

const RETIRED_SLUGS = new Set([
  "area",
  "arithmetic-sequence",
  "asset-allocation",
  "bmi",
  "bmr",
  "body-fat",
  "calorie-needs",
  "carb-intake",
  "cash-flow-forecast",
  "cost-of-living",
  "countdown",
  "credit-card-points",
  "cube-root",
  "data-distribution",
  "date-days",
  "delayed-retirement",
  "deposit",
  "derivative",
  "discount",
  "dividend-growth",
  "due-date",
  "equation-solver",
  "etf-sip",
  "exponent",
  "fat-intake",
  "fraction",
  "geometric-sequence",
  "integral",
  "investment-goal",
  "limit",
  "linear-equation",
  "logarithm",
  "maternity-leave",
  "matrix",
  "mean",
  "median",
  "ovulation",
  "percentage",
  "permutation-combination",
  "probability",
  "protein-intake",
  "provident-fund-loan",
  "quadratic-equation",
  "retirement-date",
  "running-calories",
  "scientific-calculator",
  "scientific-notation",
  "sequence",
  "social-security",
  "square-root",
  "stamp-duty",
  "standard-deviation",
  "stock-average-cost",
  "stock-fee",
  "swimming-calories",
  "time-difference",
  "tip",
  "treasury-yield",
  "trigonometry",
  "unit-converter",
  "variance",
  "vector",
  "volume",
  "walking-calories",
  "work-hours",
]);

const GONE_HTML = `<!DOCTYPE html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>410 Gone - CalcwiseHub</title>
    <meta name="robots" content="noindex,nofollow" />
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body>
    <div class="site-shell">
      <main class="container page-stack" style="min-height:70vh;display:flex;align-items:center;justify-content:center;padding:48px 16px;">
        <section class="prose-card glass-card" style="max-width:600px;width:100%;text-align:center;padding:48px 24px;">
          <span class="badge badge--amber">410 · Gone</span>
          <h1 style="margin:14px 0 12px;">This Page Has Been Permanently Removed (410 Gone)</h1>
          <p style="max-width:520px;margin:0 auto 24px;">
            This legacy locale or retired utility calculator has been permanently removed as CalcwiseHub focuses exclusively on 36 high-precision financial and business decision calculators in English and Chinese.
          </p>
          <div class="action-group" style="justify-content:center;">
            <a class="glass-btn primary" href="/">Back to Home</a>
            <a class="glass-btn" href="/calculators/">Browse All 36 Calculators</a>
          </div>
        </section>
      </main>
    </div>
  </body>
</html>
`;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const { pathname } = url;

  const slugMatch = CALC_SLUG_RE.exec(pathname);
  const isRetiredLocale = RETIRED_LOCALE_RE.test(pathname);
  const isRetiredCalc = Boolean(slugMatch && RETIRED_SLUGS.has(slugMatch[1].toLowerCase()));

  if (isRetiredLocale || isRetiredCalc) {
    return new Response(GONE_HTML, {
      status: 410,
      statusText: "Gone",
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (url.hostname.toLowerCase() === "www.calcwisehub.com") {
    const targetPath = pathname === "/en" || pathname === "/en/" ? "/" : pathname.replace(/^\/en(?=\/)/i, "");
    return new Response(null, {
      status: 301,
      headers: {
        "Location": `https://calcwisehub.com${targetPath}${url.search}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const response = await context.next();

  if (url.hostname.toLowerCase() !== "calcwisehub.com") {
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
