/* ==========================================================================
   CalcwiseHub — Lightweight UI Runtime (Theme, Quick Calculator, Directory Filter)
   ========================================================================== */
(function () {
  const SITE = {
    name: "CalcwiseHub",
    adsenseClient: "", // Controlled by PUBLIC_ADSENSE_CLIENT at build time or window.__cwAnalytics
    ...window.__cwAnalytics,
  };

  const isZh =
    window.location.pathname === "/zh" ||
    window.location.pathname.startsWith("/zh/") ||
    (document.documentElement.lang || "").toLowerCase().startsWith("zh");

  const currentLang = isZh ? "zh" : "en";
  const currentLocale = isZh ? "zh-CN" : "en-US";
  const regionSettings = isZh
    ? { code: "CN", countryName: "中国", currency: "CNY", taxMode: "cn", units: "metric" }
    : { code: "US", countryName: "United States", currency: "USD", taxMode: "us", units: "imperial" };

  function localizedPath(route) {
    const clean = route.startsWith("/") ? route : `/${route}`;
    if (isZh) return clean === "/" ? "/zh/" : `/zh${clean}`;
    return clean;
  }

  window.__siteI18n = {
    language: currentLang,
    locale: currentLocale,
    regionSettings,
    localizedPath,
  };

  // Only send UI context. Scenario links can contain personal financial values.
  const analyticsPage = {
    page_location: window.location.origin + window.location.pathname,
    page_referrer: document.referrer.split(/[?#]/)[0],
  };
  function trackEvent(name, params = {}) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, { ...params, language: currentLang, ...analyticsPage });
  }
  window.__trackEvent = trackEvent;

  // Global Toast Pill (云脉规范 4.5)
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("cw-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "cw-toast";
      el.className = "toast-pill";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2200);
  }
  window.__showToast = showToast;

  // Light / Dark Theme Toggle (云脉规范 Section 2)
  const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
  const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

  function getActiveTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, announce = false) {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("cw-theme", theme);
    } catch (e) {}
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
      const label = theme === "dark"
        ? (isZh ? "切换为浅色主题" : "Switch to light mode")
        : (isZh ? "切换为深色主题" : "Switch to dark mode");
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
    if (announce) {
      trackEvent("theme_toggle", { theme });
      showToast(
        theme === "dark"
          ? (isZh ? "已切换为深色毛玻璃主题" : "Dark frosted-glass theme enabled")
          : (isZh ? "已切换为浅色毛玻璃主题" : "Light frosted-glass theme enabled")
      );
    }
  }

  // Homepage Interactive Quick Decision Workbench
  function fmtMoney(val) {
    return new Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: regionSettings.currency,
      maximumFractionDigits: Math.abs(val) >= 1000 ? 0 : 2,
    }).format(Number.isFinite(val) ? val : 0);
  }

  function fmtMoneyExact(val) {
    return new Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: regionSettings.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(val) ? val : 0);
  }

  const WORKBENCH_MODES = {
    mortgage: {
      slug: "loan",
      fields: isZh
        ? [
            { id: "wb-a", key: "principal", label: "贷款本金 (CNY)", val: 1000000, step: 10000 },
            { id: "wb-b", key: "annual-rate", label: "年利率 (%)", val: 3.25, step: 0.05 },
            { id: "wb-c", key: "years", label: "贷款年限 (年)", val: 30, step: 1 },
          ]
        : [
            { id: "wb-a", key: "principal", label: "Loan Amount (USD)", val: 320000, step: 5000 },
            { id: "wb-b", key: "annual-rate", label: "Interest Rate (%)", val: 6.45, step: 0.05 },
            { id: "wb-c", key: "years", label: "Loan Term (Years)", val: 30, step: 1 },
          ],
      compute(a, b, c) {
        const P = Math.max(a, 0);
        const r = Math.max(b, 0) / 100 / 12;
        const n = Math.max(Math.round(c), 1) * 12;
        const pmt = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = pmt * n;
        const interest = Math.max(total - P, 0);
        const share = total > 0 ? (interest / total) * 100 : 0;
        return {
          kpis: [
            [isZh ? "预估月供" : "Monthly Payment", fmtMoneyExact(pmt)],
            [isZh ? "贷款本金" : "Loan Principal", fmtMoney(P)],
            [isZh ? "全周期总利息" : "Total Interest", fmtMoney(interest)],
            [isZh ? "利息占总还款比" : "Interest Share", `${share.toFixed(1)}%`],
          ],
          bar: Math.min(95, Math.max(6, share)),
          summary: isZh
            ? `本息合计 ${fmtMoney(total)}，其中利息占总支出 ${share.toFixed(1)}%。`
            : `Total repayment of ${fmtMoney(total)} over ${Math.round(c)} years (${share.toFixed(1)}% goes to interest).`,
          ctaText: isZh ? "查看完整摊销对比表 →" : "Open Full Loan Breakdown →",
          badgeText: isZh ? "等额本息实时摊销" : "Real-Time Amortization",
          query: `?principal=${P}&annual-rate=${b}&years=${Math.round(c)}`,
        };
      },
    },
    compound: {
      slug: "sip-compound",
      fields: isZh
        ? [
            { id: "wb-a", key: "starting-balance", label: "起始本金 (CNY)", val: 50000, step: 5000 },
            { id: "wb-b", key: "periodic-invest", label: "每月定投 (CNY)", val: 3000, step: 500 },
            { id: "wb-c", key: "annual-rate", label: "预期年化 (%)", val: 7.5, step: 0.25 },
            { id: "wb-d", key: "years", label: "投资年限 (年)", val: 20, step: 1 },
          ]
        : [
            { id: "wb-a", key: "starting-balance", label: "Starting Balance (USD)", val: 15000, step: 1000 },
            { id: "wb-b", key: "periodic-invest", label: "Monthly Contribution (USD)", val: 600, step: 50 },
            { id: "wb-c", key: "annual-rate", label: "Annual Return (%)", val: 8.0, step: 0.25 },
            { id: "wb-d", key: "years", label: "Horizon (Years)", val: 20, step: 1 },
          ],
      compute(a, b, c, d) {
        const start = Math.max(a, 0);
        const pmt = Math.max(b, 0);
        const r = Math.max(c, 0) / 100 / 12;
        const n = Math.max(Math.round(d), 1) * 12;
        const fvStart = start * Math.pow(1 + r, n);
        const fvPmt = r === 0 ? pmt * n : pmt * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        const fv = fvStart + fvPmt;
        const contrib = start + pmt * n;
        const gain = Math.max(fv - contrib, 0);
        const gainShare = fv > 0 ? (gain / fv) * 100 : 0;
        return {
          kpis: [
            [isZh ? "期末预计总资产" : "Projected Value", fmtMoney(fv)],
            [isZh ? "累计投入本金" : "Total Contributed", fmtMoney(contrib)],
            [isZh ? "复利投资收益" : "Compound Growth", fmtMoney(gain)],
            [isZh ? "收益贡献占比" : "Growth Share", `${gainShare.toFixed(1)}%`],
          ],
          bar: Math.min(96, Math.max(8, gainShare)),
          summary: isZh
            ? `${Math.round(d)} 年后总资产中约 ${gainShare.toFixed(1)}% 来自复利增值收益。`
            : `${gainShare.toFixed(1)}% of your ending ${fmtMoney(fv)} balance comes purely from compounding.`,
          ctaText: isZh ? "进入完整复利增长页 →" : "Open Full Compound Model →",
          badgeText: isZh ? "按月复利实时演算" : "Monthly Compounding",
          query: `?starting-balance=${start}&periodic-invest=${pmt}&annual-rate=${c}&years=${Math.round(d)}`,
        };
      },
    },
    margin: {
      slug: "profit-margin",
      fields: isZh
        ? [
            { id: "wb-a", key: "revenue", label: "营业收入 / 售价 (CNY)", val: 120000, step: 1000 },
            { id: "wb-b", key: "cost", label: "总成本 / 进货价 (CNY)", val: 78000, step: 1000 },
          ]
        : [
            { id: "wb-a", key: "revenue", label: "Revenue / Selling Price (USD)", val: 45000, step: 500 },
            { id: "wb-b", key: "cost", label: "Total Cost / COGS (USD)", val: 29250, step: 500 },
          ],
      compute(a, b) {
        const rev = Math.max(a, 0);
        const cost = Math.max(b, 0);
        const profit = rev - cost;
        const margin = rev > 0 ? (profit / rev) * 100 : 0;
        const markup = cost > 0 ? (profit / cost) * 100 : 0;
        const costRatio = rev > 0 ? (cost / rev) * 100 : 0;
        return {
          kpis: [
            [isZh ? "净毛利额" : "Net Profit", fmtMoneyExact(profit)],
            [isZh ? "销售利润率 (Margin)" : "Profit Margin", `${margin.toFixed(2)}%`],
            [isZh ? "成本加价率 (Markup)" : "Cost Markup", `${markup.toFixed(2)}%`],
            [isZh ? "成本占收入比" : "Cost-to-Revenue", `${costRatio.toFixed(1)}%`],
          ],
          bar: Math.min(95, Math.max(5, Math.abs(margin))),
          summary: isZh
            ? `利润率 ${margin.toFixed(2)}% 对应成本加价率 ${markup.toFixed(2)}%，注意报价勿混淆两者。`
            : `A ${margin.toFixed(2)}% profit margin equals a ${markup.toFixed(2)}% markup over cost.`,
          ctaText: isZh ? "打开完整利润率计算器 →" : "Open Profit Margin Calculator →",
          badgeText: isZh ? "利润率 vs 加价率" : "Margin vs. Markup",
          query: `?revenue=${rev}&cost=${cost}`,
        };
      },
    },
  };

  function initHomeWorkbench() {
    const root = document.querySelector("[data-home-workbench]");
    if (!root) return;
    const fieldsBox = root.querySelector("[data-wb-fields]");
    const kpiStrip = document.querySelector("[data-home-kpis]");
    const summaryNode = root.querySelector("[data-wb-summary]");
    const barFill = root.querySelector("[data-wb-bar]");
    const ctaLink = root.querySelector("[data-wb-cta]");
    const mainValNode = root.querySelector("[data-wb-headline-val]");
    const mainLblNode = root.querySelector("[data-wb-headline-lbl]");
    const badgeNode = root.querySelector("[data-wb-badge]");

    let activeMode = "mortgage";

    function renderModeFields(modeKey) {
      const cfg = WORKBENCH_MODES[modeKey];
      fieldsBox.innerHTML = cfg.fields.map((f, idx) => {
        const full = cfg.fields.length % 2 === 1 && idx === cfg.fields.length - 1 ? "field--full" : "";
        return `
          <div class="field ${full}">
            <label for="${f.id}">${f.label}</label>
            <input id="${f.id}" type="number" step="${f.step}" value="${f.val}" />
          </div>
        `;
      }).join("");
    }

    function computeWorkbench() {
      const cfg = WORKBENCH_MODES[activeMode];
      const nums = cfg.fields.map((f) => parseFloat(document.getElementById(f.id)?.value || "0"));
      const out = cfg.compute(...nums);

      if (kpiStrip) {
        kpiStrip.innerHTML = out.kpis.map((item, idx) => `
          <div class="kpi-box">
            <div class="kpi-box__label">
              <span>${item[0]}</span>
              ${idx === 0 ? '<span class="dot pulse" aria-hidden="true"></span>' : ""}
            </div>
            <div class="kpi-box__value ${idx === 0 ? "is-accent" : ""}">${item[1]}</div>
            ${idx === 0 ? `<div class="bar-track"><div class="bar-fill" style="width:${out.bar.toFixed(0)}%"></div></div>` : ""}
          </div>
        `).join("");
      }

      if (mainLblNode) mainLblNode.textContent = out.kpis[0][0];
      if (mainValNode) mainValNode.textContent = out.kpis[0][1];
      if (badgeNode && out.badgeText) badgeNode.textContent = out.badgeText;
      if (summaryNode) summaryNode.textContent = out.summary;
      if (barFill) barFill.style.width = `${out.bar.toFixed(0)}%`;
      if (ctaLink) {
        ctaLink.textContent = out.ctaText;
        ctaLink.href = localizedPath(`/calculators/${cfg.slug}/`) + out.query;
      }
    }

    root.querySelectorAll("[data-wb-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextMode = tab.getAttribute("data-wb-tab");
        if (nextMode !== activeMode) trackEvent("workbench_tab_switch", { mode: nextMode });
        activeMode = nextMode;
        root.querySelectorAll("[data-wb-tab]").forEach((t) => t.classList.toggle("is-active", t === tab));
        renderModeFields(activeMode);
        computeWorkbench();
      });
    });

    fieldsBox.addEventListener("input", computeWorkbench);
    fieldsBox.addEventListener("change", computeWorkbench);
  }

  // Directory Search & Category Pill Filtering
  function initDirectoryFilter() {
    const cards = Array.from(document.querySelectorAll(".calc-card[data-cat]"));
    if (!cards.length) return;
    const searchInput = document.querySelector("[data-calc-search]");
    const catButtons = Array.from(document.querySelectorAll("[data-cat-filter]"));
    const countBadge = document.querySelector("[data-calc-count]");
    const emptyBox = document.querySelector("[data-calc-empty]");

    let activeCat = "all";
    let query = "";

    const urlQ = new URLSearchParams(window.location.search).get("q");
    if (urlQ && searchInput) {
      searchInput.value = urlQ;
      query = urlQ.trim().toLowerCase();
    }

    function applyFilter() {
      let visible = 0;
      cards.forEach((card) => {
        const matchCat = activeCat === "all" || card.getAttribute("data-cat") === activeCat;
        const matchQuery = !query || (card.getAttribute("data-search") || "").includes(query);
        const show = matchCat && matchQuery;
        card.style.display = show ? "" : "none";
        if (show) visible += 1;
      });
      if (countBadge) {
        countBadge.textContent = isZh ? `${visible} 款工具` : `${visible} tools`;
      }
      if (emptyBox) {
        emptyBox.style.display = visible === 0 ? "block" : "none";
      }
    }

    searchInput?.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      applyFilter();
    });

    catButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-cat-filter") || "all";
        catButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        applyFilter();
      });
    });

    applyFilter();
  }

  // Cookie Consent Banner
  function initConsent() {
    const banner = document.querySelector("[data-consent-banner]");
    if (!banner) return;
    try {
      if (!localStorage.getItem("cw-consent-v2")) {
        banner.classList.add("is-visible");
      }
    } catch (e) {}
    banner.querySelectorAll("[data-consent-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        try {
          localStorage.setItem("cw-consent-v2", "ok");
        } catch (e) {}
        banner.classList.remove("is-visible");
      });
    });
  }

  // Analytics, Mirror-Host Safeguard & Conditional AdSense Loader (Zero Empty Boxes Before Approval)
  function initAnalyticsAndAds() {
    const host = window.location.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1";
    const isPrimaryDomain = host === "calcwisehub.com" || host === "www.calcwisehub.com";

    // Safeguard: prevent preview/mirror hosts (*.pages.dev) from ever being indexed
    if (!isPrimaryDomain && !isLocal) {
      let robotsMeta = document.querySelector('meta[name="robots"]');
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.name = "robots";
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = "noindex,nofollow";
    }

    if (isLocal) {
      return;
    }

    if (SITE.googleAnalyticsId && isPrimaryDomain) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${SITE.googleAnalyticsId}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", SITE.googleAnalyticsId, analyticsPage);
    }

    if (isZh && SITE.baiduId && isPrimaryDomain) {
      window._hmt = window._hmt || [];
      window._hmt.push(["_setAutoPageview", false]);
      window._hmt.push(["_trackPageview", window.location.pathname]);
      const hm = document.createElement("script");
      hm.async = true;
      hm.src = `https://hm.baidu.com/hm.js?${SITE.baiduId}`;
      document.head.appendChild(hm);
    }

    if (SITE.adsenseClient && !document.querySelector(".agent-guide")) {
      document.documentElement.setAttribute("data-adsense-active", "true");
      if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
        const adScript = document.createElement("script");
        adScript.async = true;
        adScript.crossOrigin = "anonymous";
        adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`;
        document.head.appendChild(adScript);
      }
      document.querySelectorAll("[data-ad-slot]").forEach((slot) => {
        slot.classList.add("is-active");
      });
    }
  }

  function bootSiteUi() {
    applyTheme(getActiveTheme(), false);
    document.addEventListener("click", (e) => {
      const language = e.target.closest(".lang-switch a:not(.is-active)");
      if (language) trackEvent("language_switch", { target_language: language.hreflang });
      const toggle = e.target.closest("[data-theme-toggle]");
      if (toggle) {
        applyTheme(getActiveTheme() === "dark" ? "light" : "dark", true);
      }
    });
    initHomeWorkbench();
    initDirectoryFilter();
    initConsent();
    initAnalyticsAndAds();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSiteUi, { once: true });
  } else {
    bootSiteUi();
  }
})();
