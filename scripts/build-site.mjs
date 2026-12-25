import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import vm from "vm";
import { pageMetadata } from "./page-metadata.mjs";
import { answerFirst } from "./answers.mjs";
import { buildDiscovery } from "./discovery.mjs";
import { GUIDES } from "./guides-data.mjs";

const ROOT = process.cwd();
const DOMAIN = "https://calcwisehub.com";
const ASSET_VER = "20261225.1";
const TODAY = "2026-12-23";
const AFFILIATES = JSON.parse(fs.readFileSync(path.join(ROOT, "affiliates.json"), "utf8"));
const SCENARIOS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/scenarios.json"), "utf8")).scenarios || [];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadEngineForLang(lang) {
  const code = fs.readFileSync(path.join(ROOT, "assets/calculators.js"), "utf8");
  const ctx = {
    console,
    Intl,
    Date,
    JSON,
    Math,
    URL,
    URLSearchParams,
    __siteI18n: {
      language: lang,
      locale: lang === "zh" ? "zh-CN" : "en-US",
      regionSettings:
        lang === "zh"
          ? { code: "CN", countryName: "中国", currency: "CNY", taxMode: "cn", units: "metric" }
          : { code: "US", countryName: "United States", currency: "USD", taxMode: "us", units: "imperial" },
    },
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx, { filename: "assets/calculators.js" });
  return ctx.CalcEngine;
}

function routePath(lang, route) {
  const clean = route.startsWith("/") ? route : `/${route}`;
  if (lang === "zh") return clean === "/" ? "/zh/" : `/zh${clean}`;
  return clean;
}

function fullUrl(lang, route) {
  return `${DOMAIN}${routePath(lang, route)}`;
}

function diskFileForRoute(lang, route) {
  const rel = routePath(lang, route).replace(/^\//, "");
  return rel === "" ? path.join(ROOT, "index.html") : path.join(ROOT, rel, "index.html");
}

function writePage(filePath, html) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, html.replace(/[ \t]+$/gm, ""), "utf8");
}

const BRAND_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="5" rx="2" fill="currentColor" fill-opacity="0.95"/><circle cx="6.5" cy="12.5" r="1.6" fill="currentColor"/><circle cx="12" cy="12.5" r="1.6" fill="currentColor"/><circle cx="17.5" cy="12.5" r="1.6" fill="currentColor" fill-opacity="0.7"/><circle cx="6.5" cy="17.5" r="1.6" fill="currentColor"/><circle cx="12" cy="17.5" r="1.6" fill="currentColor"/><rect x="15.5" y="16" width="4.5" height="3" rx="1.5" fill="#86EFAC"/></svg>`;

const MOON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const SEARCH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;

const verificationTags = {
  GOOGLE_SITE_VERIFICATION: "google-site-verification",
  MSVALIDATE_01: "msvalidate.01",
  NAVER_SITE_VERIFICATION: "naver-site-verification",
  BAIDU_SITE_VERIFICATION: "baidu-site-verification",
  QH360_SITE_VERIFICATION: "360-site-verification",
  SOGOU_SITE_VERIFICATION: "sogou_site_verification",
  SHENMA_SITE_VERIFICATION: "shenma-site-verification",
};

function verificationMarkup(lang) {
  return Object.entries(verificationTags).flatMap(([key, name]) => {
    const fallback = lang === "zh" && key === "BAIDU_SITE_VERIFICATION" ? "codeva-j1JJaSBcuM" : "";
    const content = process.env[key]?.trim() || fallback;
    return content ? [`<meta name="${name}" content="${escapeHtml(content)}" />`] : [];
  }).join("\n    ");
}

function scriptJson(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

const analytics = {
  googleAnalyticsId: process.env.PUBLIC_GA4_ID?.trim() || "G-6HV8RX1ERQ",
  baiduId: process.env.PUBLIC_BAIDU_HM_ID?.trim() || "df4ca5e3a970fc53ae2bc1bff79ee581",
  adsenseClient: process.env.PUBLIC_ADSENSE_CLIENT?.trim() || "",
};

export function renderAffiliateNextStepHtml(lang, slug, configOverride = null) {
  const isZh = lang === "zh";
  const cfg = configOverride || AFFILIATES;
  const offer = cfg?.offers?.[slug];
  if (!offer || offer.enabled === false) return "";
  const localized = offer[lang] || offer.en;
  if (!localized) return "";
  const targetUrl = String(localized.url || offer.url || "").trim();
  if (!targetUrl) return "";

  const disclosure = isZh
    ? "推广披露（Disclosure）：通过合作链接申请或购买服务，本站可能获得少量佣金，但不会增加您的任何额外费用（We may earn a commission at no extra cost to you）。"
    : "Disclosure: We may earn a commission at no extra cost to you.";

  return `
    <section class="next-step-card glass-card" data-next-step-card="${escapeHtml(slug)}">
      <div class="next-step-card__body">
        <div class="next-step-card__copy">
          <span class="badge badge--green">${escapeHtml(localized.badge || (isZh ? "下一步建议" : "Recommended Next Step"))}</span>
          <h2>${escapeHtml(localized.title)}</h2>
          <p>${escapeHtml(localized.description)}</p>
        </div>
        <div class="action-group">
          <a class="glass-btn primary" href="${escapeHtml(targetUrl)}" target="_blank" rel="sponsored noopener noreferrer">${escapeHtml(localized.ctaLabel || (isZh ? "查看详情 →" : "Compare Options →"))}</a>
        </div>
      </div>
      <p class="next-step-card__disclosure">${escapeHtml(disclosure)}</p>
    </section>
  `;
}

function renderScenarioTableHtml(lang, tbl) {
  if (!tbl || !tbl.headers || !tbl.rows) return "";
  const isZh = lang === "zh";
  return `
    <section class="section-block glass-card" data-scenario-table>
      <div class="section-header">
        <div>
          <span class="badge badge--green">${escapeHtml(isZh ? "场景专项对比表" : "Scenario Benchmark Table")}</span>
          <h2>${escapeHtml(tbl.title)}</h2>
          ${tbl.desc ? `<p>${escapeHtml(tbl.desc)}</p>` : ""}
        </div>
      </div>
      <div class="table-shell">
        <table class="data-table">
          <thead>
            <tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${tbl.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderScenarioLinksHtml(lang, lp, items, headingOpts = {}) {
  if (!items || !items.length) return "";
  const isZh = lang === "zh";
  const badge = headingOpts.badge || (isZh ? "高频实测算例" : "Worked Numeric Scenarios");
  const heading = headingOpts.heading || (isZh ? "按具体金额直接查看测算结论" : "Explore Step-by-Step Worked Scenarios");
  const parentLinkHtml = headingOpts.parentHref && headingOpts.parentTitle
    ? `<a class="glass-btn" href="${headingOpts.parentHref}">← ${escapeHtml(isZh ? `返回完整版：${headingOpts.parentTitle}` : `Back to Full ${headingOpts.parentTitle}`)}</a>`
    : "";
  return `
    <section class="section-block glass-card" data-worked-scenarios>
      <div class="section-header">
        <div>
          <span class="badge">${escapeHtml(badge)}</span>
          <h2>${escapeHtml(heading)}</h2>
        </div>
        ${parentLinkHtml}
      </div>
      <div class="calc-grid">
        ${items.map((sc) => {
          const loc = sc[lang];
          const href = lp(`/calculators/${sc.tool}/${sc.slug}/`);
          return `
            <a class="calc-card" href="${href}">
              <div>
                <div class="calc-card__top">
                  <span class="badge">${escapeHtml(loc.badge)}</span>
                </div>
                <h3>${escapeHtml(loc.title)}</h3>
                <p>${escapeHtml(loc.description)}</p>
              </div>
              <div class="calc-card__foot">
                <span>${escapeHtml(loc.highlights?.[0] || (isZh ? "含预设参数与实时微调" : "Pre-filled + Interactive"))}</span>
                <span class="calc-card__arrow">→</span>
              </div>
            </a>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

const TOPIC_CLUSTERS = [
  ["paycheck", "income-tax"],
  ["loan", "prepayment", "mortgage-affordability", "mortgage-rate-change", "down-payment", "rent-vs-buy", "mortgage-amortized", "mortgage-principal", "combination-loan"],
  ["credit-card-minimum", "credit-card-interest", "credit-card-installment", "debt-ratio"],
  ["emergency-fund", "savings-goal", "monthly-budget"],
  ["sip-compound", "roth-ira", "fire-retirement", "retirement", "401k", "etf-return", "dividend-reinvestment", "dividend-yield", "cagr", "irr", "xirr", "inflation"],
  ["profit-margin", "gross-margin", "sales-tax", "vat", "exchange-rate"],
];

function selectAdjacentScenarios(_engine, currentScenario, allScenarios, maxCount = 3) {
  const clusterForTool = (tool) => TOPIC_CLUSTERS.findIndex((c) => c.includes(tool));
  const currentCluster = clusterForTool(currentScenario.tool);

  const toolScenarios = allScenarios.filter((s) => s.tool === currentScenario.tool);
  const sameToolIdx = toolScenarios.findIndex((s) => s.slug === currentScenario.slug);
  const orderedSameTool = toolScenarios
    .filter((s) => s.slug !== currentScenario.slug)
    .map((s) => ({
      s,
      dist: Math.abs(toolScenarios.findIndex((x) => x.slug === s.slug) - sameToolIdx),
    }))
    .sort((a, b) => a.dist - b.dist)
    .map((x) => x.s);

  const sameTopicCluster = currentCluster >= 0
    ? allScenarios.filter(
        (s) => s.slug !== currentScenario.slug && s.tool !== currentScenario.tool && clusterForTool(s.tool) === currentCluster
      )
    : [];

  // Never fall back across unrelated financial topics (e.g. never place paycheck scenarios on profit-margin).
  // When empty, scenariosHtml is omitted and the page falls back cleanly to same-category Related Calculators.
  return [...orderedSameTool, ...sameTopicCluster].slice(0, maxCount);
}

function renderGuideCardsHtml(lang, lp, items, headingOpts = {}) {
  if (!items || !items.length) return "";
  const isZh = lang === "zh";
  const badge = headingOpts.badge || (isZh ? "深度算例与问答指南" : "Step-by-Step Financial Guides");
  const heading = headingOpts.heading || (isZh ? "搞懂底层计息规则与省钱策略" : "Answers to Common Credit, Loan, ETF & Retirement Questions");
  return `
    <section class="section-block glass-card" data-guide-cards>
      <div class="section-header">
        <div>
          <span class="badge badge--green">${escapeHtml(badge)}</span>
          <h2>${escapeHtml(heading)}</h2>
        </div>
        ${headingOpts.showAllLink ? `<a class="glass-btn" href="${lp("/guides/")}">${escapeHtml(isZh ? "查看全部指南 →" : "All Guides →")}</a>` : ""}
      </div>
      <div class="calc-grid">
        ${items.map((g) => {
          const loc = g[lang];
          return `
            <a class="calc-card" href="${lp(`/guides/${g.slug}/`)}">
              <div>
                <div class="calc-card__top">
                  <span class="badge">${escapeHtml(loc.badge)}</span>
                </div>
                <h3>${escapeHtml(loc.title)}</h3>
                <p>${escapeHtml(loc.description)}</p>
              </div>
              <div class="calc-card__foot">
                <span>${escapeHtml(loc.readTime)}</span>
                <span class="calc-card__arrow">→</span>
              </div>
            </a>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function breadcrumbs(lang, route, title, parentInfo = null) {
  const crumbs = [[lang === "zh" ? "首页" : "Home", "/"]];
  if (/^\/calculators\/.+/.test(route)) {
    crumbs.push([lang === "zh" ? "全部计算器" : "Calculators", "/calculators/"]);
  } else if (/^\/guides\/.+/.test(route)) {
    crumbs.push([lang === "zh" ? "问答与指南" : "Guides", "/guides/"]);
  }
  if (parentInfo) {
    crumbs.push([parentInfo.title, parentInfo.route]);
  }
  if (route !== "/") crumbs.push([title, route]);
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, url], i) => ({
      "@type": "ListItem", name, item: fullUrl(lang, url), position: i + 1,
    })),
  };
}

function renderLayout({
  lang,
  route,
  title,
  description,
  mainHtml,
  includeCalcJs = false,
  structuredData = [],
  noindex = false,
  parentInfo = null,
}) {
  const isZh = lang === "zh";
  const canonical = fullUrl(lang, route);
  const enHref = fullUrl("en", route);
  const zhHref = fullUrl("zh", route);
  const lp = (r) => routePath(lang, r);
  const adsActive = Boolean(analytics.adsenseClient && !noindex && route !== "/for-agents/");

  const navItems = [
    ["/", isZh ? "首页" : "Home"],
    ["/calculators/", isZh ? "全部计算器" : "All Calculators"],
    ["/guides/", isZh ? "实用指南" : "Guides"],
    ["/guide/", isZh ? "公式标准" : "Methodology"],
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${DOMAIN}/#organization`,
      name: "CalcwiseHub",
      url: `${DOMAIN}/`,
      logo: {
        "@type": "ImageObject",
        url: `${DOMAIN}/assets/logo.png`,
        width: 512,
        height: 512,
      },
      email: "contact@calcwisehub.com",
      contactPoint: {
        "@type": "ContactPoint",
        email: "contact@calcwisehub.com",
        contactType: "customer support",
        availableLanguage: ["en", "zh-CN"],
      },
      knowsAbout: [
        "Mortgage Amortization",
        "Compound Interest",
        "Credit Card APR",
        "Retirement Planning",
        "Business Profit Margin",
      ],
      sameAs: ["https://github.com/yema-29129/calcwisehub-site"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${DOMAIN}/#website`,
      name: "CalcwiseHub",
      url: `${DOMAIN}/`,
      publisher: { "@id": `${DOMAIN}/#organization` },
      inLanguage: isZh ? "zh-CN" : "en-US",
      description: isZh
        ? "面向房贷摊销、复利投资、退休规划、债务管理与商业利润核算的专业财务决策计算器平台。"
        : "Transparent financial and business decision calculators for mortgages, compound investing, retirement, credit payoff, and profit margins.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${fullUrl(lang, "/calculators/")}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    ...(!noindex ? [breadcrumbs(lang, route, title, parentInfo)] : []),
    ...structuredData,
  ].map(item => ({
    "@context": "https://schema.org",
    ...item,
    ...(!["BreadcrumbList", "Organization", "WebAPI"].includes(item["@type"]) ? { dateModified: TODAY, inLanguage: isZh ? "zh-CN" : "en-US" } : {}),
  }));

  return `<!DOCTYPE html>
<html lang="${isZh ? "zh-CN" : "en"}" data-theme="light"${adsActive ? ' data-adsense-active="true"' : ""}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${verificationMarkup(lang)}
    <meta name="robots" content="${noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="en" href="${enHref}" />
    <link rel="alternate" hreflang="zh" href="${zhHref}" />
    <link rel="alternate" hreflang="x-default" href="${enHref}" />

    <meta property="og:site_name" content="CalcwiseHub" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${isZh ? "zh_CN" : "en_US"}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${DOMAIN}/assets/og-cover.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${DOMAIN}/assets/og-cover.jpg" />

    <link rel="icon" href="/assets/favicon.svg?v=${ASSET_VER}" type="image/svg+xml" />
    <link rel="stylesheet" href="/assets/styles.css?v=${ASSET_VER}" />
    <script>
      window.__cwAnalytics = ${scriptJson(analytics)};
      (function () {
        try {
          var saved = localStorage.getItem("cw-theme");
          if (saved === "dark" || (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
            document.documentElement.setAttribute("data-theme", "dark");
          }
        } catch (e) {}
      })();
    </script>
    <script type="application/ld+json">${scriptJson(schemas)}</script>
    ${adsActive ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeHtml(analytics.adsenseClient)}" crossorigin="anonymous"></script>` : "<!-- AdSense head hook reserved: set PUBLIC_ADSENSE_CLIENT=ca-pub-xxxx to enable -->"}
    <script src="/assets/site.js?v=${ASSET_VER}" defer></script>
    ${includeCalcJs ? `<script src="/assets/calculators.js?v=${ASSET_VER}" defer></script>` : ""}
  </head>
  <body>
    <div class="ambient-bg" aria-hidden="true">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>

    <div class="site-shell">
      <header class="site-header">
        <div class="container site-header__inner">
          <a class="brand" href="${lp("/")}">
            <span class="brand__mark">${BRAND_SVG}</span>
            <span class="brand__text">
              <span class="brand__title-row">
                <strong>CalcwiseHub</strong>
                <span class="status-pill"><span class="dot pulse" aria-hidden="true"></span>${isZh ? "实时演算" : "Live Engine"}</span>
              </span>
              <span>${isZh ? "财务与商业计算器" : "Financial & Business Calculators"}</span>
            </span>
          </a>

          <nav class="nav" aria-label="Primary">
            ${navItems
              .map(([href, label]) => {
                const active = route === href ? ' aria-current="page"' : "";
                return `<a class="nav__link" href="${lp(href)}"${active}>${escapeHtml(label)}</a>`;
              })
              .join("")}
            <div class="nav__controls">
              <div class="lang-switch" role="group" aria-label="Language">
                <a href="${routePath("en", route)}" class="${!isZh ? "is-active" : ""}" hreflang="en">EN</a>
                <a href="${routePath("zh", route)}" class="${isZh ? "is-active" : ""}" hreflang="zh">中文</a>
              </div>
              <button type="button" class="glass-btn icon-btn" data-theme-toggle aria-label="${isZh ? "切换深浅主题" : "Toggle color theme"}">${MOON_SVG}</button>
            </div>
          </nav>
        </div>
      </header>

      <main class="page-stack">
        ${mainHtml}
      </main>

      <footer class="site-footer">
        <div class="container">
          <div class="site-footer__grid">
            <div>
              <a class="brand" href="${lp("/")}">
                <span class="brand__mark">${BRAND_SVG}</span>
                <span class="brand__text">
                  <strong>CalcwiseHub</strong>
                  <span>${isZh ? "透明公式 · 情景敏感度矩阵 · 本地隐私计算" : "Transparent Formulas · Sensitivity Matrices · Client-Side Privacy"}</span>
                </span>
              </a>
              <p class="site-footer__desc">
                ${
                  isZh
                    ? "提供房贷摊销、提前还贷、定投复利、FIRE 退休、信用卡真实年化成本及商业毛利净利率测算。所有输入均在浏览器本地即时运算，不上传个人财务隐私。"
                    : "Explore calculators for mortgage amortization, early payoff, 401(k) & Roth IRA compounding, debt payoff traps, and business unit economics. All math runs locally in your browser."
                }
              </p>
            </div>

            <div class="site-footer__col">
              <h3>${isZh ? "核心专栏" : "Calculator Pillars"}</h3>
              <div class="site-footer__links">
                ${["loan", "prepayment", "sip-compound", "credit-card-interest", "profit-margin"].map(slug => {
                  const target = `/calculators/${slug}/`;
                  return `<a href="${lp(target)}">${escapeHtml(pageMetadata(lang, target).title)}</a>`;
                }).join("")}
              </div>
            </div>

            <div class="site-footer__col">
              <h3>${isZh ? "方法论与站点合规" : "Methodology & Governance"}</h3>
              <div class="site-footer__links">
                <a href="${lp("/guides/")}">${isZh ? "高频财务问答指南" : "Practical Q&A Guides"}</a>
                <a href="${lp("/guide/")}">${isZh ? "公式标准与方法论" : "Formula Methodology"}</a>
                <a href="${lp("/for-agents/")}">${isZh ? "AI 与智能体指南" : "AI / Agent Guide"}</a>
                <a href="${lp("/about/")}">${isZh ? "关于 CalcwiseHub" : "About CalcwiseHub"}</a>
                <a href="${lp("/privacy/")}">${isZh ? "隐私与 Cookie 政策" : "Privacy & Cookies"}</a>
                <a href="${lp("/terms/")}">${isZh ? "服务使用条款" : "Terms of Use"}</a>
                <a href="${lp("/disclaimer/")}">${isZh ? "财务免责声明" : "Financial Disclaimer"}</a>
                <a href="${lp("/contact/")}">${isZh ? "联系与纠错反馈" : "Contact & Feedback"}</a>
              </div>
            </div>
          </div>

          <div class="site-footer__bottom">
            <span>© 2026 CalcwiseHub. ${isZh ? "保留所有权利。测算结果仅供参考，不构成投资、信贷或税务建议。" : "All rights reserved. Estimates are for informational planning only, not financial or tax advice."}</span>
            <span>
              <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off--> ·
              <a href="${lp("/guide/")}">${isZh ? "公式与数据源核验" : "Methodology & Sources"}</a>
            </span>
          </div>
        </div>
      </footer>
    </div>

    <div class="consent-banner glass-card" data-consent-banner role="region" aria-label="Cookie notice">
      <p>${
        isZh
          ? "本站使用本地存储记忆深浅主题偏好，并使用匿名分析优化计算器体验。"
          : "We use local storage to save your theme preference and privacy-safe analytics to improve calculator accuracy."
      }</p>
      <div class="action-group">
        <button type="button" class="glass-btn primary" data-consent-close>${isZh ? "知道了" : "Got it"}</button>
      </div>
    </div>
  </body>
</html>
`;
}

function renderFilterToolbar(lang, totalCount) {
  const isZh = lang === "zh";
  const pills = [
    ["all", isZh ? `全部 (${totalCount})` : `All (${totalCount})`],
    ["mortgage", isZh ? "房贷与置业 (9)" : "Mortgage & Housing (9)"],
    ["investing", isZh ? "复利与退休 (12)" : "Investing & Retirement (12)"],
    ["cashflow", isZh ? "卡债与现金流 (8)" : "Credit & Cash Flow (8)"],
    ["business", isZh ? "薪资税务与商业 (7)" : "Tax & Business (7)"],
  ];
  return `
    <div class="toolbar-row">
      <div class="pill-row" role="tablist" aria-label="Categories">
        ${pills
          .map(
            ([id, label], idx) =>
              `<button type="button" class="pill ${idx === 0 ? "is-active" : ""}" data-cat-filter="${id}">${escapeHtml(label)}</button>`
          )
          .join("")}
      </div>
      <div class="search-wrap">
        ${SEARCH_SVG}
        <input
          type="search"
          class="search-input"
          data-calc-search
          placeholder="${isZh ? "搜索：房贷、提前还款、复利、401k、利润率..." : "Filter 36 tools: mortgage, 401k, FIRE, APR, margin..."}"
          aria-label="${isZh ? "搜索计算器" : "Search calculators"}"
        />
      </div>
    </div>
  `;
}

function buildHomeHtml(lang, engine, h1, titleFor) {
  const isZh = lang === "zh";
  const lp = (r) => routePath(lang, r);
  const cardsHtml = engine.renderCatalogCardsHtml(lp, titleFor);

  const { values, result } = engine.evaluateCalculatorSnapshot("loan");
  const { principal, years, "annual-rate": rate } = values;
  const format = new Intl.NumberFormat(isZh ? "zh-CN" : "en-US", {
    style: "currency", currency: isZh ? "CNY" : "USD", maximumFractionDigits: 0,
  });
  const [payment, interest, total, share] = result.kpis.map(([, value]) => value);
  const barPct = Math.round(parseFloat(share));
  const shortMoney = value => format.format(Number(value.replace(/[^0-9.-]/g, "")));
  const shareText = parseFloat(share).toFixed(1) + "%";
  const kpiDefaults = [
    [isZh ? "预估月供" : "Monthly Payment", payment],
    [isZh ? "贷款本金" : "Loan Principal", format.format(principal)],
    [isZh ? "全周期总利息" : "Total Interest", shortMoney(interest)],
    [isZh ? "利息占总还款比" : "Interest Share", shareText],
  ];

  return `
    <section class="kpi-strip" data-home-kpis>
      ${kpiDefaults
        .map(
          (k, i) => `
        <div class="kpi-box">
          <div class="kpi-box__label">
            <span>${escapeHtml(k[0])}</span>
            ${i === 0 ? '<span class="dot pulse" aria-hidden="true"></span>' : ""}
          </div>
          <div class="kpi-box__value ${i === 0 ? "is-accent" : ""}">${escapeHtml(k[1])}</div>
          ${i === 0 ? `<div class="bar-track"><div class="bar-fill" style="width:${barPct}%"></div></div>` : ""}
        </div>
      `
        )
        .join("")}
    </section>

    <section class="workbench-card glass-card" data-home-workbench>
      <div class="workbench-top">
        <div class="workbench-intro">
          <span class="badge">${isZh ? "在线快速计算 · 36 款财务工具" : "Quick Calculator · 36 Financial Tools"}</span>
          <h1>${escapeHtml(h1)}</h1>
          <p>${
            isZh
              ? "告别冗长口号与黑盒估算。直接在下方输入核心金额即可实时刷新顶栏 KPI，或进入专项工具查看标准数学公式、参数敏感度对比矩阵并导出 CSV。"
              : "No signup walls or black-box guesses. Adjust numbers right here to test real-time sensitivity, then open the full calculator for transparent formulas, scenario matrices, and CSV export."
          }</p>
        </div>
        <div class="pill-row" role="tablist" aria-label="Quick Calculator Mode">
          <button type="button" class="pill is-active" data-wb-tab="mortgage">${isZh ? "房贷与贷款月供" : "Mortgage & Loan"}</button>
          <button type="button" class="pill" data-wb-tab="compound">${isZh ? "定投复利增长" : "Compound Growth"}</button>
          <button type="button" class="pill" data-wb-tab="margin">${isZh ? "利润率与加价率" : "Profit Margin"}</button>
        </div>
      </div>

      <div class="workbench-grid">
        <div class="workbench-form-box glass-subcard">
          <div class="form-grid" data-wb-fields>
            <div class="field">
              <label for="wb-a">${isZh ? "贷款本金 (CNY)" : "Loan Amount (USD)"}</label>
              <input id="wb-a" type="number" step="${isZh ? "10000" : "5000"}" value="${principal}" />
            </div>
            <div class="field">
              <label for="wb-b">${isZh ? "年利率 (%)" : "Interest Rate (%)"}</label>
              <input id="wb-b" type="number" step="0.05" value="${rate}" />
            </div>
            <div class="field field--full">
              <label for="wb-c">${isZh ? "贷款年限 (年)" : "Loan Term (Years)"}</label>
              <input id="wb-c" type="number" step="1" value="${years}" />
            </div>
          </div>
        </div>

        <div class="workbench-result-box glass-subcard">
          <div>
            <div class="kpi-box__label">
              <span data-wb-headline-lbl>${escapeHtml(kpiDefaults[0][0])}</span>
              <span class="badge badge--green" data-wb-badge>${isZh ? "等额本息实时摊销" : "Real-Time Amortization"}</span>
            </div>
            <div class="kpi-box__value is-accent" style="font-size:30px;margin:6px 0 10px;" data-wb-headline-val>${escapeHtml(kpiDefaults[0][1])}</div>
            <div class="bar-track" style="margin-bottom:10px;">
              <div class="bar-fill" data-wb-bar style="width:${barPct}%"></div>
            </div>
            <p class="side-note" data-wb-summary>${
              isZh
                ? `本息合计 ${shortMoney(total)}，其中利息占总支出 ${shareText}。`
                : `Total repayment of ${shortMoney(total)} over ${years} years (${shareText} goes to interest).`
            }</p>
          </div>
          <div class="action-group" style="margin-top:8px;">
            <a class="glass-btn primary" data-wb-cta href="${lp("/calculators/loan/")}">${
    isZh ? "查看完整摊销对比表 →" : "Open Full Loan Breakdown →"
  }</a>
            <a class="glass-btn" href="${lp("/calculators/")}">${isZh ? "浏览全部 36 款工具" : "Browse All 36 Calculators"}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block glass-card">
      <div class="section-header">
        <div>
          <span class="badge">${isZh ? "财务与经营工具库" : "Curated Financial Directory"}</span>
          <h2>${isZh ? "按真实金钱决策分类的 36 款专业计算器" : "36 Focused Money & Business Decision Calculators"}</h2>
          <p>${
            isZh
              ? "剔除无关凑数小工具，专注房贷置业、长期复利退休、高息债务排雷与商业利润核算四大核心领域。"
              : "Focused strictly on high-impact personal finance and unit-economics decisions—every page includes formulas, sensitivity tables, and CSV export."
          }</p>
        </div>
        <span class="badge badge--neutral" data-calc-count>${isZh ? "36 款工具" : "36 tools"}</span>
      </div>

      ${renderFilterToolbar(lang, 36)}

      <div class="calc-grid">
        ${cardsHtml}
      </div>
      <div class="glass-subcard" data-calc-empty style="display:none;padding:22px;text-align:center;">
        <strong>${isZh ? "未找到匹配的计算器" : "No matching calculators found"}</strong>
        <p style="margin:6px 0 0;color:var(--text-muted);">${
          isZh ? "请尝试搜索：房贷、提前还款、复利、退休、信用卡、利润率、增值税" : "Try keywords like mortgage, prepayment, 401k, FIRE, APR, margin, or VAT."
        }</p>
      </div>
    </section>

    <section class="section-block glass-card">
      <div class="section-header">
        <div>
          <span class="badge badge--green">${isZh ? "透明计算标准" : "Verification & Methodology"}</span>
          <h2>${isZh ? "为什么专业财务测算不能只看单一数字？" : "Built for Scenario Verification, Not Single-Number Guesses"}</h2>
        </div>
      </div>
      <div class="insight-grid">
        <div class="insight-box">
          <h3>${isZh ? "1. 公开底层数学公式" : "1. Transparent Mathematical Formulas"}</h3>
          <p>${
            isZh
              ? "每个计算器均标注标准金融数学公式（如等额本息摊销、牛顿迭代法 IRR/XIRR、毛利率与成本加价率换算），拒绝不透明经验估算。"
              : "Every tool documents its exact equation—standard fixed-rate amortization, Newton-Raphson IRR/XIRR solvers, and margin-vs-markup identities."
          }</p>
        </div>
        <div class="insight-box">
          <h3>${isZh ? "2. 自动生成参数敏感度矩阵" : "2. Built-In Sensitivity Matrices"}</h3>
          <p>${
            isZh
              ? "利率变动 1%、定投拉长 5 年或售价下调 10% 会发生什么？页面自动拉出多档对照表，无需反复手抄比对。"
              : "See immediately how a ±1% rate move, ±5-year horizon shift, or 10% price discount alters your bottom line without manual re-entry."
          }</p>
        </div>
        <div class="insight-box">
          <h3>${isZh ? "3. 100% 浏览器本地隐私运算" : "3. 100% Client-Side Financial Privacy"}</h3>
          <p>${
            isZh
              ? "薪资、净资产、负债与经营成本全部在你的设备本地浏览器即时计算，支持带参数链接分享与一键导出 CSV 报表。"
              : "Calculations run in your browser. You can export a CSV or share a link. Anyone with that link can read the values it contains."
          }</p>
        </div>
      </div>
    </section>

    ${renderGuideCardsHtml(lang, lp, GUIDES, { showAllLink: true })}
  `;
}

function buildDirectoryHtml(lang, engine, h1, titleFor) {
  const isZh = lang === "zh";
  const lp = (r) => routePath(lang, r);
  return `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${lp("/")}">${isZh ? "首页" : "Home"}</a>
      <span>/</span>
      <span>${isZh ? "全部计算器" : "All Calculators"}</span>
    </nav>

    <section class="section-block glass-card">
      <div class="section-header">
        <div>
          <span class="badge">${isZh ? "全量索引 · 4 大核心支柱" : "Complete Index · 4 Financial Pillars"}</span>
          <h1 style="margin:6px 0 4px;font-size:24px;">${escapeHtml(h1)}</h1>
          <p>${
            isZh
              ? "支持按分类胶囊或关键词即时过滤，每款工具均配备实时公式演算、参数敏感度对比矩阵与 CSV 导出。"
              : "Filter by financial pillar or keyword below. Every calculator ships with live sensitivity tables, visual projections, and CSV export."
          }</p>
        </div>
        <span class="badge badge--neutral" data-calc-count>${isZh ? "36 款工具" : "36 tools"}</span>
      </div>

      ${renderFilterToolbar(lang, 36)}

      <div class="calc-grid">
        ${engine.renderCatalogCardsHtml(lp, titleFor)}
      </div>
      <div class="glass-subcard" data-calc-empty style="display:none;padding:22px;text-align:center;">
        <strong>${isZh ? "未找到匹配工具" : "No matching calculators"}</strong>
      </div>
    </section>

    ${renderScenarioLinksHtml(lang, lp, SCENARIOS, {
      badge: isZh ? "高频金额场景专页" : "Popular Worked Scenarios",
      heading: isZh ? "常见薪资、房贷与卡债具体金额深度拆解" : "Step-by-Step Worked Scenarios for Common Dollar Amounts",
    })}
  `;
}

const STATIC_PAGES = {
  "/guide/": {
    en: {
      badge: "Methodology & Standards",
      body: `
        <p>CalcwiseHub builds deterministic, client-side financial and unit-economics calculators designed for transparent scenario comparison. Below are the core mathematical conventions applied across our four calculator pillars.</p>
        <h2>1. Loan Amortization & Prepayment Equations</h2>
        <p>Fixed-rate loans and mortgages use standard discrete monthly compounding: <code>M = P × [r(1 + r)^n] / [(1 + r)^n − 1]</code>, where <code>r = APR / 12</code> and <code>n</code> equals total monthly payments. Equal-principal mortgages hold monthly principal constant (<code>P / n</code>) while recalculating monthly interest on the declining balance.</p>
        <h2>2. Compound Investing, 401(k), Roth IRA & IRR/XIRR</h2>
        <ul>
          <li><strong>Periodic Compounding:</strong> Recurring contributions assume beginning-of-period deposits compounded at the selected frequency (monthly or annual).</li>
          <li><strong>ETF Fee Drag:</strong> Net annualized return deducts the annual expense ratio before compounding across the holding period.</li>
          <li><strong>IRR & XIRR Solvers:</strong> Internal rates of return are solved iteratively via Newton-Raphson convergence with a stopping tolerance of <code>1e-8</code> on the change in rate. XIRR divides the actual days between cash flows and the first date by 365.</li>
        </ul>
        <h2>3. Revolving Credit & Minimum Payment Simulations</h2>
        <p>Credit card payoff models iterate month-by-month, applying monthly periodic interest (<code>APR / 12</code>) against the remaining balance and enforcing a practical minimum dollar floor so payoff horizons reflect the real long-tail debt trap.</p>
        <h2>4. Business Margin, Markup & Tax Conventions</h2>
        <p>Business pricing tools strictly distinguish <strong>Profit Margin</strong> (<code>(Revenue − Cost) / Revenue</code>) from <strong>Markup</strong> (<code>(Revenue − Cost) / Cost</code>). The paycheck tool applies the withholding percentage you enter. The monthly salary model uses illustrative tax bands. Check current rules before filing.</p>
        <h2>5. Authoritative Reference Sources & Formula Verification</h2>
        <p>Every calculator equation and baseline worked example is cross-checked against public regulatory and statistical references before publication:</p>
        <ul>
          <li><strong>Mortgages, DTI & Revolving Credit:</strong> U.S. Consumer Financial Protection Bureau (<a href="https://www.consumerfinance.gov/" target="_blank" rel="noopener noreferrer">CFPB</a>) Regulation Z monthly amortization and periodic-rate conventions, alongside People's Bank of China (<a href="https://www.pbc.gov.cn/" target="_blank" rel="noopener noreferrer">PBOC</a>) loan benchmarks for CNY examples.</li>
          <li><strong>Compounding, Expense Ratios & Retirement Accounts:</strong> U.S. SEC <a href="https://www.investor.gov/" target="_blank" rel="noopener noreferrer">Investor.gov</a> compound interest & fee-drag definitions and <a href="https://www.irs.gov/retirement-plans" target="_blank" rel="noopener noreferrer">IRS</a> retirement plan publications (401(k) and Roth IRA rules).</li>
          <li><strong>Inflation, Household Reserves & FX:</strong> Bureau of Labor Statistics (<a href="https://www.bls.gov/cpi/" target="_blank" rel="noopener noreferrer">BLS CPI</a>) and <a href="https://www.federalreserve.gov/" target="_blank" rel="noopener noreferrer">Federal Reserve</a> SHED / H.10 statistical series.</li>
          <li><strong>Unit Economics, Sales Tax & VAT:</strong> <a href="https://www.irs.gov/businesses/small-businesses-self-employed" target="_blank" rel="noopener noreferrer">IRS Small Business &amp; Self-Employed Tax Center</a> resources on business expenses and withholding, and State Taxation Administration (<a href="https://www.chinatax.gov.cn/" target="_blank" rel="noopener noreferrer">Chinatax</a>) public VAT and individual income tax brackets.</li>
          <li><strong>Automated Boundary & Residual Auditing:</strong> Our build pipeline verifies every baseline scenario against closed-form identities, zero-interest edge cases, and Newton-Raphson NPV convergence (<code>1e-8</code> tolerance), stamping each page with its latest verification date. Report any edge-case discrepancy to <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off-->.</li>
        </ul>
      `,
    },
    zh: {
      badge: "公式标准与方法论",
      body: `
        <p>CalcwiseHub 所有计算器均基于公开、可复核的财务数学公式构建，旨在为用户提供透明的多情景决策对照。以下为四大模块的核心计算口径说明：</p>
        <h2>一、房贷摊销与提前还款口径</h2>
        <p>等额本息采用标准按月复利摊销方程 <code>M = P × [r(1 + r)^n] / [(1 + r)^n − 1]</code>（其中 <code>r = 年利率 ÷ 12</code>，<code>n = 年数 × 12</code>）；等额本金按每月归还固定本金 <code>P / n</code>、利息按剩余本金逐月递减核算。</p>
        <h2>二、复利定投、退休金与 IRR / XIRR 求解</h2>
        <ul>
          <li><strong>定投与退休账户：</strong>综合期初存量本金与每期新增供款（含雇主匹配比例）按期复利累计，ETF 收益模型支持扣除年度管理费率测算长期费率损耗。</li>
          <li><strong>IRR 与 XIRR：</strong>采用牛顿迭代法（Newton-Raphson）高精度求解净现值 <code>NPV = 0</code> 时的内部折现率，XIRR 严格按自然日历天数 <code>(d_i − d_0) / 365</code> 折算非规则现金流。</li>
        </ul>
        <h2>三、信用卡最低还款与分期成本</h2>
        <p>信用卡最低还款模型按月逐期迭代计息（<code>年利率 ÷ 12</code>）并设置最低还款额下限，真实还原长期只还最低额的时间成本与利息累积。</p>
        <h2>四、商业毛利率、加价率与税后估算</h2>
        <p>经营核算严格区分<strong>销售利润率（利润 ÷ 营业收入）</strong>与<strong>成本加价率（利润 ÷ 总成本）</strong>。时薪工具按输入的预扣比例估算。个税工具按全年收入稳定的假设估算月均税额，英文版采用示例税档。申报前请另行核对适用规定。</p>
        <h2>五、权威数据源参考与公式核验标准</h2>
        <p>本站每款计算器的公式口径与基准算例均对照公开监管与统计机构文档完成交叉核验：</p>
        <ul>
          <li><strong>信贷摊销与负债率：</strong>参考中国人民银行（<a href="https://www.pbc.gov.cn/" target="_blank" rel="noopener noreferrer">PBOC</a>）商业房贷计息口径及美国消费者金融保护局（<a href="https://www.consumerfinance.gov/" target="_blank" rel="noopener noreferrer">CFPB</a>）信贷披露标准。</li>
          <li><strong>复利、基金费率与养老账户：</strong>参考中国投资者网（<a href="https://www.investor.org.cn/" target="_blank" rel="noopener noreferrer">Investor.org.cn</a>）、美国证监会 <a href="https://www.investor.gov/" target="_blank" rel="noopener noreferrer">Investor.gov</a> 复利与管理费损耗说明及美国国税局（<a href="https://www.irs.gov/" target="_blank" rel="noopener noreferrer">IRS</a>）退休账户规则。</li>
          <li><strong>通胀、汇率与税务核算：</strong>参考国家统计局居民消费价格指数（CPI）、国家税务总局（<a href="https://www.chinatax.gov.cn/" target="_blank" rel="noopener noreferrer">Chinatax</a>）增值税与综合所得累进税率表，以及美国劳工统计局（BLS）、<a href="https://www.irs.gov/businesses/small-businesses-self-employed" target="_blank" rel="noopener noreferrer">美国国税局小企业与自雇人士税务中心</a>公开税务资料。</li>
          <li><strong>构建期自动化校验：</strong>每次发布均对零利率边界、期初/期末现金流折现残差（<code>1e-8</code> 容差）及中英文基准算例执行自动复算，并在页面顶部标注核验日期。如发现任何边界误差，请发邮件至 <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off-->。</li>
        </ul>
      `,
    },
  },
  "/about/": {
    en: {
      badge: "About Us",
      body: `
        <p><strong>CalcwiseHub</strong> is an independent library of financial and business decision calculators built to make high-stakes everyday math clear, verifiable, and fast.</p>
        <p>Most online calculators give you a single opaque output surrounded by clutter. Yet real financial choices—whether prepaying a mortgage, weighing rent against buying, maxing out a 401(k) match, clearing high-APR credit card debt, or pricing a product SKU—depend on <em>how sensitive</em> the answer is when rates, timelines, or costs shift.</p>
        <h2>What Sets CalcwiseHub Apart</h2>
        <ul>
          <li><strong>Focused Pillar Coverage:</strong> 36 dedicated tools covering Mortgage & Real Estate, Compound Investing & Retirement, Credit & Cash Flow, and Business Margins & Paychecks.</li>
          <li><strong>Transparent Equations & Sensitivity Matrices:</strong> Every page exposes its underlying mathematical formula alongside automatic multi-scenario comparison tables and CSV export.</li>
          <li><strong>Zero Server Data Collection on Inputs:</strong> Every number you enter is calculated locally inside your browser. We never transmit or store your personal salary, loan balance, or business revenue on a backend database.</li>
        </ul>
        <h2>Data Sources & Formula Verification Process</h2>
        <p>Because financial calculations directly inform household borrowing, saving, and pricing decisions, every CalcwiseHub model follows a strict three-step editorial verification process:</p>
        <ul>
          <li><strong>Primary Institutional Benchmarks:</strong> Formulas and terminology align with published educational and regulatory definitions from the CFPB, IRS, SEC Investor.gov, Bureau of Labor Statistics (BLS), Federal Reserve, <a href="https://www.irs.gov/businesses/small-businesses-self-employed" target="_blank" rel="noopener noreferrer">IRS Small Business &amp; Self-Employed Tax Center</a>, People's Bank of China (PBOC), and State Taxation Administration (Chinatax).</li>
          <li><strong>Independent Closed-Form & Edge-Case Testing:</strong> Before any calculator goes live, outputs are tested against standard spreadsheet financial functions (<code>PMT</code>, <code>FV</code>, <code>IRR</code>, <code>XIRR</code>) across normal, zero-interest, and extreme-horizon inputs.</li>
          <li><strong>Dated Baseline Summaries & Public Corrections:</strong> Each calculator displays a dated, step-by-step baseline verification box linking directly to the relevant institutional reference. Review our full mathematical conventions on the <a href="/guide/">Formula Methodology</a> page, or send corrections to <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off-->.</li>
        </ul>
        <p>Have a formula suggestion or spotted an edge case? Reach our editorial team anytime via the <a href="/contact/">Contact & Feedback</a> page or email <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off-->.</p>
      `,
    },
    zh: {
      badge: "关于我们",
      body: `
        <p><strong>CalcwiseHub</strong> 是一个专注于个人财务规划与小微商业核算的在线决策工具库。</p>
        <p>在买房签按揭、提前还贷、规划长期定投与退休储备、评估信用卡分期成本或核算商品毛利率时，只看一个静态结果很容易产生误判——真正有价值的是看清<strong>当利率、年限、成本或收益率上下浮动时，结果对哪个变量最敏感</strong>。</p>
        <h2>我们的产品原则</h2>
        <ul>
          <li><strong>聚焦高价值财务决策：</strong>精选 36 款核心工具，覆盖房贷置业、复利退休、卡债现金流与薪资经营利润四大板块。</li>
          <li><strong>公式透明可复核：</strong>每款计算器均展示底层数学公式、多档敏感度对照矩阵及趋势图，并支持一键导出 CSV 数据表。</li>
          <li><strong>浏览器本地隐私计算：</strong>您输入的收入、资产、负债与经营成本均在本地浏览器完成即时运算，绝不上传后台数据库。</li>
        </ul>
        <h2>权威参考口径与公式核验机制</h2>
        <p>针对个人信贷、复利养老与经营税费等严肃测算需求，我们执行统一的三重核验流程：</p>
        <ul>
          <li><strong>对标官方与监管公开口径：</strong>计算逻辑与术语严格参照中国人民银行（PBOC）、国家税务总局、中国投资者网，以及美国 CFPB、IRS、SEC Investor.gov、BLS 与<a href="https://www.irs.gov/businesses/small-businesses-self-employed" target="_blank" rel="noopener noreferrer">美国国税局小企业与自雇人士税务中心</a>等公开官方核算指南。</li>
          <li><strong>标准财务函数交叉复算：</strong>所有公式上线前均与标准电子表格金融函数（<code>PMT</code>、<code>FV</code>、<code>IRR</code>、<code>XIRR</code>）及零利率、极端期限等边界条件做一致性比对。</li>
          <li><strong>核验时间戳与纠错通道：</strong>每款工具顶部均提供带最后核验日期的分步算例与权威来源链接，完整推导规则详见 <a href="/zh/guide/">公式标准与方法论</a>。如有任何建议或纠错反馈，请联系 <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off-->。</li>
        </ul>
      `,
    },
  },
  "/privacy/": {
    en: {
      badge: "Privacy Policy",
      body: `
        <p><strong>Effective Date:</strong> December 23, 2026</p>
        <p>CalcwiseHub respects your financial privacy. Our calculators are engineered as static, client-side web applications so your financial inputs remain on your own device.</p>
        <h2>1. Calculator Inputs Remain Local</h2>
        <p>Numbers entered into CalcwiseHub forms (such as income, loan amounts, savings balances, or business costs) are processed directly in your browser's JavaScript runtime. Edits update the URL in your browser so you can bookmark or copy a scenario. Shared links contain inputs and may appear in browser history and server access logs when opened—share only figures you are comfortable disclosing.</p>
        <h2>2. Local Storage & Analytics Cookies</h2>
        <ul>
          <li><strong>Interface Preferences:</strong> We store your chosen color theme (<code>cw-theme</code>) and cookie notice dismissal (<code>cw-consent-v2</code>) in browser <code>localStorage</code>.</li>
          <li><strong>Traffic Analytics:</strong> On our canonical domain, we use Google Analytics 4 (GA4) to measure aggregate page performance, device breakdowns, and popular calculator routes. Query parameters containing personal calculator inputs are stripped from analytics page locations.</li>
        </ul>
        <h2>3. Google AdSense & Advertising Cookies</h2>
        <ul>
          <li>Third-party vendors, including Google, use cookies (such as the Google advertising / DoubleClick DART cookie) to serve ads based on a user's prior visits to CalcwiseHub or other websites on the internet.</li>
          <li>Google's use of advertising cookies enables it and its partners to serve personalized or non-personalized ads to users based on their visit to this site and/or other sites across the web.</li>
          <li>For instructions on opting out of personalized advertising, see <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google Advertising &amp; Cookie Controls</a>. You can also opt out of third-party vendor cookies for personalized advertising at <a href="https://youradchoices.com/control" target="_blank" rel="noopener noreferrer">Digital Advertising Alliance AdChoices (youradchoices.com/control)</a>, or review <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites or apps that use our services</a>.</li>
        </ul>
        <h2>4. Affiliate Disclosure</h2>
        <p>Certain calculator pages may display contextual product comparisons or partner recommendations (marked as "Next Step" cards with <code>rel="sponsored"</code>). If you click an affiliate link and sign up for or purchase a product or financial service, CalcwiseHub may earn a referral commission <strong>at no extra cost to you</strong>. Affiliate partnerships never alter our mathematical formulas, default calculator outputs, or sensitivity tables.</p>
        <h2>5. Contact Regarding Privacy</h2>
        <p>For privacy inquiries, cookie questions, or data requests, email us at <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off--> or visit our <a href="/contact/">Contact</a> page.</p>
      `,
    },
    zh: {
      badge: "隐私政策",
      body: `
        <p><strong>更新生效日期：</strong>2026 年 12 月 23 日</p>
        <h2>一、财务输入数据本地运算不上传</h2>
        <p>您在 CalcwiseHub 各计算器中填写的本金、薪资、资产负债或经营成本等数值均在您的浏览器本地内存中完成运算，本站不设后台数据库收集或留存您的个人测算数值。输入值会同步至浏览器地址栏以便收藏或分享；分享链接会包含这些数值，打开时可能留在浏览器历史和访问日志中，请勿分享敏感隐私金额。</p>
        <h2>二、本地存储与统计服务</h2>
        <ul>
          <li><strong>界面偏好：</strong>我们使用浏览器 <code>localStorage</code> 保存您的浅色/深色主题设置（<code>cw-theme</code>）及提示栏状态（<code>cw-consent-v2</code>）。</li>
          <li><strong>匿名访问统计：</strong>主域名使用 Google Analytics 4 与百度统计了解整体页面加载体验与热门工具分布，统计上报仅记录纯净页面路径，自动剥离地址栏中的个人测算参数。</li>
        </ul>
        <h2>三、Google AdSense 与广告 Cookie 说明</h2>
        <ul>
          <li>当本站展示第三方广告（如 Google AdSense）时，包括 Google 在内的第三方广告服务商可能会使用 Cookie（如 Google 广告 Cookie / DoubleClick DART Cookie），根据用户此前访问本站或其他网站的记录来投放和衡量广告。</li>
          <li>Google 使用广告 Cookie 可使其及其合作伙伴根据您访问本站及互联网上其他网站的情况向您展示个性化或非个性化广告。</li>
          <li>如需停用个性化广告，请参阅 <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google 广告与 Cookie 控制政策</a>，也可通过 <a href="https://youradchoices.com/control" target="_blank" rel="noopener noreferrer">Digital Advertising Alliance AdChoices (youradchoices.com/control)</a> 管理第三方广告商 Cookie，或查阅 <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google 如何使用来自采用其服务的网站或应用的信息</a>。</li>
        </ul>
        <h2>四、联盟推广披露（Affiliate Disclosure）</h2>
        <p>部分高相关性计算器页面下方可能会提供克制的金融账户或商业软件对比推荐卡片（均带有明确披露说明与 <code>rel="sponsored"</code> 标记）。当您点击此类合作链接并完成开户或购买时，CalcwiseHub 可能会获得合作佣金，但<strong>不会向您收取或增加任何额外费用</strong>。任何商业合作均绝对不会影响计算器的底层数学公式、测算结果或敏感度对比表。</p>
        <h2>五、隐私联系渠道</h2>
        <p>如对本隐私与 Cookie 政策有任何疑问，请发送邮件至 <!--email_off--><a href="mailto:contact@calcwisehub.com">contact@calcwisehub.com</a><!--/email_off--> 或访问 <a href="/zh/contact/">联系我们</a> 页面。</p>
      `,
    },
  },
  "/terms/": {
    en: {
      badge: "Terms of Use",
      body: `
        <p><strong>Last Updated:</strong> December 23, 2026</p>
        <h2>1. Informational & Educational Purpose</h2>
        <p>By accessing CalcwiseHub (<code>calcwisehub.com</code>), you agree that all calculators, formulas, charts, sensitivity tables, and written guides are provided strictly for informational, educational, and preliminary planning purposes.</p>
        <h2>2. No Professional Fiduciary Relationship</h2>
        <p>Use of CalcwiseHub does not create an advisory, fiduciary, accounting, legal, or lending relationship. Always verify final loan APRs, tax filings, retirement account contribution limits, and commercial contracts with qualified professionals or official institutions.</p>
        <h2>3. Permitted Use & Intellectual Property</h2>
        <p>You may freely use our calculators, export CSV tables for personal or internal business analysis, and share parameterized links. Automated scraping that degrades site availability or republishing the site codebase as a competing directory without permission is prohibited.</p>
      `,
    },
    zh: {
      badge: "使用条款",
      body: `
        <p><strong>更新日期：</strong>2026 年 12 月 23 日</p>
        <h2>一、服务性质</h2>
        <p>CalcwiseHub 提供的全部计算器、图表、敏感度对比表与公式说明仅供日常个人财务规划、经营测算与学习参考使用。</p>
        <h2>二、责任限制</h2>
        <p>各地区税收政策、社保基数、银行信贷利率及退休账户规则会随时间调整，本站在任何情况下均不对因依赖估算结果做出的借贷、报税、投资或商业定价行为承担直接或间接法律责任。正式签约或申报前请以官方机构及持牌专业人士意见为准。</p>
      `,
    },
  },
  "/disclaimer/": {
    en: {
      badge: "Financial Disclaimer",
      body: `
        <p>CalcwiseHub is an independent mathematical calculation publisher—not a registered investment advisor, certified public accountant (CPA), tax attorney, or mortgage lender.</p>
        <ul>
          <li><strong>Mortgages & Credit:</strong> Actual lender payments depend on credit scores, loan-to-value ratios, origination fees, private mortgage insurance (PMI), property taxes, homeowners insurance, and exact day-count conventions.</li>
          <li><strong>Investing & Retirement:</strong> Historical or hypothetical annual rates of return are simplified constant-rate projections. Real market returns fluctuate and may result in loss of principal.</li>
          <li><strong>Taxes & Payroll:</strong> Tax outputs represent simplified bracket models for directional comparison and do not account for every federal, state, municipal, or personal tax credit/deduction rule.</li>
        </ul>
      `,
    },
    zh: {
      badge: "免责声明",
      body: `
        <p>CalcwiseHub 仅提供基于通用数学公式的在线测算工具，并非银行金融机构、持牌投资顾问、会计师事务所或税务代理机构。</p>
        <ul>
          <li><strong>信贷与房贷：</strong>银行实际审批利率、还款日计息规则、契税、保险与手续费因机构与个人征信而异，请以正式借款合同为准。</li>
          <li><strong>投资与退休复利：</strong>页面中的预期年化收益率为恒定假设测算，不代表任何真实金融产品的历史业绩或未来收益承诺。</li>
          <li><strong>税务与薪资：</strong>税后工资与流转税测算为简化估算模型，实际报税请以当地税务机关最新法规与官方申报系统为准。</li>
        </ul>
      `,
    },
  },
  "/contact/": {
    en: {
      badge: "Contact",
      body: `
        <p>We continuously refine our financial equations, regional default parameters, and sensitivity tables based on user feedback.</p>
        <h2>How to Reach Us</h2>
        <ul>
          <li><strong>Email:</strong> <!--email_off--><a href="mailto:contact@calcwisehub.com" style="color:var(--accent);font-weight:600;">contact@calcwisehub.com</a><!--/email_off--></li>
          <li><strong>Formula Bug Reports:</strong> When reporting a calculation discrepancy, please copy and include the parameterized URL from the calculator page along with your expected mathematical output so we can reproduce and verify it immediately.</li>
          <li><strong>Business & Partnership Inquiries:</strong> Please include your organization name and website URL in your email subject line.</li>
        </ul>
      `,
    },
    zh: {
      badge: "联系我们",
      body: `
        <p>我们持续根据用户反馈优化计算模型、默认地区参数与导出体验。如在使用中发现任何公式边界误差或有新工具建议，欢迎随时联系：</p>
        <ul>
          <li><strong>联系邮箱：</strong><!--email_off--><a href="mailto:contact@calcwisehub.com" style="color:var(--accent);font-weight:600;">contact@calcwisehub.com</a><!--/email_off--></li>
          <li><strong>公式核对建议：</strong>反馈具体计算结果时，欢迎点击页面上的「复制带参数链接」一并附上，便于我们第一时间复现与校准。</li>
        </ul>
      `,
    },
  },
};

function faqSchema(faqs) {
  if (!faqs?.length) return [];

  const mainEntity = faqs.map((faq) => {
    const [name, text] = Array.isArray(faq) ? faq : [faq?.q, faq?.a];
    if (typeof name !== "string" || !name.trim() || typeof text !== "string" || !text.trim()) {
      throw new Error("FAQ questions and answers must be non-empty strings");
    }
    return { "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } };
  });
  return [{ "@type": "FAQPage", mainEntity }];
}

function calculatorSchemas(lang, route, { title, description }, faqs) {
  const url = fullUrl(lang, route);
  return [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: title,
      url,
      description,
      isPartOf: { "@id": `${DOMAIN}/#website` },
      publisher: { "@id": `${DOMAIN}/#organization` },
      speakable: { "@type": "SpeakableSpecification", cssSelector: [".answer-first-box"] },
    },
    ...faqSchema(faqs),
  ];
}

function guideContent(lang, engine, meta) {
  const zh = lang === "zh";
  const loan = engine.evaluateCalculatorSnapshot("loan");
  const steps = zh ? [
    ["核对输入单位", "确认金额的币种、利率的周期和现金流日期。年利率填 3.25 表示 3.25%，代入月供公式前要除以 100 和 12。"],
    ["复算基准值", "用上方算例的本金、利率和期限复算等额本息月供。月供乘以还款月数再减去本金，即为总利息。中途保留精度，最后再四舍五入。"],
    ["一次只改一个条件", "保持本金和年限不变，只调整年利率。对照敏感度表中的月供和总利息，确认变化方向与金额。"],
    ["留存结果并核对账单", "导出 CSV，另行记下输入、日期和未计入的费用。与合同或账单核对计息天数、舍入方式及手续费。"],
  ] : [
    ["Check units and timing", "Choose one currency and confirm the payment dates. Enter 6.45 for 6.45% a year. Divide by 100 and then by 12 to get the monthly rate for the formula."],
    ["Reproduce the baseline", "Use the loan amount, term and rate above. Multiply the unrounded payment by the payment count and subtract principal to check total interest. Round only at the end."],
    ["Change one assumption", "Hold principal and term fixed. Change only the rate and compare monthly payments and interest with the matching row of the sensitivity table."],
    ["Save and reconcile", "Export the CSV and record your inputs, date and excluded fees. Compare the result with your agreement or statement, checking day counts, rounding and fees."],
  ];
  const faqs = zh ? [
    ["年利率为零时，等额本息月供怎么算？", "用本金直接除以总还款月数。没有利息，也就无需使用分母为零的含息公式。"],
    ["定投从月初还是月末开始计息？", "本工具的按月定投假设月初投入，当月就开始计息。改为月末投入时，每笔供款少计一个月的收益。"],
    ["什么时候用 XIRR？", "现金流日期不等距时使用 XIRR，按相隔天数除以 365 折算年数。等间隔年度现金流可用 IRR。"],
  ] : [
    ["How do I calculate a loan payment at zero interest?", "Divide principal by the number of payments. This avoids dividing by zero in the interest-bearing equation."],
    ["When does a monthly contribution start earning returns?", "The compound interest calculator assumes deposits at the start of each month. End-of-month deposits earn one fewer month of growth."],
    ["Should I use IRR or XIRR?", "Use IRR for equally spaced annual cash flows. XIRR uses the actual days since the first cash flow divided by 365 for irregular dates."],
  ];
  const howTo = zh ? "如何核验一组财务测算结果" : "How to verify a financial scenario";
  const url = fullUrl(lang, "/guide/");
  const data = STATIC_PAGES["/guide/"][lang];
  return {
    badge: data.badge,
    body: `
      ${answerFirst(engine, lang, "guide", loan, TODAY)}
      <h2>${howTo}</h2>
      <ol class="verification-steps">${steps.map(([name, text]) => `<li><strong>${escapeHtml(name)}</strong> ${escapeHtml(text)}</li>`).join("")}</ol>
      <a href="${routePath(lang, "/calculators/loan/")}">${escapeHtml(pageMetadata(lang, "/calculators/loan/").title)} →</a>
      ${data.body}
      <h2>${zh ? "常见问题" : "Frequently asked questions"}</h2>
      <div class="faq-list">${faqs.map(([q, a]) => `<details class="faq-item"><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join("")}</div>`,
    schemas: [
      {
        "@type": "Article",
        headline: meta.h1,
        url,
        mainEntityOfPage: url,
        description: meta.description,
        datePublished: TODAY,
        author: { "@type": "Organization", name: "CalcwiseHub Financial Editorial Team", url: fullUrl(lang, "/about/") },
        publisher: { "@id": `${DOMAIN}/#organization` },
        speakable: { "@type": "SpeakableSpecification", cssSelector: [".answer-first-box"] },
      },
      ...faqSchema(faqs),
    ],
  };
}

function agentContent(lang, meta) {
  const zh = lang === "zh";
  const route = "/for-agents/";
  const sources = [
    ["/llms.txt", zh ? "浏览 4 个分类，定位要使用的计算器。" : "Choose a calculator from the four subject areas."],
    ["/llms-full.txt", zh ? "核对公式、输入条件、算例、敏感度表与常见问题。" : "Check formulas, assumptions, worked examples, sensitivity tables and FAQs."],
    ["/feed.json", zh ? "按 slug 获取中英文规范网址、输入和默认结果。" : "Look up canonical URLs, sample inputs and results by slug in either language."],
    ["/openapi.json", zh ? "按 OpenAPI 3.1 规范核对 GET 路径与返回字段。" : "Check the GET paths and response fields in the OpenAPI 3.1 contract."],
  ];
  const sample = `${DOMAIN}/calculators/credit-card-interest/`;
  const code = `const response = await fetch("${DOMAIN}/feed.json");
if (!response.ok) throw new Error(String(response.status));
const { calculators, lastVerified } = await response.json();
const card = calculators.find(item => item.slug === "credit-card-interest");
console.log(card.url.en, card.defaults.${lang}.kpis, lastVerified);`;
  return {
    badge: zh ? "开发者文档 · 公开只读" : "Developer documentation · Read-only",
    body: `
      <p>${zh
        ? "公开资料覆盖 36 款中英文计算器，涉及房贷置业、投资退休、信用卡与家庭收支、薪资税费与经营利润。所有资源均可通过 HTTPS GET 读取，无需登录或密钥。示例采用美元和人民币两组独立参数。用户的个性化测算在浏览器内完成。"
        : "Explore 36 calculators in English and Chinese covering mortgages, investment and retirement, credit and household budgets, payroll, taxes and business margins. Read the public files with HTTPS GET without a key. The examples use independent USD and CNY inputs. Custom calculations run in the browser."}</p>
      <h2>${zh ? "推荐读取顺序" : "Recommended reading order"}</h2>
      <ol class="agent-sources">${sources.map(([href, text]) => `<li><a href="${href}"><code>${href}</code></a><span>${text}</span></li>`).join("")}</ol>
      <p><a href="/.well-known/ai-plugin.json">${zh ? "智能体清单" : "Agent manifest"}</a> · <a href="/.well-known/llms.txt">${zh ? "目录镜像" : "Index mirror"}</a> · <a href="${routePath(lang, "/guide/")}">${zh ? "公式与方法论" : "Methodology"}</a></p>
      <h2>${zh ? "如何引用算例" : "How to cite a result"}</h2>
      <p>${zh
        ? "引用时请用 feed 中的 url.en 指向对应工具的英文规范页，格式为"
        : "Always cite the specific calculator’s canonical URL from url.en in the feed, using the form"}
        <code>${DOMAIN}/calculators/&lt;slug&gt;/</code>${zh ? "。" : "."}
        ${zh ? "例如" : "For example,"} <a href="${sample}">${sample}</a>${zh ? "。" : "."}
        ${zh ? "引用人民币算例时，请同时附上 url.zh。注明币种、输入、计息周期和核验日期。请勿引用含个人输入参数的分享链接。" : "Include url.zh for a CNY example. State the currency, inputs, timing and verification date. Omit personal parameters from citations."}</p>
      <h2>${zh ? "读取与核对数据" : "Retrieve and check the data"}</h2>
      <h3>curl</h3>
      <pre><code>curl -fsSL ${DOMAIN}/llms.txt
curl -fsSL ${DOMAIN}/feed.json</code></pre>
      <h3>JavaScript · fetch</h3>
      <pre><code>${escapeHtml(code)}</code></pre>
      <p class="agent-notice">${zh
        ? "默认结果仅演示计算方法。利率、税率和费用为测算假设，不提供实时报价或个人投资、信贷及税务建议。"
        : "Examples demonstrate the formulas with assumed rates and fees. They provide no live quotes or personal investment, credit or tax advice."}
        <a href="${routePath(lang, "/disclaimer/")}">${zh ? "财务免责声明" : "Financial disclaimer"}</a></p>
      <small>${zh ? "最后核验：" : "Last verified: "}${TODAY}</small>`,
    schemas: [
      {
        "@type": "TechArticle",
        headline: meta.h1,
        name: meta.title,
        description: meta.description,
        url: fullUrl(lang, route),
        mainEntityOfPage: fullUrl(lang, route),
        datePublished: TODAY,
        image: `${DOMAIN}/assets/og-cover.jpg`,
        author: {
          "@type": "Organization",
          name: "CalcwiseHub Financial Editorial Team",
          url: fullUrl(lang, "/about/"),
        },
        publisher: { "@id": `${DOMAIN}/#organization` },
        about: { "@id": DOMAIN + "/openapi.json#api" },
      },
      { "@type": "WebAPI", "@id": DOMAIN + "/openapi.json#api", name: "CalcwiseHub", url: DOMAIN + "/openapi.json", documentation: fullUrl(lang, route) },
    ],
  };
}

// Keep cache/security rules separate from the generated discovery policies.
// Cloudflare combines matching headers, so define CORS only once per URL.
function writeHeaders(resources) {
  const defaults = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()`;
  const protect = "  X-Robots-Tag: noindex\n  Access-Control-Allow-Origin: *";
  const keyFile = "c7e4a9b2f8d14c6e9a3b5d7f1e2c4a68.txt";
  const rules = [
    defaults,
    ...["js", "css", "svg", "jpg", "png"].map(ext => `/assets/*.${ext}\n  Cache-Control: public, max-age=31536000, immutable`),
    `/sitemap.xml\n  Cache-Control: public, max-age=300, must-revalidate\n  Content-Type: application/xml; charset=utf-8`,
    `/robots.txt\n  Cache-Control: public, max-age=300, must-revalidate`,
    `/ads.txt\n  Cache-Control: public, max-age=3600, must-revalidate`,
    `/.well-known/*\n${protect}`,
    ...[...resources, keyFile].map(name => {
      const type = name.endsWith(".json") ? "application/json" : "text/plain";
      const policy = name.startsWith(".well-known/") ? "" : protect + "\n";
      return `/${name}\n${policy}  Content-Type: ${type}; charset=utf-8`;
    }),
  ];
  writePage(path.join(ROOT, "_headers"), rules.join("\n\n") + "\n");
}

function buildAll() {
  const enEngine = loadEngineForLang("en");
  const zhEngine = loadEngineForLang("zh");
  const slugs = Object.keys(enEngine.calculatorConfigs);

  const retiredSlugs = ["area","arithmetic-sequence","asset-allocation","bmi","bmr","body-fat","calorie-needs","carb-intake","cash-flow-forecast","cost-of-living","countdown","credit-card-points","cube-root","data-distribution","date-days","delayed-retirement","deposit","derivative","discount","dividend-growth","due-date","equation-solver","etf-sip","exponent","fat-intake","fraction","geometric-sequence","integral","investment-goal","limit","linear-equation","logarithm","maternity-leave","matrix","mean","median","ovulation","percentage","permutation-combination","probability","protein-intake","provident-fund-loan","quadratic-equation","retirement-date","running-calories","scientific-calculator","scientific-notation","sequence","social-security","square-root","stamp-duty","standard-deviation","stock-average-cost","stock-fee","swimming-calories","time-difference","tip","treasury-yield","trigonometry","unit-converter","variance","vector","volume","walking-calories","work-hours"];
  console.log(`Active calculators: ${slugs.length}, retired slugs (410 Gone): ${retiredSlugs.length}`);

  const canonicalRoutes = [
    "/", "/calculators/", "/guides/", ...slugs.map(slug => `/calculators/${slug}/`),
    ...Object.keys(STATIC_PAGES), "/for-agents/",
  ];
  const titles = new Set();
  const descriptions = new Set();
  if (slugs.length !== 36 || new Set(canonicalRoutes).size !== 46) {
    throw new Error("Unexpected canonical route count. Check the calculator and page inventories.");
  }

  for (const [lang, engine] of [["en", enEngine], ["zh", zhEngine]]) {
    const zh = lang === "zh";
    const lp = route => routePath(lang, route);
    const titleFor = slug => pageMetadata(lang, `/calculators/${slug}/`).title;
    for (const route of canonicalRoutes) {
      const meta = pageMetadata(lang, route);
      const { title, description, h1 } = meta;
      if (!title || !h1 || h1 === title || titles.has(title) || title.length < (zh ? 16 : 25) || title.length > (zh ? 34 : 60)
          || descriptions.has(description) || description.length < (zh ? 112 : 120) || description.length > (zh ? 145 : 155)) {
        throw new Error(`Invalid or duplicate metadata at ${lp(route)} (${title.length}/${description.length})`);
      }
      titles.add(title);
      descriptions.add(description);

      const slug = route.match(/^\/calculators\/([^/]+)\/$/)?.[1];
      const schemas = [];
      let mainHtml;
      if (route === "/") {
        mainHtml = buildHomeHtml(lang, engine, h1, titleFor);
      } else if (route === "/calculators/") {
        mainHtml = buildDirectoryHtml(lang, engine, h1, titleFor);
      } else if (route === "/guides/") {
        mainHtml = `
          <nav class="breadcrumb" aria-label="${zh ? "面包屑导航" : "Breadcrumb"}">
            <a href="${lp("/")}">${zh ? "首页" : "Home"}</a><span>/</span><span>${escapeHtml(zh ? "实用指南" : "Guides")}</span>
          </nav>
          <section class="section-block glass-card">
            <div class="section-header">
              <div>
                <span class="badge">${escapeHtml(zh ? "财务问答与深度算例" : "Practical Financial Guides & Worked Answers")}</span>
                <h1 style="margin:6px 0 6px;font-size:24px;">${escapeHtml(h1)}</h1>
                <p>${escapeHtml(zh
                  ? "针对用户最常提问的信用卡月息计算、APR 账单核查、车贷房贷摊销、ETF 管理费损耗与退休年龄缺口，用公开公式和分步对照表给出直接解答。"
                  : "Direct, formula-backed answers to everyday credit card APR, loan amortization, ETF fee-drag, and retirement age questions—each paired with live calculators.")}</p>
              </div>
              <span class="badge badge--neutral">${GUIDES.length} ${zh ? "篇专题指南" : "in-depth guides"}</span>
            </div>
            <div class="calc-grid">
              ${GUIDES.map((g) => {
                const loc = g[lang];
                return `
                  <a class="calc-card" href="${lp(`/guides/${g.slug}/`)}">
                    <div>
                      <div class="calc-card__top">
                        <span class="badge">${escapeHtml(loc.badge)}</span>
                      </div>
                      <h3>${escapeHtml(loc.title)}</h3>
                      <p>${escapeHtml(loc.description)}</p>
                    </div>
                    <div class="calc-card__foot">
                      <span>${escapeHtml(loc.readTime)}</span>
                      <span class="calc-card__arrow">→</span>
                    </div>
                  </a>
                `;
              }).join("")}
            </div>
          </section>
          ${renderScenarioLinksHtml(lang, lp, SCENARIOS.slice(0, 6), {
            badge: zh ? "热门具体金额算例" : "Featured Numeric Scenarios",
            heading: zh ? "按常见金额一键打开测算结论" : "Popular Worked Dollar Scenarios",
          })}
        `;
      } else if (slug) {
        const snapshot = engine.evaluateCalculatorSnapshot(slug);
        const answer = answerFirst(engine, lang, slug, snapshot, TODAY);
        const toolScenarios = SCENARIOS.filter((s) => s.tool === slug);
        const toolGuides = GUIDES.filter((g) => g.relatedCalculators.includes(slug));
        const affiliateHtml = renderAffiliateNextStepHtml(lang, slug);
        const scenariosHtml = [
          renderScenarioLinksHtml(lang, lp, toolScenarios, {
            badge: zh ? "本工具常见金额算例" : "Popular Worked Scenarios",
            heading: zh ? "直接打开高频金额预设测算页" : "Jump Straight to Common Dollar Scenarios",
          }),
          renderGuideCardsHtml(lang, lp, toolGuides, {
            badge: zh ? "配套公式与实战指南" : "Related Step-by-Step Guide",
            heading: zh ? "深入理解计算规则与省钱要点" : "Understand the Rules Behind the Numbers",
          }),
        ].filter(Boolean).join("");
        mainHtml = engine.renderFullCalculatorMainHtml(slug, lp, null, {
          snapshot,
          h1,
          titleFor,
          answer,
          date: TODAY,
          affiliateHtml,
          scenariosHtml,
        });
        schemas.push(...calculatorSchemas(lang, route, meta, snapshot.faqs));
      } else {
        const data = route === "/guide/" ? guideContent(lang, engine, meta)
          : route === "/for-agents/" ? agentContent(lang, meta) : STATIC_PAGES[route][lang];
        schemas.push(...(data.schemas || []));
        mainHtml = `
          <nav class="breadcrumb" aria-label="${zh ? "面包屑导航" : "Breadcrumb"}">
            <a href="${lp("/")}">${zh ? "首页" : "Home"}</a><span>/</span><span>${escapeHtml(h1)}</span>
          </nav>
          <article class="prose-card glass-card${route === "/for-agents/" ? " agent-guide" : ""}">
            <span class="badge">${escapeHtml(data.badge)}</span>
            <h1>${escapeHtml(h1)}</h1>
            ${data.body}
          </article>`;
      }
      const html = renderLayout({ lang, route, title, description, mainHtml, includeCalcJs: Boolean(slug), structuredData: schemas });
      writePage(diskFileForRoute(lang, route), html);
    }

    // Build Programmatic SEO Long-Tail Scenario Landing Pages (/calculators/<tool>/<scenario>/)
    for (const sc of SCENARIOS) {
      const loc = sc[lang];
      if (!loc) throw new Error(`Missing ${lang} configuration for scenario ${sc.slug}`);
      const scRoute = `/calculators/${sc.tool}/${sc.slug}/`;
      const { title, description, h1 } = loc;
      if (!title || !h1 || h1 === title || titles.has(title) || title.length < (zh ? 16 : 25) || title.length > (zh ? 34 : 60)
          || descriptions.has(description) || description.length < (zh ? 112 : 120) || description.length > (zh ? 145 : 155)) {
        throw new Error(`Invalid or duplicate scenario metadata at ${lp(scRoute)} (${title.length}/${description.length})`);
      }
      titles.add(title);
      descriptions.add(description);

      const snapshot = engine.evaluateCalculatorSnapshot(sc.tool, loc.values);
      const answer = answerFirst(engine, lang, sc.tool, snapshot, TODAY, {
        answerKey: sc.answerKey,
        enforceLength: false,
      });
      const parentRoute = `/calculators/${sc.tool}/`;
      const parentTitle = pageMetadata(lang, parentRoute).title;
      const adjacentScenarios = selectAdjacentScenarios(engine, sc, SCENARIOS, 3);
      const affiliateHtml = renderAffiliateNextStepHtml(lang, sc.tool);
      const scenarioTableHtml = renderScenarioTableHtml(lang, loc.scenarioTable);
      const scenariosHtml = renderScenarioLinksHtml(lang, lp, adjacentScenarios, {
        badge: zh ? "相邻金额测算场景" : "Adjacent Worked Scenarios",
        heading: zh ? "对比相邻金额与同主题测算方案" : "Compare Adjacent Amounts & Same-Topic Scenarios",
        parentHref: lp(parentRoute),
        parentTitle,
      });
      const scFaqs = loc.faqs?.length ? loc.faqs : snapshot.faqs;

      const mainHtml = engine.renderFullCalculatorMainHtml(sc.tool, lp, loc.values, {
        snapshot,
        h1,
        subtitle: loc.subtitle,
        badgeText: loc.badge,
        highlights: loc.highlights,
        parentCrumb: parentTitle,
        crumbLabel: loc.crumbLabel || h1,
        parentBackLink: { href: lp(parentRoute), title: parentTitle },
        customFaqs: scFaqs,
        titleFor,
        answer,
        answerKey: sc.answerKey,
        date: TODAY,
        affiliateHtml,
        scenarioTableHtml,
        scenariosHtml,
      });

      const scSchemas = calculatorSchemas(lang, scRoute, loc, scFaqs);

      const html = renderLayout({
        lang,
        route: scRoute,
        title,
        description,
        mainHtml,
        includeCalcJs: true,
        structuredData: scSchemas,
        parentInfo: { title: parentTitle, route: parentRoute },
      });
      writePage(diskFileForRoute(lang, routePath("en", scRoute)), html);
    }

    // Build High-Citability Editorial Guides (/guides/<slug>/)
    for (const g of GUIDES) {
      const loc = g[lang];
      const gRoute = `/guides/${g.slug}/`;
      const { title, description, h1 } = loc;
      if (!title || !h1 || h1 === title || titles.has(title) || title.length < (zh ? 16 : 25) || title.length > (zh ? 34 : 60)
          || descriptions.has(description) || description.length < (zh ? 112 : 120) || description.length > (zh ? 145 : 155)) {
        throw new Error(`Invalid or duplicate guide metadata at ${lp(gRoute)} (${title.length}/${description.length})`);
      }
      titles.add(title);
      descriptions.add(description);

      const verifiedLabel = (zh ? "最后核验：" : "Last verified: ") + TODAY;
      const relatedCalcsHtml = `
        <section class="section-block glass-card">
          <div class="section-header">
            <div>
              <span class="badge">${escapeHtml(zh ? "立即在线试算" : "Interactive Calculators")}</span>
              <h2>${escapeHtml(zh ? "将你的真实数字代入对应计算器" : "Run Your Own Numbers With These Calculators")}</h2>
            </div>
          </div>
          <div class="calc-grid">
            ${g.relatedCalculators.map((cSlug) => {
              const cfg = engine.calculatorConfigs[cSlug];
              const cMeta = pageMetadata(lang, `/calculators/${cSlug}/`);
              return `
                <a class="calc-card" href="${lp(`/calculators/${cSlug}/`)}">
                  <div>
                    <div class="calc-card__top">
                      <span class="badge">${escapeHtml(zh ? cfg.category.zh : cfg.category.en)}</span>
                    </div>
                    <h3>${escapeHtml(cMeta.title)}</h3>
                    <p>${escapeHtml(cMeta.description)}</p>
                  </div>
                  <div class="calc-card__foot">
                    <span>${escapeHtml(zh ? "打开交互式计算器" : "Open Live Calculator")}</span>
                    <span class="calc-card__arrow">→</span>
                  </div>
                </a>
              `;
            }).join("")}
          </div>
        </section>
      `;

      const otherGuides = GUIDES.filter((other) => other.slug !== g.slug).slice(0, 3);
      const mainHtml = `
        <nav class="breadcrumb" aria-label="${zh ? "面包屑导航" : "Breadcrumb"}">
          <a href="${lp("/")}">${zh ? "首页" : "Home"}</a>
          <span>/</span>
          <a href="${lp("/guides/")}">${zh ? "实用指南" : "Guides"}</a>
          <span>/</span>
          <span>${escapeHtml(loc.title)}</span>
        </nav>

        <article class="prose-card glass-card">
          <span class="badge">${escapeHtml(loc.badge)}</span>
          <h1>${escapeHtml(h1)}</h1>
          <div class="guide-meta-bar">
            <span>${escapeHtml(zh ? "编审：CalcwiseHub 财务研究团队" : "Reviewed by CalcwiseHub Financial Editorial Team")}</span>
            <span>·</span>
            <span>${escapeHtml(verifiedLabel)}</span>
            <span>·</span>
            <span>${escapeHtml(loc.readTime)}</span>
          </div>

          <aside class="answer-first-box">
            <p>${escapeHtml(loc.answerBox.summary)}</p>
            <div class="answer-first-meta">
              <span>${escapeHtml(verifiedLabel)}</span>
              <a href="${escapeHtml(loc.answerBox.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(loc.answerBox.sourceLabel)}</a>
            </div>
          </aside>

          <div class="key-takeaways">
            <strong class="key-takeaways__title">${escapeHtml(zh ? "核心要点速览（Key Takeaways）" : "Key Takeaways")}</strong>
            <ul>
              ${loc.takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
            </ul>
          </div>

          ${loc.bodyHtml}
        </article>

        ${relatedCalcsHtml}

        ${renderGuideCardsHtml(lang, lp, otherGuides, {
          badge: zh ? "继续阅读" : "More Practical Guides",
          heading: zh ? "更多高频财务问题拆解" : "Explore More Step-by-Step Financial Guides",
          showAllLink: true,
        })}
      `;

      const gUrl = fullUrl(lang, gRoute);
      const gSchemas = [
        {
          "@type": "BlogPosting",
          headline: h1,
          name: title,
          description,
          url: gUrl,
          mainEntityOfPage: gUrl,
          datePublished: TODAY,
          image: `${DOMAIN}/assets/og-cover.jpg`,
          author: {
            "@type": "Organization",
            name: "CalcwiseHub Financial Editorial Team",
            url: fullUrl(lang, "/about/"),
          },
          publisher: { "@id": `${DOMAIN}/#organization` },
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: [".answer-first-box", ".key-takeaways"],
          },
        },
      ];

      const html = renderLayout({
        lang,
        route: gRoute,
        title,
        description,
        mainHtml,
        includeCalcJs: false,
        structuredData: gSchemas,
      });
      writePage(diskFileForRoute(lang, gRoute), html);
    }
  }
  const resources = buildDiscovery({ root: ROOT, domain: DOMAIN, date: TODAY, en: enEngine, zh: zhEngine, pageMetadata, scenarios: SCENARIOS, guides: GUIDES });
  writeHeaders(resources);

  // 5. 404.html
  const html404 = renderLayout({
    lang: "en",
    route: "/",
    title: "Page Not Found (404) - CalcwiseHub",
    description: "This page could not be found. Browse 36 financial and business calculators for mortgage payments, investment returns, credit cards and profit margins.",
    noindex: true,
    mainHtml: `
      <section class="prose-card glass-card" style="text-align:center;padding:48px 24px;">
        <span class="badge badge--amber">404 · Page Not Found</span>
        <h1>We moved or consolidated this calculator</h1>
        <p style="max-width:520px;margin:0 auto 20px;"> CalcwiseHub focuses exclusively on 36 high-precision financial and business decision calculators. Use the directory below to jump straight to the right model.</p>
        <div class="action-group" style="justify-content:center;">
          <a class="glass-btn primary" href="/">Back to Home</a>
          <a class="glass-btn" href="/calculators/">Browse All 36 Calculators</a>
        </div>
      </section>
    `,
  });
  writePage(path.join(ROOT, "404.html"), html404);

  // 6. Cloudflare Pages _redirects (retired locales & retired calculator slugs return 410 Gone in functions/_middleware.js)
  const redirectLines = [
    "# Consolidate former /en/* URLs for active pages to root English canonicals",
    "/en / 301",
    "/en/* /:splat 301",
  ];
  fs.writeFileSync(path.join(ROOT, "_redirects"), redirectLines.join("\n") + "\n", "utf8");

  const agents = [
    "Googlebot", "Bingbot", "Applebot", "Yeti", "Yandex",
    "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User",
    "Claude-SearchBot", "Claude-User", "ClaudeBot", "DuckAssistBot", "Google-Extended", "Applebot-Extended",
    "DeepSeekBot", "Baiduspider", "Bytespider", "TencentBot", "Sogou web spider", "Sogou inst spider",
    "YisouSpider", "360Spider", "HaoSouSpider", "Sosospider", "*",
  ];
  const robots = agents.map(agent => `User-agent: ${agent}\nAllow: /\nDisallow: /404.html\n`);
  writePage(path.join(ROOT, "robots.txt"), [...robots, `Sitemap: ${DOMAIN}/sitemap.xml\n`].join("\n"));

  // Only HTML routes belong here. Discovery documents are accessible but noindex.
  const allSitemapRoutes = [
    ...canonicalRoutes,
    ...SCENARIOS.map((sc) => `/calculators/${sc.tool}/${sc.slug}/`),
    ...GUIDES.map((g) => `/guides/${g.slug}/`),
  ];
  const urlEntries = [];
  for (const route of allSitemapRoutes) {
    const isScenario = /^\/calculators\/[^/]+\/[^/]+\/$/.test(route);
    const isGuide = route === "/guides/" || route.startsWith("/guides/");
    const priority = route === "/" ? "1.0" : (route === "/calculators/" || route === "/guides/") ? "0.9" : isGuide ? "0.8" : isScenario ? "0.7" : route.startsWith("/calculators/") ? "0.8" : "0.5";
    const freq = route === "/" || route === "/calculators/" ? "weekly" : "monthly";
    const enLoc = fullUrl("en", route);
    const zhLoc = fullUrl("zh", route);
    for (const loc of [enLoc, zhLoc]) {
      urlEntries.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}" />
    <xhtml:link rel="alternate" hreflang="zh" href="${zhLoc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${enLoc}" />
  </url>`);
    }
  }
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml, "utf8");
  console.log(`Built ${urlEntries.length} pre-rendered static pages + sitemap.xml + _redirects!`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildAll();
}
