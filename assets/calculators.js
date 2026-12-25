/* ==========================================================================
   CalcwiseHub — Universal Financial & Business Calculator Engine (EN + ZH)
   Works identically in Node.js (SSG build-time pre-render) and Browser runtime.
   36 High-Value Financial & Business Decision Calculators · Zero Regex Hacks
   ========================================================================== */
(function (rootFactory) {
  const g = typeof globalThis !== "undefined" ? globalThis : window;
  rootFactory(g);
})(function (GLOBAL) {
  function lang() {
    return GLOBAL.__siteI18n?.language === "zh" ? "zh" : "en";
  }

  function isZh() {
    return lang() === "zh";
  }

  function locale() {
    return GLOBAL.__siteI18n?.locale || (isZh() ? "zh-CN" : "en-US");
  }

  function region() {
    if (GLOBAL.__siteI18n?.regionSettings) return GLOBAL.__siteI18n.regionSettings;
    return isZh()
      ? { code: "CN", countryName: "China", currency: "CNY", taxMode: "cn", units: "metric" }
      : { code: "US", countryName: "United States", currency: "USD", taxMode: "us", units: "imperial" };
  }

  function tPair(zh, en) {
    return isZh() ? zh : en;
  }

  function localizedPairText(bucket) {
    if (!bucket) return "";
    if (typeof bucket === "string") return bucket;
    return isZh() ? (bucket.zh || bucket.en || "") : (bucket.en || bucket.zh || "");
  }

  function localizeEnglishText(text) {
    return typeof text === "string" ? text : "";
  }

  function tx(bucket) {
    return localizedPairText(bucket);
  }

  function money(value, currency) {
    const numVal = Number.isFinite(value) ? value : 0;
    const curr = currency || region().currency || (isZh() ? "CNY" : "USD");
    try {
      return new Intl.NumberFormat(locale(), {
        style: "currency",
        currency: curr,
        currencyDisplay: "symbol",
        maximumFractionDigits: Math.abs(numVal) >= 1000 ? 2 : 2,
      }).format(numVal);
    } catch (e) {
      return (curr === "CNY" ? "¥" : "$") + numVal.toFixed(2);
    }
  }

  function pct(value) {
    return `${(Number.isFinite(value) ? value : 0).toFixed(2)}%`;
  }

  function num(value, digits = 2) {
    const numVal = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat(locale(), {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    }).format(numVal);
  }

  function clampYears(value) {
    return Math.max(1, Math.min(Math.round(value || 1), 60));
  }

  function createSeries(finalValue, years, scale = 1) {
    const length = Math.max(Math.min(Math.round((years || 10) * 2), 24), 8);
    return Array.from({ length }, (_, index) => {
      const progress = (index + 1) / length;
      return finalValue * Math.pow(progress, 1.85) * scale;
    });
  }

  function createLabels(length, suffixZh = "年", suffixEn = "Y") {
    return Array.from({ length }, (_, i) => isZh() ? `第${i + 1}${suffixZh}` : `${suffixEn}${i + 1}`);
  }

  function createQuarterLabels(count = 4) {
    return Array.from({ length: count }, (_, i) => isZh() ? `阶段 ${i + 1}` : `Q${i + 1}`);
  }

  function createMonthLabels(length) {
    return Array.from({ length }, (_, index) => isZh() ? `${index + 1}月` : `M${index + 1}`);
  }

  function futureValueMonthly(initial, monthlyContribution, annualRate, months) {
    const monthlyRate = annualRate / 100 / 12;
    const grownInitial = initial * (1 + monthlyRate) ** months;
    const grownContribution = monthlyRate === 0
      ? monthlyContribution * months
      : monthlyContribution * (((1 + monthlyRate) ** months - 1) / monthlyRate) * (1 + monthlyRate);
    return grownInitial + grownContribution;
  }

  function solveIrr(cashflows) {
    let rate = 0.12;
    for (let i = 0; i < 50; i += 1) {
      let npv = 0;
      let derivative = 0;
      cashflows.forEach((cashflow, index) => {
        npv += cashflow / (1 + rate) ** index;
        if (index > 0) derivative -= (index * cashflow) / (1 + rate) ** (index + 1);
      });
      if (Math.abs(derivative) < 1e-9) break;
      const next = rate - npv / derivative;
      if (!Number.isFinite(next)) break;
      if (Math.abs(next - rate) < 1e-8) { rate = next; break; }
      rate = next;
    }
    return rate * 100;
  }

  function solveXirr(cashflows, dates) {
    const base = new Date(`${dates[0]}T00:00:00Z`).getTime();
    const dayDiffs = dates.map((d) => (new Date(`${d}T00:00:00Z`).getTime() - base) / 86400000);
    let rate = 0.12;
    for (let i = 0; i < 60; i += 1) {
      let npv = 0;
      let derivative = 0;
      cashflows.forEach((cashflow, index) => {
        const years = dayDiffs[index] / 365;
        npv += cashflow / (1 + rate) ** years;
        derivative -= (years * cashflow) / (1 + rate) ** (years + 1);
      });
      if (Math.abs(derivative) < 1e-9) break;
      const next = rate - npv / derivative;
      if (!Number.isFinite(next)) break;
      if (Math.abs(next - rate) < 1e-8) { rate = next; break; }
      rate = next;
    }
    return rate * 100;
  }

  function formatDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--";
    try {
      return new Intl.DateTimeFormat(locale(), { year: "numeric", month: "long", day: "numeric" }).format(date);
    } catch (e) {
      return isoDate(date);
    }
  }

  function commonLoanLike(values, payment, total, note) {
    const principal = values.principal;
    const interest = total - principal;
    return {
      kpis: [
        [tPair("月供", "Monthly Payment"), money(payment)],
        [tPair("总利息", "Total Interest"), money(interest)],
        [tPair("总还款（含本金+利息）", "Total Repayment"), money(total)],
        [tPair("利息占比", "Interest Share"), pct((interest / Math.max(total, 1)) * 100)]
      ],
      note,
      charts: [
        { title: tPair("累计还款与利息走势", "Cumulative repayment vs. interest"), desc: tPair("长期贷款应同时衡量月供与全周期利息成本。", "Evaluate total lifetime borrowing cost alongside monthly affordability."), legends: [tPair("累计还款", "Cumulative repayment"), tPair("累计利息", "Cumulative interest")], series: [createSeries(total, values.years), createSeries(interest, values.years)] }
      ],
      insights: createSimpleInsights("对比不同利率或贷款期限下的总利息差额。", "Compare total interest differences across terms and rates.", "本金、利率或期限变动时可实时重算现金流压力。", "Test how rate or term shifts alter monthly cash-flow pressure."),
      table: {
        title: tPair("核心还款指标拆解", "Core amortization summary"),
        desc: tPair("汇总月供、利息总额与本息合计。", "Monthly payment, total interest, and total repayment at a glance."),
        headers: [tPair("指标", "Metric"), tPair("结果", "Amount"), tPair("决策意义", "Decision Role")],
        rows: [
          [tPair("月供", "Monthly Payment"), money(payment), tPair("决定每月固定现金流占用", "Monthly cash-flow commitment")],
          [tPair("总利息", "Total Interest"), money(interest), tPair("衡量资金使用总成本", "Lifetime cost of borrowing")],
          [tPair("本息合计", "Total Repayment"), money(total), tPair("贷款全周期总支出", "Full principal + interest outflow")]
        ]
      },
      article: createSimpleArticle("如何评估住房贷款方案", "How to evaluate housing loan terms", "住房贷款往往是家庭周期最长的负债，拆开对比月供压力与总利息占比能帮助找到更稳健的期限组合。", "A mortgage is typically a household's longest financial commitment; separating monthly payment pressure from lifetime interest clarifies term trade-offs.", ["确认月供占税后收入比例在舒适区间。", "对比不同年限下的总利息差额。", "预留至少 6 个月应急备用金。"], ["Keep monthly payments comfortably within net income.", "Compare total interest across 15-, 20-, and 30-year terms.", "Maintain a 6-month emergency reserve after closing."], "贷款年限越短越划算吗？", "Is a shorter mortgage term always better?", "年限短能显著减少总利息，但月供更高，需确保不影响家庭日常流动性。", "Shorter terms cut total interest sharply, provided the higher monthly payment leaves adequate cash-flow buffer.")
    };
  }

  function createChart(seriesA, seriesB, opts) {
    return {
      title: tPair(opts.titleZh, opts.titleEn),
      desc: tPair(opts.descZh, opts.descEn),
      legends: [tPair(opts.legendAZh, opts.legendAEn), tPair(opts.legendBZh, opts.legendBEn)],
      series: [seriesA, seriesB],
      valueType: opts.valueType || "currency",
      mode: opts.mode,
      labels: opts.labels || createLabels(Math.max(seriesA.length, seriesB.length)),
      tooltipLabel: opts.tooltipLabel || "",
      totalLabel: opts.totalLabel || "",
    };
  }

  function twoSeriesFromValue(valueA, valueB, years, mode) {
    const length = clampYears(years);
    return createChart(
      createSeries(valueA, length),
      createSeries(valueB, length),
      mode
    );
  }

  function periodicFutureValue(startingBalance, contributionPerPeriod, annualRatePercent, years, periodsPerYear) {
    const periodicRate = annualRatePercent / 100 / periodsPerYear;
    const totalPeriods = Math.max(Math.round(years * periodsPerYear), 0);
    const grownStarting = startingBalance * (1 + periodicRate) ** totalPeriods;
    const grownContribution = periodicRate === 0
      ? contributionPerPeriod * totalPeriods
      : contributionPerPeriod * (((1 + periodicRate) ** totalPeriods - 1) / periodicRate) * (1 + periodicRate);
    return grownStarting + grownContribution;
  }

  function monthlyPayment(principal, annualRate, years) {
    const r = annualRate / 100 / 12;
    const n = years * 12;
    if (n <= 0) return 0;
    if (r === 0) return principal / n;
    return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  }

  function isoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function todayIso() {
    return "2026-07-01";
  }

  function addDays(dateString, days) {
    const d = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    d.setDate(d.getDate() + days);
    return d;
  }

  function daysBetween(startDate, endDate) {
    const s = new Date(`${startDate}T00:00:00`);
    const e = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    return Math.round((e - s) / 86400000);
  }

  function pluralize(value, zhUnit, enSingular, enPlural) {
    return isZh() ? `${value}${zhUnit}` : `${value} ${value === 1 ? enSingular : enPlural}`;
  }

  function currentTaxSettings() {
    if (isZh() || region().currency === "CNY") {
      return {
        standardDeduction: 5000,
        note: tPair("按中国大陆综合所得月度免征额（5,000 元）与累进税率表估算。", "Modeled with China monthly standard threshold and progressive brackets.")
      };
    }
    return {
      standardDeduction: 1250,
      note: tPair("按美式月度标准抵扣额与联邦渐进税档做税后实发参考。", "Illustrative US scenario with a $1,250 monthly deduction and simplified rates. Check current IRS guidance before filing.")
    };
  }

  function createSimpleInsights(firstZh, firstEn, secondZh, secondEn) {
    return [
      [tPair("核心适用场景", "Primary decision use"), tPair(firstZh, firstEn)],
      [tPair("关键敏感变量", "Key sensitivity driver"), tPair(secondZh, secondEn)],
    ];
  }

  const simpleInsights = createSimpleInsights;

  function createSimpleArticle(titleZh, titleEn, pZh, pEn, listZh, listEn, faqQZh, faqQEn, faqAZh, faqAEn) {
    return {
      blocks: [
        {
          title: tPair(titleZh, titleEn),
          paragraphs: [tPair(pZh, pEn)],
        },
        {
          title: tPair("测算核对步骤", "Step-by-step verification checklist"),
          list: (isZh() ? listZh : listEn) || [],
        },
      ],
      faq: faqQZh ? [[tPair(faqQZh, faqQEn), tPair(faqAZh, faqAEn)]] : [],
    };
  }

  const createSimpleInfoSection = createSimpleArticle;

  function createSeoConfig(nameZh, nameEn, categoryZh, categoryEn, subtitleZh, subtitleEn, extraZh, extraEn) {
    return {
      name: { zh: nameZh, en: nameEn },
      category: { zh: categoryZh, en: categoryEn },
      subtitle: { zh: subtitleZh, en: subtitleEn },
      metaDescription: {
        zh: `${nameZh}：${subtitleZh} 提供实时公式推导、参数敏感度对比表与常见问题解答。`,
        en: `${nameEn}: ${subtitleEn} Includes transparent formulas, sensitivity comparison tables, and scenario breakdowns.`,
      },
      seoKeywords: {
        zh: [nameZh, `${nameZh}公式`, ...(extraZh || [])],
        en: [nameEn, `${nameEn} formula`, ...(extraEn || [])],
      },
    };
  }

  function financeResult(config, values, output) {
    const years = clampYears(values.years || values.periods || 10);
    return {
      kpis: output.kpis,
      note: output.note,
      charts: output.charts || [
        twoSeriesFromValue(output.chartA || 0, output.chartB || 0, years, {
          titleZh: "规模与基准对比曲线",
          titleEn: "Projected outcome vs. baseline",
          descZh: "直观查看目标数值与投入成本在周期内的拉开幅度。",
          descEn: "Compare total projected value against baseline cost or contributions across the horizon.",
          legendAZh: "测算结果",
          legendAEn: "Projected outcome",
          legendBZh: "基准成本",
          legendBEn: "Baseline input",
        }),
      ],
      insights: output.insights,
      table: output.table,
      article: output.article,
    };
  }

  const FORMULA_NOTES = {
  "loan": {
    "en": "M = P × [r(1 + r)^n] / [(1 + r)^n − 1], where P = loan principal, r = monthly interest rate (APR ÷ 12), and n = total monthly payments.",
    "zh": "等额本息月供公式：M = P × [r(1 + r)^n] / [(1 + r)^n − 1]，其中 P 为贷款本金，r 为月利率（年利率 ÷ 12），n 为总还款期数（年数 × 12）。"
  },
  "prepayment": {
    "en": "After a lump sum, balance B = max(remaining principal − extra payment, 0). Recast payment = PMT(B, i, n). Interest saved on recast = (old payment − recast payment) × n − principal prepaid. Keeping payment M gives ceil(log(M / (M − B × i)) / log(1 + i)) months, or ceil(B / M) at zero interest.",
    "zh": "一次性提前还款后的本金 B = max(剩余本金 − 提前还款额, 0)。原期限 n 不变时，新月供 = PMT(B, 月利率 i, n)，省息 = (原月供 − 新月供) × n − 实际提前归还本金。保持月供 M 时，剩余期数 = 向上取整[log(M / (M − B × i)) / log(1 + i)]，零利率时对 B / M 向上取整。"
  },
  "mortgage-affordability": {
    "en": "Max Housing Payment = (Gross Monthly Income × Target DTI%) − Existing Monthly Debt; Max Loan = PMT × [(1 + r)^n − 1] / [r(1 + r)^n].",
    "zh": "最高可承受月供 = 月税前收入 × 目标 DTI 上限 − 现有月债务支出；再按房贷利率与年限反推最大贷款本金及加上首付后的总房价。"
  },
  "rent-vs-buy": {
    "en": "Cash outflow = down payment + fixed monthly payment × min(months, 360). Equity = projected home value − remaining loan balance. Break-even monthly rent = (cash outflow − equity) ÷ months. Excludes taxes, transaction costs, maintenance and investment returns.",
    "zh": "买房总支出 = 首付 + 固定月供 × min(持有月数, 360)。期末房屋净值 = 预计房价 − 剩余本金。持有期平衡月租 = (买房总支出 − 期末房屋净值) ÷ 持有月数。未计税费、交易成本、维护费及资金机会成本。"
  },
  "down-payment": {
    "en": "Down payment = price × down payment rate. Principal = price − down payment. Loan-to-value (LTV) = principal ÷ price. Payment uses the fixed-rate amortization formula.",
    "zh": "首付金额 = 房屋总价 × 首付比例。贷款本金 = 房屋总价 − 首付金额。贷款成数（LTV）= 贷款本金 ÷ 房屋总价。月供按等额本息公式计算。"
  },
  "mortgage-amortized": {
    "en": "Fixed Monthly Payment M = P × [r(1 + r)^n] / [(1 + r)^n − 1]; early payments carry a higher interest share while principal repayment accelerates later.",
    "zh": "等额本息：每月还款额固定 M = P × [r(1 + r)^n] / [(1 + r)^n − 1]，前期利息占比较高，后期本金归还逐月加速。"
  },
  "mortgage-principal": {
    "en": "Month-k Payment = (P / n) + [P − (k − 1)(P / n)] × r; fixed principal slice each month with linearly declining interest.",
    "zh": "等额本金：第 k 月月供 = (P / n) + [P − (k − 1)(P / n)] × r，每月归还固定本金，利息随剩余本金线性递减。"
  },
  "mortgage-rate-change": {
    "en": "ΔPMT = PMT(P, r_new, n) − PMT(P, r_old, n); Lifetime Interest Impact = ΔPMT × n.",
    "zh": "月供差额 ΔM = 新利率月供 − 原利率月供；剩余期限总利息变动 = ΔM × 剩余还款总月数。"
  },
  "combination-loan": {
    "en": "Total Payment = PMT(P_1, r_1, n) + PMT(P_2, r_2, n), summing both loan tranches across the shared term.",
    "zh": "组合贷总月供 = 贷款子项 A 月供 + 贷款子项 B 月供，分别按各自本金与年利率独立摊销后合并现金流。"
  },
  "sip-compound": {
    "en": "FV = P_0(1 + r/m)^(mt) + PMT × [((1 + r/m)^(mt) − 1) / (r/m)] × (1 + r/m), compounding m periods per year over t years.",
    "zh": "定投复利终值：FV = P_0(1 + r/m)^(mt) + PMT × [((1 + r/m)^(mt) − 1) / (r/m)] × (1 + r/m)，综合起始本金与每期定投的复利增长。"
  },
  "401k": {
    "en": "Total Monthly Contribution = Employee Deferral × (1 + Employer Match %); compounded monthly at expected annual return r.",
    "zh": "每月入账总额 = 个人月供款 + 个人月供款 × 雇主匹配比例，连同起始账户余额按预期年化回报率按月复利累积。"
  },
  "roth-ira": {
    "en": "FV = B_0(1 + r)^t + C_annual × [((1 + r)^t − 1) / r] × (1 + r); qualified retirement withdrawals of tax-free gain incur $0 federal tax.",
    "zh": "税后供款复利终值：FV = B_0(1 + r)^t + 年度供款 × [((1 + r)^t − 1) / r] × (1 + r)，符合条件的退休提取无需就增值部分再缴所得税。"
  },
  "fire-retirement": {
    "en": "FIRE Target Number = Annual Retirement Spending ÷ Safe Withdrawal Rate (e.g., 4% rule = 25× annual expenses).",
    "zh": "FIRE 目标资产 = 预计年支出 ÷ 安全提领率（如 4% 法则对应年支出的 25 倍），再按当前净资产、年储蓄额与投资回报率反推达标年限。"
  },
  "retirement": {
    "en": "Inflation-Adjusted Retirement Need = Current Expense × (1 + i)^(Years to Retire), discounted across retirement drawdown years.",
    "zh": "通胀调整后退休首年支出 = 当前支出 × (1 + 通胀率)^距退休年数，结合退休期实际回报率测算所需养老金总池与当前储蓄缺口。"
  },
  "etf-return": {
    "en": "Net Annual Return = Gross Expected Return − Annual Expense Ratio; compounded across lump-sum and monthly additions.",
    "zh": "扣除管理费后净年化回报率 = 预期毛年化收益率 − 基金费率（Expense Ratio），按月复利测算费率损耗对长期终值的影响。"
  },
  "dividend-reinvestment": {
    "en": "DRIP Share Accumulation: Annual Dividends = Shares_t × Price_t × Yield%, reinvested into ΔShares = Dividends ÷ Price_t.",
    "zh": "DRIP 分红再投资：每年现金分红自动按当期股价折算为新增股数，实现“股数增长 × 股价增长”的双重叠加复利。"
  },
  "dividend-yield": {
    "en": "Dividend Yield (%) = (Annual Dividend Per Share ÷ Current Share Price) × 100; Annual Income = Annual Dividend × Shares.",
    "zh": "股息收益率 (%) = (每股年度分红 ÷ 当前买入股价) × 100%；年度分红现金流 = 每股年股息 × 持股数量。"
  },
  "cagr": {
    "en": "CAGR = (Ending Value ÷ Beginning Value)^(1 / n) − 1, measuring the smoothed annualized compound return over n years.",
    "zh": "年复合增长率公式：CAGR = (期末价值 ÷ 期初价值)^(1 / 年数 n) − 1，衡量跨多年周期的平滑年化复利增速。"
  },
  "irr": {
    "en": "IRR solves ∑ [CF_t / (1 + IRR)^t] = 0 for t = 0…N, representing the discount rate where Net Present Value (NPV) equals zero.",
    "zh": "内部收益率 IRR 满足净现值方程 ∑ [CF_t / (1 + IRR)^t] = 0，即令项目期初投入与各期现金回流现值之和恰好归零的折现率。"
  },
  "xirr": {
    "en": "XIRR solves ∑ [CF_i / (1 + XIRR)^((d_i − d_0) / 365)] = 0 using exact calendar day intervals between irregular cash flows.",
    "zh": "非规则现金流年化收益率 XIRR 按每笔现金流距起始日的真实日历天数 (d_i − d_0)/365 折现求解 NPV = 0。"
  },
  "inflation": {
    "en": "Future Cost Equivalent = Amount × (1 + i)^n; Real Purchasing Power Today = Amount ÷ (1 + i)^n.",
    "zh": "未来同购买力所需金额 = 当前金额 × (1 + 通胀率)^n；当前金额在 n 年后的实际购买力折现 = 当前金额 ÷ (1 + 通胀率)^n。"
  },
  "credit-card-minimum": {
    "en": "For opening balance B, interest I = B × APR ÷ 12 and payment = min(B + I, max(B × minimum rate, 10)). Repeat B ← B + I − payment until paid. A payment no larger than interest cannot clear the balance. Projections stop at 1,200 months.",
    "zh": "期初余额 B，当月利息 I = B × 年利率 ÷ 12，还款额 = min(B + I, max(B × 最低还款比例, 10 元))。逐月以 B + I − 还款额更新余额，直至还清。还款不超过利息时无法还清，模拟上限为 1200 个月。"
  },
  "credit-card-interest": {
    "en": "Monthly periodic rate = APR ÷ 12. First-month interest = Balance × APR ÷ 12. Daily periodic rate = APR ÷ 365. For a constant balance without daily compounding, 30-day interest = Balance × (APR ÷ 365) × 30 days. With no payments or purchases, monthly compounding gives B₀ × [(1 + APR ÷ 12)^m − 1] in total interest.",
    "zh": "月利率 = 年利率 ÷ 12，首月利息 = 欠款 × 年利率 ÷ 12。日利率 = 年利率 ÷ 365，余额不变且不按日复利时，30 天利息 = 欠款 × (年利率 ÷ 365) × 30。无还款、无新增消费时，按月复利累计利息 = 初始欠款 × [(1 + 年利率 ÷ 12)^月数 − 1]。"
  },
  "credit-card-installment": {
    "en": "Monthly payment = principal ÷ months + principal × monthly fee rate. Total fees = principal × monthly fee rate × months + upfront fee. Cost ratio = total fees ÷ principal, without annualizing.",
    "zh": "每期应还 = 分期本金 ÷ 期数 + 分期本金 × 月手续费率。总手续费 = 分期本金 × 月手续费率 × 期数 + 一次性费用。成本占比 = 总手续费 ÷ 本金，未做年化折算。"
  },
  "debt-ratio": {
    "en": "DTI (%) = (Total Monthly Debt Obligations ÷ Gross Monthly Income) × 100. Most mortgage lenders prefer DTI ≤ 36%–43%.",
    "zh": "债务收入比 DTI (%) = (每月总刚性还债支出 ÷ 税前月总收入) × 100%，一般房贷与个人信贷健康安全线建议控制在 36% 以内。"
  },
  "emergency-fund": {
    "en": "Target Reserve = Monthly Essential Expenses × Target Runway Months; Months to Goal = max(Target − Current Reserve, 0) ÷ Monthly Savings.",
    "zh": "目标应急储备金 = 每月刚性生活支出 × 安全覆盖月数（通常 3～6 个月）；达标所需月数 = 储备缺口 ÷ 每月专门储蓄额。"
  },
  "monthly-budget": {
    "en": "Net Monthly Surplus = Monthly Take-Home Income − (Housing + Food + Transport + Other); Savings Rate = Surplus ÷ Income × 100%.",
    "zh": "月度净结余 = 月收入 −（住房 + 餐饮 + 交通 + 其他支出）；月储蓄率 = 月度净结余 ÷ 月收入 × 100%。"
  },
  "net-worth": {
    "en": "Net Worth = Total Assets (Cash + Investments + Real Estate + Other) − Total Liabilities; Debt-to-Asset Ratio = Liabilities ÷ Assets.",
    "zh": "个人净资产 = 总资产（现金 + 投资组合 + 房产市值 + 其他资产）− 总负债；资产负债率 = 总负债 ÷ 总资产 × 100%。"
  },
  "savings-goal": {
    "en": "Let i = annual rate ÷ 12 and n = months. Gap = max(target − current savings × (1 + i)^n, 0). Monthly deposit at the start of each month = gap × i ÷ [((1 + i)^n − 1) × (1 + i)], or gap ÷ n at zero interest.",
    "zh": "设月利率 i = 年利率 ÷ 12，期数为 n 个月。缺口 = max(目标金额 − 现有储蓄 × (1 + i)^n, 0)。月初存款额 = 缺口 × i ÷ [((1 + i)^n − 1) × (1 + i)]，零利率时为缺口 ÷ n。"
  },
  "paycheck": {
    "en": "Monthly Gross = Hourly Rate × Hours/Week × Weeks/Month; Net Pay = Monthly Gross × (1 − Effective Tax & Withholding %).",
    "zh": "月税前工资 = 时薪 × 每周工时 × 每月折算周数（4.33 周）；预估月到手 = 月税前工资 × (1 − 综合预扣税费率)。"
  },
  "income-tax": {
    "en": "Annual taxable pay A = 12 × max(monthly pay − pre-tax deductions − 1,250, 0). Monthly tax = max(A × illustrative rate − offset, 0) ÷ 12. The example bands are for comparisons only and do not reproduce IRS withholding tables.",
    "zh": "年应纳税所得额 A = 12 × max(月薪 − 社保等扣款 − 专项附加扣除 − 5000, 0)。月均税额 = max(A × 对应税率 − 速算扣除数, 0) ÷ 12。按全年收入稳定估算，实际各月预扣金额可能不同。"
  },
  "profit-margin": {
    "en": "Net Profit = Revenue − Total Cost; Profit Margin (%) = (Profit ÷ Revenue) × 100; Markup (%) = (Profit ÷ Total Cost) × 100.",
    "zh": "净利润 = 营业收入 − 总成本；销售利润率 (%) = (利润 ÷ 营业收入) × 100%；成本加价率 (%) = (利润 ÷ 总成本) × 100%。"
  },
  "gross-margin": {
    "en": "Gross Profit = Selling Price − COGS; Gross Margin (%) = [(Selling Price − COGS) ÷ Selling Price] × 100.",
    "zh": "单品毛利 = 销售价格 − 直接产品成本（COGS）；毛利率 (%) = (毛利 ÷ 销售价格) × 100%。"
  },
  "sales-tax": {
    "en": "Sales Tax = Pre-Tax Price × (Tax Rate ÷ 100); Out-the-Door Total = Pre-Tax Price + Sales Tax.",
    "zh": "销售税额 = 税前标价 × 销售税率；含税实付总价 = 税前标价 + 销售税额。"
  },
  "vat": {
    "en": "Add VAT: Gross = Net × (1 + r). Remove VAT from tax-inclusive price: Net = Gross ÷ (1 + r), VAT = Gross − Net.",
    "zh": "不含税加增值税：含税价 = 不含税价 × (1 + 税率)；含税价反推不含税：不含税价 = 含税价 ÷ (1 + 税率)，税额 = 含税价 − 不含税价。"
  },
  "exchange-rate": {
    "en": "Converted Target Currency = Source Amount × Effective FX Rate; accounts for unit conversion at the quoted cross-currency rate.",
    "zh": "目标币种换算金额 = 原币种金额 × 实际结算汇率。"
  }
};

  const CATALOG_GROUPS = [
    {
      id: "mortgage",
      zh: "房贷与置业决策",
      en: "Mortgage & Real Estate",
      titleZh: "房贷摊销、提前还款与租买盈亏决策",
      titleEn: "Mortgage Amortization, Prepayment & Home Buying",
      descZh: "买房签约或提前还贷前，把月供压力、总利息、利率变动与租买平衡点一次算透。",
      descEn: "Model monthly payments, lifetime interest, early payoff savings, and rent-vs-buy break-even points.",
      slugs: [
        "loan", "prepayment", "mortgage-affordability", "rent-vs-buy", "down-payment",
        "mortgage-amortized", "mortgage-principal", "mortgage-rate-change", "combination-loan"
      ]
    },
    {
      id: "investing",
      zh: "复利投资与退休规划",
      en: "Investing & Retirement",
      titleZh: "长期复利、401(k) / Roth IRA 与 FIRE 退休测算",
      titleEn: "Compound Growth, 401(k), Roth IRA & FIRE Planning",
      descZh: "量化定投复利、雇主匹配、分红再投资、基金费率损耗以及通胀对未来购买力的侵蚀。",
      descEn: "Project compound growth, employer match, DRIP dividends, ETF fee drag, IRR/XIRR, and real purchasing power.",
      slugs: [
        "sip-compound", "401k", "roth-ira", "fire-retirement", "retirement",
        "etf-return", "dividend-reinvestment", "dividend-yield", "cagr", "irr", "xirr", "inflation"
      ]
    },
    {
      id: "cashflow",
      zh: "信用卡债务与家庭现金流",
      en: "Credit, Debt & Cash Flow",
      titleZh: "信用卡利息排雷、债务收入比与安全垫管理",
      titleEn: "Credit Card Payoff, DTI Ratio & Cash-Flow Buffers",
      descZh: "看清最低还款与账单分期的真实年化代价，守住紧急备用金、储蓄率与个人净资产底盘。",
      descEn: "Expose minimum-payment payoff traps, revolving APR costs, DTI thresholds, emergency runway, and net worth.",
      slugs: [
        "credit-card-minimum", "credit-card-interest", "credit-card-installment", "debt-ratio",
        "emergency-fund", "monthly-budget", "net-worth", "savings-goal"
      ]
    },
    {
      id: "business",
      zh: "薪资税务与商业利润核算",
      en: "Paycheck, Tax & Business Margin",
      titleZh: "税后到手工资、毛利净利率与跨境汇率换算",
      titleEn: "Take-Home Paycheck, Profit Margin, Tax & FX",
      descZh: "服务求职谈薪、电商定价与跨境结算，精准拆分税前税后差额、毛利率、加价率与销售税。",
      descEn: "Calculate net paychecks, gross vs. net profit margins, sales tax, VAT splits, and currency conversions.",
      slugs: [
        "paycheck", "income-tax", "profit-margin", "gross-margin", "sales-tax", "vat", "exchange-rate"
      ]
    }
  ];

  const calculatorConfigs = {
  "loan": {
    name: { zh: "贷款计算器", en: "Loan Calculator" },
    category: { zh: "贷款 / 房贷 / 车贷", en: "Loans / Mortgage / Auto" },
    subtitle: {
      zh: "输入本金、利率与期限，马上看清月供压力、总利息成本和总还款规模。",
      en: "Enter amount, rate, and term to reveal payment pressure, total interest, and total repayment instantly.",
    },
    quick: {
      zh: ["适合房贷、车贷、消费贷", "支持地区币种自动切换", "提供结果拆解、趋势图和 FAQ"],
      en: ["Useful for mortgage, auto, and consumer loans", "Currency adapts to detected region", "Includes breakdowns, trend charts, and FAQs"],
    },
    features: [
      { id: "principal", type: "number", label: { zh: "贷款本金", en: "Loan Amount" }, default: () => region().currency === "CNY" ? 1000000 : 250000 },
      { id: "annual-rate", type: "number", step: "0.01", label: { zh: "年利率 (%)", en: "Annual Rate (%)" }, default: () => 3.35 },
      { id: "years", type: "number", label: { zh: "贷款年限", en: "Loan Term (Years)" }, default: () => 30 },
    ],
    compute(values) {
      const payment = monthlyPayment(values.principal, values["annual-rate"], values.years);
      const total = payment * values.years * 12;
      const interest = total - values.principal;
      return {
        kpis: [
          [tPair("月供", "Monthly Payment"), money(payment)],
          [tPair("总利息", "Total Interest"), money(interest)],
          [tPair("总还款（含本金+利息）", "Total Repayment (Principal + Interest)"), money(total)],
          [tPair("利息占比", "Interest Share"), pct((interest / total) * 100)],
        ],
        note: tPair("贷款不是看能不能贷下来，而是先看每个月要不要扛得住。", "A good loan decision starts with monthly affordability, not just approval."),
        charts: [
          { title: tPair("贷款余额与累计还款走势", "Balance vs. cumulative repayment"), desc: tPair("帮助你看清长期现金流占用。", "See how the long-term cash burden evolves."), legends: [tPair("累计还款", "Cumulative repayment"), tPair("剩余本金", "Remaining principal")], series: [createSeries(total, values.years), createSeries(values.principal, values.years, 0.92)] },
          { title: tPair("月供压力视角", "Monthly payment pressure"), desc: tPair("适合和收入、租金或家庭支出做对比。", "Useful when comparing against income, rent, or household spending."), legends: [tPair("月供成本", "Monthly payment"), tPair("理想收入线", "Suggested income line")], series: [createSeries(payment * 12, values.years), createSeries(payment * 36, values.years)] },
        ],
        insights: [
          [tPair("什么时候适合用它", "When it is useful"), tPair("准备买房、买车，或者比较不同银行方案时，先把月供差额看明白。", "Use it when comparing lenders, home-buying scenarios, or vehicle financing options.")],
          [tPair("最关键的判断点", "Most important decision point"), tPair("同样的本金下，利率和年限都会显著放大利息总额。", "For the same principal, both rate and term amplify total interest materially.")],
        ],
        table: {
          title: tPair("不同年限下的月供对比", "Payment comparison by loan term"),
          desc: tPair("如果本金和利率不变，期限变化会如何影响结果。", "How term length changes the result when principal and rate stay constant."),
          headers: [tPair("期限", "Term"), tPair("月供", "Monthly Payment"), tPair("总利息", "Total Interest")],
          rows: [10, 20, 30].map((year) => {
            const p = monthlyPayment(values.principal, values["annual-rate"], year);
            return [`${year}${tPair("年", " years")}`, money(p), money(p * year * 12 - values.principal)];
          }),
        },
        article: {
          blocks: [
            { title: tPair("为什么贷款计算器值得先算一次", "Why a loan calculator is worth using first"), paragraphs: [tPair("很多人决定贷款时，只关心能不能批下来，却忽略了之后 10 年、20 年甚至 30 年的月供压力。贷款计算器的价值，在于把未来长期现金流一次性摆到眼前。", "Many borrowers focus on approval first and underestimate the monthly pressure that lasts for years. A loan calculator makes that long-term commitment visible immediately."), tPair(`在 ${region().countryName} 这样的市场里，币种、收入结构和贷款习惯会有差异，但一个原则是通用的：先算清楚，再签字。`, `In markets such as ${region().countryName}, borrowing habits and currencies vary, but one rule stays universal: calculate first, sign later.`)] },
            { title: tPair("结果应该怎么看", "How to interpret the result"), list: [tPair("先看月供是否在可承受范围。", "Check whether the monthly payment is realistically affordable."), tPair("再看总利息，判断长期成本是否偏高。", "Then compare total interest to judge the long-term cost."), tPair("最后和收入、储蓄目标、应急金一起综合判断。", "Finally compare it against income, savings goals, and your emergency reserve.") ] },
          ],
          faq: [
            [tPair("贷款期限越长越好吗？", "Is a longer loan term always better?"), tPair("期限更长会降低月供，但通常会提高总利息。最优解不是越长越好，而是现金流压力和总成本之间的平衡。", "A longer term lowers the monthly payment but usually increases total interest. The best answer is a balance between monthly flexibility and lifetime cost.")],
            [tPair("应该优先比利率还是比月供？", "Should I compare interest rate or monthly payment first?"), tPair("两者都要看。月供决定你每个月能否轻松生活，利率决定你为这笔钱付出的长期成本。", "Both matter. Monthly payment affects everyday affordability, while the rate defines the long-run cost of money.")],
          ],
        },
      };
    },
  },
  "prepayment": {
  name: { zh: "提前还款房贷计算器", en: "Mortgage Prepayment Calculator" },
  category: { zh: "房贷优化", en: "Mortgage Optimization" },
  subtitle: { zh: "比较提前还款后是降低月供更划算，还是保持月供缩短年限更有效。", en: "Compare whether prepaying should reduce the monthly bill or shorten the loan term instead." },
  quick: { zh: ["对比两种提前还款策略", "适合存量房贷用户", "看清节省的利息空间"], en: ["Compare two prepayment strategies", "Useful for existing mortgage holders", "Reveal potential interest savings"] },
  features: [
    { id: "remaining-balance", type: "number", label: { zh: "剩余贷款本金", en: "Remaining Principal" }, default: () => 900000 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "剩余贷款年利率 (%)", en: "Annual Rate (%)" }, default: () => 4.1 },
    { id: "remaining-years", type: "number", label: { zh: "剩余年限", en: "Remaining Years" }, default: () => 25 },
    { id: "prepay-amount", type: "number", label: { zh: "提前还款金额", en: "Prepayment Amount" }, default: () => 100000 },
    { id: "extra-monthly", type: "number", label: { zh: "每月额外多还", en: "Extra Monthly Payment" }, default: () => 0 },
  ],
  compute(values) {
    const original = monthlyPayment(values["remaining-balance"], values["annual-rate"], values["remaining-years"]);
    const newBalance = Math.max(values["remaining-balance"] - values["prepay-amount"], 0);
    const reduced = monthlyPayment(newBalance, values["annual-rate"], values["remaining-years"]);
    const extraMonthly = Math.max(values["extra-monthly"] || 0, 0);
    const r = values["annual-rate"] / 100 / 12;
    const totalOrigMonths = Math.max(Math.round(values["remaining-years"] * 12), 1);

    let months = 0;
    let interestSaved = 0;
    if (extraMonthly > 0) {
      let bal = newBalance;
      let accelInterest = 0;
      const targetPay = original + extraMonthly;
      while (bal > 0.005 && months < 1200) {
        const mInt = bal * r;
        if (targetPay <= mInt) {
          months = totalOrigMonths;
          break;
        }
        accelInterest += mInt;
        const pay = Math.min(bal + mInt, targetPay);
        bal = Math.max(bal + mInt - pay, 0);
        months += 1;
      }
      const baselineInterest = Math.max(original * totalOrigMonths - values["remaining-balance"], 0);
      interestSaved = Math.max(baselineInterest - accelInterest, 0);
    } else {
      const termBase = original - newBalance * r;
      months = newBalance <= 0 ? 0 : r === 0 ? Math.ceil(newBalance / original) : termBase <= 0 ? 0 : Math.ceil(Math.log(original / termBase) / Math.log(1 + r));
      const savedPerMonth = original - reduced;
      interestSaved = savedPerMonth * values["remaining-years"] * 12 - (values["remaining-balance"] - newBalance);
    }
    const savedPerMonth = original - reduced;
    const kpis = extraMonthly > 0
      ? [
          [tPair("原月供", "Original Payment"), money(original)],
          [tPair("加速后月供", "Accelerated Payment"), money(original + extraMonthly)],
          [tPair("缩短后结清期数", "Accelerated Payoff"), `${months}${tPair("月", " months")}`],
          [tPair("提前结清月数", "Months Saved"), `${Math.max(totalOrigMonths - months, 0)}${tPair("月", " months")}`],
          [tPair("累计节省总利息", "Total Interest Saved"), money(interestSaved)],
        ]
      : [
          [tPair("原月供", "Original Payment"), money(original)],
          [tPair("减少月供后", "New Lower Payment"), money(reduced)],
          [tPair("保持月供剩余期数", "Months if Payment Unchanged"), `${months}${tPair("月", " months")}`],
          [tPair("每月减少支出", "Monthly Relief"), money(savedPerMonth)],
          [tPair("减少月供方案省息", "Interest Saved on Recast"), money(interestSaved)],
        ];
    return {
      kpis,
      note: tPair("提前还款不是只看能不能省钱，还要看你更需要现金流弹性还是更快无债一身轻。", "Prepayment is not just about saving money. It is also about whether you value lower monthly pressure or faster debt freedom."),
      charts: [
        { title: tPair("两种策略对比", "Two prepayment strategies"), desc: tPair("一张图看清减少月供与缩短期限的差异。", "A single chart makes the two strategies easy to compare."), legends: [tPair("降低月供", "Lower payment"), tPair("缩短期限", "Shorter term")], series: [createSeries(reduced * values["remaining-years"] * 12, values["remaining-years"]), createSeries(original * months, values["remaining-years"])] },
      ],
      insights: [[tPair("Feature", "Feature"), tPair("同时输出降低月供方案和缩短期限方案，让用户不需要自己换算。", "Outputs both a lower-payment option and a shorter-term option so the user does not have to do manual comparison.")], [tPair("Benefit", "Benefit"), tPair("用户更容易结合家庭支出和未来计划，选择更适合自己的提前还款策略。", "Users can choose a strategy that fits household cash flow and future plans much more easily.")]],
      table: { title: tPair("提前还款结果速览", "Prepayment overview"), desc: tPair("先看最核心的决策信息。", "Start with the information that matters most."), headers: [tPair("方案", "Option"), tPair("结果", "Outcome"), tPair("更适合谁", "Best for")], rows: [[tPair("降低月供", "Lower payment"), money(reduced), tPair("更看重每月现金流的人", "People who value monthly cash flexibility")], [tPair("缩短期限", "Shorter term"), `${months}${tPair("月", " months")}`, tPair("更想尽快还清的人", "People who want faster debt payoff")]] },
      article: { blocks: [{ title: tPair("提前还款时最容易犯的错", "The most common prepayment mistake"), paragraphs: [tPair("很多人只看到“能省利息”，却没有比较两种提前还款方式的差异。事实上，减少月供和缩短期限对应的是两种完全不同的家庭财务策略。", "Many people focus only on interest savings and fail to compare the two different prepayment paths. Lowering the payment and shortening the term support very different household strategies.")] }], faq: [[tPair("什么人更适合降低月供？", "Who should reduce the payment?"), tPair("收入不稳定、准备生育、换工作或现金流压力较大的人，更适合优先降低月供。", "People with unstable income, upcoming life changes, or tighter cash flow may benefit more from reducing the monthly payment.")]] },
    };
  },
},
  "mortgage-affordability": {
    ...createSeoConfig("购房承受力计算器", "Mortgage Affordability Calculator", "贷款 / 房产", "Loans / Housing", "根据收入、现有债务、利率和首付估算大致可承受的房屋价格。", "Estimate an affordable home price from income, debt, rate, and down payment.", ["房贷承受力计算器"], ["mortgage affordability calculator", "how much house can I afford"]),
    quick: {
      zh: ["适合买房预算初筛", "先看能承受多少，再看要不要买", "适合英语国家房贷场景"],
      en: ["Great for a first home-budget screen", "Check affordability before commitment", "Built for mortgage planning in English-speaking markets"],
    },
    features: [
      { id: "monthly-income", type: "number", step: "0.01", label: { zh: "月收入", en: "Monthly Income" }, default: () => 8000 },
      { id: "other-debt", type: "number", step: "0.01", label: { zh: "其他月债务", en: "Other Monthly Debt" }, default: () => 500 },
      { id: "dti-limit", type: "number", step: "0.1", label: { zh: "目标债务收入比 (%)", en: "Target DTI (%)" }, default: () => 36 },
      { id: "annual-rate", type: "number", step: "0.01", label: { zh: "房贷利率 (%)", en: "Mortgage Rate (%)" }, default: () => 6.5 },
      { id: "years", type: "number", label: { zh: "贷款年限", en: "Mortgage Term (Years)" }, default: () => 30 },
      { id: "down-payment", type: "number", label: { zh: "首付金额", en: "Down Payment" }, default: () => 50000 },
    ],
    compute(values) {
      const maxDebt = values["monthly-income"] * values["dti-limit"] / 100;
      const maxMortgagePayment = Math.max(maxDebt - values["other-debt"], 0);
      const r = values["annual-rate"] / 100 / 12;
      const n = values.years * 12;
      const principal = r === 0 ? maxMortgagePayment * n : maxMortgagePayment * (((1 + r) ** n - 1) / (r * (1 + r) ** n));
      const homePrice = principal + values["down-payment"];
      return financeResult(this, values, {
        kpis: [
          [tPair("可承受月供", "Affordable Monthly Payment"), money(maxMortgagePayment)],
          [tPair("估算贷款额", "Estimated Loan Amount"), money(principal)],
          [tPair("估算房价", "Estimated Home Price"), money(homePrice)],
          [tPair("目标 DTI", "Target DTI"), pct(values["dti-limit"])],
        ],
        note: tPair("购房承受力页的关键，不是告诉你银行会批多少，而是让你先看到“对你来说舒服的月供”对应什么房价。", "An affordability page is less about what a bank might approve and more about what monthly payment feels realistic for you."),
        chartA: homePrice,
        chartB: principal,
        insights: simpleInsights("适合买房前先做预算边界判断。", "Useful for setting a realistic home-buying budget before house hunting.", "在利率波动期，1% 的房贷利率变化往往会让可承受总房价上下浮动约 9%–11%。", "When mortgage rates shift by 1%, maximum purchasing power at the same monthly payment typically moves by 9% to 11%."),
        table: {
          title: tPair("承受力拆解", "Affordability breakdown"),
          desc: tPair("收入、债务、贷款额和房价放一起更容易判断。", "Income, debt, loan amount, and home price are easier to judge side by side."),
          headers: [tPair("项目", "Item"), tPair("结果", "Result"), tPair("说明", "Meaning")],
          rows: [
            [tPair("最大月债务", "Max monthly debt"), money(maxDebt), tPair("按目标 DTI 计算", "Based on target DTI")],
            [tPair("可承受房贷月供", "Affordable mortgage payment"), money(maxMortgagePayment), tPair("扣除其他债务后", "After other debt payments")],
            [tPair("估算房价", "Estimated home price"), money(homePrice), tPair("含首付后推算", "Estimated after adding down payment")],
          ],
        },
        article: createSimpleInfoSection("如何用 DTI 债务收入比确定安全的买房预算上限", "Using debt-to-income (DTI) limits to set a safe home budget", "很多买房决定的问题，不是首付够不够，而是未来几年月供会不会持续压住生活质量。", "Many home-buying decisions are not really about the down payment alone, but whether the mortgage payment will compress quality of life for years.", ["先看收入和其他债务。", "再看可承受月供。", "最后估算对应房价。"], ["Check income and other debt first.", "Then see the affordable mortgage payment.", "Finally estimate the home price that matches it."], "银行审批额度就是我应该买的房价吗？", "Is the bank approval amount the home price I should target?", "不一定，审批额度和舒适承受力往往不是一回事。", "Not necessarily. Approval capacity and comfortable affordability are often very different."),
      });
    },
  },
  "rent-vs-buy": {
  name: { zh: "房租 vs 买房成本计算器", en: "Rent vs. Buy Calculator" },
  category: { zh: "贷款 / 房产", en: "Loans / Housing" },
  subtitle: { zh: "把首付、月供、租金和房价增长放到同一页，看清短中期到底租更灵活还是买更合适。", en: "Compare rent, down payment, mortgage cost, and home appreciation on one page." },
  quick: { zh: ["适合买房前做大方向判断", "同时看现金流与资产变化", "适合和伴侣一起讨论方案"], en: ["Useful before making a housing decision", "Balances cash flow and asset growth", "Good for side-by-side household discussion"] },
  features: [
    { id: "home-price", type: "number", label: { zh: "房屋总价", en: "Home Price" }, default: () => 2500000 },
    { id: "down-ratio", type: "number", step: "0.01", label: { zh: "首付比例 (%)", en: "Down Payment Ratio (%)" }, default: () => 30 },
    { id: "mortgage-rate", type: "number", step: "0.01", label: { zh: "房贷利率 (%)", en: "Mortgage Rate (%)" }, default: () => 3.55 },
    { id: "years", type: "number", label: { zh: "比较年限", en: "Comparison Years" }, default: () => 8 },
    { id: "monthly-rent", type: "number", label: { zh: "当前月租金", en: "Monthly Rent" }, default: () => 6500 },
    { id: "home-growth", type: "number", step: "0.01", label: { zh: "房价年增幅 (%)", en: "Home Appreciation (%)" }, default: () => 2 },
  ],
  compute(values) {
    const downPayment = values["home-price"] * values["down-ratio"] / 100;
    const loanAmount = values["home-price"] - downPayment;
    const mortgagePayment = monthlyPayment(loanAmount, values["mortgage-rate"], 30);
    const totalRent = values["monthly-rent"] * values.years * 12;
    const paidMonths = Math.min(values.years * 12, 360);
    const totalMortgagePaid = mortgagePayment * paidMonths;
    const totalBuyCashOutflow = totalMortgagePaid + downPayment;
    const homeValue = values["home-price"] * (1 + values["home-growth"] / 100) ** values.years;
    const rate = values["mortgage-rate"] / 1200;
    const remaining = rate === 0 ? loanAmount * (360 - paidMonths) / 360
      : mortgagePayment * (1 - (1 + rate) ** (paidMonths - 360)) / rate;
    const buyNetPosition = homeValue - remaining;
    const breakEvenRent = (totalBuyCashOutflow - buyNetPosition) / (values.years * 12);
    return {
      kpis: [[tPair("累计租房支出", "Total Rent Paid"), money(totalRent)], [tPair("买房总现金流（含首付）", "Total Buying Cash Outflow (Including Down Payment)"), money(totalBuyCashOutflow)], [tPair("累计月供支出（不含首付）", "Total Mortgage Payments (Excluding Down Payment)"), money(totalMortgagePaid)], [tPair("预计房屋价值", "Estimated Home Value"), money(homeValue)], [tPair("持有期平衡月租", "Break-Even Monthly Rent"), values.years > 0 ? money(breakEvenRent) : "—"]],
      note: tPair("页面现在同时给你两种买房口径：一是“累计月供支出（不含首付）”，二是“买房总现金流（含首付）”。这样你不用自己再把首付加回去。", "This page now shows both buying views: financed mortgage payments only, and total buying cash outflow including the down payment, so you do not have to add the down payment back manually."),
      charts: [
        { title: tPair("租房支出 vs 买房支出", "Rent spend vs. buying spend"), desc: tPair("比较同一段时间内两种路径的现金流占用。", "Compare the cash outflow of both choices over the same period."), legends: [tPair("租房", "Renting"), tPair("买房（含首付）", "Buying (including down payment)")], series: [createSeries(totalRent, values.years), createSeries(totalBuyCashOutflow, values.years)] },
        { title: tPair("资产沉淀变化", "Asset position path"), desc: tPair("看买房后可能形成的资产积累。", "See the potential asset accumulation created by home ownership."), legends: [tPair("房屋价值", "Home value"), tPair("净沉淀估算", "Estimated net position")], series: [createSeries(homeValue, values.years), createSeries(buyNetPosition, values.years)] },
      ],
      insights: createSimpleInsights("它能把“租更轻松”与“买更像长期资产”同时量化出来。", "It quantifies both the flexibility of renting and the asset-building angle of buying.", "买房前用户往往会反复改租金、首付和房价涨幅，是很典型的高留存工具。", "Before buying, users repeatedly change rent, down payment, and appreciation assumptions, which makes this a naturally sticky tool."),
      table: { title: tPair("两种路径速览", "Quick path comparison"), desc: tPair("把讨论里最常出现的关键数字直接列出来。", "Put the most discussed decision numbers into one table."), headers: [tPair("项目", "Item"), tPair("租房路径", "Renting"), tPair("买房路径", "Buying")], rows: [[tPair("月度压力", "Monthly pressure"), money(values["monthly-rent"]), money(mortgagePayment)], [tPair("前期现金支出", "Upfront cash"), money(0), money(downPayment)], [tPair("累计月供支出（不含首付）", "Mortgage Payments (Excluding Down Payment)"), money(totalRent), money(totalMortgagePaid)], [tPair("比较期总现金流（含首付）", "Cash Outflow in Period (Including Down Payment)"), money(totalRent), money(totalBuyCashOutflow)], [tPair("期末资产位置", "End-of-period asset position"), tPair("无房产沉淀", "No housing asset"), money(buyNetPosition)]] },
      article: createSimpleArticle("为什么租房和买房要一起算", "Why renting and buying should be compared side by side", "很多人单看月供会觉得买得起，单看租金会觉得租更省，但真正的判断需要把首付、资产沉淀和灵活性一起放进同一个模型。", "Looking only at the mortgage can make buying seem easy, and looking only at rent can make renting feel cheaper. The better decision comes from comparing down payment, asset buildup, and flexibility in one model.", ["先看前期现金支出自己能否承受。", "再看未来几年是否需要更高灵活性。", "最后比较资产沉淀是否符合你的长期计划。"], ["Check whether the upfront cash requirement is realistic.", "Then ask how much flexibility you may need over the next few years.", "Finally compare whether the asset build-up fits your longer-term plan."], "买房一定比租房划算吗？", "Is buying always better than renting?", "不一定。短期流动性和生活变动较大的阶段，租房往往更灵活。", "No. In periods with high uncertainty or expected life changes, renting can be the more flexible choice."),
    };
  },
},
  "down-payment": {
  name: { zh: "房屋首付计算器", en: "Home Down Payment Calculator" },
  category: { zh: "贷款 / 房产", en: "Loans / Housing" },
  subtitle: { zh: "根据房价和首付比例，快速看清首付款、贷款本金和预计月供。", en: "Estimate the down payment, mortgage principal, and monthly payment from home price and down-payment ratio." },
  quick: { zh: ["适合买房前做首付规划", "一页看清首付与贷款金额", "适合和储蓄目标一起使用"], en: ["Great for purchase planning", "Shows the down payment and mortgage amount on one page", "Pairs well with a savings-goal calculation"] },
  features: [
    { id: "home-price", type: "number", label: { zh: "房屋总价", en: "Home Price" }, default: () => 2200000 },
    { id: "down-ratio", type: "number", step: "0.01", label: { zh: "首付比例 (%)", en: "Down Payment Ratio (%)" }, default: () => 30 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "房贷利率 (%)", en: "Mortgage Rate (%)" }, default: () => 3.55 },
    { id: "years", type: "number", label: { zh: "贷款年限", en: "Mortgage Term (Years)" }, default: () => 30 },
  ],
  compute(values) {
    const downPayment = values["home-price"] * values["down-ratio"] / 100;
    const loanAmount = values["home-price"] - downPayment;
    const payment = monthlyPayment(loanAmount, values["annual-rate"], values.years);
    return {
      kpis: [[tPair("首付款", "Down Payment"), money(downPayment)], [tPair("贷款本金", "Mortgage Principal"), money(loanAmount)], [tPair("预计月供", "Estimated Payment"), money(payment)], [tPair("首付占比", "Down Ratio"), pct(values["down-ratio"])], [tPair("贷款成数", "Loan-to-Value (LTV)"), values["home-price"] > 0 ? pct(loanAmount / values["home-price"] * 100) : "—"]],
      note: tPair("首付不是单独一个数字，它会同时影响贷款规模、月供压力和买房后的现金缓冲。", "The down payment is not just one number. It shapes the mortgage size, monthly pressure, and the cash buffer you keep after buying."),
      charts: [
        { title: tPair("首付与贷款金额结构", "Down payment versus mortgage amount"), desc: tPair("一眼看清总房价里有多少来自首付、有多少来自贷款。", "See how the home price splits between your cash down payment and the financed amount."), legends: [tPair("首付", "Down payment"), tPair("贷款", "Mortgage")], series: [[downPayment, downPayment, downPayment, downPayment], [loanAmount, loanAmount, loanAmount, loanAmount]], labels: createQuarterLabels(4) },
      ],
      insights: createSimpleInsights("它最适合和储蓄目标、房贷月供、应急金规划一起看。", "It works best alongside savings goals, mortgage affordability, and emergency-fund planning.", "用户会反复改首付比例和房价，直到找到自己能接受的现金流方案。", "People often change the down-payment ratio and home price repeatedly until the cash-flow plan feels realistic."),
      table: { title: tPair("不同首付比例参考", "Reference by down-payment ratio"), desc: tPair("帮助快速比较首付比例对贷款规模的影响。", "Quickly compare how the ratio changes the mortgage size."), headers: [tPair("首付比例", "Down Ratio"), tPair("首付款", "Down Payment"), tPair("贷款本金", "Mortgage Amount")], rows: [20, 30, 40].map((ratio) => [pct(ratio), money(values["home-price"] * ratio / 100), money(values["home-price"] * (1 - ratio / 100))]) },
      article: createSimpleArticle("为什么首付比例值得单独比较", "Why the down-payment ratio deserves its own comparison", "同一套房子，首付比例不同，后续月供和现金安全垫会完全不同。很多买房焦虑，本质上都和首付没有规划好有关。", "The same home can feel very different depending on the down-payment ratio, because the monthly payment and post-purchase cash buffer both change dramatically.", ["先判断自己能拿出多少首付。", "再看剩余贷款是否会让月供过重。", "最后确保买完房仍保留足够应急金。"], ["Start by checking how much down payment is realistic.", "Then see whether the remaining mortgage keeps the payment manageable.", "Finally make sure you still keep a sufficient emergency reserve after buying."], "首付越高越好吗？", "Is a larger down payment always better?", "不一定。首付太高可能会削弱现金安全垫，关键是找到更平衡的比例。", "Not always. Too much down payment can weaken your cash buffer, so the best answer is usually a balanced ratio."),
    };
  },
},
  "mortgage-amortized": {
  name: { zh: "房贷等额本息计算器", en: "Level-Payment Mortgage Calculator" },
  category: { zh: "贷款 / 房产", en: "Loans / Housing" },
  subtitle: { zh: "按等额本息方式测算月供、总利息和整笔房贷的长期成本。", en: "Estimate monthly payment, total interest, and long-run cost under a level-payment mortgage." },
  quick: { zh: ["适合首套房和改善型住房", "重点看固定月供与总利息", "适合和租房成本一起比较"], en: ["Useful for first-home and upgrade scenarios", "Focuses on stable monthly payment and total interest", "Easy to compare against renting"] },
  features: [
    { id: "principal", type: "number", label: { zh: "贷款本金", en: "Loan Amount" }, default: () => 1200000 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "房贷利率 (%)", en: "Mortgage Rate (%)" }, default: () => 3.55 },
    { id: "years", type: "number", label: { zh: "贷款年限", en: "Term (Years)" }, default: () => 30 },
  ],
  compute(values) {
    const payment = monthlyPayment(values.principal, values["annual-rate"], values.years);
    const total = payment * values.years * 12;
    const interest = total - values.principal;
    return {
      kpis: [[tPair("月供", "Monthly Payment"), money(payment)], [tPair("总利息", "Total Interest"), money(interest)], [tPair("总还款（含本金+利息）", "Total Repayment (Principal + Interest)"), money(total)], [tPair("利息占比", "Interest Share"), pct((interest / Math.max(total, 1)) * 100)]],
      note: tPair("等额本息的优势是月供稳定，代价是前期利息占比更高。", "Level-payment mortgages feel predictable, but more of the early payment goes to interest."),
      charts: [
        { title: tPair("累计还款与累计利息", "Cumulative repayment and interest"), desc: tPair("看清时间越长，利息占用越明显。", "Longer terms make the interest burden much more visible."), legends: [tPair("累计还款", "Cumulative repayment"), tPair("累计利息", "Cumulative interest")], series: [createSeries(total, values.years), createSeries(interest, values.years)] },
      ],
      insights: createSimpleInsights("适合想要稳定月供、方便做家庭预算的人。", "Useful for households that want a stable monthly payment and easier budgeting.", "房贷是典型的高价决策，用户会频繁调整本金、年限和利率反复比较。", "Mortgage decisions are expensive, so users often come back to compare loan amount, rate, and term repeatedly."),
      table: { title: tPair("不同期限对比", "Term comparison"), desc: tPair("同一套房贷参数下，不同年限带来的变化。", "See how changing the term affects the same mortgage."), headers: [tPair("年限", "Term"), tPair("月供", "Payment"), tPair("总利息", "Interest")], rows: [20, 25, 30].map((year) => { const p = monthlyPayment(values.principal, values["annual-rate"], year); return [`${year}${tPair("年", " years")}`, money(p), money(p * year * 12 - values.principal)]; }) },
      article: createSimpleArticle("为什么等额本息最常被使用", "Why level-payment mortgages are so common", "大多数家庭更容易接受固定月供，因为它更适合和工资、房租替代成本、家庭支出一起规划。", "Most households prefer a fixed mortgage payment because it works well with salary cycles, rent comparisons, and overall budgeting.", ["先看月供能否长期承受。", "再看总利息是否在可接受范围内。", "最后和首付、应急金一起综合判断。"], ["Check whether the payment is affordable long term.", "Then review the total interest burden.", "Finally compare it with your down payment and emergency fund."], "等额本息是不是一定最优？", "Is a level-payment mortgage always the best option?", "不一定。它更稳定，但总利息通常高于等额本金。", "Not always. It is more stable, but usually costs more total interest than a declining-payment structure."),
    };
  },
},
  "mortgage-principal": {
  name: { zh: "房贷等额本金计算器", en: "Equal-Principal Mortgage Calculator" },
  category: { zh: "贷款 / 房产", en: "Loans / Housing" },
  subtitle: { zh: "看清首月压力、月供递减速度和总利息变化，判断你是否适合等额本金。", en: "See the first-payment burden, monthly decline, and total interest under an equal-principal mortgage." },
  quick: { zh: ["前期压力更大", "后期月供逐月下降", "总利息通常低于等额本息"], en: ["Higher burden up front", "Payments decline over time", "Usually lower total interest than level-payment loans"] },
  features: [
    { id: "principal", type: "number", label: { zh: "贷款本金", en: "Loan Amount" }, default: () => 1200000 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "房贷利率 (%)", en: "Mortgage Rate (%)" }, default: () => 3.55 },
    { id: "years", type: "number", label: { zh: "贷款年限", en: "Term (Years)" }, default: () => 30 },
  ],
  compute(values) {
    const months = values.years * 12;
    const monthlyRate = values["annual-rate"] / 100 / 12;
    const principalPart = values.principal / months;
    const firstPayment = principalPart + values.principal * monthlyRate;
    const lastPayment = principalPart + principalPart * monthlyRate;
    const totalInterest = ((months + 1) * values.principal * monthlyRate) / 2;
    const total = values.principal + totalInterest;
    return {
      kpis: [[tPair("首月月供", "First Month Payment"), money(firstPayment)], [tPair("末月月供", "Last Month Payment"), money(lastPayment)], [tPair("总利息", "Total Interest"), money(totalInterest)], [tPair("每月递减", "Monthly Drop"), money(principalPart * monthlyRate)]],
      note: tPair("等额本金更像先苦后松，前期压力更高，但长期利息更省。", "An equal-principal mortgage front-loads the pain, but usually saves more interest over time."),
      charts: [
        { title: tPair("月供递减走势", "Declining payment path"), desc: tPair("最直观地看出前高后低的现金流特征。", "Shows the front-loaded nature of the payment schedule."), legends: [tPair("月供", "Monthly payment"), tPair("利息部分", "Interest portion")], series: [Array.from({ length: Math.max(values.years, 8) }, (_, index) => firstPayment - ((firstPayment - lastPayment) / Math.max(values.years - 1, 1)) * index), Array.from({ length: Math.max(values.years, 8) }, (_, index) => values.principal * monthlyRate * (1 - index / Math.max(values.years - 1, 1))) ] },
      ],
      insights: createSimpleInsights("更适合前期收入较高、想更快降低房贷压力的人。", "Best for borrowers who can handle a heavier early burden and want the payment to ease later.", "用户往往会拿它和等额本息对照，判断自己是更看重总成本还是月供平稳。", "People usually compare it against a level-payment mortgage to decide between lower total cost and smoother payments."),
      table: { title: tPair("核心结果对比", "Core outcome summary"), desc: tPair("等额本金最值得看的三个数字。", "The three numbers that matter most for an equal-principal mortgage."), headers: [tPair("指标", "Metric"), tPair("结果", "Result"), tPair("含义", "Meaning")], rows: [[tPair("首月月供", "First payment"), money(firstPayment), tPair("判断前期现金流压力", "Measures early cash pressure")], [tPair("末月月供", "Last payment"), money(lastPayment), tPair("看后期压力会降到什么水平", "Shows how low the payment may fall later")], [tPair("总利息", "Total interest"), money(totalInterest), tPair("帮助和等额本息直接比较", "Useful when comparing with a level-payment mortgage")]] },
      article: createSimpleArticle("什么时候更适合等额本金", "When equal-principal can fit better", "如果你前几年收入更高、奖金更多，或者希望尽快减轻未来负担，等额本金往往更有吸引力。", "If your income is stronger in the early years or you want to reduce future pressure more quickly, an equal-principal structure can look more attractive.", ["重点看首月月供自己能不能扛住。", "同时和等额本息对比总利息。", "把未来生育、换工作等变化一起考虑进去。"], ["Focus first on whether the first payment is manageable.", "Compare total interest with a level-payment option.", "Factor in upcoming life changes like children or job shifts."], "等额本金一定更省钱吗？", "Does equal-principal always save money?", "在同样本金和利率下，通常总利息更低，但不代表更适合所有人。", "It usually costs less total interest under the same loan and rate, but that does not automatically make it the best fit for everyone."),
    };
  },
},
  "mortgage-rate-change": {
  name: { zh: "房贷利率变化计算器", en: "Mortgage Rate Change Calculator" },
  category: { zh: "贷款 / 房产", en: "Loans / Housing" },
  subtitle: { zh: "比较利率上调或下调后，月供和总利息会发生多大变化。", en: "Compare how a mortgage-rate change affects the monthly payment and total interest." },
  quick: { zh: ["适合存量房贷重定价", "看清降息带来的现金流变化", "支持直接比较旧利率和新利率"], en: ["Useful for repricing scenarios", "Shows the effect of rate cuts or hikes", "Directly compares old and new mortgage rates"] },
  features: [
    { id: "principal", type: "number", label: { zh: "剩余本金", en: "Remaining Principal" }, default: () => 900000 },
    { id: "old-rate", type: "number", step: "0.01", label: { zh: "原利率 (%)", en: "Old Rate (%)" }, default: () => 4.3 },
    { id: "new-rate", type: "number", step: "0.01", label: { zh: "新利率 (%)", en: "New Rate (%)" }, default: () => 3.75 },
    { id: "years", type: "number", label: { zh: "剩余年限", en: "Remaining Years" }, default: () => 22 },
  ],
  compute(values) {
    const oldPayment = monthlyPayment(values.principal, values["old-rate"], values.years);
    const newPayment = monthlyPayment(values.principal, values["new-rate"], values.years);
    const oldTotal = oldPayment * values.years * 12;
    const newTotal = newPayment * values.years * 12;
    return {
      kpis: [[tPair("原月供", "Old Payment"), money(oldPayment)], [tPair("新月供", "New Payment"), money(newPayment)], [tPair("每月变化", "Monthly Change"), money(newPayment - oldPayment)], [tPair("总利息变化", "Interest Change"), money((newTotal - values.principal) - (oldTotal - values.principal))]],
      note: tPair("降息不只是数字变小，它会直接影响未来几年每个月的现金流余量。", "A lower mortgage rate is not just a smaller number. It changes how much cash flow stays with you every month."),
      charts: [
        { title: tPair("旧利率 vs 新利率", "Old rate vs. new rate"), desc: tPair("把利率调整前后的月供变化直接画出来。", "Shows the monthly-payment difference before and after the rate change."), legends: [tPair("原方案", "Old plan"), tPair("新方案", "New plan")], series: [createSeries(oldPayment, values.years), createSeries(newPayment, values.years)] },
      ],
      insights: createSimpleInsights("适合在房贷重定价、提前部分还款或准备转贷时快速做判断。", "Useful when repricing a mortgage, prepaying part of the balance, or exploring refinancing.", "只要利率环境变化，用户就会回来重算，是很典型的高频复访工具。", "Whenever the rate environment changes, people come back to recalculate, which makes it a naturally recurring tool."),
      table: { title: tPair("利率变化结果表", "Rate-change summary"), desc: tPair("最关键的月供和利息变化放在同一张表里。", "The most important payment and interest changes in one place."), headers: [tPair("指标", "Metric"), tPair("旧利率", "Old Rate"), tPair("新利率", "New Rate")], rows: [[tPair("月供", "Monthly payment"), money(oldPayment), money(newPayment)], [tPair("总还款（含本金+利息）", "Total repayment (principal + interest)"), money(oldTotal), money(newTotal)], [tPair("总利息", "Total interest"), money(oldTotal - values.principal), money(newTotal - values.principal)]] },
      article: createSimpleArticle("为什么利率变化值得单独算一次", "Why rate changes deserve a separate calculator", "哪怕只调整了零点几的利率，在长达十几二十年的房贷里，也可能对应可观的月供差异和总利息变化。", "Even a small rate adjustment can lead to meaningful monthly-payment and total-interest differences over a long mortgage.", ["先看每月能多出或少掉多少现金流。", "再看整个剩余贷款期会省下或多付多少利息。", "如果变化很大，再考虑是否要同步调整理财和还款计划。"], ["Check how much monthly cash flow changes first.", "Then compare the interest difference over the remaining term.", "If the impact is large, consider adjusting the broader repayment or investing plan as well."], "只看月供变化就够了吗？", "Is the payment change alone enough?", "不够。月供决定当下压力，总利息变化决定长期成本。", "No. The monthly payment shapes current pressure, while the total interest difference determines the long-run cost."),
    };
  },
},
  "combination-loan": {
      ...createSeoConfig(
        "组合贷款计算器",
        "Combination Loan Calculator",
        "贷款 / 房产",
        "Loans / Housing",
        "同时测算公积金贷款和商业贷款两部分月供、总利息和总还款。",
        "Estimate provident and commercial mortgage components together.",
        ["组合房贷计算器", "公积金商贷计算器"],
        ["blended mortgage calculator"],
      ),
      quick: {
        zh: ["同时看公积金与商贷部分", "适合买房方案对比", "结果拆分更直观"],
        en: ["See provident and commercial parts together", "Useful for comparing mortgage plans", "Split results more clearly"],
      },
      features: [
        { id: "fund-principal", type: "number", label: { zh: "公积金贷款", en: "Provident Loan" }, default: () => 500000 },
        { id: "fund-rate", type: "number", step: "0.01", label: { zh: "公积金利率 (%)", en: "Provident Rate (%)" }, default: () => 2.85 },
        { id: "commercial-principal", type: "number", label: { zh: "商业贷款", en: "Commercial Loan" }, default: () => 900000 },
        { id: "commercial-rate", type: "number", step: "0.01", label: { zh: "商业贷款利率 (%)", en: "Commercial Rate (%)" }, default: () => 3.95 },
        { id: "years", type: "number", label: { zh: "贷款年限", en: "Years" }, default: () => 30 },
      ],
      compute(values) {
        const fundPayment = monthlyPayment(values["fund-principal"], values["fund-rate"], values.years);
        const commercialPayment = monthlyPayment(values["commercial-principal"], values["commercial-rate"], values.years);
        const monthly = fundPayment + commercialPayment;
        const principal = values["fund-principal"] + values["commercial-principal"];
        const total = monthly * values.years * 12;
        const interest = total - principal;
        return financeResult(this, values, {
          kpis: [
            [tPair("组合月供", "Combined Payment"), money(monthly)],
            [tPair("贷款本金", "Principal"), money(principal)],
            [tPair("总利息", "Total Interest"), money(interest)],
            [tPair("总还款（含本金+利息）", "Total Repayment (Principal + Interest)"), money(total)],
          ],
          note: tPair("组合贷款的重点不是看哪一部分便宜，而是看合并后的月供压力和总成本。", "The key is not which component is cheaper in isolation, but what the merged payment and total cost look like."),
          chartA: total,
          chartB: interest,
          insights: simpleInsights("适合买房时比较组合贷款与纯商贷方案。", "Useful for comparing a blended mortgage with a pure commercial-loan plan.", "用户通常会反复调利率、额度和年限，是很强的留存工具。", "Users revisit to compare rates, caps, and terms repeatedly."),
          table: {
            title: tPair("两部分贷款拆解", "Loan split overview"),
            desc: tPair("把公积金和商业贷款放到同一张表里。", "See provident and commercial parts in the same table."),
            headers: [tPair("部分", "Part"), tPair("月供", "Monthly Payment"), tPair("总还款（含本金+利息）", "Total Repayment (Principal + Interest)")],
            rows: [
              [tPair("公积金", "Provident"), money(fundPayment), money(fundPayment * values.years * 12)],
              [tPair("商业贷款", "Commercial"), money(commercialPayment), money(commercialPayment * values.years * 12)],
            ],
          },
          article: createSimpleInfoSection(
            "为什么组合贷款值得单独算",
            "Why a blended mortgage deserves its own page",
            "组合贷款把两种利率结构叠在一起，只有单独拆开，才能更清楚地比较长期成本。",
            "A blended mortgage combines two rate structures. Breaking them out separately makes long-term cost comparison clearer.",
            ["先看组合月供。", "再看总利息。", "最后比较与纯商贷的差距。"],
            ["Start with the combined payment.", "Then inspect total interest.", "Finally compare it with a pure commercial mortgage."],
            "组合贷款一定更划算吗？",
            "Is a combination loan always cheaper?",
            "不一定，还要结合额度上限、首付安排和利率差来判断。",
            "Not always. Loan caps, down-payment setup, and rate spread still matter.",
          ),
        });
      },
    },
  "sip-compound": {
    name: { zh: "定投复利计算器", en: "SIP Compound Calculator" },
    category: { zh: "长期投资 / 定投", en: "Long-Term Investing / SIP" },
    subtitle: { zh: "把本金投入、复利收益、增长斜率与长期终值放在同一视图里清晰拆解。", en: "See contributions, gains, compounding speed, and long-term outcomes in a single focused page." },
    quick: { zh: ["适合基金、ETF、指数长期定投", "配图表展示复利拐点", "适合做目标导向型财富规划"], en: ["Great for funds, ETFs, and index investing", "Charts highlight the compounding inflection point", "Useful for goal-based wealth planning"] },
    features: [
      { id: "periodic-invest", type: "number", label: { zh: "每次投入金额", en: "Contribution Per Deposit" }, default: () => region().currency === "CNY" ? 3000 : 400 },
      {
        id: "frequency",
        type: "select",
        valueType: "string",
        label: { zh: "投资频次", en: "Investment Frequency" },
        default: () => "monthly",
        options: [
          { value: "daily", label: { zh: "每日", en: "Daily" } },
          { value: "weekly", label: { zh: "每周", en: "Weekly" } },
          { value: "biweekly", label: { zh: "每两周", en: "Biweekly" } },
          { value: "monthly", label: { zh: "每月", en: "Monthly" } },
          { value: "quarterly", label: { zh: "每季度", en: "Quarterly" } },
          { value: "yearly", label: { zh: "每年", en: "Yearly" } },
        ],
      },
      { id: "annual-rate", type: "number", step: "0.01", label: { zh: "预期年化收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 8 },
      { id: "years", type: "number", label: { zh: "投资年限", en: "Investment Term (Years)" }, default: () => 20 },
      { id: "starting-balance", type: "number", label: { zh: "已有本金", en: "Starting Balance" }, default: () => 0 },
    ],
    compute(values) {
      const periodsMap = { daily: 365, weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, yearly: 1 };
      const periodsPerYear = periodsMap[values.frequency] || 12;
      const totalPeriods = Math.max(Math.round(values.years * periodsPerYear), 0);
      const total = periodicFutureValue(values["starting-balance"], values["periodic-invest"], values["annual-rate"], values.years, periodsPerYear);
      const principal = values["starting-balance"] + values["periodic-invest"] * totalPeriods;
      const gain = total - principal;
      const seriesTotal = Array.from({ length: Math.max(values.years, 8) }, (_, i) => {
        const years = i + 1;
        return periodicFutureValue(values["starting-balance"], values["periodic-invest"], values["annual-rate"], years, periodsPerYear);
      });
      const seriesPrincipal = Array.from(
        { length: Math.max(values.years, 8) },
        (_, i) => values["starting-balance"] + values["periodic-invest"] * Math.round((i + 1) * periodsPerYear),
      );
      return {
        kpis: [
          [tPair("预计终值", "Projected Future Value"), money(total)],
          [tPair("累计投入", "Total Contribution"), money(principal)],
          [tPair("预估收益", "Estimated Gain"), money(gain)],
          [tPair("收益占比", "Gain Share"), pct((gain / Math.max(total, 1)) * 100)],
        ],
        note: tPair("真正让财富加速的，不是某一次大涨，而是长期持续投入后的复利拐点。", "Wealth acceleration usually comes from the compounding inflection point, not from one lucky year."),
        charts: [
          { title: tPair("本金与复利增长走势", "Principal and compounding growth"), desc: tPair("像看地图一样看清前期投入、中期积累和后期加速。", "See early contributions, mid-stage accumulation, and late-stage acceleration more clearly."), legends: [tPair("本金", "Principal"), tPair("复利", "Compounding")], mode: "stacked-area", valueType: "currency", labels: createLabels(seriesTotal.length), series: [seriesPrincipal, seriesTotal.map((value, index) => Math.max(value - seriesPrincipal[index], 0))], tooltipLabel: tPair("投资时间", "Investment horizon"), totalLabel: tPair("总资产", "Total Value") },
          { title: tPair("复利增速变化", "Compounding acceleration"), desc: tPair("每往后一年，收益对总资产的贡献会更明显。", "Each additional year makes investment growth more visible than fresh contributions."), legends: [tPair("资产增长", "Portfolio growth"), tPair("仅靠投入", "Contribution-only path")], series: [seriesTotal.map((value, index) => value - seriesPrincipal[index]), seriesPrincipal.map((value) => value * 0.28)] },
          { title: tPair("不同收益率下的长期结果", "Long-term results across return assumptions"), desc: tPair("帮助用户理解保守、中性、积极三种情境。", "Compare conservative, base, and optimistic return paths."), legends: [tPair("保守", "Conservative"), tPair("基准", "Base"), tPair("积极", "Optimistic")], series: [seriesTotal.map((v) => v * 0.82), seriesTotal, seriesTotal.map((v) => v * 1.16)] },
        ],
        insights: [
          [tPair("Feature", "Feature"), tPair("输入每次投入金额、投资频次、年化收益率和年限，就能同时看到累计投入、收益、复利加速度与长期趋势图。", "Enter your contribution amount, deposit frequency, annual return, and time horizon to see contributions, gains, compounding acceleration, and long-term trend charts together.")],
          [tPair("Advantage", "Advantage"), tPair("不只是给你一个终值数字，而是把“钱是怎么慢慢变大”的过程讲清楚，降低用户对长期投资的抽象感。", "It does more than return a final value. It makes the growth process visible, which reduces the abstraction of long-term investing.")],
          [tPair("Benefit", "Benefit"), tPair("用户更容易做出持续定投、延长持有期、优化目标金额的决定，也更愿意反复回来试不同参数。", "Users are more likely to commit to regular investing, extend their horizon, refine their goals, and return to test alternative scenarios.")],
          [tPair("Evidence", "Evidence"), tPair(`按当前参数，${values.years} 年后预估可达到 ${money(total)}，其中收益贡献约 ${money(gain)}。图表会清楚显示越往后增长越快。`, `With the current settings, the portfolio could reach about ${money(total)} after ${values.years} years, with roughly ${money(gain)} coming from gains. The charts make the late-stage acceleration obvious.`)],
        ],
        table: {
          title: tPair("不同持有年限下的终值对比", "Future value by holding period"),
          desc: tPair("同样的投入节奏下，时间拉长后复利差异会非常明显。", "With the same contribution rhythm, time creates a dramatic compounding difference."),
          headers: [tPair("投资年限", "Years"), tPair("累计投入", "Total Contribution"), tPair("预计终值", "Projected Value")],
          rows: [5, 10, 20, 30].map((year) => {
            const periods = Math.round(year * periodsPerYear);
            const fv = periodicFutureValue(values["starting-balance"], values["periodic-invest"], values["annual-rate"], year, periodsPerYear);
            return [`${year}${tPair("年", " years")}`, money(values["starting-balance"] + values["periodic-invest"] * periods), money(fv)];
          }),
        },
        article: {
          blocks: [
            { title: tPair("为什么定投复利最适合做成图表化页面", "Why SIP compounding works best as a visual page"), paragraphs: [tPair("复利的魅力在于前期看起来很慢，后期却会出现明显加速。很多用户坚持不了，不是因为方法不对，而是因为过程太抽象。一个好的复利计算器，必须把这个过程可视化。", "Compounding feels slow at first and powerful later. Many users quit not because the method is wrong, but because the process is too abstract. A strong compounding calculator should make the journey visual."), tPair(`当默认币种和说明按 ${region().countryName} 自动匹配时，用户更容易代入真实生活目标，比如教育金、买房首付或提前退休。`, `When the page adapts to ${region().countryName} by default, users can connect the calculation more naturally to real goals like education funds, a home down payment, or early retirement.`)] },
            { title: tPair("怎样把这个结果用起来", "How to use the result"), list: [tPair("先确定目标金额，再反向调整每月投入。", "Start from the target amount, then backsolve the monthly contribution."), tPair("不要只看 3 年或 5 年，把 10 年、20 年也一起看。", "Do not stop at 3 or 5 years. Also compare 10 and 20 years."), tPair("把收益率分成保守、基准、积极三种情景。", "Model conservative, base, and optimistic return scenarios.") ] },
          ],
          faq: [
            [tPair("收益率越高越好吗？", "Is a higher expected return always better?"), tPair("收益率越高，通常意味着波动和不确定性也越大。做长期规划时，建议同时看保守和基准两种情景。", "Higher expected returns usually come with more volatility and uncertainty. For long-term planning, compare both conservative and base scenarios.")],
            [tPair("什么时候最能体现复利？", "When does compounding become most visible?"), tPair("通常在后半程最明显，因为这时收益开始对收益继续产生放大作用。", "It becomes most visible in the later years, when gains begin producing gains on a larger base.")],
            [tPair("适合用来做什么目标？", "What goals is it best for?"), tPair("非常适合教育金、养老金、买房首付款、自主职业准备金等长期目标。", "It is especially useful for education funds, retirement planning, a future home down payment, or long-range financial independence goals.")],
          ],
        },
      };
    },
  },
  "401k": {
    ...createSeoConfig("401(k) 退休账户计算器", "401(k) Calculator", "投资理财", "Investing", "估算 401(k) 供款、雇主匹配和长期复利增长，适合美国职场退休规划。", "Estimate 401(k) contributions, employer match, and long-term compounding for retirement planning.", ["401k 供款计算器", "美国退休账户计算器"], ["401k retirement calculator", "employer match calculator"]),
    quick: {
      zh: ["适合美国退休储蓄规划", "支持雇主匹配", "看长期复利和总投入"],
      en: ["Built for US retirement savings", "Includes employer match", "Shows long-term growth and contributions"],
    },
    features: [
      { id: "monthly-contribution", type: "number", label: { zh: "每月个人供款", en: "Monthly Employee Contribution" }, default: () => 600 },
      { id: "employer-match", type: "number", step: "0.1", label: { zh: "雇主匹配率 (%)", en: "Employer Match (%)" }, default: () => 50 },
      { id: "annual-rate", type: "number", step: "0.01", label: { zh: "预期年化收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 7 },
      { id: "years", type: "number", label: { zh: "投资年限", en: "Years" }, default: () => 25 },
      { id: "starting-balance", type: "number", label: { zh: "已有余额", en: "Current Balance" }, default: () => 0 },
    ],
    compute(values) {
      const employee = values["monthly-contribution"];
      const employer = employee * values["employer-match"] / 100;
      const totalMonthly = employee + employer;
      const fv = periodicFutureValue(values["starting-balance"], totalMonthly, values["annual-rate"], values.years, 12);
      const totalEmployee = employee * values.years * 12 + values["starting-balance"];
      const totalEmployer = employer * values.years * 12;
      const totalContrib = totalEmployee + totalEmployer;
      return financeResult(this, values, {
        kpis: [
          [tPair("预计终值", "Projected Value"), money(fv)],
          [tPair("个人供款", "Employee Contributions"), money(totalEmployee)],
          [tPair("雇主匹配", "Employer Match"), money(totalEmployer)],
          [tPair("投资收益", "Investment Gain"), money(fv - totalContrib)],
        ],
        note: tPair("401(k) 最容易被忽略的价值，往往不是收益率本身，而是雇主匹配带来的额外复利起点。", "The most overlooked part of a 401(k) is often not the return itself, but the extra compounding base created by employer matching."),
        chartA: fv,
        chartB: totalContrib,
        insights: simpleInsights("适合美国职场用户比较个人供款和雇主匹配的长期效果。", "Useful for US employees comparing personal contributions with employer matching.", "建议每年随薪资调整或年底税务规划时重新测算一次供款比例与匹配上限。", "Revisit your contribution rate after each raise or annual benefits enrollment to capture the full employer match."),
        table: {
          title: tPair("供款与终值对比", "Contribution and value comparison"),
          desc: tPair("看个人供款、雇主匹配和最终资产之间的关系。", "Compare personal contributions, employer matching, and final value."),
          headers: [tPair("项目", "Item"), tPair("金额", "Amount"), tPair("说明", "Meaning")],
          rows: [
            [tPair("个人供款", "Employee"), money(totalEmployee), tPair("含已有余额", "Includes current balance")],
            [tPair("雇主匹配", "Employer"), money(totalEmployer), tPair("额外增加的供款", "Additional contribution from the employer")],
            [tPair("终值", "Projected value"), money(fv), tPair("长期复利后的结果", "End result after long-term compounding")],
          ],
        },
        article: createSimpleInfoSection("如何最大化 401(k) 雇主匹配与免税复利效应", "How to maximize 401(k) employer match and tax-deferred growth", "对于美国用户来说，401(k) 往往是退休储蓄的核心入口。把雇主匹配、供款节奏和长期复利放在一个页面里，能更快帮助用户做出实际决策。", "For US users, a 401(k) is often the core retirement-savings vehicle. Bringing employer matching, contribution pace, and long-term compounding into one page helps users make practical decisions faster.", ["先填个人供款。", "再加上雇主匹配。", "最后看长期终值。"], ["Enter the employee contribution first.", "Then add employer matching.", "Finally inspect the long-term projected value."], "雇主匹配真的差别很大吗？", "Does employer matching really matter that much?", "通常会，因为它直接提高了起始投入规模，而复利对起点非常敏感。", "Usually yes, because it lifts the contribution base directly and compounding is very sensitive to the starting contribution size."),
      });
    },
  },
  "roth-ira": {
    ...createSeoConfig("Roth IRA 计算器", "Roth IRA Calculator", "投资理财", "Investing", "估算 Roth IRA 长期供款和税后复利增长，适合英语国家用户做个人退休储蓄规划。", "Estimate Roth IRA contributions and tax-free long-term growth for retirement planning.", ["Roth IRA 投资计算器"], ["roth ira growth calculator"]),
    quick: {
      zh: ["适合个人退休账户规划", "看长期税后复利效果", "适合和 401(k) 对比"],
      en: ["Useful for personal retirement accounts", "See long-term tax-free growth", "Easy to compare with a 401(k)"],
    },
    features: [
      { id: "annual-contribution", type: "number", label: { zh: "每年供款", en: "Annual Contribution" }, default: () => 7000 },
      { id: "annual-rate", type: "number", step: "0.01", label: { zh: "预期年化收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 7 },
      { id: "years", type: "number", label: { zh: "投资年限", en: "Years" }, default: () => 25 },
      { id: "starting-balance", type: "number", label: { zh: "已有余额", en: "Current Balance" }, default: () => 0 },
    ],
    compute(values) {
      const annual = values["annual-contribution"];
      const fv = periodicFutureValue(values["starting-balance"], annual, values["annual-rate"], values.years, 1);
      const totalContrib = annual * values.years + values["starting-balance"];
      return financeResult(this, values, {
        kpis: [
          [tPair("预计终值", "Projected Value"), money(fv)],
          [tPair("累计投入", "Total Contributions"), money(totalContrib)],
          [tPair("税后增长", "Tax-Free Gain"), money(fv - totalContrib)],
          [tPair("投资年限", "Investment Horizon"), pluralize(values.years, "年", "year", "years")],
        ],
        note: tPair("Roth IRA 的吸引力在于长期税后增长空间，尤其适合尽早开始并持续投入。", "The appeal of a Roth IRA comes from long-term tax-free growth, especially when started early and funded consistently."),
        chartA: fv,
        chartB: totalContrib,
        insights: simpleInsights("适合和 401(k)、普通账户做长期比较。", "Useful when comparing a Roth IRA with a 401(k) or a taxable account.", "当预期退休后税率高于当前税率时，免税增长账户的优势会随年限显著放大。", "Tax-free compounding becomes especially powerful when you expect higher tax brackets later in your career or retirement."),
        table: {
          title: tPair("投入与增长", "Contribution and growth"),
          desc: tPair("先看投入，再看长期复利带来的增长。", "See contributions first, then the long-term growth created by compounding."),
          headers: [tPair("项目", "Item"), tPair("结果", "Result"), tPair("说明", "Meaning")],
          rows: [
            [tPair("累计投入", "Contributions"), money(totalContrib), tPair("你实际放进去的钱", "The money you actually contributed")],
            [tPair("增长部分", "Growth"), money(fv - totalContrib), tPair("长期税后增长空间", "Long-term tax-free appreciation")],
            [tPair("预计终值", "Projected value"), money(fv), tPair("账户可能达到的规模", "The potential account size")],
          ],
        },
        article: createSimpleInfoSection("Roth IRA 税后供款与免税提取的核心机制", "How Roth IRA tax-free growth and withdrawals work", "Roth IRA 不是单纯的收益率问题，它本质上是在讨论长期投入、账户性质和未来可用资金之间的关系。", "A Roth IRA is not only about returns. It is really about the interaction between long-term contributions, account structure, and future spendable wealth.", ["先看每年投入多少。", "再看长期终值。", "最后和其他退休账户比较。"], ["Start with the annual contribution.", "Then inspect the long-term value.", "Finally compare it with other retirement accounts."], "Roth IRA 和 401(k) 谁更适合？", "Which is better, a Roth IRA or a 401(k)?", "通常要结合收入、税率预期和雇主匹配一起判断。", "It usually depends on income, expected tax rate, and whether employer matching is available."),
      });
    },
  },
  "fire-retirement": {
  name: { zh: "FIRE 退休计算器", en: "FIRE Calculator" },
  category: { zh: "投资理财", en: "Investing" },
  subtitle: { zh: "估算达到财务独立所需资产、当前差距以及按当前储蓄速度还需要多少年。", en: "Estimate the assets required for financial independence, the current gap, and how many years remain at your current savings pace." },
  quick: { zh: ["适合 FIRE 目标规划", "看清财务独立数字", "支持储蓄速度与回报率试算"], en: ["Useful for FIRE planning", "Shows the financial independence number clearly", "Great for savings-rate and return scenario testing"] },
  features: [
    { id: "annual-expense", type: "number", label: { zh: "年度支出", en: "Annual Spending" }, default: () => 180000 },
    { id: "safe-rate", type: "number", step: "0.01", label: { zh: "安全提取率 (%)", en: "Safe Withdrawal Rate (%)" }, default: () => 4 },
    { id: "current-assets", type: "number", label: { zh: "当前可投资资产", en: "Current Investable Assets" }, default: () => 600000 },
    { id: "annual-saving", type: "number", label: { zh: "每年新增储蓄", en: "Annual Savings" }, default: () => 160000 },
    { id: "annual-return", type: "number", step: "0.01", label: { zh: "预期年化收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 7 },
  ],
  compute(values) {
    const fireNumber = values["annual-expense"] / Math.max(values["safe-rate"] / 100, 0.0001);
    let assets = values["current-assets"];
    let years = 0;
    const series = [];
    while (assets < fireNumber && years < 60) {
      assets = assets * (1 + values["annual-return"] / 100) + values["annual-saving"];
      years += 1;
      series.push(assets);
    }
    return {
      kpis: [[tPair("FIRE 目标资产", "FIRE Number"), money(fireNumber)], [tPair("当前资产", "Current Assets"), money(values["current-assets"])], [tPair("资金缺口", "Gap"), money(Math.max(fireNumber - values["current-assets"], 0))], [tPair("预计还需年数", "Estimated Years to FIRE"), `${years}`]],
      note: tPair("FIRE 的核心不是尽快离职，而是让工作和生活的主动权更多掌握在自己手里。", "The core of FIRE is not quitting as fast as possible, but gaining more control over how work and life fit together."),
      charts: [{ title: tPair("通往 FIRE 的资产路径", "Path to FIRE"), desc: tPair("看清当前资产和每年新增储蓄是如何一起推动目标的。", "Shows how current assets and annual savings work together toward the FIRE number."), legends: [tPair("资产增长", "Asset growth"), tPair("FIRE 目标线", "FIRE target")], series: [series.length ? series : [values["current-assets"]], Array.from({ length: Math.max(series.length, 1) }, () => fireNumber)] }],
      insights: createSimpleInsights("它把财务独立这个抽象概念，直接变成一个能追踪的具体数字和时间表。", "It turns financial independence from an abstract idea into a trackable number and timeline.", "只要支出、储蓄率或收益率变了，用户就会重新回来看自己距离 FIRE 还有多远。", "Whenever spending, savings, or return assumptions shift, users return to see how close FIRE still is."),
      table: { title: tPair("FIRE 关键变量", "Key FIRE variables"), desc: tPair("这三组数字最值得持续跟踪。", "These are the three groups of numbers worth tracking over time."), headers: [tPair("变量", "Variable"), tPair("当前值", "Current Value"), tPair("说明", "Meaning")], rows: [[tPair("年度支出", "Annual spending"), money(values["annual-expense"]), tPair("决定 FIRE 目标资产", "Defines the FIRE target")], [tPair("每年新增储蓄", "Annual savings"), money(values["annual-saving"]), tPair("决定前进速度", "Shapes the speed of progress")], [tPair("安全提取率", "Withdrawal rate"), pct(values["safe-rate"]), tPair("决定需要多少可投资资产", "Determines how much capital is required")]] },
      article: createSimpleArticle("为什么 FIRE 目标值得单独量化", "Why FIRE deserves its own calculator", "很多人喜欢 FIRE 的理念，但并不知道自己离目标还有多远。只要把支出、安全提取率和资产增长放进一个模型，模糊感就会大幅下降。", "Many people like the idea of FIRE but have no idea how far they are from it. Once spending, withdrawal rate, and asset growth are placed in one model, the path becomes much clearer.", ["先确认自己的真实年度支出。", "再看当前储蓄速度能否支撑目标。", "如果时间过长，再调整支出、收益率或储蓄比例。"], ["Start with a realistic annual-spending figure.", "Then check whether the current savings pace supports the target.", "If the timeline feels too long, adjust spending, return assumptions, or the savings rate."], "FIRE 只适合高收入人群吗？", "Is FIRE only for high earners?", "不一定。收入当然重要，但支出结构和储蓄率同样关键。", "Not necessarily. Income matters, but spending structure and savings rate are just as important."),
    };
  },
},
  "retirement": {
    name: { zh: "退休计算器", en: "Retirement Calculator" },
    category: { zh: "养老规划", en: "Retirement Planning" },
    subtitle: { zh: "把退休这件大事拆成目标资金、现有资产、月度投入和未来缺口四个维度。", en: "Break retirement planning into required assets, existing capital, monthly saving, and future gap." },
    quick: { zh: ["适合 FIRE 与传统退休规划", "自动关联地区币种", "把长期目标具体化"], en: ["Useful for FIRE and traditional retirement", "Currency adapts by region", "Turns a distant goal into a practical target"] },
    features: [
      { id: "current-age", type: "number", label: { zh: "当前年龄", en: "Current Age" }, default: () => 30 },
      { id: "retire-age", type: "number", label: { zh: "计划退休年龄", en: "Retirement Age" }, default: () => 60 },
      { id: "monthly-expense", type: "number", label: { zh: "当前月支出", en: "Current Monthly Spending" }, default: () => region().currency === "CNY" ? 8000 : 3200 },
      { id: "inflation-rate", type: "number", step: "0.01", label: { zh: "通胀率 (%)", en: "Inflation Rate (%)" }, default: () => 2.5 },
      { id: "retirement-years", type: "number", label: { zh: "退休生活年限", en: "Years in Retirement" }, default: () => 25 },
      { id: "post-return-rate", type: "number", step: "0.01", label: { zh: "退休后收益率 (%)", en: "Post-Retirement Return (%)" }, default: () => 3 },
      { id: "current-savings", type: "number", label: { zh: "当前储蓄", en: "Current Savings" }, default: () => region().currency === "CNY" ? 200000 : 50000 },
      { id: "monthly-invest", type: "number", label: { zh: "每月新增储蓄", en: "Monthly Saving" }, default: () => region().currency === "CNY" ? 4000 : 800 },
      { id: "pre-return-rate", type: "number", step: "0.01", label: { zh: "退休前收益率 (%)", en: "Pre-Retirement Return (%)" }, default: () => 6 },
    ],
    compute(values) {
      const yearsLeft = Math.max(values["retire-age"] - values["current-age"], 0);
      const expenseAtRetire = values["monthly-expense"] * (1 + values["inflation-rate"] / 100) ** yearsLeft;
      const m = values["retirement-years"] * 12;
      const realMonthly = ((1 + values["post-return-rate"] / 100) / (1 + values["inflation-rate"] / 100) - 1) / 12;
      const needed = realMonthly <= 0 ? expenseAtRetire * m : expenseAtRetire * 12 * (1 - (1 + realMonthly) ** (-m)) / (realMonthly * 12);
      const preRate = values["pre-return-rate"] / 100 / 12;
      const monthsLeft = yearsLeft * 12;
      const projected = values["current-savings"] * (1 + preRate) ** monthsLeft + (preRate === 0 ? values["monthly-invest"] * monthsLeft : values["monthly-invest"] * (((1 + preRate) ** monthsLeft - 1) / preRate) * (1 + preRate));
      const gap = Math.max(needed - projected, 0);
      return {
        kpis: [[tPair("退休所需资产", "Required Retirement Assets"), money(needed)], [tPair("预计退休时资产", "Projected Assets"), money(projected)], [tPair("资金缺口", "Funding Gap"), money(gap)], [tPair("距退休年数", "Years to Retirement"), `${yearsLeft}`]],
        note: tPair("退休不是一个模糊的未来词，而是一个可以被量化、被拆解、被提前准备的财务目标。", "Retirement should not remain vague. It becomes far more manageable once it is quantified and broken into parts."),
        charts: [
          { title: tPair("资产积累路径", "Asset accumulation path"), desc: tPair("看清当前储蓄和每月新增储蓄如何共同作用。", "See how current savings and monthly additions build together."), legends: [tPair("预计资产", "Projected assets"), tPair("目标资产", "Target assets")], series: [createSeries(projected, yearsLeft || 10), createSeries(needed, yearsLeft || 10)] },
          { title: tPair("退休缺口变化", "Retirement gap trajectory"), desc: tPair("年限拉长时，缺口可能缩小也可能被通胀拉大。", "A longer time horizon can reduce or widen the gap depending on assumptions."), legends: [tPair("缺口", "Gap"), tPair("理想轨迹", "Target path")], series: [createSeries(gap || needed * 0.2, yearsLeft || 10), createSeries((gap || needed * 0.2) * 0.6, yearsLeft || 10)] },
        ],
        insights: [[tPair("最能打动用户的点", "What resonates most"), tPair("它不是告诉用户“你要存很多钱”，而是告诉用户“还差多少、每个月该做什么”。", "It does not just say, 'you need a lot of money.' It tells users how far they are from the goal and what monthly action may help.")], [tPair("适合留存的原因", "Why users return"), tPair("退休规划是长期反复调整的主题，用户会因为收入变化、市场变化、家庭变化而反复回来重算。", "Retirement planning evolves over time, so users return as income, markets, and family situations change.")]],
        table: {
          title: tPair("不同退休年龄下的缺口对比", "Gap comparison by retirement age"),
          desc: tPair("同样的支出和储蓄习惯，退休年龄变化会怎么影响结果。", "See how changing the retirement age affects the outcome while keeping the spending and saving pattern constant."),
          headers: [tPair("退休年龄", "Retirement Age"), tPair("所需资产", "Required Assets"), tPair("资金缺口", "Funding Gap")],
          rows: [55, 60, 65].map((age) => {
            const yearsAlt = Math.max(age - values["current-age"], 0);
            const expenseAlt = values["monthly-expense"] * (1 + values["inflation-rate"] / 100) ** yearsAlt;
            const projectedAlt = values["current-savings"] * (1 + preRate) ** (yearsAlt * 12) + (preRate === 0 ? values["monthly-invest"] * yearsAlt * 12 : values["monthly-invest"] * (((1 + preRate) ** (yearsAlt * 12) - 1) / preRate) * (1 + preRate));
            const needAlt = realMonthly <= 0 ? expenseAlt * m : expenseAlt * 12 * (1 - (1 + realMonthly) ** (-m)) / (realMonthly * 12);
            return [`${age}`, money(needAlt), money(Math.max(needAlt - projectedAlt, 0))];
          }),
        },
        article: {
          blocks: [
            { title: tPair("退休计算器为什么能提高用户留存", "Why retirement tools drive repeat usage"), paragraphs: [tPair("退休规划不是一次性动作，而是持续更新的个人项目。用户每次收入变化、资产变化、家庭结构变化，都会重新计算。对站点来说，这种工具天然具备更高的留存价值。", "Retirement planning is not one decision. It is an ongoing project. As income, savings, markets, and family situations change, users return to recalculate. That makes retirement tools naturally sticky.") ] },
            { title: tPair("如何把结果转化为行动", "How to turn the result into action"), list: [tPair("如果缺口较大，先调整每月储蓄额。", "If the gap is large, first adjust the monthly savings amount."), tPair("如果差距仍大，再考虑延长工作年限或降低退休支出。", "If the gap remains large, consider a later retirement age or lower retirement spending."), tPair("定期复盘参数，而不是只算一次。", "Review assumptions regularly instead of calculating once and forgetting it.") ] },
          ],
          faq: [[tPair("退休后收益率应该填多少？", "What return assumption should I use after retirement?"), tPair("建议更保守一些，因为退休后更重视稳定性和现金流，而不是高波动高收益。", "A more conservative assumption is usually better after retirement because stability and cash flow matter more than aggressive growth.")], [tPair("支出应该按现在的还是未来的？", "Should I use current or future spending?"), tPair("可以先填当前月支出，系统会结合通胀做退休时点的估算。", "Start with your current monthly spending. The calculator will estimate what that may look like at retirement after inflation.")]],
        },
      };
    },
  },
  "etf-return": {
  name: { zh: "ETF 投资收益计算器", en: "ETF Return Calculator" },
  category: { zh: "投资理财", en: "Investing" },
  subtitle: { zh: "结合初始投入、定投、收益率和费率，估算 ETF 长期投资的净值增长。", en: "Estimate long-term ETF growth from an initial investment, recurring contributions, return assumptions, and fees." },
  quick: { zh: ["适合指数基金和 ETF 长期持有", "把费率影响算进去", "适合目标导向型定投"], en: ["Great for long-term ETF investing", "Includes fee drag in the estimate", "Useful for goal-driven investing"] },
  features: [
    { id: "initial", type: "number", label: { zh: "初始投入", en: "Initial Investment" }, default: () => 30000 },
    { id: "monthly", type: "number", label: { zh: "每月定投", en: "Monthly Contribution" }, default: () => 2000 },
    { id: "annual-return", type: "number", step: "0.01", label: { zh: "预期年化收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 8.5 },
    { id: "expense-ratio", type: "number", step: "0.01", label: { zh: "费率 (%)", en: "Expense Ratio (%)" }, default: () => 0.5 },
    { id: "years", type: "number", label: { zh: "持有年限", en: "Holding Years" }, default: () => 15 },
  ],
  compute(values) {
    const netReturn = values["annual-return"] - values["expense-ratio"];
    const months = values.years * 12;
    const total = futureValueMonthly(values.initial, values.monthly, netReturn, months);
    const contribution = values.initial + values.monthly * months;
    return {
      kpis: [[tPair("预计终值", "Projected Value"), money(total)], [tPair("累计投入", "Total Contribution"), money(contribution)], [tPair("净收益（终值-投入）", "Net Gain (Value - Contributions)"), money(total - contribution)], [tPair("净年化假设", "Net Return Assumption"), pct(netReturn)]],
      note: tPair("长期 ETF 收益看起来很平滑，但真正拉开差距的常常是时间和费率这两个变量。", "Long-term ETF outcomes often come down less to drama and more to time and fee drag."),
      charts: [
        { title: tPair("投入与净值增长", "Contributions versus portfolio value"), desc: tPair("看清费率扣除后，净值路径是怎样形成的。", "See how the portfolio grows after fees reduce the net return."), legends: [tPair("累计投入", "Contributions"), tPair("总资产", "Portfolio value")], series: [createSeries(contribution, values.years), createSeries(total, values.years)] },
      ],
      insights: createSimpleInsights("特别适合给长期指数投资用户一个更现实的“净收益”预期。", "It gives long-term index investors a more realistic expectation of net growth.", "用户会反复调费率、收益率和持有时间，是典型的长期规划工具。", "People often revisit it to change fees, returns, and holding periods, which makes it a classic planning tool."),
      table: { title: tPair("不同费率下的终值", "Future value across fee levels"), desc: tPair("费率看起来很小，但时间拉长后差异会明显放大。", "Fees may look small, but the difference compounds over time."), headers: [tPair("费率", "Fee"), tPair("净年化", "Net Return"), tPair("预计终值", "Projected Value")], rows: [0.2, 0.5, 1].map((fee) => [pct(fee), pct(values["annual-return"] - fee), money(futureValueMonthly(values.initial, values.monthly, values["annual-return"] - fee, months))]) },
      article: createSimpleArticle("为什么 ETF 也值得单独算净收益", "Why ETF investors should estimate net growth separately", "很多人看到历史收益率就直接代入，但长期 ETF 投资里，费率、时间和持续投入三者叠加后，终值差异会很明显。", "Many people plug in headline historical returns and stop there, but fees, time, and ongoing contributions can create a very different net outcome over the long run.", ["先看净年化假设，而不是只看毛收益。", "再比较 10 年和 20 年结果的差距。", "如果目标明确，可以反推需要的定投金额。"], ["Focus on the net return assumption, not just the gross return.", "Then compare the 10-year and 20-year outcomes.", "If you have a clear target, you can backsolve the required monthly contribution."], "ETF 费率真的影响很大吗？", "Do ETF fees really matter that much?", "在短期里感觉不明显，但时间越长，费率差带来的终值差距越大。", "It may not feel obvious in the short run, but the longer the horizon, the larger the difference in the final value."),
    };
  },
},
  "dividend-reinvestment": {
  name: { zh: "分红再投资计算器", en: "Dividend Reinvestment Calculator" },
  category: { zh: "投资理财", en: "Investing" },
  subtitle: { zh: "估算分红持续再投入后，股份数量、总市值和分红加速度会怎样变化。", en: "Estimate how reinvesting dividends changes share count, portfolio value, and income growth over time." },
  quick: { zh: ["适合股息型投资者", "看清股数增长路径", "适合长期再投资规划"], en: ["Useful for dividend investors", "Shows the share-growth path", "Great for long-term reinvestment planning"] },
  features: [
    { id: "initial-shares", type: "number", label: { zh: "初始持股", en: "Initial Shares" }, default: () => 500 },
    { id: "share-price", type: "number", step: "0.01", label: { zh: "股价", en: "Share Price" }, default: () => 25 },
    { id: "dividend-yield", type: "number", step: "0.01", label: { zh: "股息率 (%)", en: "Dividend Yield (%)" }, default: () => 4.2 },
    { id: "price-growth", type: "number", step: "0.01", label: { zh: "股价年增幅 (%)", en: "Price Growth (%)" }, default: () => 5 },
    { id: "years", type: "number", label: { zh: "持有年限", en: "Holding Years" }, default: () => 12 },
  ],
  compute(values) {
    let shares = values["initial-shares"];
    let price = values["share-price"];
    const shareSeries = [];
    const valueSeries = [];
    for (let year = 1; year <= values.years; year += 1) {
      const dividend = shares * price * values["dividend-yield"] / 100;
      shares += dividend / price;
      price *= 1 + values["price-growth"] / 100;
      shareSeries.push(shares);
      valueSeries.push(shares * price);
    }
    const finalValue = valueSeries[valueSeries.length - 1] || shares * price;
    return {
      kpis: [[tPair("期末持股", "Ending Shares"), num(shares, 2)], [tPair("预计总市值", "Projected Value"), money(finalValue)], [tPair("持股增幅", "Share Growth"), pct(((shares / values["initial-shares"]) - 1) * 100)], [tPair("股息率", "Dividend Yield"), pct(values["dividend-yield"])]],
      note: tPair("分红再投资的魅力，往往不在第一年，而在股数自己开始长出更多股数之后。", "The power of dividend reinvestment usually appears later, when the growing share count starts generating even more shares."),
      charts: [{ title: tPair("持股与总市值增长", "Share count and total value growth"), desc: tPair("同时看股数和市值增长，比只看收益率更直观。", "Watching both shares and value is often more intuitive than looking at yield alone."), legends: [tPair("持股数量", "Share count"), tPair("总市值", "Portfolio value")], valueType: "number", series: [shareSeries, valueSeries.map((value) => value / Math.max(values["share-price"], 1))] }],
      insights: createSimpleInsights("非常适合股息再投资、养老金组合和稳健现金流型资产规划。", "Excellent for dividend reinvestment, retirement portfolios, and steady-income assets.", "只要股价、股息率或持有年限变化，用户就会回来重算长期效果。", "Users naturally return whenever price assumptions, yield, or holding period changes."),
      table: { title: tPair("年度结果速览", "Annual snapshot"), desc: tPair("看股数与总市值是如何一年一年变化的。", "See how shares and total value evolve year by year."), headers: [tPair("年份", "Year"), tPair("持股数", "Shares"), tPair("总市值", "Portfolio Value")], rows: shareSeries.map((value, index) => [`${index + 1}`, num(value, 2), money(valueSeries[index])]) },
      article: createSimpleArticle("为什么分红再投资适合长期用户", "Why dividend reinvestment fits long-term investors", "很多用户只盯现金分红，却忽略了再投资后的复利效果。把股数增长过程可视化，能明显提高用户对长期策略的理解。", "Many investors focus only on cash dividends and miss the compounding effect of reinvestment. Visualizing the growing share count makes the long-term strategy easier to understand.", ["先看股息率是否稳定。", "再看再投资后股数增长是否明显。", "最后结合价格波动和持有年限判断。"], ["Start with the dividend yield and its stability.", "Then watch whether reinvestment meaningfully increases the share count.", "Finally combine that with price volatility and holding horizon."], "分红再投资一定优于拿现金吗？", "Is reinvesting dividends always better than taking the cash?", "不一定。如果你更需要现金流或价格明显高估，选择会不同。", "Not always. The better choice may differ if you need the cash flow or believe the asset is overpriced."),
    };
  },
},
  "dividend-yield": {
      ...createSeoConfig(
        "股息收益率计算器",
        "Dividend Yield Calculator",
        "投资理财",
        "Investing",
        "快速换算股价、年股息和股息收益率，方便筛选分红型资产。",
        "Convert share price and annual dividend into dividend yield for screening income assets.",
        ["股息率计算器", "分红收益率计算器"],
        ["yield on cost calculator"],
      ),
      quick: {
        zh: ["适合分红股筛选", "快速换算股息率", "比较不同买入价格"],
        en: ["Useful for dividend-stock screening", "Quickly calculate yield", "Compare purchase prices"],
      },
      features: [
        { id: "annual-dividend", type: "number", label: { zh: "每股年股息", en: "Annual Dividend Per Share" }, default: () => 4.8 },
        { id: "share-price", type: "number", label: { zh: "当前股价", en: "Share Price" }, default: () => 80 },
        { id: "shares", type: "number", label: { zh: "持股数量", en: "Number of Shares" }, default: () => 1000 },
      ],
      compute(values) {
        const yieldRate = values["annual-dividend"] / Math.max(values["share-price"], 0.0001) * 100;
        const annualIncome = values["annual-dividend"] * values.shares;
        const marketValue = values["share-price"] * values.shares;
        return financeResult(this, values, {
          kpis: [
            [tPair("股息收益率", "Dividend Yield"), pct(yieldRate)],
            [tPair("年股息收入", "Annual Dividend Income"), money(annualIncome)],
            [tPair("持仓市值", "Portfolio Value"), money(marketValue)],
            [tPair("每股年股息", "Dividend Per Share"), money(values["annual-dividend"])],
          ],
          note: tPair("股息率页最适合帮助用户先筛掉不符合目标收益率的资产。", "A dividend-yield page works well as a first-pass filter for income targets."),
          chartA: annualIncome,
          chartB: marketValue,
          insights: simpleInsights("适合初筛分红股、REITs 和高股息资产。", "Useful for screening dividend stocks, REITs, and high-yield assets.", "股价和分红变化时，用户会回来重新核算。", "Users revisit when price or dividend assumptions change."),
          table: {
            title: tPair("不同股价下的股息率", "Dividend yield at different prices"),
            desc: tPair("看价格变化如何影响股息率判断。", "See how share-price changes affect yield."),
            headers: [tPair("股价", "Share Price"), tPair("股息率", "Dividend Yield"), tPair("年股息收入", "Annual Income")],
            rows: [values["share-price"] * 0.9, values["share-price"], values["share-price"] * 1.1].map((price) => [
              money(price),
              pct(values["annual-dividend"] / Math.max(price, 0.0001) * 100),
              money(values["annual-dividend"] * values.shares),
            ]),
          },
          article: createSimpleInfoSection(
            "如何结合股息率与分红可持续性评估现金流资产",
            "How to evaluate dividend yield alongside payout sustainability",
            "分红型投资者通常先看股息率，再决定是否继续研究公司质量和增长能力。",
            "Income-focused investors usually look at yield first before deciding whether the company deserves deeper analysis on quality or growth.",
            ["先输入每股股息。", "再输入股价。", "最后看收益率。"],
            ["Enter annual dividend per share.", "Then input the share price.", "Finally inspect the yield."],
            "股息率越高越好吗？",
            "Is a higher yield always better?",
            "不一定，过高股息率可能来自股价大跌，也可能意味着风险更高。",
            "Not always. A very high yield can come from a falling share price or imply higher risk.",
          ),
        });
      },
    },
  "cagr": {
  name: { zh: "年化收益率计算器", en: "CAGR Calculator" },
  category: { zh: "投资分析", en: "Investment Analysis" },
  subtitle: { zh: "用统一的年化视角，比较不同投资项目的真实增长效率。", en: "Compare very different investment journeys using a single annualized metric." },
  quick: { zh: ["适合基金、股票、项目对比", "统一不同周期的表现", "适合投资复盘内容"], en: ["Useful for funds, stocks, and projects", "Normalizes different holding periods", "Great for investment retrospectives"] },
  features: [
    { id: "initial-value", type: "number", label: { zh: "初始金额", en: "Initial Value" }, default: () => 100000 },
    { id: "final-value", type: "number", label: { zh: "最终金额", en: "Final Value" }, default: () => 180000 },
    { id: "years", type: "number", label: { zh: "持有年限", en: "Holding Period (Years)" }, default: () => 6 },
  ],
  compute(values) {
    const cagr = ((values["final-value"] / values["initial-value"]) ** (1 / values.years) - 1) * 100;
    const total = ((values["final-value"] - values["initial-value"]) / values["initial-value"]) * 100;
    return {
      kpis: [[tPair("年化收益率", "Annualized Return"), pct(cagr)], [tPair("总回报率", "Total Return"), pct(total)], [tPair("初始金额", "Initial Value"), money(values["initial-value"])], [tPair("最终金额", "Final Value"), money(values["final-value"])]],
      note: tPair("CAGR 最重要的作用，是让不同周期、不同路径的投资结果可以放在同一把尺子上比较。", "CAGR matters because it puts very different investment paths onto the same measuring scale."),
      charts: [{ title: tPair("年化增长路径", "Annualized growth path"), desc: tPair("帮助理解总回报和年化回报之间的差异。", "Shows how total return and annualized return relate to each other."), legends: [tPair("年化路径", "Annualized path"), tPair("线性增长参考", "Linear reference")], series: [createSeries(values["final-value"], values.years), createSeries(values["initial-value"] + (values["final-value"] - values["initial-value"]) * 0.72, values.years)] }],
      insights: [[tPair("最适合比较什么", "Best comparison use"), tPair("非常适合比较两个收益率不同、持有周期不同的项目。", "It is ideal for comparing projects with different durations and return profiles.")], [tPair("为什么用户爱用", "Why users like it"), tPair("它能把“听起来很厉害”的总收益，重新翻译成年化后的真实效率。", "It translates impressive-sounding total gains into a more honest annualized efficiency metric.")]],
      table: { title: tPair("不同终值下的年化结果", "Annualized outcome by final value"), desc: tPair("帮助用户建立年化收益率直觉。", "Helps users build intuition around annualized returns."), headers: [tPair("最终金额", "Final Value"), tPair("总回报率", "Total Return"), tPair("年化收益率", "CAGR")], rows: [1.3, 1.5, 1.8, 2.2].map((ratio) => { const final = values["initial-value"] * ratio; const localCagr = ((final / values["initial-value"]) ** (1 / values.years) - 1) * 100; return [money(final), pct((ratio - 1) * 100), pct(localCagr)]; }) },
      article: { blocks: [{ title: tPair("为什么总收益高，不一定代表效率高", "Why a big total return does not always mean high efficiency"), paragraphs: [tPair("如果一个项目 10 年赚了 80%，另一个项目 5 年赚了 60%，直觉上很难直接比较。CAGR 的意义，就在于把它们统一成每年的增长效率。", "If one project gains 80% over 10 years and another gains 60% over 5 years, direct comparison is difficult. CAGR solves this by turning both into a yearly growth rate.") ] }], faq: [[tPair("CAGR 会反映波动吗？", "Does CAGR reflect volatility?"), tPair("不会。它更像是一种归一化结果展示，不会告诉你中间经历了多大的回撤或波动。", "No. It is a normalized summary metric and does not tell you how volatile the path was.")]] },
    };
  },
},
  "irr": {
  name: { zh: "IRR 内部收益率计算器", en: "IRR Calculator" },
  category: { zh: "投资理财", en: "Investing" },
  subtitle: { zh: "根据项目初始投入和未来现金流，估算内部收益率，适合项目回报比较。", en: "Estimate internal rate of return from an upfront investment and future cash flows." },
  quick: { zh: ["适合项目回报比较", "把现金流统一成一个收益率", "适合投资复盘和方案筛选"], en: ["Useful for project comparison", "Turns cash flows into one rate", "Works for investment review and screening"] },
  features: [
    { id: "initial-outflow", type: "number", label: { zh: "初始投入", en: "Initial Investment" }, default: () => 100000 },
    { id: "year-1", type: "number", label: { zh: "第 1 年现金流", en: "Year 1 Cash Flow" }, default: () => 20000 },
    { id: "year-2", type: "number", label: { zh: "第 2 年现金流", en: "Year 2 Cash Flow" }, default: () => 28000 },
    { id: "year-3", type: "number", label: { zh: "第 3 年现金流", en: "Year 3 Cash Flow" }, default: () => 32000 },
    { id: "year-4", type: "number", label: { zh: "第 4 年现金流", en: "Year 4 Cash Flow" }, default: () => 42000 },
  ],
  compute(values) {
    const cashflows = [-values["initial-outflow"], values["year-1"], values["year-2"], values["year-3"], values["year-4"]];
    const irr = solveIrr(cashflows);
    const totalIn = cashflows.slice(1).reduce((sum, value) => sum + value, 0);
    return {
      kpis: [[tPair("IRR", "IRR"), pct(irr)], [tPair("初始投入", "Initial Investment"), money(values["initial-outflow"])], [tPair("累计回收现金流", "Total Cash In"), money(totalIn)], [tPair("净收益（回款-投入）", "Net Gain (Cash In - Investment)"), money(totalIn - values["initial-outflow"])]],
      note: tPair("IRR 的意义，在于把一串年份不同的现金流折成一个统一收益率，方便和别的项目放在一起比。", "IRR matters because it compresses uneven annual cash flows into one comparable return figure."),
      charts: [
        { title: tPair("现金流回收路径", "Cash-flow recovery path"), desc: tPair("看清回收速度和回本节奏。", "See how quickly the project recovers the upfront investment."), legends: [tPair("累计回收", "Cumulative inflows"), tPair("初始投入", "Initial outflow")], series: [cashflows.slice(1).reduce((arr, value, index) => [...arr, (arr[index - 1] || 0) + value], []), Array.from({ length: 4 }, () => values["initial-outflow"])] },
      ],
      insights: createSimpleInsights("它特别适合比较多个项目、门店、产品线或一次性投资方案。", "It is especially useful when comparing projects, stores, product lines, or one-off investments.", "只要未来现金流假设变化，用户就会回来重新估算回报率。", "Whenever the future cash-flow assumption changes, users naturally return to recalculate the return rate."),
      table: { title: tPair("年度现金流表", "Annual cash-flow table"), desc: tPair("先确认现金流结构，再看 IRR 更有意义。", "IRR becomes more useful once the cash-flow structure is clear."), headers: [tPair("年份", "Year"), tPair("现金流", "Cash Flow"), tPair("累计回收", "Cumulative Inflows")], rows: cashflows.slice(1).map((value, index) => [`${index + 1}`, money(value), money(cashflows.slice(1, index + 2).reduce((sum, item) => sum + item, 0))]) },
      article: createSimpleArticle("为什么 IRR 经常被拿来比较项目", "Why IRR is often used to compare projects", "很多项目的难点不是总利润，而是回本速度和现金流时间分布。IRR 正是拿来衡量这一点的。", "Many projects are difficult to judge from profit alone because timing and payback speed matter. IRR is designed to capture that pattern.", ["先确认现金流是不是按年估算。", "再看 IRR 是否高于你的目标回报率。", "最后结合风险和流动性做判断。"], ["Make sure the cash flows are estimated on a yearly basis.", "Then compare the IRR against your target return.", "Finally layer in risk and liquidity before deciding."], "IRR 越高越好吗？", "Is a higher IRR always better?", "不一定。还要结合现金流稳定性、风险、规模和回本时间一起看。", "Not always. Cash-flow stability, risk, project scale, and payback timing still matter."),
    };
  },
},
  "xirr": {
  name: { zh: "XIRR 投资收益率计算器", en: "XIRR Calculator" },
  category: { zh: "投资理财", en: "Investing" },
  subtitle: { zh: "适合现金流日期不规则的投资回报测算，比如分次申购、分红和赎回。", en: "Useful when investment cash flows happen on irregular dates, such as staggered buys, dividends, and exits." },
  quick: { zh: ["适合真实投资流水", "按日期折现更贴近现实", "适合基金和股权项目复盘"], en: ["Fits real-world transaction timing", "Date-based discounting is more realistic", "Useful for funds and private investments"] },
  features: [
    { id: "invest-date", type: "date", label: { zh: "买入日期", en: "Investment Date" }, default: () => isoDate(addDays(todayIso(), -540)) },
    { id: "invest-amount", type: "number", label: { zh: "买入金额", en: "Investment Amount" }, default: () => 100000 },
    { id: "dividend-date", type: "date", label: { zh: "中途回款日期", en: "Interim Cash-In Date" }, default: () => isoDate(addDays(todayIso(), -180)) },
    { id: "dividend-amount", type: "number", label: { zh: "中途回款金额", en: "Interim Cash-In Amount" }, default: () => 8000 },
    { id: "exit-date", type: "date", label: { zh: "退出日期", en: "Exit Date" }, default: () => todayIso() },
    { id: "exit-amount", type: "number", label: { zh: "退出金额", en: "Exit Amount" }, default: () => 135000 },
  ],
  compute(values) {
    const cashflows = [-values["invest-amount"], values["dividend-amount"], values["exit-amount"]];
    const dates = [values["invest-date"], values["dividend-date"], values["exit-date"]];
    const xirr = solveXirr(cashflows, dates);
    const totalGain = values["dividend-amount"] + values["exit-amount"] - values["invest-amount"];
    const totalDays = Math.max(daysBetween(values["invest-date"], values["exit-date"]), 1);
    return {
      kpis: [[tPair("XIRR", "XIRR"), pct(xirr)], [tPair("持有天数", "Holding Days"), pluralize(totalDays, "天", "day", "days")], [tPair("累计回款", "Total Cash In"), money(values["dividend-amount"] + values["exit-amount"])], [tPair("净收益（回款-投入）", "Net Gain (Cash In - Investment)"), money(totalGain)]],
      note: tPair("当投资不是整整一年、现金流也不是整齐地按年发生时，XIRR 会比普通年化更贴近真实结果。", "When cash flows do not happen neatly on annual boundaries, XIRR gives a truer annualized result than a simple CAGR."),
      charts: [
        { title: tPair("投资时间线", "Investment timeline"), desc: tPair("把买入、回款和退出放在一条真实时间线上。", "Put the buy, interim cash-in, and exit onto a real timeline."), legends: [tPair("投入/回款", "Cash flows"), tPair("累计回款", "Cumulative cash in")], valueType: "currency", labels: [tPair("买入", "Invest"), tPair("中途回款", "Interim"), tPair("退出", "Exit")], series: [[values["invest-amount"], values["dividend-amount"], values["exit-amount"]], [0, values["dividend-amount"], values["dividend-amount"] + values["exit-amount"]]] },
      ],
      insights: createSimpleInsights("比起普通 IRR，它更适合基金申赎、股权退出、分红回款这类真实投资流水。", "It is a better fit than plain IRR for real investment histories with subscriptions, redemptions, dividends, and exits.", "用户经常会根据新的回款时间或退出价格回来重算，更贴合实际复盘场景。", "People often revisit it as payment dates or exit assumptions change, which matches real portfolio reviews."),
      table: { title: tPair("现金流日期表", "Cash-flow schedule"), desc: tPair("先把时间顺序列清楚，再看 XIRR 更容易理解。", "XIRR is easier to interpret once the timing sequence is clear."), headers: [tPair("节点", "Stage"), tPair("日期", "Date"), tPair("金额", "Amount")], rows: [[tPair("买入", "Invest"), formatDate(new Date(`${values["invest-date"]}T00:00:00`)), money(values["invest-amount"])], [tPair("中途回款", "Interim"), formatDate(new Date(`${values["dividend-date"]}T00:00:00`)), money(values["dividend-amount"])], [tPair("退出", "Exit"), formatDate(new Date(`${values["exit-date"]}T00:00:00`)), money(values["exit-amount"])]] },
      article: createSimpleArticle("为什么 XIRR 更贴近真实投资表现", "Why XIRR is closer to real investment performance", "现实中的投资很少刚好整年买入、整年卖出。只要日期不规则，XIRR 就比简单年化更有参考意义。", "Real investments rarely begin and end on neat annual boundaries. As soon as dates become irregular, XIRR is usually the more useful metric.", ["先确认每笔流入和流出的真实日期。", "再确认金额是否包含分红和回款。", "最后再比较 XIRR 是否达到你的目标。"], ["Start by listing the real dates of every cash outflow and inflow.", "Then make sure the amounts include dividends and repayments.", "Finally compare the XIRR against your target return."], "XIRR 和 IRR 的区别是什么？", "What is the difference between IRR and XIRR?", "XIRR 会按真实日期折现，IRR 通常默认现金流间隔规则一致。", "XIRR discounts cash flows using their real dates, while IRR assumes regular spacing."),
    };
  },
},
  "inflation": {
  name: { zh: "通胀影响计算器", en: "Inflation Calculator" },
  category: { zh: "购买力", en: "Purchasing Power" },
  subtitle: { zh: "让用户直观看到一笔钱未来还能买到多少，适合储蓄、教育和退休规划。", en: "Make inflation visible by showing how purchasing power changes over time." },
  quick: { zh: ["适合家庭预算和退休规划", "让抽象通胀变得具体", "适合作为内容引导工具"], en: ["Useful for budgeting and retirement", "Makes inflation tangible", "Works well as educational content"] },
  features: [
    { id: "amount", type: "number", label: { zh: "当前金额", en: "Current Amount" }, default: () => region().currency === "CNY" ? 100000 : 15000 },
    { id: "inflation-rate", type: "number", step: "0.01", label: { zh: "通胀率 (%)", en: "Inflation Rate (%)" }, default: () => 2.5 },
    { id: "years", type: "number", label: { zh: "年限", en: "Years" }, default: () => 10 },
  ],
  compute(values) {
    const future = values.amount * (1 + values["inflation-rate"] / 100) ** values.years;
    const present = values.amount / (1 + values["inflation-rate"] / 100) ** values.years;
    return {
      kpis: [[tPair("未来等值金额", "Future Equivalent Amount"), money(future)], [tPair("折算当前价值", "Present Value Equivalent"), money(present)], [tPair("未来需补足金额", "Extra Amount Needed"), money(future - values.amount)], [tPair("通胀率", "Inflation Rate"), pct(values["inflation-rate"])]],
      note: tPair("很多财务目标失败，不是因为没存钱，而是因为低估了时间和通胀。", "Many plans fail not because people save nothing, but because they underestimate time and inflation."),
      charts: [{ title: tPair("金额与购买力变化", "Nominal amount vs. purchasing power"), desc: tPair("帮助用户理解为什么同样的钱会越来越不经花。", "Explains why the same amount feels smaller over time."), legends: [tPair("未来金额需求", "Future required amount"), tPair("当前购买力", "Current purchasing power")], series: [createSeries(future, values.years), createSeries(values.amount, values.years)] }],
      insights: [[tPair("最适合哪类用户", "Best for"), tPair("适合做教育金、养老、家庭预算和长期目标规划。", "Useful for education funds, retirement, household budgeting, and long-term planning.")], [tPair("它为什么容易转化", "Why it converts well"), tPair("因为它能把一个抽象经济概念，直接翻译成用户每天都能理解的生活成本变化。", "It converts well because it turns an abstract economic concept into a concrete everyday cost story.")]],
      table: { title: tPair("不同通胀率对比", "Comparison across inflation rates"), desc: tPair("通胀率每差一点，长期结果可能差很多。", "Small changes in inflation assumptions can produce large long-term differences."), headers: [tPair("通胀率", "Inflation"), tPair("未来等值金额", "Future Equivalent"), tPair("折算当前价值", "Present Equivalent")], rows: [2, 3, 5].map((rate) => [pct(rate), money(values.amount * (1 + rate / 100) ** values.years), money(values.amount / (1 + rate / 100) ** values.years)]) },
      article: { blocks: [{ title: tPair("为什么长期财务规划必须先做通胀购买力折算", "Why long-term financial plans must adjust for inflation"), paragraphs: [tPair("通胀、购买力、生活成本、退休准备都是高关注主题。只要内容写得足够清楚，它不仅是一个计算器，也是一个理解财务常识的入口页。", "Inflation, purchasing power, cost of living, and retirement readiness are all high-interest topics. When explained clearly, this page becomes more than a calculator. It becomes an educational entry point.") ] }], faq: [[tPair("未来等值金额是什么意思？", "What does future equivalent amount mean?"), tPair("表示如果未来保持同样购买力，你大约需要多少钱。", "It is the amount you may need in the future to keep roughly the same purchasing power.")]] },
    };
  },
},
  "credit-card-minimum": {
  name: { zh: "信用卡最低还款计算器", en: "Credit Card Minimum Payment Calculator" },
  category: { zh: "生活 / 消费", en: "Consumer" },
  subtitle: { zh: "估算只按最低还款额还款时，需要多久还清以及总共要多付多少利息。", en: "Estimate how long a credit-card balance takes to clear and how much interest it costs when you pay only the minimum." },
  quick: { zh: ["适合判断最低还款代价", "看清时间成本和利息成本", "适合拖欠前先看一眼"], en: ["Useful for understanding the cost of minimum payments", "Shows the time and interest trade-off", "Helpful before letting a balance roll"] },
  features: [
    { id: "balance", type: "number", label: { zh: "当前欠款", en: "Current Balance" }, default: () => 15000 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "年利率 (%)", en: "Annual Rate (%)" }, default: () => 18 },
    { id: "minimum-rate", type: "number", step: "0.01", label: { zh: "最低还款比例 (%)", en: "Minimum Payment Rate (%)" }, default: () => 10 },
  ],
  compute(values) {
    const monthlyRate = values["annual-rate"] / 100 / 12;
    let balance = values.balance;
    let months = 0;
    let totalInterest = 0;
    const minimum = (b) => Math.min(b * (1 + monthlyRate), Math.max(b * values["minimum-rate"] / 100, 10));
    const cannotPayOff = balance > 0 && minimum(balance) <= balance * monthlyRate;
    const remainingSeries = [balance];
    const interestSeries = [0];
    while (!cannotPayOff && balance > 0 && months < 1200) {
      const interest = balance * monthlyRate;
      totalInterest += interest;
      balance = Math.max(balance * (1 + monthlyRate) - minimum(balance), 0);
      remainingSeries.push(balance);
      interestSeries.push(totalInterest);
      months += 1;
    }
    const payoff = cannotPayOff ? tPair("无法还清", "No payoff") : balance > 0 ? ">1200" : String(months);
    const cost = balance > 0 ? "—" : money(totalInterest);
    return {
      kpis: [[tPair("预计还清月数", "Months to Pay Off"), payoff], [tPair("累计利息", "Total Interest"), cost], [tPair("首月最低还款额", "Minimum Payment in Month 1"), money(minimum(values.balance))], [tPair("起始欠款", "Starting Balance"), money(values.balance)]],
      note: cannotPayOff ? tPair("当期还款额不足以减少本金。", "The payment cannot reduce principal at this rate.")
        : tPair("假定不再消费，每月最低还款门槛为 10 元，末期最多还清欠款本息。", "Assumes no further spending and a $10 minimum floor, capped at the amount due."),
      charts: [{ title: tPair("余额与累计利息", "Balance and cumulative interest"), desc: tPair("逐月比较剩余本金和已计利息。", "Compare the outstanding balance and accrued interest each month."), legends: [tPair("余额", "Balance"), tPair("累计利息", "Total interest")], series: [remainingSeries, interestSeries], labels: remainingSeries.map((_, i) => String(i)) }],
      insights: createSimpleInsights("最适合让用户直观看到“先缓一缓”到底会贵多少。", "Best used to show how expensive “I will just pay the minimum for now” can become.", "用户会不断调整最低还款比例和余额，去比较哪种处理方式更能减压。", "Users often change the balance and minimum rate to compare which repayment approach relieves pressure better."),
      table: { title: tPair("关键结果表", "Key results"), desc: tPair("把时间和利息两个核心成本直接列出来。", "Puts the time cost and interest cost into one clear view."), headers: [tPair("指标", "Metric"), tPair("结果", "Result"), tPair("说明", "Meaning")], rows: [[tPair("预计月数", "Estimated months"), payoff, tPair("代表会被高利率拖多久", "How long the debt may keep dragging on")], [tPair("累计利息", "Total interest"), cost, tPair("最低还款的真正代价", "The real cost of minimum payments")], [tPair("起始最低还款", "Initial minimum"), money(minimum(values.balance)), tPair("第一个月最少要还多少", "The lowest payment due in month one")]] },
      article: createSimpleArticle("为什么最低还款更适合当应急方案", "Why minimum payments are better treated as an emergency option", "最低还款的价值在于帮你短期腾出现金流，不在于它是划算的长期策略。", "The value of minimum payments is short-term cash-flow relief, not long-term efficiency.", ["如果只是短期压力，可以用来缓冲。", "一旦压力过去，应尽快提高还款额。", "优先避免长期滚动。"], ["If the pressure is temporary, minimum payments can act as a short buffer.", "Once the pressure passes, raise the payment as soon as possible.", "Prioritize avoiding long-term revolving debt."], "最低还款会影响信用吗？", "Do minimum payments affect credit?", "具体影响取决于规则和记录，但长期高负债通常不会是理想状态。", "The exact impact depends on reporting rules, but persistently high revolving debt is rarely ideal."),
    };
  },
},
  "credit-card-interest": {
  name: { zh: "信用卡利息计算器", en: "Credit Card Interest Calculator" },
  category: { zh: "生活 / 消费", en: "Consumer" },
  subtitle: { zh: "估算信用卡欠款在高利率下滚动几个月后会变成多少。", en: "Estimate how a credit-card balance grows when it rolls forward at a high annual interest rate." },
  quick: { zh: ["适合看清拖欠成本", "帮助判断是否要尽快还清", "适合和最低还款工具一起使用"], en: ["Useful for seeing the cost of carrying debt", "Helps decide whether to repay faster", "Pairs well with a minimum-payment calculator"] },
  features: [
    { id: "balance", type: "number", label: { zh: "当前欠款", en: "Current Balance" }, default: () => 12000 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "年利率 (%)", en: "Annual Interest Rate (%)" }, default: () => 18 },
    { id: "months", type: "number", label: { zh: "滚动月数", en: "Months Carried" }, default: () => 12 },
  ],
  compute(values) {
    const monthlyRate = values["annual-rate"] / 100 / 12;
    const futureBalance = values.balance * (1 + monthlyRate) ** values.months;
    const interest = futureBalance - values.balance;
    // Remove binary floating-point noise at half-cent boundaries before currency formatting.
    const firstMonth = Number((values.balance * values["annual-rate"] / 1200).toPrecision(15));
    const thirtyDays = values.balance * (values["annual-rate"] / 100 / 365) * 30;
    return {
      kpis: [[tPair("期末欠款本息", "Ending Balance"), money(futureBalance)], [tPair("累计利息", "Interest Charged"), money(interest)], [tPair("月利率", "Monthly Rate"), pct(values["annual-rate"] / 12)], [tPair("原始欠款", "Starting Balance"), money(values.balance)],
        [tPair("首月利息（按月计息）", "First Month (APR ÷ 12)"), money(firstMonth)],
        [tPair("30 天利息（按日单利）", "30 Days (APR ÷ 365)"), money(thirtyDays)]],
      note: tPair("期末欠款按月复利计算。30 天利息仅供对照，实际金额还取决于每天的余额和免息期。", "The ending balance uses monthly compounding. The 30-day figure is a separate estimate. Daily balances and grace periods can change the charge."),
      charts: [{ title: tPair("欠款滚动变化", "Balance growth over time"), desc: tPair("延迟还款会怎样，图上会看得很直观。", "The chart makes the cost of delaying repayment very visible."), legends: [tPair("欠款余额", "Balance"), tPair("原始欠款", "Starting balance")], series: [Array.from({ length: values.months }, (_, index) => values.balance * (1 + monthlyRate) ** (index + 1)), Array.from({ length: values.months }, () => values.balance)] }],
      insights: createSimpleInsights("它最适合提醒用户，信用卡滚动利息会怎样吞掉未来几个月的现金流。", "It is especially useful as a wake-up call for how revolving interest can consume future cash flow.", "用户常常会反复改月数和利率，评估拖延还款到底有多贵。", "Users often change the months and rate assumptions to see how expensive delay really becomes."),
      table: { title: tPair("时间越长成本越高", "Longer carry, higher cost"), desc: tPair("拖欠时间和利息成本的关系非常直接。", "The relationship between carried time and interest cost is very direct."), headers: [tPair("滚动月数", "Months"), tPair("滚动后欠款（含原欠款+利息）", "Ending balance (balance + interest)"), tPair("累计利息", "Interest")], rows: [1, 3, 6, 12].map((months) => { const balance = values.balance * (1 + monthlyRate) ** months; return [`${months}`, money(balance), money(balance - values.balance)]; }) },
      article: createSimpleArticle("为什么信用卡利息需要尽早算清楚", "Why credit-card interest should be calculated early", "信用卡的痛点不在于今天多付一点，而在于它很容易把未来几个月的预算空间提前吃掉。", "The real pain of credit-card interest is not paying a little more today. It is how quickly it consumes the budget room of the next several months.", ["先看 3 个月和 12 个月会差多少。", "如果利息已经明显偏高，优先加快偿还。", "必要时和最低还款策略一起比较。"], ["Compare the 3-month and 12-month outcomes first.", "If the interest burden is already high, prioritize faster repayment.", "Compare it alongside the minimum-payment scenario if needed."], "只还最低还款会怎样？", "What happens if I only make the minimum payment?", "通常会显著拉长还款时间，并带来更高总利息。", "It usually lengthens the payoff period significantly and increases the total interest cost."),
    };
  },
},
  "credit-card-installment": {
  name: { zh: "信用卡分期计算器", en: "Credit Card Installment Calculator" },
  category: { zh: "生活 / 消费", en: "Consumer" },
  subtitle: { zh: "估算信用卡分期后的每月还款、总手续费和分期总成本，判断分期到底值不值。", en: "Estimate monthly payment, total fees, and full installment cost to judge whether a credit-card installment is worth it." },
  quick: { zh: ["适合刷卡后比较分期成本", "看清月供和总手续费", "适合和最低还款、现金流工具一起判断"], en: ["Useful after a purchase to compare installment cost", "Shows monthly payment and total fees clearly", "Pairs well with minimum-payment and cash-flow tools"] },
  features: [
    { id: "purchase-amount", type: "number", label: { zh: "分期金额", en: "Purchase Amount" }, default: () => 12000 },
    { id: "months", type: "number", label: { zh: "分期期数（月）", en: "Installment Months" }, default: () => 12 },
    { id: "monthly-fee-rate", type: "number", step: "0.01", label: { zh: "每月手续费率 (%)", en: "Monthly Fee Rate (%)" }, default: () => 0.6 },
    { id: "upfront-fee", type: "number", label: { zh: "一次性手续费", en: "Upfront Fee" }, default: () => 0 },
  ],
  compute(values) {
    const monthlyPrincipal = values["purchase-amount"] / Math.max(values.months, 1);
    const monthlyFee = values["purchase-amount"] * values["monthly-fee-rate"] / 100;
    const monthlyPayment = monthlyPrincipal + monthlyFee;
    const totalFees = monthlyFee * values.months + values["upfront-fee"];
    const totalRepayment = values["purchase-amount"] + totalFees;
    const effectiveCostRatio = totalFees / Math.max(values["purchase-amount"], 1) * 100;
    return {
      kpis: [
        [tPair("每月还款", "Monthly Installment"), money(monthlyPayment)],
        [tPair("总手续费", "Total Fees"), money(totalFees)],
        [tPair("分期总支付（含本金+手续费）", "Total Payment (Principal + Fees)"), money(totalRepayment)],
        [tPair("手续费占比", "Fee Ratio"), pct(effectiveCostRatio)],
      ],
      note: tPair("分期最容易让人误判的地方，是月供看起来不高，但总手续费可能已经明显抬高了真实消费成本。", "Installments are easy to underestimate because the monthly bill feels manageable while the total fee quietly raises the real cost of spending."),
      charts: [
        { title: tPair("分期月供拆解", "Monthly installment breakdown"), desc: tPair("把本金和平摊手续费拆开，更容易看出每个月到底在还什么。", "Separates principal and installment fees so you can see what makes up the monthly payment."), legends: [tPair("每月本金", "Monthly principal"), tPair("每月手续费", "Monthly fee")], series: [Array.from({ length: values.months }, () => monthlyPrincipal), Array.from({ length: values.months }, () => monthlyFee)], labels: Array.from({ length: values.months }, (_, index) => lang() === "zh" ? `第${index + 1}期` : `M${index + 1}`) },
        { title: tPair("不同期数下的总成本", "Total cost across installment terms"), desc: tPair("帮助判断拉长期数后，手续费会不会吃掉本来不想付出的成本。", "Shows whether a longer term makes fees meaningfully more expensive."), legends: [tPair("总支付（含本金+手续费）", "Total payment (principal + fees)"), tPair("总手续费", "Total fees")], series: [[3, 6, 12, 24].map((months) => values["purchase-amount"] + values["purchase-amount"] * values["monthly-fee-rate"] / 100 * months + values["upfront-fee"]), [3, 6, 12, 24].map((months) => values["purchase-amount"] * values["monthly-fee-rate"] / 100 * months + values["upfront-fee"])] },
      ],
      insights: createSimpleInsights("最适合在刷卡后比较“现在分期”与“尽快还掉”哪种更轻松也更划算。", "Best used right after a purchase to compare whether installmenting is truly easier and worth the extra cost.", "用户通常会改期数和手续费率，比较哪档月供可以承受、但又不至于把成本拉太高。", "Users usually change the months and fee rate to find a payment that feels manageable without pushing the cost too high."),
      table: {
        title: tPair("不同期数下的分期参考", "Installment comparison by term"),
        desc: tPair("同样金额和手续费率下，期数越长，月供会更轻，但总成本通常更高。", "For the same purchase and fee rate, a longer term lowers the monthly bill but usually increases the total cost."),
        headers: [tPair("期数", "Months"), tPair("每月还款", "Monthly payment"), tPair("总手续费", "Total fees"), tPair("总支付（含本金+手续费）", "Total payment (principal + fees)")],
        rows: [3, 6, 12, 24].map((months) => {
          const fee = values["purchase-amount"] * values["monthly-fee-rate"] / 100 * months + values["upfront-fee"];
          const monthly = values["purchase-amount"] / months + values["purchase-amount"] * values["monthly-fee-rate"] / 100;
          return [`${months}`, money(monthly), money(fee), money(values["purchase-amount"] + fee)];
        }),
      },
      article: createSimpleArticle("为什么信用卡分期不是只看月供就够了", "Why a credit-card installment should not be judged by the monthly payment alone", "很多用户看到分期后每月只多出一点点，就会误以为成本不高。但只要期数拉长，总手续费往往就会累积到一个不能忽视的水平。", "Many users see a small monthly installment and assume the cost is modest. But once the term gets longer, total fees can rise to a level that should not be ignored.", ["先看每月还款是不是能轻松承受。", "再看总手续费会不会让整笔消费明显变贵。", "最后拿它和最低还款、直接还清做对比。"], ["Check whether the monthly installment fits your budget first.", "Then see whether the total fee makes the purchase meaningfully more expensive.", "Finally compare it with minimum payment and full repayment."], "信用卡分期一定比最低还款好吗？", "Is installment always better than minimum payment?", "通常比长期最低还款更可控，因为期数和费用更透明，但是否更划算还要看手续费和你能否尽快还清。", "It is often more predictable than carrying a balance with minimum payments because the term and fees are clearer, but whether it is cheaper still depends on the fee level and how quickly you could repay otherwise."),
    };
  },
},
  "debt-ratio": {
  name: { zh: "负债收入比计算器", en: "Debt-to-Income Calculator" },
  category: { zh: "现金流风险", en: "Cash-Flow Risk" },
  subtitle: { zh: "快速判断每月债务压力是否处于安全区、偏高区还是高风险区。", en: "Quickly assess whether your debt burden sits in a safe, elevated, or risky range." },
  quick: { zh: ["适合办贷前自查", "适合家庭预算评估", "结果非常直观"], en: ["Useful before applying for credit", "Great for household budgeting", "Simple and intuitive results"] },
  features: [
    { id: "monthly-income", type: "number", label: { zh: "月收入", en: "Monthly Income" }, default: () => region().currency === "CNY" ? 18000 : 5000 },
    { id: "monthly-debt", type: "number", label: { zh: "月债务支出", en: "Monthly Debt Payments" }, default: () => region().currency === "CNY" ? 6500 : 1800 },
  ],
  compute(values) {
    const ratio = values["monthly-debt"] / Math.max(values["monthly-income"], 1) * 100;
    const level = ratio < 30 ? tPair("安全", "Safe") : ratio < 50 ? tPair("偏高", "Elevated") : tPair("高风险", "High Risk");
    return {
      kpis: [[tPair("负债收入比", "Debt-to-Income"), pct(ratio)], [tPair("风险等级", "Risk Level"), level], [tPair("月度可支配", "Disposable Left"), money(values["monthly-income"] - values["monthly-debt"])], [tPair("债务占收入", "Debt Share"), pct(ratio)]],
      note: tPair("很多借款问题不是额度问题，而是收入和固定债务之间已经没有安全余地。", "Many borrowing problems are not about approval limits, but about the shrinking safety margin between income and recurring debt."),
      charts: [{ title: tPair("收入与债务占比", "Income versus debt share"), desc: tPair("帮助用户直观看懂现金流空间。", "Shows the amount of breathing room left in the monthly budget."), legends: [tPair("债务支出", "Debt payments"), tPair("收入总额", "Income")], series: [createSeries(values["monthly-debt"] * 12, 4), createSeries(values["monthly-income"] * 12, 4)] }],
      insights: [[tPair("适合什么场景", "Best use case"), tPair("适合贷款前自查、准备买房买车或规划家庭预算的人群。", "Great before applying for credit, financing a car or home, or reviewing household cash flow.")], [tPair("为什么用户愿意留存", "Why it retains users"), tPair("每增加一笔月供或每次收入变化，用户都会回来重新判断自己的压力区间。", "Any new monthly obligation or income change gives users a reason to return and check the pressure zone again.")]],
      table: { title: tPair("风险区间参考", "Risk-zone reference"), desc: tPair("帮助用户快速判断当前所处位置。", "A quick way to understand the current risk zone."), headers: [tPair("区间", "Range"), tPair("风险等级", "Risk"), tPair("解读", "Interpretation")], rows: [["<30%", tPair("安全", "Safe"), tPair("通常说明现金流空间还较充足", "Usually suggests a comfortable monthly buffer")], ["30%-50%", tPair("偏高", "Elevated"), tPair("需要更谨慎控制新增负债", "Calls for more caution before adding debt")], [">50%", tPair("高风险", "High Risk"), tPair("现金流承压明显", "Indicates meaningful monthly pressure")]] },
      article: { blocks: [{ title: tPair("为什么负债收入比是高频工具", "Why debt-to-income is a high-frequency tool"), paragraphs: [tPair("它的输入极少，但结果非常接近现实决策。无论是贷款审批、自我预算还是家庭财务讨论，这个比例都非常有参考价值。", "It requires very little input, yet the output is highly relevant to real decisions. From credit approval to family budgeting, this ratio provides practical guidance.") ] }], faq: [[tPair("数值高就一定贷不到吗？", "Does a high ratio automatically mean no approval?"), tPair("不一定，但通常意味着审批更严格，或者你的现金流安全边际偏低。", "Not necessarily, but it often means stricter underwriting or a thinner monthly safety margin.")]] },
    };
  },
},
  "emergency-fund": {
  name: { zh: "紧急备用金计算器", en: "Emergency Fund Calculator" },
  category: { zh: "储蓄 / 现金流", en: "Savings / Cash Flow" },
  subtitle: { zh: "根据月支出和希望覆盖的月数，算出应急金目标和当前差距。", en: "Estimate the emergency-fund target from your monthly spending and desired coverage period." },
  quick: { zh: ["适合现金流安全规划", "看清应急金缺口", "适合和预算工具联动"], en: ["Useful for cash-safety planning", "Shows the reserve gap clearly", "Pairs well with budgeting tools"] },
  features: [
    { id: "monthly-expense", type: "number", label: { zh: "每月必要支出", en: "Monthly Essential Spending" }, default: () => 12000 },
    { id: "months-covered", type: "number", label: { zh: "希望覆盖月数", en: "Months of Coverage" }, default: () => 6 },
    { id: "current-fund", type: "number", label: { zh: "当前备用金", en: "Current Emergency Fund" }, default: () => 30000 },
    { id: "monthly-save", type: "number", label: { zh: "每月新增储蓄", en: "Monthly Addition" }, default: () => 4000 },
  ],
  compute(values) {
    const target = values["monthly-expense"] * values["months-covered"];
    const gap = Math.max(target - values["current-fund"], 0);
    const monthsNeeded = gap === 0 ? 0 : Math.ceil(gap / Math.max(values["monthly-save"], 1));
    return {
      kpis: [[tPair("应急金目标", "Emergency Fund Target"), money(target)], [tPair("当前差距", "Current Gap"), money(gap)], [tPair("预计补齐时间", "Months to Fill"), `${monthsNeeded}${tPair("个月", " months")}`], [tPair("当前覆盖月数", "Current Coverage"), num(values["current-fund"] / Math.max(values["monthly-expense"], 1), 1)]],
      note: tPair("备用金真正买来的不是收益率，而是遇到变故时不被迫做糟糕决定的空间。", "The real value of an emergency fund is not return. It is having room to avoid bad decisions when life changes suddenly."),
      charts: [{ title: tPair("备用金补齐路径", "Emergency-fund build path"), desc: tPair("看清当前储蓄速度下，需要多久才能达到目标。", "See how long it may take to fully build the reserve at the current savings pace."), legends: [tPair("应急金积累", "Emergency fund"), tPair("目标线", "Target line")], series: [createSeries(target - gap, Math.max(monthsNeeded / 2, 6), 1), Array.from({ length: Math.max(Math.round(monthsNeeded / 2), 6) }, () => target)] }],
      insights: createSimpleInsights("它最适合用来先补安全垫，再去考虑更高波动的投资计划。", "It is most useful as a first step before taking on higher-volatility investing plans.", "每次支出结构变化或换工作前后，用户都可能回来重新算一次。", "Users often return after expense changes or around job transitions to recalculate the right reserve level."),
      table: { title: tPair("不同覆盖月数参考", "Reference by coverage months"), desc: tPair("看看 3 个月、6 个月、12 个月分别意味着什么。", "See what 3, 6, or 12 months of reserves actually mean in money terms."), headers: [tPair("覆盖月数", "Coverage"), tPair("目标金额", "Target"), tPair("当前差距", "Gap")], rows: [3, 6, 12].map((months) => [pluralize(months, "个月", "month", "months"), money(values["monthly-expense"] * months), money(Math.max(values["monthly-expense"] * months - values["current-fund"], 0))]) },
      article: createSimpleArticle("为什么应急金比很多人想的更重要", "Why an emergency fund matters more than many people expect", "突发支出、失业、家庭变动都不会提前打招呼。没有应急金时，最容易被迫借高利率的钱或在错误时点卖出资产。", "Unexpected expenses, job loss, and family changes do not arrive with warning. Without an emergency fund, people are more likely to borrow expensively or sell assets at the wrong time.", ["先确定你的必要支出是多少。", "再决定要覆盖 3 个月、6 个月还是更久。", "补齐备用金后，再去做更积极的投资。"], ["Start by defining essential monthly spending.", "Then decide whether you want 3, 6, or more months of coverage.", "Once the reserve is in place, consider more aggressive investing."], "应急金一定要放现金吗？", "Does the emergency fund need to stay in cash?", "至少核心部分应该保持高流动性和低波动，方便随时使用。", "At least the core portion should stay liquid and low-volatility so it is ready when needed."),
    };
  },
},
  "monthly-budget": {
  name: { zh: "月度预算计算器", en: "Monthly Budget Calculator" },
  category: { zh: "储蓄 / 现金流", en: "Savings / Cash Flow" },
  subtitle: { zh: "把收入和主要支出分类放进同一页，快速看清剩余结余和储蓄空间。", en: "Put income and key spending buckets on one page to reveal leftover cash and savings potential." },
  quick: { zh: ["适合工资发放后做月预算", "看清支出结构", "适合和应急金、净资产工具一起用"], en: ["Useful right after payday", "Shows spending structure clearly", "Pairs well with emergency-fund and net-worth tools"] },
  features: [
    { id: "income", type: "number", label: { zh: "月收入", en: "Monthly Income" }, default: () => 25000 },
    { id: "housing", type: "number", label: { zh: "住房支出", en: "Housing Cost" }, default: () => 8000 },
    { id: "food", type: "number", label: { zh: "饮食支出", en: "Food Cost" }, default: () => 3500 },
    { id: "transport", type: "number", label: { zh: "交通支出", en: "Transport Cost" }, default: () => 1500 },
    { id: "other", type: "number", label: { zh: "其他支出", en: "Other Spending" }, default: () => 4500 },
  ],
  compute(values) {
    const totalExpense = values.housing + values.food + values.transport + values.other;
    const balance = values.income - totalExpense;
    return {
      kpis: [[tPair("本月结余", "Monthly Balance"), money(balance)], [tPair("总支出", "Total Spending"), money(totalExpense)], [tPair("储蓄率", "Savings Rate"), pct((balance / Math.max(values.income, 1)) * 100)], [tPair("住房占比", "Housing Share"), pct((values.housing / Math.max(values.income, 1)) * 100)]],
      note: tPair("预算最重要的作用不是省得极致，而是让你知道钱到底去了哪里。", "The point of a budget is not perfect frugality. It is knowing where the money actually goes."),
      charts: [{ title: tPair("收入与支出结构", "Income and spending structure"), desc: tPair("先把最大的支出找出来，预算就更容易优化。", "Once the biggest spending buckets are visible, the budget becomes easier to improve."), legends: [tPair("收入", "Income"), tPair("支出", "Spending")], series: [[values.income, values.income, values.income, values.income], [totalExpense, totalExpense, totalExpense, totalExpense]], labels: createQuarterLabels(4) }],
      insights: createSimpleInsights("特别适合想知道自己为什么存不下钱、哪一类支出最需要收口的用户。", "Great for users who want to know why savings are stuck and which spending bucket deserves attention first.", "收入和支出每个月都在变化，预算工具天然适合月度重复使用。", "Income and spending change month by month, so budgeting tools are naturally revisited often."),
      table: { title: tPair("支出分类表", "Spending category table"), desc: tPair("看清每一类支出占收入的多少。", "See how much each category takes out of income."), headers: [tPair("分类", "Category"), tPair("金额", "Amount"), tPair("占收入比例", "Share of Income")], rows: [[tPair("住房", "Housing"), money(values.housing), pct((values.housing / Math.max(values.income, 1)) * 100)], [tPair("饮食", "Food"), money(values.food), pct((values.food / Math.max(values.income, 1)) * 100)], [tPair("交通", "Transport"), money(values.transport), pct((values.transport / Math.max(values.income, 1)) * 100)], [tPair("其他", "Other"), money(values.other), pct((values.other / Math.max(values.income, 1)) * 100)]] },
      article: createSimpleArticle("为什么月度预算不该只看剩多少钱", "Why budgeting should go beyond what is left over", "真正有用的预算不是月底看看账户里剩多少，而是提前知道哪些支出会吞掉最多现金流。", "A useful budget is not just checking what remains at the end of the month. It is seeing in advance which categories consume the most cash flow.", ["先找最大支出项。", "再判断能不能优化频率或金额。", "最后把结余优先分配给应急金和长期目标。"], ["Identify the largest spending category first.", "Then decide whether its frequency or amount can be optimized.", "Finally direct the leftover balance toward an emergency fund and long-term goals."], "预算是不是越细越好？", "Does a budget need to be ultra-detailed?", "不一定。先抓住几类大头支出，通常比把所有小额消费记得很细更有效。", "Not necessarily. Getting the biggest categories right is often more effective than tracking every tiny purchase in detail."),
    };
  },
},
  "net-worth": {
  name: { zh: "净资产计算器", en: "Net Worth Calculator" },
  category: { zh: "储蓄 / 现金流", en: "Savings / Cash Flow" },
  subtitle: { zh: "把现金、投资、房产和负债放到一起，快速知道自己真正拥有多少净资产。", en: "Combine cash, investments, property, and debt to reveal your real net worth." },
  quick: { zh: ["适合年度财务盘点", "看清资产与负债结构", "适合和预算、FIRE 工具联动"], en: ["Useful for annual financial reviews", "Shows asset and debt structure clearly", "Pairs well with budgeting and FIRE planning"] },
  features: [
    { id: "cash", type: "number", label: { zh: "现金与存款", en: "Cash and Deposits" }, default: () => 150000 },
    { id: "investments", type: "number", label: { zh: "投资资产", en: "Investments" }, default: () => 260000 },
    { id: "property", type: "number", label: { zh: "房产市值", en: "Property Market Value" }, default: () => 500000 },
    { id: "other-assets", type: "number", label: { zh: "其他资产", en: "Other Assets" }, default: () => 50000 },
    { id: "debt", type: "number", label: { zh: "总负债", en: "Total Debt" }, default: () => 300000 },
  ],
  compute(values) {
    const totalAssets = values.cash + values.investments + values.property + values["other-assets"];
    const netWorth = totalAssets - values.debt;
    return {
      kpis: [[tPair("净资产", "Net Worth"), money(netWorth)], [tPair("总资产", "Total Assets"), money(totalAssets)], [tPair("总负债", "Total Debt"), money(values.debt)], [tPair("负债率", "Debt Ratio"), pct((values.debt / Math.max(totalAssets, 1)) * 100)]],
      note: tPair("净资产比单看收入更能反映你现在所处的位置，因为它把过去的积累和当前的负担都算进来了。", "Net worth often reveals your real financial position more clearly than income alone because it includes both accumulated assets and current obligations."),
      charts: [{ title: tPair("资产与负债结构", "Asset and debt structure"), desc: tPair("看清财富是由哪几部分构成的。", "See which components make up your financial position."), legends: [tPair("总资产", "Total assets"), tPair("总负债", "Total debt")], series: [[totalAssets, totalAssets, totalAssets, totalAssets], [values.debt, values.debt, values.debt, values.debt]], labels: createQuarterLabels(4) }],
      insights: createSimpleInsights("特别适合做年度复盘，判断自己到底是在变得更富，还是只是收入看起来不错。", "Great for annual reviews and for asking whether wealth is truly growing, not just income.", "资产价格、房贷和投资会变化，用户会不断回来更新自己的净资产位置。", "As property values, debt, and investments change, users return to update their net-worth picture."),
      table: { title: tPair("净资产结构表", "Net-worth breakdown"), desc: tPair("最有用的是看结构，而不是只看一个总数。", "The structure is often more useful than the total alone."), headers: [tPair("项目", "Item"), tPair("金额", "Amount"), tPair("说明", "Meaning")], rows: [[tPair("现金与存款", "Cash"), money(values.cash), tPair("流动性最高", "Most liquid")], [tPair("投资资产", "Investments"), money(values.investments), tPair("决定增长性", "Drives growth")], [tPair("房产市值", "Property market value"), money(values.property), tPair("未扣除房贷", "Before mortgage debt")], [tPair("其他资产", "Other assets"), money(values["other-assets"]), tPair("其他计入总资产的项目", "Included in total assets")], [tPair("总负债", "Debt"), money(values.debt), tPair("决定净资产被扣掉多少", "Subtracts from net worth")]] },
      article: createSimpleArticle("为什么净资产比月收入更值得长期跟踪", "Why net worth deserves long-term tracking", "收入只能告诉你一个月赚了多少，净资产才会告诉你你到底留下了什么。", "Income shows how much you earned this month. Net worth shows what you actually kept and built over time.", ["每年固定做一次净资产盘点。", "把资产和负债分开记录。", "重点关注净资产是否稳定增长。"], ["Run a net-worth review at least once a year.", "Track assets and liabilities separately.", "Focus on whether net worth is growing steadily over time."], "净资产是负数是不是很糟？", "Is a negative net worth always terrible?", "不一定。买房初期、创业早期都可能出现负数，关键是趋势是否在改善。", "Not always. It is common early in a mortgage or a new business. What matters most is whether the trend is improving."),
    };
  },
},
  "savings-goal": {
  name: { zh: "储蓄目标计算器", en: "Savings Goal Calculator" },
  category: { zh: "目标规划", en: "Goal Planning" },
  subtitle: { zh: "从目标金额反推每月该存多少，让目标不再停留在愿望层面。", en: "Backsolve the monthly savings needed to turn a vague goal into a plan." },
  quick: { zh: ["适合买房首付与教育金规划", "从目标倒推行动", "适合做长期留存工具"], en: ["Useful for down payments and education goals", "Turns goals into monthly action", "Naturally sticky for long-term planning"] },
  features: [
    { id: "goal-amount", type: "number", label: { zh: "目标金额", en: "Target Amount" }, default: () => region().currency === "CNY" ? 500000 : 120000 },
    { id: "current-savings", type: "number", label: { zh: "当前存款", en: "Current Savings" }, default: () => region().currency === "CNY" ? 100000 : 12000 },
    { id: "years", type: "number", label: { zh: "目标年限", en: "Time Horizon (Years)" }, default: () => 5 },
    { id: "annual-rate", type: "number", step: "0.01", label: { zh: "预期收益率 (%)", en: "Expected Annual Return (%)" }, default: () => 2.8 },
  ],
  compute(values) {
    const r = values["annual-rate"] / 100 / 12;
    const n = values.years * 12;
    const futureCurrent = values["current-savings"] * (1 + r) ** n;
    const gap = Math.max(values["goal-amount"] - futureCurrent, 0);
    const monthly = r === 0 ? gap / n : gap / ((((1 + r) ** n - 1) / r) * (1 + r));
    return {
      kpis: [[tPair("目标差额", "Goal Gap"), money(gap)], [tPair("建议月储蓄", "Suggested Monthly Saving"), money(monthly)], [tPair("目标金额", "Target Amount"), money(values["goal-amount"])], [tPair("当前进度", "Current Progress"), pct((values["current-savings"] / Math.max(values["goal-amount"], 1)) * 100)]],
      note: tPair("目标一旦拆解到每月行动，执行感会远高于只写一个模糊愿望。", "Once a goal is translated into a monthly action, it becomes far more executable than a vague ambition."),
      charts: [{ title: tPair("达成目标的积累路径", "Path toward the target"), desc: tPair("看清目标金额与实际积累之间的关系。", "See the relationship between the target and the expected savings path."), legends: [tPair("目标线", "Target line"), tPair("预计积累", "Projected savings")], series: [createSeries(values["goal-amount"], values.years), createSeries(values["goal-amount"] - gap + gap * 0.95, values.years)] }],
      insights: [[tPair("Feature", "Feature"), tPair("用户填入目标金额、时间和已有存款后，系统直接给出月储蓄建议。", "The page lets users enter a goal, timeline, and current savings, then directly returns a practical monthly target.")], [tPair("Benefit", "Benefit"), tPair("非常适合下次回来继续调参，比如缩短时间、提高目标或增加回报预期。", "It is ideal for repeat visits as users adjust the timeline, target, or expected return over time.")]],
      table: { title: tPair("不同年限下的月储蓄要求", "Monthly saving requirement by timeline"), desc: tPair("同样的目标，时间不同，行动压力差异很大。", "The same target can feel very different depending on the time horizon."), headers: [tPair("目标年限", "Years"), tPair("建议月储蓄", "Suggested Monthly Saving"), tPair("目标差额", "Gap")], rows: [3, 5, 8].map((year) => { const months = year * 12; const future = values["current-savings"] * (1 + r) ** months; const localGap = Math.max(values["goal-amount"] - future, 0); const localMonthly = r === 0 ? localGap / months : localGap / ((((1 + r) ** months - 1) / r) * (1 + r)); return [`${year}${tPair("年", " years")}`, money(localMonthly), money(localGap)]; }) },
      article: { blocks: [{ title: tPair("为什么从目标反推，比从收入正推更容易坚持", "Why goal-based saving often works better"), paragraphs: [tPair("很多用户知道自己“应该多存钱”，但不知道具体该存多少。目标反推的优势，在于它能把抽象的愿望变成具体数字。", "Many users know they should save more but do not know how much. Backsolving from a goal turns an abstract wish into a concrete number.") ] }], faq: [[tPair("收益率是不是必须填写？", "Do I need to add a return assumption?"), tPair("建议填写一个保守值。即使你只是做存款规划，也可以更接近现实地估算目标难度。", "A conservative return assumption is usually helpful. Even for pure saving plans, it creates a more realistic estimate.")]] },
    };
  },
},
  "paycheck": {
    ...createSeoConfig("工资到手计算器", "Paycheck Calculator", "税务", "Tax", "根据时薪、每周工时和扣税比例快速估算工资到手金额。", "Estimate net paycheck from hourly pay, weekly hours, and withholding assumptions.", ["美国工资计算器", "时薪到手计算器"], ["hourly paycheck calculator", "take-home pay calculator"]),
    quick: {
      zh: ["适合英语国家时薪工作者", "快速看税前和到手差异", "适合谈薪和排班比较"],
      en: ["Useful for hourly workers", "Compare gross pay and take-home pay fast", "Helpful for scheduling and pay comparisons"],
    },
    features: [
      { id: "hourly-rate", type: "number", step: "0.01", label: { zh: "时薪", en: "Hourly Rate" }, default: () => 24 },
      { id: "hours-per-week", type: "number", step: "0.5", label: { zh: "每周工时", en: "Hours per Week" }, default: () => 40 },
      { id: "tax-rate", type: "number", step: "0.1", label: { zh: "预估扣税比例 (%)", en: "Estimated Tax / Withholding (%)" }, default: () => 20 },
      { id: "weeks-per-month", type: "number", step: "0.01", label: { zh: "每月换算周数", en: "Weeks per Month" }, default: () => 4.33 },
    ],
    compute(values) {
      const gross = values["hourly-rate"] * values["hours-per-week"] * values["weeks-per-month"];
      const tax = gross * values["tax-rate"] / 100;
      const net = gross - tax;
      return financeResult(this, values, {
        kpis: [
          [tPair("月税前工资", "Monthly Gross Pay"), money(gross)],
          [tPair("预估扣税", "Estimated Withholding"), money(tax)],
          [tPair("月到手工资", "Monthly Net Pay"), money(net)],
          [tPair("周税前工资", "Weekly Gross Pay"), money(values["hourly-rate"] * values["hours-per-week"])],
        ],
        note: tPair("对于英语国家的时薪工作者，真正重要的不是时薪本身，而是排班后一个月大概能到手多少。", "For hourly workers in English-speaking markets, the key number is not the hourly rate itself but what the month will likely feel like after withholding."),
        chartA: gross,
        chartB: net,
        insights: simpleInsights("适合比较班次、时薪调整和兼职方案。", "Useful for comparing schedules, pay raises, and side jobs.", "对比全职加班、调薪幅度或副业排班时，按预扣税后的净到手金额比较最准确。", "Comparing net pay after withholding gives a far more reliable picture when weighing overtime, raises, or extra shifts."),
        table: {
          title: tPair("工资拆解", "Paycheck breakdown"),
          desc: tPair("看税前、扣税和税后更容易判断排班值不值得。", "Gross, withholding, and net values help judge whether a schedule is worth it."),
          headers: [tPair("项目", "Item"), tPair("金额", "Amount"), tPair("说明", "Meaning")],
          rows: [
            [tPair("周税前", "Weekly gross"), money(values["hourly-rate"] * values["hours-per-week"]), "-"],
            [tPair("月税前", "Monthly gross"), money(gross), tPair("按平均月周数换算", "Converted from average weeks per month")],
            [tPair("月到手", "Monthly net"), money(net), tPair("扣除预估税费后", "After estimated withholding")],
          ],
        },
        article: createSimpleInfoSection("如何从时薪与周工时准确推算月度可支配收入", "Translating hourly wages into monthly spendable income", "很多英语国家用户按时薪工作，真正做决定时关心的是排班之后能拿到多少，而不是时薪数字本身。", "Many users in English-speaking countries work hourly and care more about what they take home after scheduling than the hourly rate itself.", ["先填时薪。", "再填每周工时。", "最后看税后到手。"], ["Enter the hourly rate first.", "Then weekly hours.", "Finally inspect the net paycheck."], "结果是精确工资单吗？", "Is this an exact payslip?", "不是，它更适合作为快速估算和比较。", "No. It is best used as a quick estimate and comparison tool."),
      });
    },
  },
  "income-tax": {
    name: { zh: "个税计算器", en: "Income Tax Calculator" },
    category: { zh: "税务 / 薪资", en: "Tax / Payroll" },
    subtitle: { zh: "快速估算税后收入，帮助你判断跳槽、谈薪或跨城市工作的真实到手变化。", en: "Estimate take-home pay quickly to evaluate compensation changes, negotiations, or relocation." },
    quick: { zh: ["自动按地区匹配税务说明", "适合谈薪与预算规划", "看清税后收入而不是只看税前"], en: ["Region-aware tax guidance", "Useful for salary planning", "Focus on what you actually take home"] },
    features: [
      { id: "monthly-income", type: "number", label: { zh: "税前月收入", en: "Monthly Gross Income" }, default: () => region().currency === "CNY" ? 20000 : 6000 },
      { id: "social-insurance", type: "number", label: { zh: "社保/福利扣除", en: "Social / Benefits Deduction" }, default: () => region().currency === "CNY" ? 3000 : 700 },
      { id: "special-deduction", type: "number", label: { zh: "专项附加扣除", en: "Extra Deductions" }, default: () => region().currency === "CNY" ? 1000 : 400 },
    ],
    compute(values) {
      const taxConfig = currentTaxSettings();
      const taxable = Math.max(values["monthly-income"] - values["social-insurance"] - values["special-deduction"] - taxConfig.standardDeduction, 0);
      const rates = taxConfig.standardDeduction === 5000
        ? [[36000, 3, 0], [144000, 10, 2520], [300000, 20, 16920], [420000, 25, 31920], [660000, 30, 52920], [960000, 35, 85920], [Infinity, 45, 181920]]
        : [[24000, 10, 0], [72000, 18, 1200], [180000, 24, 6000], [Infinity, 30, 15000]];
      const annualTaxable = taxable * 12;
      const match = rates.find(([limit]) => annualTaxable <= limit);
      const annualTax = Math.max(annualTaxable * (match[1] / 100) - match[2], 0);
      const monthlyTax = annualTax / 12;
      const takeHome = values["monthly-income"] - values["social-insurance"] - monthlyTax;
      return {
        kpis: [
          [tPair("税后月收入", "Net Monthly Income"), money(takeHome)],
          [tPair("预估月税额", "Estimated Monthly Tax"), money(monthlyTax)],
          [tPair("综合扣除后应税额", "Taxable Income"), money(taxable)],
          [tPair("税负比例", "Tax Burden"), pct((monthlyTax / Math.max(values["monthly-income"], 1)) * 100)],
        ],
        taxModel: { standardDeduction: taxConfig.standardDeduction, bands: rates },
        note: taxConfig.note,
        charts: [
          { title: tPair("税前与税后收入对比", "Gross vs. net pay"), desc: tPair("直观看懂收入被税费和扣除影响后的变化。", "See clearly how deductions and taxes affect take-home pay."), legends: [tPair("税前收入", "Gross"), tPair("税后收入", "Net")], series: [createSeries(values["monthly-income"] * 12, 6), createSeries(takeHome * 12, 6)] },
          { title: tPair("提薪后的到手增幅", "After-tax effect of a raise"), desc: tPair("税前增加不一定等于到手等比例增加。", "A raise before tax does not always translate linearly after tax."), legends: [tPair("税前增长", "Gross raise"), tPair("税后增长", "Net raise")], series: [createSeries(values["monthly-income"] * 1.2, 5), createSeries(takeHome * 1.12, 5)] },
        ],
        insights: [
          [tPair("适合哪些场景", "Best use cases"), tPair("谈 offer、做年预算、比较不同城市薪资时都很有用。", "Useful for job offers, annual budgeting, and comparing compensation across cities.")],
          [tPair("最容易忽略的点", "Most commonly overlooked"), tPair("很多人只看税前涨薪，却没有意识到税后实际提升可能比想象中小。", "Many people focus only on gross salary and underestimate how much smaller the net improvement can be.")],
        ],
        table: {
          title: tPair("不同收入水平的税后参考", "Take-home reference by income band"),
          desc: tPair("以当前扣除参数为基础，查看不同薪资下的大致到手变化。", "Based on the current deduction inputs, compare rough take-home results across salary levels."),
          headers: [tPair("税前月收入", "Gross"), tPair("税后月收入", "Net"), tPair("税负比例", "Tax Burden")],
          rows: [0.8, 1, 1.2].map((ratio) => {
            const gross = values["monthly-income"] * ratio;
            const taxableAlt = Math.max(gross - values["social-insurance"] - values["special-deduction"] - taxConfig.standardDeduction, 0);
            const annualAlt = taxableAlt * 12;
            const matched = rates.find(([limit]) => annualAlt <= limit);
            const taxAlt = Math.max(annualAlt * (matched[1] / 100) - matched[2], 0) / 12;
            return [money(gross), money(gross - values["social-insurance"] - taxAlt), pct((taxAlt / gross) * 100)];
          }),
        },
        article: {
          blocks: [
            { title: tPair("为什么税后收入比税前数字更重要", "Why take-home pay matters more than gross pay"), paragraphs: [tPair("真正决定生活质量和储蓄能力的，不是合同上的税前数字，而是每个月实际到账的金额。个税计算器最大的价值，是把“看起来很高”的收入，拆成真实可以支配的现金流。", "What shapes your lifestyle and savings capacity is not the gross number in the contract, but the amount that actually reaches your account each month. The real value of an income tax calculator is turning a headline salary into spendable cash flow."), tPair(`考虑到 ${region().countryName} 的税务环境与福利扣除习惯会不同，页面默认使用更贴近该地区的说明与币种。`, `Because tax systems and payroll deductions differ by market, this page adapts its defaults and guidance to ${region().countryName}.`)] },
            { title: tPair("如何把结果用在现实决策里", "How to use the result in real decisions"), list: [tPair("比较两个 offer 时，优先看税后差额。", "When comparing offers, prioritize net-income difference."), tPair("做月预算时，用税后收入减去固定支出。", "Use after-tax income, not gross income, for budgeting."), tPair("如果跨地区工作，注意币种、社保和扣除口径差异。", "If you move across regions, note changes in currency, payroll deductions, and tax assumptions.") ] },
          ],
          faq: [
            [tPair("为什么税后结果只是估算？", "Why is the net-pay result only an estimate?"), tPair("因为各国税务制度、社保缴纳基数、专项扣除和个人情况可能不同。这个结果适合做初步判断，不等于最终薪资单。", "Tax systems, payroll deductions, and personal situations differ across countries and employers. This result is designed for early decision-making, not for replacing an official payslip.")],
            [tPair("跨国求职时还能用吗？", "Can I use it for cross-border job decisions?"), tPair("可以。它特别适合用来做相对比较，但正式决定前仍建议核对当地税务和雇主福利规则。", "Yes. It is especially useful for relative comparison, but you should still confirm the local tax rules and employer benefit setup before making a final decision.")],
          ],
        },
      };
    },
  },
  "profit-margin": {
    ...createSeoConfig("利润率计算器", "Profit Margin Calculator", "经营 / 成本", "Business / Margin", "快速计算收入、成本、利润和利润率，适合报价和经营分析。", "Calculate revenue, cost, profit, and margin for pricing and operations.", ["净利润率计算器"], ["profit ratio calculator"]),
    quick: { zh: ["适合报价与经营分析", "看收入与利润关系", "适合小团队和个体经营"], en: ["Useful for pricing and operations", "See revenue and profit relation", "Good for small businesses"] },
    features: [
      { id: "revenue", type: "number", step: "0.01", label: { zh: "营业收入", en: "Revenue" }, default: () => 100000 },
      { id: "cost", type: "number", step: "0.01", label: { zh: "总成本", en: "Total Cost" }, default: () => 68000 },
    ],
    compute(values) {
      const profit = values.revenue - values.cost;
      const margin = profit / Math.max(values.revenue, 1) * 100;
      return financeResult(this, values, {
        kpis: [[tPair("利润", "Profit"), money(profit)], [tPair("利润率", "Profit Margin"), pct(margin)], [tPair("收入", "Revenue"), money(values.revenue)], [tPair("成本", "Cost"), money(values.cost)], [tPair("成本加价率", "Markup"), values.cost > 0 ? pct(profit / values.cost * 100) : "—"]],
        note: tPair("利润率最适合做报价前后的快速判断，先看利润有没有留下来。", "Profit margin is useful before and after pricing decisions: first see whether enough profit remains."),
        chartA: values.revenue,
        chartB: values.cost,
        insights: simpleInsights("适合报价、活动复盘和渠道利润判断。", "Useful for pricing, campaign review, and channel profit evaluation.", "只要收入或成本变动，这个页面就值得再次打开。", "Any change in revenue or cost makes this worth revisiting."),
        table: { title: tPair("不同收入情景", "Different revenue scenarios"), desc: tPair("看收入变化后利润率如何变化。", "See how margin changes as revenue changes."), headers: [tPair("收入", "Revenue"), tPair("利润", "Profit"), tPair("利润率", "Margin")], rows: [0.9, 1, 1.1].map((ratio) => { const revenue = values.revenue * ratio; const profitAlt = revenue - values.cost; return [money(revenue), money(profitAlt), pct(profitAlt / Math.max(revenue, 1) * 100)]; }) },
        article: createSimpleInfoSection("报价与经营复盘时如何用利润率守住安全边际", "How to use profit margin to protect pricing and unit economics", "经营者经常需要快速看一单生意值不值得做，利润率页能直接解决这个高频问题。", "Operators often need to decide quickly whether a deal is worth taking. A margin page answers that frequent question directly.", ["先填收入。", "再填总成本。", "最后看利润和利润率。"], ["Enter revenue first.", "Then total cost.", "Finally inspect profit and margin."], "利润率多少才算健康？", "What profit margin is considered healthy?", "没有绝对标准，要看行业、固定成本和增长阶段。", "There is no universal answer. It depends on industry, fixed cost, and growth stage."),
      });
    },
  },
  "gross-margin": {
    ...createSeoConfig("毛利率计算器", "Gross Margin Calculator", "经营 / 成本", "Business / Margin", "计算售价、进货成本、毛利润和毛利率，适合电商、零售和服务定价。", "Calculate selling price, cost, gross profit, and gross margin.", ["毛利润计算器"], ["gross profit calculator"]),
    quick: { zh: ["适合零售与电商", "看售价和进货成本", "适合调价试算"], en: ["Useful for retail and ecommerce", "See price and product cost", "Good for repricing analysis"] },
    features: [
      { id: "sale-price", type: "number", label: { zh: "销售收入", en: "Selling Price" }, default: () => 299 },
      { id: "product-cost", type: "number", label: { zh: "产品成本", en: "Product Cost" }, default: () => 168 },
    ],
    compute(values) {
      const grossProfit = values["sale-price"] - values["product-cost"];
      const margin = grossProfit / Math.max(values["sale-price"], 1) * 100;
      return financeResult(this, values, {
        kpis: [[tPair("毛利润", "Gross Profit"), money(grossProfit)], [tPair("毛利率", "Gross Margin"), pct(margin)], [tPair("销售收入", "Revenue"), money(values["sale-price"])], [tPair("产品成本", "Product Cost"), money(values["product-cost"])]],
        note: tPair("毛利率页适合先算单品、再算整体，避免忙了一圈却没有空间覆盖运营费用。", "A gross-margin page helps you validate unit economics before you scale."),
        chartA: values["sale-price"],
        chartB: values["product-cost"],
        insights: simpleInsights("适合商品报价、促销折扣和单品筛选。", "Useful for product pricing, promotions, and SKU screening.", "调价格、调成本时，用户会反复回来对比。", "Users revisit whenever prices or costs change."),
        table: { title: tPair("不同售价情景", "Different pricing scenarios"), desc: tPair("看售价变化后毛利率会怎么变。", "See how gross margin changes under different prices."), headers: [tPair("售价", "Price"), tPair("毛利润", "Gross Profit"), tPair("毛利率", "Gross Margin")], rows: [0.9, 1, 1.1].map((ratio) => { const price = values["sale-price"] * ratio; return [money(price), money(price - values["product-cost"]), pct((price - values["product-cost"]) / Math.max(price, 1) * 100)]; }) },
        article: createSimpleInfoSection("为什么毛利率要单独看", "Why gross margin should be viewed separately", "毛利率不是最终利润，但它决定了你有没有空间覆盖营销、人工和管理费用。", "Gross margin is not final profit, but it determines whether there is room to cover marketing, labor, and overhead.", ["先看单件毛利。", "再看毛利率。", "最后再估算固定成本。"], ["Start with unit gross profit.", "Then gross margin.", "Finally estimate fixed overhead."], "毛利率高就一定赚钱吗？", "Does a high gross margin always mean profitability?", "不一定，还要看投放、人工、租金和其他费用。", "Not always. Advertising, labor, rent, and other overhead still matter."),
      });
    },
  },
  "sales-tax": {
    ...createSeoConfig("销售税计算器", "Sales Tax Calculator", "税务", "Tax", "输入税前金额和税率，快速算出销售税和税后总价。", "Enter a pre-tax amount and tax rate to calculate sales tax and the final total.", ["美国销售税计算器"], ["sales tax estimator", "after tax total calculator"]),
    quick: {
      zh: ["适合美国和英语国家消费场景", "快速看税后总价", "适合购物和报价比较"],
      en: ["Built for US and English-market purchases", "See the after-tax total instantly", "Useful for shopping and price comparisons"],
    },
    features: [
      { id: "amount", type: "number", label: { zh: "税前金额", en: "Pre-Tax Amount" }, default: () => 100 },
      { id: "tax-rate", type: "number", step: "0.01", label: { zh: "销售税率 (%)", en: "Sales Tax Rate (%)" }, default: () => 8.25 },
    ],
    compute(values) {
      const tax = values.amount * values["tax-rate"] / 100;
      const total = values.amount + tax;
      return financeResult(this, values, {
        kpis: [
          [tPair("税前金额", "Pre-Tax Amount"), money(values.amount)],
          [tPair("销售税", "Sales Tax"), money(tax)],
          [tPair("税后总价", "After-Tax Total"), money(total)],
          [tPair("税率", "Tax Rate"), pct(values["tax-rate"])],
        ],
        note: tPair("英语国家消费里，很多商品展示的是税前价格，所以税后总价才是更接近真实支付的数字。", "In many English-speaking markets, listed prices are often pre-tax, so the after-tax total is closer to what you actually pay."),
        chartA: total,
        chartB: tax,
        insights: simpleInsights("适合购物、报价、合同和服务费用前做快速判断。", "Useful before shopping, comparing quotes, or paying for services.", "跨州采购或大额设备下单前，把地方附加税一并计入能避免预算超支。", "Including combined state and local tax rates upfront prevents budget surprises on larger purchases and invoices."),
        table: {
          title: tPair("价格拆解", "Price breakdown"),
          desc: tPair("把税前价格、税额和总价拆开更容易做预算。", "Breaking out the pre-tax amount, tax, and total makes budgeting easier."),
          headers: [tPair("项目", "Item"), tPair("金额", "Amount"), tPair("说明", "Meaning")],
          rows: [
            [tPair("税前金额", "Pre-tax"), money(values.amount), "-"],
            [tPair("税额", "Tax"), money(tax), tPair("按税率计算", "Calculated from the entered rate")],
            [tPair("总价", "Total"), money(total), tPair("最终支付参考", "Final payment estimate")],
          ],
        },
        article: createSimpleInfoSection("税前标价与含税结算在预算管理中的差异", "Accounting for pre-tax pricing vs. out-the-door cost", "对很多英语国家用户来说，商品价格是否含税会直接影响购物决策、预算和报价比较。", "For many users in English-speaking markets, whether a price is tax-inclusive directly affects shopping decisions, budgeting, and quote comparisons.", ["先看税前金额。", "再看税额。", "最后确认税后总价。"], ["Start with the pre-tax amount.", "Then inspect the tax amount.", "Finally confirm the after-tax total."], "销售税一定是统一税率吗？", "Is sales tax always a single flat rate?", "不一定，不同州、城市和产品类别可能有差异。", "Not always. States, cities, and product categories can differ."),
      });
    },
  },
  "vat": {
  name: { zh: "增值税计算器", en: "VAT Calculator" },
  category: { zh: "税务", en: "Tax" },
  subtitle: { zh: "快速拆分税前金额、税额和含税总价，适合报价、开票和成本核算。", en: "Split the pre-tax amount, VAT amount, and tax-inclusive total for quoting and invoicing." },
  quick: { zh: ["适合报价和开票", "税前税后结果一页看清", "适合个体户和商家"], en: ["Useful for quotes and invoices", "Shows before-tax and after-tax values clearly", "Helpful for businesses and freelancers"] },
  features: [
    { id: "base-amount", type: "number", label: { zh: "报价金额", en: "Quoted Amount" }, default: () => 10000 },
    { id: "price-basis", type: "select", label: { zh: "报价口径", en: "Price Basis" }, default: "net", options: [
      { value: "net", label: { zh: "不含税价，加税", en: "Net price · add VAT" } },
      { value: "gross", label: { zh: "含税价，反算", en: "Gross price · remove VAT" } },
    ] },
    { id: "vat-rate", type: "number", step: "0.01", label: { zh: "税率 (%)", en: "VAT Rate (%)" }, default: () => 13 },
  ],
  compute(values) {
    const net = values["price-basis"] === "gross" ? values["base-amount"] / (1 + values["vat-rate"] / 100) : values["base-amount"];
    const vat = net * values["vat-rate"] / 100;
    const total = net + vat;
    return {
      kpis: [[tPair("未税金额", "Pre-tax Amount"), money(net)], [tPair("增值税", "VAT Amount"), money(vat)], [tPair("含税金额", "Tax-inclusive Total"), money(total)], [tPair("税率", "VAT Rate"), pct(values["vat-rate"])]],
      note: tPair("做报价时把税额拆清楚，往往比只报一个总价更容易避免误会。", "Separating the tax component often prevents confusion better than quoting only one total price."),
      charts: [{ title: tPair("税前与税额结构", "Pre-tax amount and VAT structure"), desc: tPair("一眼看清总价里有多少属于税额。", "See at a glance how much of the total comes from tax."), legends: [tPair("未税金额", "Pre-tax"), tPair("税额", "VAT")], series: [[net, net, net, net], [vat, vat, vat, vat]], labels: createQuarterLabels(4) }],
      insights: createSimpleInsights("适合做开票、报价、合同金额拆分和税负预估。", "Useful for invoicing, quoting, contract pricing, and tax estimation.", "每当税率、报价或成本变化时，用户都会回来重算。", "Whenever rates, quotes, or costs change, users have a reason to recalculate."),
      table: { title: tPair("税额拆分结果", "VAT breakdown"), desc: tPair("报价和沟通时最常用的三个数字。", "The three numbers most often used in quoting and communication."), headers: [tPair("项目", "Item"), tPair("金额", "Amount"), tPair("说明", "Meaning")], rows: [[tPair("未税金额", "Pre-tax amount"), money(net), tPair("商品或服务本身价格", "The underlying price of the good or service")], [tPair("增值税", "VAT amount"), money(vat), tPair("需要额外计入的税费", "The tax amount to add")], [tPair("含税金额", "Tax-inclusive total"), money(total), tPair("最终对外展示或结算金额", "The final quoted or settled amount")]] },
      article: createSimpleArticle("为什么报价时最好把增值税拆出来", "Why VAT should be separated in pricing", "如果客户或合作方不知道总价里税额占了多少，后续沟通很容易出现认知偏差。", "If a client or partner does not know how much of the total is tax, pricing discussions often become more confusing later.", ["先确认报价是未税还是含税。", "再确认适用税率。", "最后把税额和总价一起列出来。"], ["Confirm whether the quote is pre-tax or tax-inclusive first.", "Then confirm the applicable rate.", "Finally list both the tax amount and the total price."], "不同税率下都能用吗？", "Can I use it for different VAT rates?", "可以，只要填入当前适用税率即可。", "Yes. Just enter the applicable VAT rate for your case."),
    };
  },
},
  "exchange-rate": {
  name: { zh: "汇率转换计算器", en: "Exchange Rate Calculator" },
  category: { zh: "汇率 / 跨境", en: "FX / Cross-border" },
  subtitle: { zh: "适合出境消费、国际收款、留学预算和跨境电商场景。", en: "Useful for travel spending, cross-border payments, study-abroad budgets, and global commerce." },
  quick: { zh: ["按地区自动匹配默认币种", "适合旅行和跨境支付", "支持手动输入实时汇率"], en: ["Default currency adapts by region", "Useful for travel and cross-border payments", "Manual rate input supports live quotes"] },
  features: [
    { id: "amount", type: "number", label: { zh: "原金额", en: "Source Amount" }, default: () => 1000 },
    { id: "rate", type: "number", step: "0.0001", label: { zh: "汇率", en: "Exchange Rate" }, default: () => 7.25 },
  ],
  compute(values) {
    const converted = values.amount * values.rate;
    return {
      kpis: [[tPair("兑换结果", "Converted Amount"), num(converted, 4)], [tPair("使用汇率", "Applied Rate"), num(values.rate, 4)], [tPair("原金额", "Source Amount"), num(values.amount, 2)], [tPair("目标币种", "Target Currency"), region().currency]],
      note: tPair("跨境成本往往藏在汇率细节里，提前算清楚能避免预算失真。", "Small FX differences can distort a cross-border budget. Calculating first keeps expectations realistic."),
      charts: [{ title: tPair("不同汇率下的兑换结果", "Converted value across rates"), desc: tPair("方便用户判断汇率波动带来的影响。", "Shows how small rate changes affect the converted amount."), legends: [tPair("当前汇率", "Current rate"), tPair("较低汇率", "Lower rate")], series: [createSeries(converted, 5), createSeries(converted * 0.95, 5)] }],
      insights: [[tPair("用户为什么会反复用", "Why users return"), tPair("汇率每天都可能变化，旅行、留学和跨境交易用户会反复回来试算。", "Exchange rates move constantly, so travel, education, and commerce users naturally revisit this tool.")], [tPair("最常见换汇成本提示", "FX spread check"), tPair("大额换汇前建议分批比对银行牌价、信用卡跨境费率与第三方汇款工具的实际到手金额。", "Before converting larger sums, compare bank wire spreads, card FX fees, and multi-currency transfer costs side by side.")]],
      table: { title: tPair("常见汇率波动区间", "Common rate fluctuation scenarios"), desc: tPair("帮助用户理解汇率变动 1%-3% 的预算影响。", "See how 1% to 3% FX moves affect the budget."), headers: [tPair("场景", "Scenario"), tPair("汇率", "Rate"), tPair("兑换结果", "Converted Amount")], rows: [[tPair("当前", "Current"), num(values.rate, 4), num(converted, 4)], [tPair("下跌 1%", "Down 1%"), num(values.rate * 0.99, 4), num(values.amount * values.rate * 0.99, 4)], [tPair("上涨 3%", "Up 3%"), num(values.rate * 1.03, 4), num(values.amount * values.rate * 1.03, 4)]] },
      article: { blocks: [{ title: tPair("跨境换汇与国际支付为什么要看真实有效汇率", "Why effective exchange rates matter in cross-border payments"), paragraphs: [tPair("无论是海外旅行、留学缴费、跨境电商结汇还是国际汇款，牌价与实际到账金额之间往往隔着银行点差与手续费。提前把汇率换算与预算缓冲算清楚，能有效减少换汇损耗。", "FX pages naturally align with travel, education, cross-border commerce, and global payment search intent. Combined with scenario-driven content, they can become both useful and discoverable.") ] }], faq: [[tPair("这里的汇率是实时的吗？", "Is the rate live?"), tPair("当前页面采用手动输入模式，适合对照银行、支付平台或交易软件的实时汇率使用。", "This page uses manual-rate input, which works well when you want to match the latest quote from a bank, broker, or payment service.")]] },
    };
  },
}
  };

  // Currency-aware realistic defaults patch for US (USD) vs CN (CNY)
  const US_DEFAULTS = {
    "loan": { "principal": 320000, "annual-rate": 6.45, "years": 30 },
    "prepayment": { "remaining-balance": 280000, "annual-rate": 6.5, "remaining-years": 25, "prepay-amount": 25000 },
    "rent-vs-buy": { "home-price": 420000, "down-ratio": 20, "mortgage-rate": 6.45, "years": 7, "monthly-rent": 2350, "home-growth": 3.2 },
    "down-payment": { "home-price": 400000, "down-ratio": 20, "annual-rate": 6.45, "years": 30 },
    "mortgage-amortized": { "principal": 320000, "annual-rate": 6.45, "years": 30 },
    "mortgage-principal": { "principal": 320000, "annual-rate": 6.45, "years": 30 },
    "mortgage-rate-change": { "principal": 300000, "old-rate": 6.95, "new-rate": 5.75, "years": 25 },
    "combination-loan": { "fund-principal": 250000, "fund-rate": 6.1, "commercial-principal": 70000, "commercial-rate": 7.4, "years": 30 },
    "fire-retirement": { "annual-expense": 54000, "safe-rate": 4, "current-assets": 140000, "annual-saving": 28000, "annual-return": 7.5 },
    "etf-return": { "initial": 15000, "monthly": 650, "annual-return": 8.5, "expense-ratio": 0.08, "years": 20 },
    "cagr": { "initial-value": 25000, "final-value": 46500, "years": 6 },
    "irr": { "initial-outflow": 50000, "year-1": 14000, "year-2": 17500, "year-3": 19500, "year-4": 22000 },
    "xirr": { "invest-date": "2025-01-15", "invest-amount": 25000, "dividend-date": "2025-09-15", "dividend-amount": 1200, "exit-date": "2026-07-15", "exit-amount": 29800 },
    "inflation": { "amount": 10000, "inflation-rate": 3.0, "years": 10 },
    "credit-card-minimum": { "balance": 6500, "annual-rate": 21.99, "minimum-rate": 3 },
    "credit-card-interest": { "balance": 5000, "annual-rate": 21.99, "months": 12 },
    "credit-card-installment": { "purchase-amount": 2400, "months": 12, "monthly-fee-rate": 0.75, "upfront-fee": 0 },
    "debt-ratio": { "monthly-income": 7200, "monthly-debt": 2150 },
    "emergency-fund": { "monthly-expense": 3800, "months-covered": 6, "current-fund": 9500, "monthly-save": 750 },
    "monthly-budget": { "income": 6400, "housing": 2100, "food": 750, "transport": 480, "other": 950 },
    "net-worth": { "cash": 28000, "investments": 115000, "property": 380000, "other-assets": 22000, "debt": 265000 },
    "savings-goal": { "goal-amount": 50000, "current-savings": 8000, "years": 4, "annual-rate": 4.25 },
    "profit-margin": { "revenue": 45000, "cost": 29500 },
    "vat": { "base-amount": 1200, "vat-rate": 20 },
    "exchange-rate": { "amount": 1000, "rate": 0.92 }
  };

  const CN_DEFAULTS = {
    "loan": { "principal": 1000000, "annual-rate": 3.25, "years": 30 },
    "prepayment": { "remaining-balance": 850000, "annual-rate": 3.65, "remaining-years": 25, "prepay-amount": 150000 },
    "mortgage-affordability": { "monthly-income": 22000, "other-debt": 1500, "dti-limit": 40, "annual-rate": 3.25, "years": 30, "down-payment": 450000 },
    "401k": { "monthly-contribution": 2400, "employer-match": 100, "annual-rate": 6.5, "years": 25, "starting-balance": 50000 },
    "roth-ira": { "annual-contribution": 36000, "annual-rate": 6.5, "years": 25, "starting-balance": 40000 },
    "paycheck": { "hourly-rate": 85, "hours-per-week": 40, "tax-rate": 15, "weeks-per-month": 4.33 }
  };

  Object.entries(calculatorConfigs).forEach(([slug, cfg]) => {
    cfg.formula = FORMULA_NOTES[slug] || null;
    if (slug === "combination-loan") {
      cfg.name = { zh: "组合贷款计算器", en: "Split & Piggyback Mortgage Calculator" };
      cfg.subtitle = {
        zh: "同时测算公积金与商业贷款两部分的月供、总利息和合并现金流。",
        en: "Calculate combined monthly payments and total interest across primary and secondary mortgage tranches."
      };
    }
    cfg.features.forEach((field) => {
      const origDefault = field.default;
      field.default = () => {
        if (isZh() && CN_DEFAULTS[slug] && CN_DEFAULTS[slug][field.id] !== undefined) {
          return CN_DEFAULTS[slug][field.id];
        }
        if (!isZh() && US_DEFAULTS[slug] && US_DEFAULTS[slug][field.id] !== undefined) {
          return US_DEFAULTS[slug][field.id];
        }
        return typeof origDefault === "function" ? origDefault() : origDefault;
      };
    });
  });

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function familyForSlug(slug) {
    const g = CATALOG_GROUPS.find((item) => item.slugs.includes(slug));
    return g ? g.id : "business";
  }

  function getDefaultValues(config) {
    return Object.fromEntries(
      config.features.map((item) => {
        const raw = typeof item.default === "function" ? item.default() : item.default;
        if (item.type === "date" || item.type === "time" || item.type === "datetime-local" || item.type === "text") {
          return [item.id, String(raw ?? "")];
        }
        if (item.type === "select") {
          return [item.id, item.valueType === "number" ? parseFloat(raw || "0") : raw];
        }
        return [item.id, parseFloat(raw || "0")];
      })
    );
  }

  function formatFieldValue(field, value) {
    if (field.type === "select") {
      const opt = (field.options || []).find((o) => String(o.value) === String(value));
      return opt ? localizedPairText(opt.label) : String(value);
    }
    if (field.type !== "number") return String(value);
    const digits = field.step && String(field.step).includes(".") ? String(field.step).split(".")[1].length : 0;
    return num(Number(value), digits);
  }

  function comparisonFieldCandidates(config) {
    const features = config.features.filter((f) => f.type === "number" || f.type === "select");
    const match = (patterns) => features.find((item) => patterns.some((p) => item.id.includes(p)));
    const picks = [];
    [
      match(["year", "term", "month", "age"]),
      match(["rate", "yield", "return", "interest", "tax", "margin"]),
      match(["principal", "amount", "balance", "income", "revenue", "price", "invest", "contribution"]),
    ].filter(Boolean).forEach((item) => {
      if (!picks.includes(item)) picks.push(item);
    });
    features.forEach((item) => {
      if (!picks.includes(item)) picks.push(item);
    });
    return picks.slice(0, 2);
  }

  function comparisonValues(field, currentValue) {
    if (field.type === "select") {
      return (field.options || []).slice(0, 3).map((item) => item.value);
    }
    const value = Number(currentValue);
    if (!Number.isFinite(value)) return [];
    if (field.id.includes("year") || field.id.includes("term") || field.id.includes("age")) {
      const base = Math.max(Math.round(value), 1);
      return [Math.max(base - 5, 1), base, base + 5];
    }
    if (field.id.includes("rate") || field.id.includes("yield") || field.id.includes("return") || field.id.includes("interest")) {
      return [Math.max(Number((value - 1).toFixed(2)), 0), value, Number((value + 1).toFixed(2))];
    }
    return [value * 0.85, value, value * 1.15].map((v) => Math.max(v, 0));
  }

  function buildComparisonTables(config, values, result) {
    const tables = [];
    if (result.table && result.table.rows?.length) {
      tables.push(result.table);
    }
    comparisonFieldCandidates(config).forEach((field) => {
      const digits = field.step && String(field.step).includes(".") ? String(field.step).split(".")[1].length : 0;
      const candidates = comparisonValues(field, values[field.id])
        .map((item) => (field.type === "select" ? item : Number(Number(item).toFixed(digits))))
        .filter((item, idx, arr) => arr.findIndex((x) => String(x) === String(item)) === idx);
      if (candidates.length < 2) return;
      const rows = candidates.map((cand) => {
        const alt = config.compute({ ...values, [field.id]: cand });
        return [
          formatFieldValue(field, cand),
          alt.kpis[0]?.[1] || "--",
          alt.kpis[1]?.[1] || "--",
          alt.kpis[2]?.[1] || "--",
        ];
      });
      const label = localizedPairText(field.label);
      tables.push({
        title: tPair(`${label}敏感度对比`, `Sensitivity by ${label}`),
        desc: tPair("保持其余输入不变，观察单一核心变量上下浮动时的结果差异。", "Hold other inputs constant to see how shifting this single driver changes the outcome."),
        headers: [
          label,
          result.kpis[0]?.[0] || tPair("指标 1", "Metric 1"),
          result.kpis[1]?.[0] || tPair("指标 2", "Metric 2"),
          result.kpis[2]?.[0] || tPair("指标 3", "Metric 3"),
        ],
        rows,
      });
    });
    return tables.slice(0, 3);
  }

  function buildPresets(config, slug) {
    const family = familyForSlug(slug);
    const numericFields = config.features.filter((f) => f.type === "number");
    if (!numericFields.length) return [];
    const defaults = getDefaultValues(config);
    const scale = (factor) => Object.fromEntries(
      numericFields.map((field) => {
        const digits = field.step && String(field.step).includes(".") ? String(field.step).split(".")[1].length : 0;
        return [field.id, Number((defaults[field.id] * factor).toFixed(digits))];
      })
    );
    const labels = {
      mortgage: [tPair("保守预算 (-15%)", "Conservative (-15%)"), tPair("基准方案", "Baseline"), tPair("压力测试 (+18%)", "Stress Test (+18%)")],
      investing: [tPair("稳健起步", "Conservative"), tPair("标准计划", "Baseline Plan"), tPair("加速投入 (+25%)", "Accelerated (+25%)")],
      cashflow: [tPair("紧缩模式", "Lean Buffer"), tPair("当前基准", "Baseline"), tPair("高压负载", "High Load")],
      business: [tPair("低水位 (-15%)", "Low Case (-15%)"), tPair("标准测算", "Baseline"), tPair("增长情景 (+20%)", "Growth Case (+20%)")],
    }[family] || [tPair("偏低", "Lower"), tPair("基准", "Baseline"), tPair("偏高", "Higher")];
    const factors = family === "investing" ? [0.8, 1, 1.25] : family === "business" ? [0.85, 1, 1.2] : [0.85, 1, 1.18];
    return factors.map((f, i) => ({ label: labels[i], values: scale(f) }));
  }

  function relatedSlugsFor(slug) {
    const custom = {
      "mortgage-amortized": ["mortgage-principal", "prepayment", "mortgage-rate-change", "loan"],
      "mortgage-principal": ["mortgage-amortized", "prepayment", "combination-loan", "down-payment"],
      "mortgage-rate-change": ["prepayment", "mortgage-amortized", "combination-loan", "mortgage-principal"],
      "combination-loan": ["down-payment", "mortgage-amortized", "mortgage-rate-change", "mortgage-affordability"],
      "rent-vs-buy": ["mortgage-affordability", "down-payment", "mortgage-amortized", "monthly-budget"],
      "down-payment": ["mortgage-affordability", "mortgage-amortized", "combination-loan", "savings-goal"],
      "credit-card-interest": ["credit-card-minimum", "credit-card-installment", "debt-ratio", "monthly-budget"],
      "credit-card-installment": ["credit-card-interest", "credit-card-minimum", "loan", "monthly-budget"],
      "debt-ratio": ["mortgage-affordability", "monthly-budget", "loan", "net-worth"],
      "monthly-budget": ["emergency-fund", "savings-goal", "net-worth", "debt-ratio"],
      "net-worth": ["monthly-budget", "debt-ratio", "emergency-fund", "retirement"],
      "emergency-fund": ["monthly-budget", "savings-goal", "paycheck", "debt-ratio"],
      "savings-goal": ["emergency-fund", "sip-compound", "monthly-budget", "down-payment"],
      "income-tax": ["paycheck", "monthly-budget", "401k", "retirement"],
      "paycheck": ["income-tax", "monthly-budget", "savings-goal", "emergency-fund"],
      "profit-margin": ["gross-margin", "sales-tax", "vat", "exchange-rate"],
      "gross-margin": ["profit-margin", "vat", "sales-tax", "exchange-rate"],
      "exchange-rate": ["vat", "sales-tax", "gross-margin", "profit-margin"],
      "sales-tax": ["vat", "exchange-rate", "gross-margin", "monthly-budget"],
      "vat": ["sales-tax", "gross-margin", "profit-margin", "exchange-rate"],
      "irr": ["xirr", "cagr", "sip-compound", "etf-return"],
      "xirr": ["irr", "cagr", "dividend-reinvestment", "etf-return"],
      "cagr": ["irr", "xirr", "etf-return", "inflation"],
      "dividend-yield": ["dividend-reinvestment", "etf-return", "cagr", "xirr"],
      "dividend-reinvestment": ["dividend-yield", "etf-return", "sip-compound", "cagr"],
      "etf-return": ["sip-compound", "dividend-reinvestment", "cagr", "xirr"],
      "fire-retirement": ["retirement", "inflation", "401k", "net-worth"],
      "retirement": ["fire-retirement", "inflation", "401k", "roth-ira"],
      "inflation": ["retirement", "savings-goal", "cagr", "fire-retirement"],
      "loan": ["prepayment", "mortgage-affordability", "rent-vs-buy", "down-payment"],
      "prepayment": ["loan", "mortgage-rate-change", "mortgage-principal", "sip-compound"],
      "mortgage-affordability": ["down-payment", "debt-ratio", "rent-vs-buy", "loan"],
      "sip-compound": ["401k", "roth-ira", "fire-retirement", "inflation"],
      "401k": ["roth-ira", "fire-retirement", "retirement", "sip-compound"],
      "roth-ira": ["401k", "sip-compound", "fire-retirement", "etf-return"],
      "credit-card-minimum": ["credit-card-interest", "credit-card-installment", "debt-ratio", "monthly-budget"],
      "profit-margin": ["gross-margin", "sales-tax", "vat", "exchange-rate"],
      "paycheck": ["income-tax", "monthly-budget", "401k", "emergency-fund"],
    };
    const group = CATALOG_GROUPS.find((g) => g.slugs.includes(slug));
    const pool = [...(custom[slug] || []), ...(group ? group.slugs : [])].filter((s) => s !== slug && calculatorConfigs[s]);
    return [...new Set(pool)].slice(0, 4);
  }

  function buildFaqList(slug, config, article) {
    const family = familyForSlug(slug);
    if (slug === "credit-card-interest") {
      return [
        [
          tPair("信用卡每月利息怎么算？", "How do I calculate monthly interest on my credit card?"),
          tPair("把年利率除以 12 得到月利率，再乘以欠款余额。例如欠款 12000 元，年利率 18%，首月利息为 180 元。若不还款也不新增消费，下个月的计息本金会包含这笔利息。",
            "The monthly periodic rate is APR ÷ 12. Use Balance × APR ÷ 12 for the first month. A $5,000 balance at 21.99% APR costs $91.63 rounded to cents. The projection compounds monthly with no new charges or payments."),
        ],
        [
          tPair("如何按年利率换算信用卡每天的利息？", "How to calculate credit card interest charges from APR?"),
          tPair("按全年 365 天计息，日利率为年利率 ÷ 365。假设余额不变且不按日复利，12000 元 × (18% ÷ 365) × 30 天约为 177.53 元。账单天数、还款时间、免息期和发卡行计息规则都会影响实际费用。",
            "With a daily periodic rate of APR ÷ 365, use Balance × (APR ÷ 365) × 30 days for an unchanged balance without daily compounding. At 21.99% on $5,000 that is $90.37. Check the issuer’s day count, daily balances, compounding and grace period."),
        ],
        ...(article?.faq || []),
      ];
    }
    const extras = {
      mortgage: [
        [
          tPair("等额本息与缩短年限怎么取舍？", "How should I weigh monthly payment vs. total lifetime interest?"),
          tPair("如果家庭现金流有波动或有更高回报的低风险去处，可优先保证月供安全垫；如果利率偏高且现金充裕，缩短年限或提前还本能显著削减总利息。", "Prioritize a comfortable monthly payment first so your emergency reserve stays intact; if your loan APR exceeds safe after-tax investment yields, extra principal payments cut lifetime interest fastest.")
        ],
        [
          tPair("结果包含房产税、物业费和房屋保险吗？", "Does the baseline loan payment include property tax, HOA, or homeowner insurance?"),
          tPair("基础本息计算仅涵盖银行贷款本金与利息，实际买房月度持有支出还应预留物业费、维修基金及当地房产税费。", "Standard principal-and-interest math covers loan amortization only. Budget separately for property taxes, homeowners insurance, PMI, and HOA dues.")
        ]
      ],
      investing: [
        [
          tPair("长期复利测算填多少年化收益率比较客观？", "What annual return assumption is realistic for long-term projections?"),
          tPair("建议同时对比 5%（保守固收/平衡组合）、7%–8%（长期宽基权益均值）两档，并搭配通胀计算器折算真实购买力，避免单一乐观预期。", "Test a conservative 5%–6% case alongside a 7%–8% historical equity baseline, and cross-check with a 2.5%–3% inflation assumption to view real purchasing power.")
        ],
        [
          tPair("基金费率或税费相差 0.5% 影响大吗？", "Does a 0.50% difference in fees or tax drag matter over 20+ years?"),
          tPair("在 20～30 年复利周期里，每年 0.5% 的费率损耗往往会吞噬终值的 8%～12%，长期定投应优先选择低费率工具与免税/递延账户。", "Over a 20- to 30-year horizon, a 0.50% annual fee drag can erode 8% to 12% of ending wealth because lost fees stop compounding.")
        ]
      ],
      cashflow: [
        [
          tPair("有信用卡欠款时，应该先存备用金还是先还卡债？", "Should I pay off high-APR credit card debt before building a full emergency fund?"),
          tPair("通常建议先留出 1 个月基础生活费作为极小应急垫，随后优先消灭年化 18%+ 的高息滚动卡债，清零后再补齐 3～6 个月完整备用金。", "A common framework is keeping a starter 1-month cash buffer first, aggressively clearing 18%–24% APR revolving card balances next, then expanding emergency reserves to 6 months.")
        ],
        [
          tPair("负债收入比（DTI）控制在多少以内比较安全？", "What Debt-to-Income (DTI) ratio is considered financially healthy?"),
          tPair("一般建议总债务月供占税前月收入不超过 36%（其中住房月供不超过 28%）；超过 43% 时新申请房贷和周转抗风险能力都会明显收紧。", "Keeping total monthly debt payments below 36% of gross income (and housing below 28%) preserves healthy cash flow; above 43%, mortgage qualification tightens sharply.")
        ]
      ],
      business: [
        [
          tPair("毛利率（Margin）和加价率（Markup）有什么区别？", "What is the difference between Profit Margin and Markup?"),
          tPair("利润率 = 利润 ÷ 售价，加价率 = 利润 ÷ 成本。例如成本 100 卖 150，加价率是 50%，但毛利率只有 33.33%——报价时混淆两者极易导致亏损。", "Margin divides profit by selling price, whereas markup divides profit by cost. A $100 item sold for $150 has a 50% markup, but only a 33.33% gross margin.")
        ],
        [
          tPair("谈薪或接单报价时为什么要先折算有效税负？", "Why convert gross pay or quotes into net after-tax figures before committing?"),
          tPair("累进税档、社保自付部分或流转税会让账面涨幅打折，用实发净现金流对比不同城市 Offer 或项目报价才不会误判。", "Progressive tax brackets, payroll deductions, and VAT/sales tax compress headline raises; comparing net cash retained prevents mispricing offers or contracts.")
        ]
      ]
    };
    return [...(article?.faq || []), ...(extras[family] || extras.business)].slice(0, 4);
  }

  function renderChartSvgHtml(charts) {
    if (!charts || !charts.length) return "";
    const palette = ["#2563eb", "#16a34a", "#d97706"];
    return `<div class="charts-grid">${charts.map((chart) => {
      const width = 560;
      const height = 170;
      const isStacked = chart.mode === "stacked-area";
      const length = Math.max(...chart.series.map((s) => s.length), 2);
      const cumulative = Array.from({ length }, (_, idx) => chart.series.reduce((sum, s) => sum + (s[idx] || 0), 0));
      const flatVals = (isStacked ? cumulative : chart.series.flat()).map((v) => Number.isFinite(v) ? v : 0);
      const max = Math.max(...flatVals, 1);
      const min = Math.min(0, ...flatVals);
      const span = Math.max(max - min, 1);
      const xAt = (i) => ((i / Math.max(length - 1, 1)) * width).toFixed(1);
      const yAt = (v) => (height - 10 - (((v - min) / span) * (height - 22))).toFixed(1);

      const gridLines = [0.25, 0.5, 0.75].map((r) => {
        const y = (height - 10 - r * (height - 22)).toFixed(1);
        return `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4" />`;
      }).join("");

      const paths = chart.series.map((series, sIdx) => {
        const pts = Array.from({ length }, (_, i) => {
          const val = isStacked
            ? chart.series.slice(0, sIdx + 1).reduce((acc, cur) => acc + (cur[i] || 0), 0)
            : (series[i] || 0);
          return [xAt(i), yAt(val)];
        });
        const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
        const baseY = yAt(0);
        const areaD = `${lineD} L${xAt(length - 1)},${baseY} L0,${baseY} Z`;
        const color = palette[sIdx % palette.length];
        return `
          <path d="${areaD}" fill="${color}" fill-opacity="0.11"></path>
          <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>
        `;
      }).join("");

      const labels = chart.labels || createLabels(length);
      const legends = (chart.legends || []).map((leg, i) => `
        <span class="legend-item"><span class="legend-swatch" style="background:${palette[i % palette.length]}"></span>${escapeHtml(leg)}</span>
      `).join("");

      return `
        <article class="chart-box">
          <div>
            <h3>${escapeHtml(chart.title)}</h3>
            <p>${escapeHtml(chart.desc)}</p>
          </div>
          <div class="chart-legend">${legends}</div>
          <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(chart.title)}">
            ${gridLines}
            ${paths}
          </svg>
          <div class="chart-axis-row">
            <span>${escapeHtml(labels[0] || "")}</span>
            <span>${escapeHtml(labels[Math.floor((labels.length - 1) / 2)] || "")}</span>
            <span>${escapeHtml(labels[labels.length - 1] || "")}</span>
          </div>
        </article>
      `;
    }).join("")}</div>`;
  }

  function computeRatioPercent(result) {
    for (const [, val] of result.kpis || []) {
      const m = String(val).match(/(-?\d+(?:\.\d+)?)%/);
      if (m) {
        const p = parseFloat(m[1]);
        if (Number.isFinite(p)) return Math.max(4, Math.min(96, Math.abs(p)));
      }
    }
    return 62;
  }

  function renderKpiStripHtml(kpis, ratioPercent) {
    return kpis.slice(0, 4).map((item, idx) => `
      <div class="kpi-box">
        <div class="kpi-box__label">
          <span>${escapeHtml(item[0])}</span>
          ${idx === 0 ? `<span class="dot pulse" aria-hidden="true"></span>` : ""}
        </div>
        <div class="kpi-box__value ${idx === 0 ? "is-accent" : ""}">${escapeHtml(item[1])}</div>
        ${idx === 0 ? `<div class="bar-track"><div class="bar-fill" style="width:${ratioPercent.toFixed(0)}%"></div></div>` : ""}
      </div>
    `).join("");
  }

  function renderSideKpisHtml(kpis) {
    return kpis.map((item) => `
      <div class="side-kpi-item">
        <small>${escapeHtml(item[0])}</small>
        <strong>${escapeHtml(item[1])}</strong>
      </div>
    `).join("");
  }

  function renderFieldsHtml(config, values) {
    return config.features.map((item, idx) => {
      const val = values[item.id];
      const label = localizedPairText(item.label);
      const isFull = config.features.length % 2 === 1 && idx === config.features.length - 1;
      const control = item.type === "select"
        ? `<select id="${escapeAttr(item.id)}" name="${escapeAttr(item.id)}">${(item.options || []).map((opt) => {
            const sel = String(opt.value) === String(val) ? " selected" : "";
            return `<option value="${escapeAttr(opt.value)}"${sel}>${escapeHtml(localizedPairText(opt.label))}</option>`;
          }).join("")}</select>`
        : `<input id="${escapeAttr(item.id)}" name="${escapeAttr(item.id)}" type="${escapeAttr(item.type)}" ${item.step ? `step="${escapeAttr(item.step)}"` : ""} value="${escapeAttr(val)}" />`;
      return `
        <div class="field ${isFull ? "field--full" : ""}">
          <label for="${escapeAttr(item.id)}">${escapeHtml(label)}</label>
          ${control}
        </div>
      `;
    }).join("");
  }

  function escapeAttr(v) {
    return escapeHtml(v);
  }

  function renderTablesHtml(tables) {
    return tables.map((tbl) => `
      <div class="section-block glass-card">
        <div class="section-header">
          <div>
            <span class="badge">${escapeHtml(tPair("敏感度与情景矩阵", "Scenario & Sensitivity Matrix"))}</span>
            <h2>${escapeHtml(tbl.title)}</h2>
            <p>${escapeHtml(tbl.desc)}</p>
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
      </div>
    `).join("");
  }

  function renderInsightsAndFormulaHtml(config, result) {
    const notes = [
      [tPair("核心结论速读", "Executive Takeaway"), result.note],
      ...(result.insights || []).slice(0, 2)
    ].filter((x) => x && x[1]);
    const formulaText = config.formula ? localizedPairText(config.formula) : "";
    return `
      <section class="section-block glass-card">
        <div class="section-header">
          <div>
            <span class="badge badge--green">${escapeHtml(tPair("公式方法论与解读", "Formula & Decision Context"))}</span>
            <h2>${escapeHtml(tPair("计算原理与实操判断要点", "Mathematical Basis & Practical Interpretation"))}</h2>
          </div>
        </div>
        ${formulaText ? `<div class="formula-callout"><strong class="mono">${escapeHtml(tPair("核心公式：", "Core Formula: "))}</strong><span>${escapeHtml(formulaText)}</span></div>` : ""}
        <div class="insight-grid">
          ${notes.map((n) => `<div class="insight-box"><strong>${escapeHtml(n[0])}</strong><p>${escapeHtml(n[1])}</p></div>`).join("")}
        </div>
        <div class="article-stack">
          ${(result.article?.blocks || []).map((blk) => `
            <article class="article-subcard">
              <h3>${escapeHtml(blk.title)}</h3>
              ${(blk.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
              ${blk.list ? `<ul>${blk.list.map((li) => `<li>${escapeHtml(li)}</li>`).join("")}</ul>` : ""}
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderFaqHtml(faqs) {
    return `
      <section class="section-block glass-card">
        <div class="section-header">
          <div>
            <span class="badge">${escapeHtml(tPair("常见问题解答", "Frequently Asked Questions"))}</span>
            <h2>${escapeHtml(tPair("使用前最常遇到的关键疑问", "Common Questions & Edge Cases"))}</h2>
          </div>
        </div>
        <div class="faq-list">
          ${faqs.map((f, i) => `
            <details class="faq-item" ${i === 0 ? "open" : ""}>
              <summary>${escapeHtml(f[0])}</summary>
              <p>${escapeHtml(f[1])}</p>
            </details>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderRelatedHtml(slug, localPathFn, titleFor, parentBackLink = null) {
    const rel = relatedSlugsFor(slug);
    const backBtn = parentBackLink
      ? `<a class="glass-btn" href="${parentBackLink.href}">← ${escapeHtml(tPair(`返回完整版：${parentBackLink.title}`, `Back to Full ${parentBackLink.title}`))}</a>`
      : "";
    return `
      <section class="section-block glass-card" data-related-calculators>
        <div class="section-header">
          <div>
            <span class="badge badge--neutral">${escapeHtml(tPair("关联测算工具", "Next Decision Step"))}</span>
            <h2>${escapeHtml(tPair("搭配使用，交叉验证你的财务方案", "Continue Modelling With Related Calculators"))}</h2>
          </div>
          ${backBtn}
        </div>
        <div class="calc-grid">
          ${rel.map((rSlug) => {
            const c = calculatorConfigs[rSlug];
            return `
              <a class="calc-card" href="${localPathFn(`/calculators/${rSlug}/`)}">
                <div>
                  <div class="calc-card__top">
                    <span class="badge">${escapeHtml(localizedPairText(c.category))}</span>
                  </div>
                  <h3>${escapeHtml(titleFor?.(rSlug) || localizedPairText(c.name))}</h3>
                  <p>${escapeHtml(localizedPairText(c.subtitle))}</p>
                </div>
                <div class="calc-card__foot">
                  <span>${escapeHtml(tPair("含公式与敏感度对比表", "Formula + Sensitivity Matrix"))}</span>
                  <span class="calc-card__arrow">→</span>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  const ANSWER_REFERENCES = {
    mortgage: ["CFPB", "https://www.consumerfinance.gov/ask-cfpb/how-do-mortgage-lenders-calculate-monthly-payments-en-1965/"],
    dti: ["CFPB", "https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/"],
    cards: ["CFPB", "https://www.consumerfinance.gov/consumer-tools/credit-cards/"],
    apr: ["CFPB", "https://www.consumerfinance.gov/ask-cfpb/what-is-a-daily-periodic-rate-on-a-credit-card-en-46/"],
    pbc: ["中国人民银行", "https://www.pbc.gov.cn/"],
    investing: ["Investor.gov", "https://www.investor.gov/"],
    fees: ["Investor.gov", "https://www.investor.gov/introduction-investing/investing-basics/glossary/expense-ratio"],
    compound: ["Investor.gov", "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"],
    investorCN: ["中国投资者网", "https://www.investor.org.cn/"],
    plan: ["IRS", "https://www.irs.gov/retirement-plans/401k-plans"],
    roth: ["IRS", "https://www.irs.gov/retirement-plans/roth-iras"],
    withholding: ["IRS", "https://www.irs.gov/individuals/tax-withholding-estimator"],
    salesTax: ["IRS", "https://www.irs.gov/credits-deductions/individuals/use-the-sales-tax-deduction-calculator"],
    taxCN: ["国家税务总局", "https://www.chinatax.gov.cn/"],
    cpi: ["BLS CPI", "https://www.bls.gov/cpi/"],
    cpiCN: ["国家统计局", "https://www.stats.gov.cn/zs/tjws/zytjzbqs/jmxxggzs/202409/t20240910_1956353.html"],
    fed: ["Federal Reserve", "https://www.federalreserve.gov/consumerscommunities/shed.htm"],
    irsBusiness: ["IRS Small Business", "https://www.irs.gov/businesses/small-businesses-self-employed"],
    fx: ["Federal Reserve", "https://www.federalreserve.gov/releases/h10/"],
  };

  const ANSWER_TEMPLATES = {
    guide: {
      en: ["mortgage", ({ v, m, k }) => `To verify a payment, divide the annual rate by 12 and multiply the term in years by 12. A ${m(v.principal)} loan at ${v["annual-rate"]}% over ${v.years} years gives ${k[0]} per month. Multiply the unrounded payment by ${v.years * 12} and subtract principal to check total interest of ${k[1]}.`],
      zh: ["pbc", ({ v, m, k }) => `核对等额本息月供，先把年利率除以12，再把年限换成月数。以贷款${m(v.principal)}、年利率${v["annual-rate"]}%、期限${v.years}年为例，月供为${k[0]}。用未取整的月供乘期数再减本金，就能核对总利息。`],
    },
    loan: {
      en: ["mortgage", ({ v, m, k }) => `Borrowing ${m(v.principal)} at a fixed ${v["annual-rate"]}% for ${v.years} years costs ${k[0]} per month in principal and interest. The payment amortizes the balance over ${Math.round(v.years * 12)} months at the annual rate divided by 12. Total payments less the original loan equal ${k[1]} in interest, excluding fees.`],
      zh: ["pbc", ({ v, m, k }) => `贷款${m(v.principal)}，年利率${v["annual-rate"]}%固定，分${v.years}年按月等额本息偿还，月供为${k[0]}，总利息约${k[1]}。每期按剩余本金乘月利率计息，月供扣除当期利息后，余款用于归还本金。`],
    },
    prepayment: {
      en: ["mortgage", ({ v, m, k }) => {
        if ((v["extra-monthly"] || 0) > 0) {
          const lumpNote = v["prepay-amount"] > 0 ? ` alongside a ${m(v["prepay-amount"])} lump-sum payment` : "";
          return `Paying an extra ${m(v["extra-monthly"])} every month${lumpNote} on a ${m(v["remaining-balance"])} mortgage at ${v["annual-rate"]}% raises your payment from ${k[0]} to ${k[1]}. That extra principal clears the loan in ${k[2]} (cutting ${k[3]} off a ${v["remaining-years"]}-year schedule) and saves ${k[4]} in total interest.`;
        }
        return `Paying ${m(v["prepay-amount"])} toward a ${m(v["remaining-balance"])} mortgage reduces the balance to ${m(Math.max(v["remaining-balance"] - v["prepay-amount"], 0))}. Recalculating over the remaining ${v["remaining-years"]} years at ${v["annual-rate"]}% cuts the monthly payment from ${k[0]} to ${k[1]} if the lender allows a recast. Keeping the original payment instead clears the loan in ${k[2]}.`;
      }],
      zh: ["pbc", ({ v, m, k }) => {
        if ((v["extra-monthly"] || 0) > 0) {
          const lumpNote = v["prepay-amount"] > 0 ? `并一次性提前还${m(v["prepay-amount"])}` : "";
          return `剩余本金${m(v["remaining-balance"])}、年利率${v["annual-rate"]}%、原定${v["remaining-years"]}年，每月在原月供${k[0]}基础上额外多还${m(v["extra-monthly"])}${lumpNote}（合计月还${k[1]}），可将结清周期缩短至${String(k[2]).replace("月", "个月")}（少还${String(k[3]).replace("月", "个月")}），累计节省利息${k[4]}。`;
        }
        return `剩余本金${m(v["remaining-balance"])}，年利率${v["annual-rate"]}%，还需还款${v["remaining-years"]}年。提前还${m(v["prepay-amount"])}后，按新本金重算等额本息月供，期限不变时每月少还${k[3]}。若保持原月供，约${String(k[2]).replace("月", "个月")}可结清，未计违约金。`;
      }],
    },
    "mortgage-affordability": {
      en: ["dti", ({ v, m, k }) => `Multiply ${m(v["monthly-income"])} in gross monthly income by a ${v["dti-limit"]}% debt limit and subtract ${m(v["other-debt"])} in other monthly debt. That leaves ${k[0]} for principal and interest. At ${v["annual-rate"]}% for ${v.years} years with ${m(v["down-payment"])} down, the estimated price is ${k[2]} before taxes and insurance.`],
      zh: ["pbc", ({ v, m, k }) => `税前月收入${m(v["monthly-income"])}乘以${v["dti-limit"]}%的负债收入比上限，再减去其他月供${m(v["other-debt"])}，可留出${k[0]}还房贷。按年利率${v["annual-rate"]}%贷${v.years}年，加${m(v["down-payment"])}首付，预算约${k[2]}。`],
    },
    "rent-vs-buy": {
      en: ["mortgage", ({ v, m, k }) => `Renting for ${v.years} years at ${m(v["monthly-rent"])} a month costs ${k[0]}. Buying a ${m(v["home-price"])} home with ${v["down-ratio"]}% down and a 30-year mortgage at ${v["mortgage-rate"]}% takes ${k[1]} in cash over that period. Add the down payment to ${Math.round(v.years * 12)} installments before comparing outflows, excluding resale proceeds and upkeep.`],
      zh: ["pbc", ({ v, m, k }) => `月租${m(v["monthly-rent"])}不变，${v.years}年共付${k[0]}。买${m(v["home-price"])}的房子，首付${v["down-ratio"]}%，按年利率${v["mortgage-rate"]}%贷30年，首付加同期月供共${k[1]}。两项均为现金支出，未扣售房净值。`],
    },
    "down-payment": {
      en: ["mortgage", ({ v, m, k }) => `A ${v["down-ratio"]}% down payment on a ${m(v["home-price"])} home is ${k[0]}. Subtract that amount from the purchase price to get a ${k[1]} mortgage, or ${Number((100 - v["down-ratio"]).toFixed(2))}% loan to value. Financing that balance for ${v.years} years at ${v["annual-rate"]}% costs ${k[2]} monthly before taxes and insurance.`],
      zh: ["pbc", ({ v, m, k }) => `房价${m(v["home-price"])}，按${v["down-ratio"]}%付首付，需要${k[0]}。房价减首付就是贷款本金，占房价的${Number((100 - v["down-ratio"]).toFixed(2))}%。按${v.years}年等额本息、固定年利率${v["annual-rate"]}%测算，月供约${k[2]}，另需预留购房税费。`],
    },
    "mortgage-amortized": {
      en: ["mortgage", ({ v, m, k }) => `A ${v.years}-year fixed mortgage of ${m(v.principal)} at ${v["annual-rate"]}% has a level monthly payment of ${k[0]}. First-month interest equals the opening balance times ${v["annual-rate"]}% divided by 12, or ${m(v.principal * v["annual-rate"] / 1200)}. As the balance falls, less of each payment goes to interest and more retires principal.`],
      zh: ["pbc", ({ v, m, k }) => `房贷${m(v.principal)}，年利率固定为${v["annual-rate"]}%，分${v.years}年等额本息偿还，每月还${k[0]}。首月利息为本金乘年利率再除以12。往后剩余本金逐月减少，月供中的利息随之下降，归还的本金逐渐增加。`],
    },
    "mortgage-principal": {
      en: ["mortgage", ({ v, m, k }) => `Divide ${m(v.principal)} by ${Math.round(v.years * 12)} months to find the fixed principal portion. Each month, add interest on the outstanding balance at ${v["annual-rate"]}% divided by 12. Payments start at ${k[0]} and drop by about ${k[3]} each month, reaching ${k[1]} in the final month.`],
      zh: ["pbc", ({ v, m, k }) => `贷款${m(v.principal)}，年利率${v["annual-rate"]}%，分${v.years}年等额本金偿还。把本金均摊到${Math.round(v.years * 12)}个月，每月再按剩余本金计算利息。首月还${k[0]}，之后每月少还约${k[3]}，末月还${k[1]}。`],
    },
    "mortgage-rate-change": {
      en: ["mortgage", ({ v, m, k }) => {
        const dir = v["new-rate"] > v["old-rate"] ? "raises" : "lowers";
        return `On a ${m(v.principal)} balance with ${v.years} years left, changing the fixed rate from ${v["old-rate"]}% to ${v["new-rate"]}% ${dir} monthly principal and interest from ${k[0]} to ${k[1]}. Multiply the unrounded payment difference by ${Math.round(v.years * 12)} months to estimate the interest change of ${k[3]}, before refinancing costs.`;
      }],
      zh: ["pbc", ({ v, m, k }) => {
        const dir = v["new-rate"] > v["old-rate"] ? "升至" : "降至";
        return `房贷还剩${m(v.principal)}、${v.years}年还清，年利率从${v["old-rate"]}%${dir}${v["new-rate"]}%后，等额本息月供从${k[0]}${dir}${k[1]}。用新旧月供之差乘以剩余${Math.round(v.years * 12)}期，可估算总利息变动，未计手续费用。`;
      }],
    },
    "combination-loan": {
      en: ["mortgage", ({ v, m, k }) => `A ${m(v["fund-principal"])} first mortgage at ${v["fund-rate"]}% and a ${m(v["commercial-principal"])} second loan at ${v["commercial-rate"]}% together cost ${k[0]} per month. Calculate each fixed payment separately over ${v.years} years, then add the two amounts. Total interest on both loans comes to ${k[2]}, excluding fees.`],
      zh: ["pbc", ({ v, m, k }) => `公积金贷款${m(v["fund-principal"])}、年利率${v["fund-rate"]}%，商贷${m(v["commercial-principal"])}、年利率${v["commercial-rate"]}%，都按${v.years}年等额本息偿还。两笔贷款按各自本金和利率单独计算，再把月供相加，每月合计还款${k[0]}。`],
    },
    "sip-compound": {
      en: ["compound", ({ v, m, k }) => {
        const startText = v["starting-balance"] > 0 ? `Starting with ${m(v["starting-balance"])}` : "Starting from zero";
        const isYearly = v.frequency === "yearly";
        const periodWord = isYearly ? "year" : "month";
        const ratePhrase = isYearly ? `annual return of ${v["annual-rate"]}%` : `monthly return of ${v["annual-rate"]}% divided by 12`;
        return `${startText} and investing ${m(v["periodic-invest"])} at the beginning of every ${periodWord} for ${v.years} years produces an estimated ${k[0]}. The model adds each deposit before applying the ${ratePhrase}. Contributions total ${k[1]}, leaving ${k[2]} in projected growth.`;
      }],
      zh: ["investorCN", ({ v, m, k }) => {
        const startText = v["starting-balance"] > 0 ? `起始本金${m(v["starting-balance"])}` : "从零开始";
        const isYearly = v.frequency === "yearly";
        const periodText = isYearly ? "每年初" : "每月初";
        const compText = isYearly ? "按年收益率逐年复利" : "按年收益率除以12逐月复利";
        return `${startText}，${periodText}定投${m(v["periodic-invest"])}，坚持${v.years}年，本金累计${k[1]}。假设年收益率稳定在${v["annual-rate"]}%，每次先投入，再${compText}，期末预计有${k[0]}，未扣税费。`;
      }],
    },
    "401k": {
      en: ["plan", ({ v, m, k }) => {
        const startPhrase = v["starting-balance"] > 0 ? `Starting with ${m(v["starting-balance"])}` : "Starting from zero";
        return `A ${v["employer-match"]}% employer match adds ${m(v["monthly-contribution"] * v["employer-match"] / 100)} to each ${m(v["monthly-contribution"])} monthly contribution. ${startPhrase}, investing both amounts at the start of each month for ${v.years} years at ${v["annual-rate"]}% compounded monthly projects a balance of ${k[0]}. The example assumes the entire contribution qualifies for matching.`;
      }],
      zh: ["plan", ({ v, m, k }) => `账户已有${m(v["starting-balance"])}，个人每月存${m(v["monthly-contribution"])}，雇主按${v["employer-match"]}%匹配。假设两笔钱都在月初到账，按年收益率${v["annual-rate"]}%逐月复利，${v.years}年后预计有${k[0]}。人民币仅用于演示，实际匹配以雇主计划为准。`],
    },
    "roth-ira": {
      en: ["roth", ({ v, m, k }) => {
        const startPhrase = v["starting-balance"] > 0 ? `with ${m(v["starting-balance"])} already saved` : "from a zero balance";
        return `Depositing ${m(v["annual-contribution"])} into a Roth IRA at the start of each year for ${v.years} years yields a projected ${k[0]} ${startPhrase}. Each deposit compounds annually at an assumed ${v["annual-rate"]}%. The ${k[2]} gain is federally tax-free if the withdrawal qualifies under IRS rules.`;
      }],
      zh: ["roth", ({ v, m, k }) => `以人民币演示，初始余额${m(v["starting-balance"])}，每年年初投入${m(v["annual-contribution"])}，按${v["annual-rate"]}%的年收益率复利增长，${v.years}年后预计有${k[0]}。提取收益须符合美国税法的合格分配条件，才可免征联邦所得税。`],
    },
    "fire-retirement": {
      en: ["investing", ({ v, m, k }) => `Dividing ${m(v["annual-expense"])} in annual spending by a ${v["safe-rate"]}% withdrawal rate gives a FIRE target of ${k[0]}. Starting with ${m(v["current-assets"])} and adding ${m(v["annual-saving"])} each year after ${v["annual-return"]}% growth reaches that target in ${k[3]} years. Actual returns and sustainable withdrawals can vary.`],
      zh: ["investorCN", ({ v, m, k }) => `把每年${m(v["annual-expense"])}的支出除以${v["safe-rate"]}%的提取率，目标资产为${k[0]}。现有${m(v["current-assets"])}，假设每年增长${v["annual-return"]}%后再存入${m(v["annual-saving"])}，约${k[3]}年达标。提取率只是测算假设，实际支出和收益都会变化。`],
    },
    retirement: {
      en: ["investing", ({ v, m, k }) => `Retiring at ${v["retire-age"]} in ${k[3]} years with ${m(v["monthly-expense"])} in monthly expenses today requires an estimated ${k[0]}. The model raises spending by ${v["inflation-rate"]}% annually until retirement, then discounts ${v["retirement-years"]} years of withdrawals using the inflation-adjusted return implied by ${v["post-return-rate"]}% nominal growth. Projected savings leave a ${k[2]} gap.`],
      zh: ["investorCN", ({ v, m, k }) => `现在${v["current-age"]}岁，每月开支${m(v["monthly-expense"])}，假设年通胀率${v["inflation-rate"]}%，到${v["retire-age"]}岁退休时需准备约${k[0]}。先按通胀调整月支出，再用退休后${v["post-return-rate"]}%年收益率扣除通胀后的实际回报，折算${v["retirement-years"]}年的生活费。`],
    },
    "etf-return": {
      en: ["fees", ({ v, m, k }) => `Subtracting a ${v["expense-ratio"]}% expense ratio from an assumed ${v["annual-return"]}% gross annual return leaves ${k[3]} before taxes. Starting with ${m(v.initial)} and adding ${m(v.monthly)} at the beginning of each month projects ${k[0]} after ${v.years} years. The model compounds the net annual rate divided by 12.`],
      zh: ["investorCN", ({ v, m, k }) => `假设基金年收益率为${v["annual-return"]}%，减去${v["expense-ratio"]}%的年管理费率，净年收益率为${k[3]}。先投入${m(v.initial)}，每月初再投${m(v.monthly)}，按净年收益率除以12逐月复利，${v.years}年后预计有${k[0]}。`],
    },
    "dividend-reinvestment": {
      en: ["investing", ({ v, m, k }) => `Starting with ${v["initial-shares"]} shares at ${m(v["share-price"])} each, reinvesting a ${v["dividend-yield"]}% annual dividend grows the holding to ${k[0]} shares in ${v.years} years. Divide each dividend by the current price to buy fractional shares. Assuming ${v["price-growth"]}% annual price growth, the ending value is ${k[1]} before tax.`],
      zh: ["investorCN", ({ v, m, k }) => `起初持有${v["initial-shares"]}股，每股${m(v["share-price"])}。假设年股息率${v["dividend-yield"]}%，每年用分红除以当期股价买入新股，允许持有零碎股，${v.years}年后持股约${k[0]}股。若股价每年再涨${v["price-growth"]}%，预计市值为${k[1]}。`],
    },
    "dividend-yield": {
      en: ["investing", ({ v, m, k }) => `An annual dividend of ${m(v["annual-dividend"])} per share divided by the ${m(v["share-price"])} share price gives a yield of ${k[0]}. Multiply the dividend per share by ${v.shares} shares to get ${k[1]} in annual income before tax. A price change alone affects yield but leaves that cash payment unchanged.`],
      zh: ["investorCN", ({ v, m, k }) => `每股每年分红${m(v["annual-dividend"])}，除以当前股价${m(v["share-price"])}，股息率为${k[0]}。持有${v.shares}股，全年税前分红为${k[1]}。只要每股分红和持股数量不变，股价涨跌会改变股息率，收到的现金仍然相同。`],
    },
    cagr: {
      en: ["investing", ({ v, m, k }) => `An investment growing from ${m(v["initial-value"])} to ${m(v["final-value"])} over ${v.years} years has a compound annual growth rate of ${k[0]}. Divide the ending value by the starting value, raise the ratio to the power of 1/${v.years}, then subtract one. This assumes no additional deposits or withdrawals.`],
      zh: ["investorCN", ({ v, m, k }) => `一笔投资从${m(v["initial-value"])}增至${m(v["final-value"])}，历时${v.years}年，年复合增长率约为${k[0]}。用期末金额除以期初金额，再取${v.years}次方根并减去1。这个算法假设中途没有追加投资或取款，实际年度涨跌可能不同。`],
    },
    irr: {
      en: ["investing", ({ v, m, k }) => `Investing ${m(v["initial-outflow"])} today and receiving ${m(v["year-1"])}, ${m(v["year-2"])}, ${m(v["year-3"])} and ${m(v["year-4"])} at successive year ends gives an internal rate of return of ${k[0]}. At that discount rate, the present value of the four receipts equals the initial outlay, so net present value is zero.`],
      zh: ["investorCN", ({ v, m, k }) => `期初投入${m(v["initial-outflow"])}，随后4年每年末依次收回${[1, 2, 3, 4].map(i => m(v["year-" + i])).join("、")}，内部收益率约为${k[0]}。用这个年利率把各期回款折算到期初，现值之和恰好等于本金，项目净现值为零。`],
    },
    xirr: {
      en: ["investing", ({ v, m, k }) => `Investing ${m(v["invest-amount"])} on ${v["invest-date"]}, receiving ${m(v["dividend-amount"])} on ${v["dividend-date"]} and selling for ${m(v["exit-amount"])} on ${v["exit-date"]} gives an annualized XIRR of ${k[0]}. Discount each cash flow using elapsed days divided by 365 as the exponent, then find the rate that makes net present value zero.`],
      zh: ["investorCN", ({ v, m, k }) => `投入${m(v["invest-amount"])}，中途收到${m(v["dividend-amount"])}分红，持有${k[1]}后以${m(v["exit-amount"])}卖出，按示例日期计算的年化收益率约为${k[0]}。把每笔收支距首日的天数除以365作为折现年数，再求使净现值为零的利率。`],
    },
    inflation: {
      en: ["cpi", ({ v, m, k }) => `With prices rising ${v["inflation-rate"]}% per year, goods costing ${m(v.amount)} today would cost ${k[0]} in ${v.years} years. Multiply the current price by ${Number((1 + v["inflation-rate"] / 100).toFixed(4))} once per year. Conversely, keeping ${m(v.amount)} in cash without interest would leave purchasing power equivalent to ${k[1]} in today’s dollars.`],
      zh: ["cpiCN", ({ v, m, k }) => `今天价值${m(v.amount)}的商品，假设每年涨价${v["inflation-rate"]}%，${v.years}年后约需${k[0]}。每年把上年价格乘以${Number((1 + v["inflation-rate"] / 100).toFixed(4))}。若现金一直不生息，同一笔钱届时的购买力仅相当于今天的${k[1]}。`],
    },
    "credit-card-interest": {
      en: ["apr", ({ v, m, k }) => `On a constant ${m(v.balance)} balance at ${v["annual-rate"]}% APR, the monthly periodic rate gives ${k[4]} in interest (Balance × APR ÷ 12). The daily periodic rate gives ${k[5]} (Balance × (APR ÷ 365) × 30 days), ignoring daily compounding. With no payments, monthly compounding adds ${k[1]} over ${v.months} months.`],
      zh: ["pbc", ({ v, m, k }) => `欠款${m(v.balance)}，年利率${v["annual-rate"]}%，余额乘年利率除以12，首月利息${k[4]}。日利率为年利率除以365，余额不变时30天约${k[5]}。若${v.months}个月未还，按月复利共计息${k[1]}。`],
    },
    "credit-card-minimum": {
      en: ["cards", ({ v, m, k }) => `A ${m(v.balance)} balance at ${v["annual-rate"]}% APR takes ${k[0]} months to repay and costs ${k[1]} in interest with no new charges. Each month, add interest at APR divided by 12 and pay ${v["minimum-rate"]}% of the opening balance or $10, whichever is greater, up to the amount owed.`],
      zh: ["pbc", ({ v, m, k }) => `信用卡欠款${m(v.balance)}，年利率${v["annual-rate"]}%，假设不再消费，每月利息按期初余额乘年利率再除以12计算。每月还期初余额的${v["minimum-rate"]}%，最低10元，最后一期结清余款，约${k[0]}个月还完，累计利息${k[1]}。`],
    },
    "credit-card-installment": {
      en: ["cards", ({ v, m, k }) => {
        const feePhrase = v["upfront-fee"] > 0 ? `plus a ${m(v["upfront-fee"])} upfront fee` : "with no upfront fee";
        return `Splitting ${m(v["purchase-amount"])} into ${v.months} installments costs ${k[0]} a month ${feePhrase}. Each payment includes one equal share of principal plus ${v["monthly-fee-rate"]}% of the original purchase price. Total fees of ${k[1]} equal ${k[3]} of the purchase, a flat cost ratio distinct from APR.`;
      }],
      zh: ["pbc", ({ v, m, k }) => {
        const feePhrase = v["upfront-fee"] > 0 ? `含前置费用${m(v["upfront-fee"])}` : "无前置费用";
        return `账单${m(v["purchase-amount"])}分${v.months}期，${feePhrase}，每月还${k[0]}。每期先均摊本金，再按分期原额的${v["monthly-fee-rate"]}%收取手续费。累计手续费${k[1]}，占原额的${k[3]}，该比例不能直接当作实际年利率。`;
      }],
    },
    "debt-ratio": {
      en: ["dti", ({ v, m, k }) => `Monthly debt payments of ${m(v["monthly-debt"])} divided by ${m(v["monthly-income"])} in gross monthly income produce a debt-to-income ratio of ${k[0]}. That leaves ${k[2]} before taxes and living expenses. Include recurring debt payments in the numerator and check which income sources your lender accepts.`],
      zh: ["pbc", ({ v, m, k }) => `每月偿还各类债务共${m(v["monthly-debt"])}，除以税前月收入${m(v["monthly-income"])}，负债收入比约为${k[0]}。还债后余下${k[2]}，还需支付税费和生活开销。不同贷款机构采用的审批标准可能不同。`],
    },
    "emergency-fund": {
      en: ["fed", ({ v, m, k }) => `Covering ${v["months-covered"]} months of essential expenses at ${m(v["monthly-expense"])} a month requires ${k[0]}. Subtract ${m(v["current-fund"])} already saved to find a ${k[1]} gap. Dividing that gap by ${m(v["monthly-save"])} in monthly savings and rounding up gives ${k[2]} to reach the target, assuming no withdrawals or interest.`],
      zh: ["pbc", ({ v, m, k }) => `每月必要支出${m(v["monthly-expense"])}，备足${v["months-covered"]}个月的备用金需要${k[0]}。减去已有的${m(v["current-fund"])}，还差${k[1]}。若不支取也不计息，用缺口除以每月存入的${m(v["monthly-save"])}并向上取整，需${k[2]}补齐。`],
    },
    "monthly-budget": {
      en: ["fed", ({ v, m, k }) => `Monthly take-home pay of ${m(v.income)} minus ${k[1]} in housing, food, transportation and other spending leaves ${k[0]}. Divide that surplus by take-home pay to get a savings rate of ${k[2]}. Housing alone consumes ${k[3]} of income, assuming all amounts cover the same month.`],
      zh: ["pbc", ({ v, m, k }) => `本月到手收入${m(v.income)}，扣除住房、餐饮、交通及其他开支合计${k[1]}，还剩${k[0]}。用结余除以到手收入，储蓄率为${k[2]}。按同月账单统计，住房占收入的${k[3]}。`],
    },
    "net-worth": {
      en: ["fed", ({ k }) => `Assets worth ${k[1]} minus debts of ${k[2]} leave a net worth of ${k[0]}. Divide total debt by total assets to get a debt-to-asset ratio of ${k[3]}. Value cash, investments and property on the same date and count each outstanding loan only once.`],
      zh: ["pbc", ({ k }) => `现金、投资等资产合计${k[1]}，减去债务余额${k[2]}，家庭净资产为${k[0]}。总负债除以总资产，负债率为${k[3]}。房产按市值计入，房贷余额只扣一次。`],
    },
    "savings-goal": {
      en: ["fed", ({ v, m, k }) => `Starting with ${m(v["current-savings"])}, reaching ${k[2]} in ${v.years} years requires about ${k[1]} at the start of every month. Grow current savings at ${v["annual-rate"]}% compounded monthly, subtract that future value from the goal, then spread the remaining ${k[0]} across deposits and the interest they earn.`],
      zh: ["pbc", ({ v, m, k }) => `已有存款${m(v["current-savings"])}，希望${v.years}年后攒到${m(v["goal-amount"])}，假设年利率${v["annual-rate"]}%、按月复利，每月初需存约${k[1]}。先从目标金额中减去现有存款到期本息，再用每月新增存款和相应利息补足差额。`],
    },
    paycheck: {
      en: ["withholding", ({ v, m, k }) => `An hourly wage of ${m(v["hourly-rate"])} multiplied by ${v["hours-per-week"]} hours per week and ${v["weeks-per-month"]} weeks per month gives ${k[0]} in monthly gross pay. Subtracting ${v["tax-rate"]}% for assumed withholding leaves ${k[2]} in take-home pay. Actual payroll deductions and hours worked can change that amount.`],
      zh: ["taxCN", ({ v, m, k }) => `时薪${m(v["hourly-rate"])}，每周工作${v["hours-per-week"]}小时，每月按${v["weeks-per-month"]}周折算，三者相乘得税前月薪${k[0]}。若按${v["tax-rate"]}%统一预扣，每月预计到手${k[2]}。排班、加班费和实际扣款都会影响实发金额。`],
    },
    "scenario:50000-a-year-is-how-much-an-hour": {
      en: ["withholding", ({ v, m, k }) => {
        const annualGross = v["hourly-rate"] * v["hours-per-week"] * 52;
        const biweeklyGross = v["hourly-rate"] * v["hours-per-week"] * 2;
        return `Working ${v["hours-per-week"]} hours per week across 52 weeks (${Math.round(v["hours-per-week"] * 52).toLocaleString("en-US")} hours/year) at ${m(v["hourly-rate"])}/hour equals ${m(Math.round(annualGross))} per year (${k[3]} weekly, ${m(Number(biweeklyGross.toFixed(2)))} biweekly, or ${k[0]} monthly gross). After an estimated ${v["tax-rate"]}% tax withholding, monthly take-home pay is ${k[2]}.`;
      }],
      zh: ["taxCN", ({ v, m, k }) => {
        const annualGross = v["hourly-rate"] * v["hours-per-week"] * 52;
        return `按每周工作${v["hours-per-week"]}小时、全年52周（共${Math.round(v["hours-per-week"] * 52)}工时）折算，时薪${m(v["hourly-rate"])}对应税前年薪约${m(Math.round(annualGross))}（周薪${k[3]}、税前月薪${k[0]}）。扣除${v["tax-rate"]}%预估税费后，预计月到手${k[2]}。`;
      }],
    },
    "scenario:margin-vs-markup": {
      en: ["irsBusiness", ({ v, m, k }) => {
        const c = Math.max(v.cost, 0);
        const priceMargin30 = Number((c / 0.7).toFixed(2));
        const priceMarkup30 = Number((c * 1.3).toFixed(2));
        return `On a ${m(c)} unit cost, a 30% profit margin requires a ${m(priceMargin30)} selling price (${m(Number((priceMargin30 - c).toFixed(2)))} profit, or 42.86% markup), whereas a 30% markup sets the price at ${m(priceMarkup30)} (${m(Number((priceMarkup30 - c).toFixed(2)))} profit, or 23.08% margin). At your current ${m(v.revenue)} selling price below, unit profit is ${k[0]} (${k[1]} margin / ${k[4]} markup).`;
      }],
      zh: ["irsBusiness", ({ v, m, k }) => {
        const c = Math.max(v.cost, 0);
        const priceMargin30 = Number((c / 0.7).toFixed(2));
        const priceMarkup30 = Number((c * 1.3).toFixed(2));
        return `对于单件成本${m(c)}的商品，要达成30%销售利润率需定价${m(priceMargin30)}（单件赚${m(Number((priceMargin30 - c).toFixed(2)))}，对应42.86%加价率）；而按成本加价30%仅定价${m(priceMarkup30)}（实际利润率仅23.08%）。按下方当前售价${m(v.revenue)}测算，利润为${k[0]}（利润率${k[1]} / 加价率${k[4]}）。`;
      }],
    },
    "income-tax": {
      en: ["withholding", ({ v, m, k }) => `On ${m(v["monthly-income"])} gross monthly pay, subtract ${m(v["social-insurance"])} in benefits, a $1,250 example allowance and ${m(v["special-deduction"])} in extra deductions. Applying illustrative brackets to annualized taxable income gives ${k[1]} average monthly tax and ${k[0]} take-home pay. Check actual federal withholding separately using current IRS rules.`],
      zh: ["taxCN", ({ v, m, k }) => `税前月薪${m(v["monthly-income"])}，减去社保${m(v["social-insurance"])}、基本减除费用5000元和专项附加扣除${m(v["special-deduction"])}。假设全年收入稳定，按年计算个税再除以12，月均税额${k[1]}，月均到手${k[0]}。`],
    },
    "profit-margin": {
      en: ["irsBusiness", ({ v, m, k }) => `Revenue of ${m(v.revenue)} less ${m(v.cost)} in total costs leaves ${k[0]} in profit. Dividing that profit by revenue gives a margin of ${k[1]}. Dividing the same profit by cost gives a markup of ${k[4]}. The percentages differ because each uses a different base.`],
      zh: ["irsBusiness", ({ v, m, k }) => `销售收入${m(v.revenue)}减去总成本${m(v.cost)}，利润为${k[0]}。利润除以收入是销售利润率${k[1]}；利润除以成本是加价率${k[4]}。比较报价时请统一分母。`],
    },
    "gross-margin": {
      en: ["irsBusiness", ({ v, m, k }) => `A product selling for ${m(v["sale-price"])} with a direct unit cost of ${m(v["product-cost"])} earns ${k[0]} in gross profit per sale. Divide that difference by the selling price to get a gross margin of ${k[1]}. Rent, advertising and other overhead still have to come out of gross profit.`],
      zh: ["irsBusiness", ({ v, m, k }) => `商品单件售价${m(v["sale-price"])}减去直接进货成本${m(v["product-cost"])}，单件毛利为${k[0]}。毛利除以售价即得毛利率${k[1]}。核算最终净利润时，再从毛利中扣除房租、推广费等经营开支。`],
    },
    "sales-tax": {
      en: ["salesTax", ({ v, m, k }) => `A ${m(v.amount)} purchase at an assumed ${v["tax-rate"]}% sales tax rate adds ${k[1]} in tax, bringing the checkout total to ${k[2]}. Multiply the taxable price by the combined rate, then add the tax to the price. Actual rates and exemptions depend on the item and location.`],
      zh: ["salesTax", ({ v, m, k }) => `以人民币演示美国购物结算，税前标价${m(v.amount)}，假设州和地方销售税率合计${v["tax-rate"]}%，两者相乘得税额${k[1]}。税额加回标价后共需支付${k[2]}。不同地区和商品的适用税率可能不同。`],
    },
    vat: {
      en: ["irsBusiness", ({ v, k }) => `At an illustrative ${v["vat-rate"]}% VAT rate, multiplying a net price of ${k[0]} by ${Number((1 + v["vat-rate"] / 100).toFixed(4))} gives a gross price of ${k[2]}. To remove VAT, divide that gross amount by ${Number((1 + v["vat-rate"] / 100).toFixed(4))}. The difference of ${k[1]} is the tax, calculated on the net price.`],
      zh: ["taxCN", ({ v, k }) => `未税价${k[0]}，若适用${v["vat-rate"]}%增值税率，乘以${Number((1 + v["vat-rate"] / 100).toFixed(4))}后含税价为${k[2]}。反算时先除以${Number((1 + v["vat-rate"] / 100).toFixed(4))}还原未税金额，再用含税价减去未税金额，所得税额为${k[1]}。`],
    },
    "exchange-rate": {
      en: ["fx", ({ v, m, k }) => `At an example exchange rate of ${k[1]} US dollars per source unit, converting ${k[2]} units yields ${m(v.amount * v.rate)}. Multiply the source amount by the quoted rate, then subtract any separate fees. The calculation assumes a fixed quote and does not retrieve live market prices.`],
      zh: ["pbc", ({ v, m, k }) => `假设每单位外币可兑换${k[1]}元人民币，用${k[2]}单位外币乘以该汇率，可换得${m(v.amount * v.rate)}。这里使用手动输入的示例汇率，实际结汇要看银行当时报价，另收的手续费还需从到账金额中扣除。`],
    },
  };

  function renderAnswerFirstData(slug, snap, opts = {}) {
    const activeLang = opts.lang || (isZh() ? "zh" : "en");
    const zh = activeLang === "zh";
    const key = (opts.answerKey && ANSWER_TEMPLATES[opts.answerKey]) ? opts.answerKey : slug;
    const entry = ANSWER_TEMPLATES[key]?.[activeLang];
    if (!entry || !snap) return null;
    const [source, explain] = entry;
    const [label, url] = ANSWER_REFERENCES[source];
    const date = opts.date || "2026-12-23";
    const currencyFmt = new Intl.NumberFormat(zh ? "zh-CN" : "en-US", {
      style: "currency",
      currency: zh ? "CNY" : "USD",
      trailingZeroDisplay: "stripIfInteger",
    });
    const m = (value) => {
      const n = Number.isFinite(value) ? value : 0;
      if (zh && n >= 10000 && n % 1000 === 0) return `${n / 10000}万元`;
      return currencyFmt.format(n);
    };
    const summary = explain({ v: snap.values, m, k: snap.result.kpis.map(([, value]) => value) });
    const verified = (zh ? "最后核验：" : "Last verified: ") + date;
    return { summary, verified, label, url, key, date };
  }

  function renderAnswerFirstInnerHtml(slug, snap, opts = {}) {
    const data = renderAnswerFirstData(slug, snap, opts);
    if (!data) return "";
    return `<p>${escapeHtml(data.summary)}</p> <div class="answer-first-meta"><span>${escapeHtml(data.verified)}</span> <a href="${escapeAttr(data.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.label)}</a></div>`;
  }

  function renderAnswerFirstHtml(slug, snap, opts = {}) {
    const data = renderAnswerFirstData(slug, snap, opts);
    if (!data) return "";
    return `<aside class="answer-first-box" data-answer-first data-answer-key="${escapeAttr(data.key)}" data-verified-date="${escapeAttr(data.date)}">${renderAnswerFirstInnerHtml(slug, snap, opts)}</aside>`;
  }

  // Full Calculator Snapshot Builder (used by BOTH SSG build script and Browser live updates)
  function evaluateCalculatorSnapshot(slug, overrideValues = null) {
    const config = calculatorConfigs[slug];
    if (!config) return null;
    const defaults = getDefaultValues(config);
    const values = overrideValues ? { ...defaults, ...overrideValues } : defaults;
    const result = config.compute(values);
    const tables = buildComparisonTables(config, values, result);
    const presets = buildPresets(config, slug);
    const faqs = buildFaqList(slug, config, result.article);
    const ratioPercent = computeRatioPercent(result);
    return { config, values, result, tables, presets, faqs, ratioPercent };
  }

  function renderFullCalculatorMainHtml(slug, localPathFn, overrideValues = null, page = {}) {
    const snap = page.snapshot || evaluateCalculatorSnapshot(slug, overrideValues);
    if (!snap) return "";
    const { config, values, result, tables, presets, ratioPercent } = snap;
    const faqs = page.customFaqs || snap.faqs;
    const name = localizedPairText(config.name);
    const subtitle = page.subtitle || localizedPairText(config.subtitle);
    const category = localizedPairText(config.category);
    const highlights = page.highlights || (isZh() ? config.quick?.zh : config.quick?.en) || [];
    const currCode = region().currency || (isZh() ? "CNY" : "USD");
    const answerHtml = page.answer || renderAnswerFirstHtml(slug, snap, { date: page.date, answerKey: page.answerKey });
    const hasOverridePreset = Boolean(overrideValues);

    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${localPathFn("/")}">${escapeHtml(tPair("首页", "Home"))}</a>
        <span>/</span>
        <a href="${localPathFn("/calculators/")}">${escapeHtml(tPair("全部计算器", "Calculators"))}</a>
        <span>/</span>
        ${page.parentCrumb ? `<a href="${localPathFn(`/calculators/${slug}/`)}">${escapeHtml(page.parentCrumb)}</a><span>/</span><span>${escapeHtml(page.crumbLabel || page.h1 || name)}</span>` : `<span>${escapeHtml(name)}</span>`}
      </nav>

      <section class="kpi-strip" data-kpi-strip>
        ${renderKpiStripHtml(result.kpis, ratioPercent)}
      </section>

      <div class="calc-workspace">
        <div class="calc-main-col">
          <section class="calc-header-card glass-card">
            <div class="calc-title-block">
              <div class="calc-meta-row">
                <span class="badge">${escapeHtml(page.badgeText || category)}</span>
                <span class="badge badge--neutral">${escapeHtml(tPair(`默认币种：${currCode}`, `Currency: ${currCode}`))}</span>
              </div>
              <h1>${escapeHtml(page.h1 || name)}</h1>
              <p>${escapeHtml(subtitle)}</p>
            </div>
            ${answerHtml}
            <div class="calc-highlights">
              ${highlights.map((h) => `<span class="highlight-chip">${escapeHtml(h)}</span>`).join("")}
            </div>

            <form class="form-panel" data-calculator-form="${escapeAttr(slug)}" novalidate>
              <div class="form-grid" data-fields>
                ${renderFieldsHtml(config, values)}
              </div>
              ${presets.length ? `
                <div class="preset-bar">
                  <span class="preset-bar__label">${escapeHtml(tPair("快捷情景预设：", "Quick Scenarios:"))}</span>
                  <div class="pill-row" data-preset-row>
                    ${presets.map((p, idx) => `<button type="button" class="pill ${!hasOverridePreset && idx === 1 ? "is-active" : ""}" data-preset-index="${idx}">${escapeHtml(p.label)}</button>`).join("")}
                  </div>
                </div>
              ` : ""}
              <div class="action-bar">
                <div class="action-group">
                  <button type="submit" class="glass-btn primary">${escapeHtml(tPair("重新计算", "Recalculate"))}</button>
                  <button type="button" class="glass-btn" data-calc-action="csv">${escapeHtml(tPair("导出对比 CSV", "Export CSV"))}</button>
                  <button type="button" class="glass-btn" data-calc-action="copy">${escapeHtml(tPair("复制带参数链接", "Copy Share Link"))}</button>
                  <button type="button" class="glass-btn" data-calc-action="reset">${escapeHtml(tPair("重置默认值", "Reset"))}</button>
                </div>
                <span class="live-hint" data-live-feedback>
                  <span class="dot pulse" aria-hidden="true"></span>
                  <span>${escapeHtml(tPair("输入变更实时同步刷新", "Auto-updates as you type"))}</span>
                </span>
              </div>
            </form>
          </section>

          ${page.affiliateHtml || ""}

          <div class="ad-slot" data-ad-slot="${escapeAttr(slug)}-after-results" aria-label="Advertisement"></div>

          <section class="section-block glass-card" data-charts-section>
            <div class="section-header">
              <div>
                <span class="badge">${escapeHtml(tPair("可视化趋势", "Visual Projection"))}</span>
                <h2>${escapeHtml(tPair("周期变化与结构对比图", "Trajectory & Breakdown Charts"))}</h2>
              </div>
            </div>
            <div data-charts>${renderChartSvgHtml(result.charts)}</div>
          </section>

          ${page.scenarioTableHtml || ""}

          <div data-comparisons>${renderTablesHtml(tables)}</div>

          <div data-insights-article>${renderInsightsAndFormulaHtml(config, result)}</div>

          <div class="ad-slot" data-ad-slot="${escapeAttr(slug)}-before-faq" aria-label="Advertisement"></div>

          ${renderFaqHtml(faqs)}

          ${page.scenariosHtml || ""}

          ${renderRelatedHtml(slug, localPathFn, page.titleFor, !page.scenariosHtml ? page.parentBackLink : null)}
        </div>

        <aside class="calc-side-col">
          <div class="side-summary-card glass-card">
            <h2>
              <span>${escapeHtml(tPair("实时测算摘要", "Live Summary"))}</span>
              <span class="status-pill"><span class="dot pulse"></span>${escapeHtml(tPair("实时", "LIVE"))}</span>
            </h2>
            <div class="side-kpi-list" data-side-kpis>
              ${renderSideKpisHtml(result.kpis)}
            </div>
            <p class="side-note" data-side-note>${escapeHtml(result.note)}</p>
            <div class="disclaimer-box">
              ${escapeHtml(tPair("免责声明：测算结果基于标准财务数学模型，仅供个人规划与方案对比参考，不构成税务、信贷审批或投资建议。", "Disclaimer: Outputs are mathematical estimates for planning and scenario comparison only, not official tax, lending, or investment advice."))}
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function renderCatalogCardsHtml(localPathFn, titleFor) {
    return CATALOG_GROUPS.map((group) => {
      const items = group.slugs.map((slug) => ({ slug, cfg: calculatorConfigs[slug] })).filter((x) => x.cfg);
      return items.map(({ slug, cfg }) => {
        const name = titleFor?.(slug) || localizedPairText(cfg.name);
        const sub = localizedPairText(cfg.subtitle);
        const cat = isZh() ? group.zh : group.en;
        const keywords = `${name} ${localizedPairText(cfg.name)} ${sub} ${cat} ${slug}`.toLowerCase();
        return `
          <a class="calc-card" href="${localPathFn(`/calculators/${slug}/`)}" data-cat="${escapeAttr(group.id)}" data-search="${escapeAttr(keywords)}">
            <div>
              <div class="calc-card__top">
                <span class="badge">${escapeHtml(cat)}</span>
              </div>
              <h3>${escapeHtml(name)}</h3>
              <p>${escapeHtml(sub)}</p>
            </div>
            <div class="calc-card__foot">
              <span>${escapeHtml(tPair("实时公式 · 敏感度表 · CSV", "Formula · Sensitivity Table · CSV"))}</span>
              <span class="calc-card__arrow">→</span>
            </div>
          </a>
        `;
      }).join("");
    }).join("");
  }

  // Browser Hydration for Interactive Calculator Pages
  function initBrowserCalculator() {
    if (typeof document === "undefined") return;
    const form = document.querySelector("[data-calculator-form]");
    if (!form || form.getAttribute("data-hydrated") === "true") return;
    form.setAttribute("data-hydrated", "true");
    const slug = form.getAttribute("data-calculator-form");
    const config = calculatorConfigs[slug];
    if (!config) return;

    function readDomValues() {
      return Object.fromEntries(config.features.map((item) => {
        const el = document.getElementById(item.id) || form.elements.namedItem(item.id);
        const raw = el?.value ?? "";
        if (item.type === "date" || item.type === "time" || item.type === "datetime-local" || item.type === "text") {
          return [item.id, raw];
        }
        if (item.type === "select") {
          if (item.valueType === "number") {
            const parsed = parseFloat(String(raw).trim().replace(/,/g, ""));
            return [item.id, Number.isFinite(parsed) ? parsed : 0];
          }
          return [item.id, raw];
        }
        const parsed = parseFloat(String(raw).trim().replace(/,/g, ""));
        return [item.id, Number.isFinite(parsed) ? parsed : 0];
      }));
    }

    // Capture page-level baseline defaults (supports both base calculators and preset scenario pages)
    const pageDefaults = readDomValues();

    // Apply URL query overrides if present
    const params = new URLSearchParams(window.location.search || "");
    let hasQuery = false;
    config.features.forEach((f) => {
      if (params.has(f.id)) {
        const el = document.getElementById(f.id) || form.elements.namedItem(f.id);
        if (el) {
          el.value = params.get(f.id);
          hasQuery = true;
        }
      }
    });

    let currentSnap = evaluateCalculatorSnapshot(slug, readDomValues());

    function syncUrl(values) {
      try {
        const url = new URL(window.location.href);
        config.features.forEach((f) => {
          const v = values[f.id];
          if (v === "" || v === null || Number.isNaN(v)) url.searchParams.delete(f.id);
          else url.searchParams.set(f.id, String(v));
        });
        window.history.replaceState({}, "", url);
      } catch (e) {}
    }

    function refreshOutputs(shouldSyncUrl = true) {
      const values = readDomValues();
      currentSnap = evaluateCalculatorSnapshot(slug, values);
      if (shouldSyncUrl) syncUrl(values);

      const answerNode = document.querySelector("[data-answer-first]");
      if (answerNode) {
        const answerKey = answerNode.getAttribute("data-answer-key") || slug;
        const verifiedDate = answerNode.getAttribute("data-verified-date") || "2026-12-23";
        const nextAnswerHtml = renderAnswerFirstInnerHtml(slug, currentSnap, { answerKey, date: verifiedDate });
        if (nextAnswerHtml) answerNode.innerHTML = nextAnswerHtml;
      }

      const kpiNode = document.querySelector("[data-kpi-strip]");
      if (kpiNode) kpiNode.innerHTML = renderKpiStripHtml(currentSnap.result.kpis, currentSnap.ratioPercent);

      const sideKpis = document.querySelector("[data-side-kpis]");
      if (sideKpis) sideKpis.innerHTML = renderSideKpisHtml(currentSnap.result.kpis);

      const sideNote = document.querySelector("[data-side-note]");
      if (sideNote) sideNote.textContent = currentSnap.result.note;

      const chartRoot = document.querySelector("[data-charts]");
      if (chartRoot) chartRoot.innerHTML = renderChartSvgHtml(currentSnap.result.charts);

      const compRoot = document.querySelector("[data-comparisons]");
      if (compRoot) compRoot.innerHTML = renderTablesHtml(currentSnap.tables);

      const insightsRoot = document.querySelector("[data-insights-article]");
      if (insightsRoot) insightsRoot.innerHTML = renderInsightsAndFormulaHtml(config, currentSnap.result);
    }

    // Always synchronize initial DOM state (especially when URL query params are present)
    if (hasQuery) {
      document.querySelectorAll("[data-preset-index]").forEach((b) => b.classList.remove("is-active"));
      refreshOutputs(false);
    }

    let timer = null;
    const onInputDebounced = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => refreshOutputs(true), 150);
    };
    const onChangeImmediate = () => {
      window.clearTimeout(timer);
      refreshOutputs(true);
    };

    form.addEventListener("input", onInputDebounced);
    form.addEventListener("change", onChangeImmediate);
    form.querySelectorAll("input, select, textarea").forEach((control) => {
      control.addEventListener("input", onInputDebounced);
      control.addEventListener("change", onChangeImmediate);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      window.clearTimeout(timer);
      refreshOutputs(true);
      GLOBAL.__trackEvent?.("calculator_submit", { calculator: slug });
    });

    document.addEventListener("click", async (e) => {
      const presetBtn = e.target.closest("[data-preset-index]");
      if (presetBtn) {
        const idx = Number(presetBtn.getAttribute("data-preset-index"));
        const preset = currentSnap.presets[idx];
        if (preset) {
          Object.entries(preset.values).forEach(([k, v]) => {
            const input = document.getElementById(k) || form.elements.namedItem(k);
            if (input) input.value = v;
          });
          document.querySelectorAll("[data-preset-index]").forEach((b) => b.classList.toggle("is-active", b === presetBtn));
          refreshOutputs(true);
        }
        return;
      }

      const actionBtn = e.target.closest("[data-calc-action]");
      if (!actionBtn) return;
      const action = actionBtn.getAttribute("data-calc-action");
      if (action === "reset") {
        Object.entries(pageDefaults).forEach(([k, v]) => {
          const input = document.getElementById(k) || form.elements.namedItem(k);
          if (input) input.value = v;
        });
        refreshOutputs(true);
        GLOBAL.__showToast?.(tPair("已恢复默认测算参数", "Reset to baseline parameters"));
      } else if (action === "copy") {
        refreshOutputs(true);
        try {
          await navigator.clipboard.writeText(window.location.href);
          GLOBAL.__trackEvent?.("share_link_copy", { calculator: slug });
          GLOBAL.__showToast?.(tPair("已复制当前带参数测算链接", "Shareable calculation link copied"));
        } catch {
          GLOBAL.__showToast?.(tPair("无法访问剪贴板，请手动复制地址栏链接", "Copy the link from your address bar. Clipboard access is unavailable."));
        }
      } else if (action === "csv") {
        refreshOutputs(false);
        const tbl = currentSnap.tables[0];
        if (!tbl) return;
        const csvRows = [tbl.headers, ...tbl.rows].map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
        ).join("\n");
        const blob = new Blob(["\uFEFF" + csvRows], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `calcwisehub-${slug}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        GLOBAL.__trackEvent?.("csv_export", { calculator: slug });
        GLOBAL.__showToast?.(tPair("已导出 CSV 对比数据表", "Exported scenario comparison CSV"));
      }
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowserCalculator, { once: true });
    } else {
      initBrowserCalculator();
    }
  }

  GLOBAL.CalcEngine = {
    CATALOG_GROUPS,
    calculatorConfigs,
    FORMULA_NOTES,
    ANSWER_REFERENCES,
    ANSWER_TEMPLATES,
    renderAnswerFirstData,
    renderAnswerFirstHtml,
    evaluateCalculatorSnapshot,
    renderFullCalculatorMainHtml,
    renderCatalogCardsHtml,
  };
});
