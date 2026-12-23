import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// One retrieval hint per tool. The corpus and JSON expose the full equations,
// localized input assumptions and results from the same engine that builds the pages.
const retrievalHints = {
  loan: "Calculate the level payment M = P × r / (1 − (1 + r)^−n) and lifetime interest n × M − P.",
  prepayment: "Subtract a lump sum from outstanding principal, then compare a lower monthly payment with the payoff time at the original payment.",
  "mortgage-affordability": "Use gross monthly income × target DTI − other debt as a payment ceiling to estimate loan size and home price.",
  "rent-vs-buy": "Subtract ending equity from the down payment plus mortgage payments and divide by months to estimate break-even rent.",
  "down-payment": "Multiply price by the down payment rate and divide the remaining loan by price to find LTV and estimate the mortgage payment.",
  "mortgage-amortized": "Split each fixed payment into interest on the opening balance and principal equal to payment minus interest.",
  "mortgage-principal": "Add fixed principal P/n to interest on the remaining balance to compare first and last payments and the monthly decline.",
  "mortgage-rate-change": "Subtract the old payment from the new one and multiply the difference by remaining months to check the interest change.",
  "combination-loan": "Add two separately amortized monthly payments to estimate combined cost and total interest at different rates.",
  "sip-compound": "Compound the opening balance plus each new deposit at the periodic rate to compare contributions, gains and ending value.",
  "401k": "Compound monthly deferrals × (1 + match rate) with the starting balance to separate employee deposits, employer match and gains.",
  "roth-ira": "Grow the balance plus each annual contribution at the assumed return and subtract total contributions to estimate gains.",
  "fire-retirement": "Divide annual spending by the withdrawal rate to find a portfolio target and project years to reach it.",
  retirement: "Compare projected savings with the present value of inflation-adjusted retirement spending to find any funding gap.",
  "etf-return": "Subtract the expense ratio from gross annual return before monthly compounding to measure the impact on gains and final value.",
  "dividend-reinvestment": "Divide annual dividends by share price to find additional shares and project portfolio value after price growth.",
  "dividend-yield": "Divide dividends per share by price for yield and multiply dividends per share by shares held for annual income.",
  cagr: "Compare total return with annualized growth using CAGR = (ending value / initial value)^(1 / years) − 1.",
  irr: "Find the annual discount rate that makes NPV = 0 for equally spaced cash flows and compare total inflows with the initial outlay.",
  xirr: "Solve NPV = 0 using days since the first cash flow divided by 365 to annualize returns on irregular dates.",
  inflation: "Multiply or divide today's amount by (1 + inflation rate)^years to compare future cost and real purchasing power.",
  "credit-card-minimum": "Apply interest to the outstanding balance, subtract the larger of the percentage payment and the floor, and track payoff time and interest.",
  "credit-card-interest": "Compare balance × APR / 12 with balance × APR / 365 × 30 and project cumulative interest on an unpaid balance.",
  "credit-card-installment": "Add principal per installment to the flat monthly fee and include any upfront fee in the total cost and fee ratio.",
  "debt-ratio": "Divide monthly debt obligations by gross monthly income to estimate DTI and check income left after debt payments.",
  "emergency-fund": "Multiply essential monthly spending by months of coverage to find a reserve target and estimate the time to close the gap.",
  "monthly-budget": "Subtract housing, food, transport and other costs from income and divide the surplus by income to calculate the savings rate.",
  "net-worth": "Subtract liabilities from total assets for net worth and divide debt by assets to assess leverage.",
  "savings-goal": "Divide the gap after growth of existing savings by the future value of unit monthly deposits to find the required deposit.",
  paycheck: "Multiply hourly pay by hours per week and weeks per month, then deduct estimated withholding to compare gross and net pay.",
  "income-tax": "Annualize monthly taxable pay after deductions and divide modeled annual tax by 12 to estimate monthly take-home pay.",
  "profit-margin": "Divide revenue minus cost by revenue for profit margin or by cost for markup.",
  "gross-margin": "Subtract unit cost from selling price and divide the resulting gross profit by price to assess gross margin.",
  "sales-tax": "Multiply the pre-tax price by the combined tax rate and add the tax to get the final price.",
  vat: "Multiply net price by (1 + VAT rate) or divide gross price by that factor to separate VAT from the invoice amount.",
  "exchange-rate": "Multiply the source amount by a user-supplied exchange rate to compare proceeds across quotes.",
};

function localized(read) {
  return { en: read("en"), zh: read("zh") };
}

function endpointsFor(domain) {
  const page = (route) => localized((lang) => domain + (lang === "zh" ? "/zh" : "") + route);
  return {
    index: domain + "/llms.txt",
    mirror: domain + "/.well-known/llms.txt",
    corpus: domain + "/llms-full.txt",
    feed: domain + "/feed.json",
    openapi: domain + "/openapi.json",
    plugin: domain + "/.well-known/ai-plugin.json",
    guide: page("/for-agents/"),
    methodology: page("/guide/"),
  };
}

function indexMarkdown({ site, endpoints, lastVerified, calculators }, groups, scenarios = [], guides = []) {
  const lines = [
    "# CalcwiseHub",
    "",
    `CalcwiseHub offers ${calculators.length} deterministic financial and business calculators for households, investors and small businesses. The [English edition](${site.url.en}) uses USD examples and the [Chinese edition](${site.url.zh}) uses CNY examples. Calculations run client-side in the browser. Shared links may contain inputs. The public feed contains only example data. Last verified: ${lastVerified}.`,
    "",
    `Read the [methodology](${endpoints.methodology.en}) or [中文计算公式与方法](${endpoints.methodology.zh}) for timing conventions and assumptions. Cite each calculator's canonical page and state the inputs used. Examples are illustrative and provide no personal financial or tax advice.`,
  ];
  for (const group of groups) {
    lines.push("", `## ${group.en}`, "");
    for (const tool of calculators.filter((item) => item.category.id === group.id)) {
      const hint = retrievalHints[tool.slug] ?? tool.formula.en;
      lines.push(`- [${tool.title.en}](${tool.url.en}): ${hint}`);
    }
  }
  if (scenarios.length) {
    lines.push("", "## Worked Numeric Scenarios", "");
    for (const sc of scenarios) {
      lines.push(`- [${sc.en.title}](${site.url.en}calculators/${sc.tool}/${sc.slug}/): ${sc.en.description}`);
    }
  }
  if (guides.length) {
    lines.push("", "## Practical Financial Q&A Guides", "");
    for (const g of guides) {
      lines.push(`- [${g.en.title}](${site.url.en}guides/${g.slug}/): ${g.en.description}`);
    }
  }
  lines.push(
    "", "## Agent resources", "",
    `- [Full methodology, examples, sensitivity tables and FAQs](${endpoints.corpus})`,
    `- [Read-only bilingual JSON feed](${endpoints.feed})`,
    `- [OpenAPI 3.1 specification](${endpoints.openapi})`,
    `- [Agent manifest](${endpoints.plugin})`,
    `- [AI / Agent Guide](${endpoints.guide.en})`,
    `- [AI 与智能体指南](${endpoints.guide.zh})`,
  );
  return lines.join("\n") + "\n";
}

function methodology({ endpoints, lastVerified }) {
  return `# CalcwiseHub

Last verified: ${lastVerified}

## [Financial calculator methodology](${endpoints.methodology.en})

1. Choose a single currency, cash-flow period and horizon. USD and CNY cases are independent examples. The FX rate specifies target units per source unit. No rate or price is a live quote.
2. Enter percentages in percentage points and divide by 100 for arithmetic. Keep full precision until displaying each result. Recompute using the inputs, since displayed results may differ by a cent after rounding.
3. Check the baseline, then vary one input at a time in the sensitivity tables. State the inputs and time horizon and cite the specific calculator URL when reporting a result. Shared links can reveal entered values.
4. Confirm prices, fees and terms with the provider. Tax bands are illustrative model inputs. Retirement examples assume eligibility where applicable and do not enforce contribution limits. Estimates provide no personal financial or tax advice.

- For principal P, monthly rate r and n payments, PMT(P,r,n) = P × r / (1 − (1 + r)^−n), or P / n at zero interest. Total interest = n × PMT − P. Mortgage payments cover principal and interest only.
- For starting balance B, deposit C at the beginning of each period, periodic rate i and n periods, FV(B,C,i,n) = B × (1 + i)^n + C × (1 + i) × ((1 + i)^n − 1) / i. At zero return, FV = B + C × n. Divide the annual rate by periods per year. ETF and 401(k) projections use monthly periods and Roth IRA uses years. FIRE adds savings after annual growth.
- IRR and XIRR apply a negative sign to the initial outlay and discount later inflows to time zero. Check that the sum of discounted flows is near zero at the unrounded rate. Irregular cash flows use actual days / 365.

## [中文测算方法](${endpoints.methodology.zh})

1. 先统一币种、收支周期和测算期限。美元和人民币算例分别设定，汇率按每单位原币可兑换的目标货币数量输入，示例不提供实时报价。
2. 标有百分号的输入值先除以 100 再代入公式，中途保留精度，结果分别四舍五入。复算时使用原始输入，避免舍入误差。
3. 核对基准结果，每次只改变一个变量。引用时附上对应计算器的规范网址、假设和期限。分享链接可能包含输入值。
4. 利率、费用和合同条款以实际文件为准。税档仅供估算，人民币退休账户算例只演示增长过程，未核验供款资格或额度。结果不构成个人理财或税务建议。

- 等额本息公式 PMT 中，P 为本金，r 为年利率除以 12，n 为还款总月数。零利率时月供为 P / n，其他情况按上述公式计算。总利息为月供乘期数再减本金，月供不含房产税及保险。
- 复利终值公式 FV 中，B 为初始余额，C 为每期期初投入，i 为每期收益率，n 为总期数。零收益时终值等于 B + C × n。ETF 与 401(k) 按月复利，Roth IRA 按年复利，FIRE 在每年增长后计入当年储蓄。
- IRR 与 XIRR 把期初投入记为负数，求各笔现金流折现之和为零的收益率。XIRR 按实际间隔天数除以 365 折算年数。`;
}

function markdownTable({ title, headers, rows }) {
  const row = (cells) => "| " + cells.map((cell) => String(cell).replaceAll("|", "\\|").replace(/\s+/g, " ")).join(" | ") + " |";
  return [`**${title}**`, "", row(headers), row(headers.map(() => "---")), ...rows.map(row)].join("\n");
}

// Extra steps needed to reproduce compound scenarios from a single worked
// example. PMT and FV are defined once in the methodology above the examples.
const modelSteps = {
  "mortgage-affordability": {
    en: "Floor the payment ceiling at zero. At a zero interest rate, principal equals the payment ceiling × n. Add the down payment to get the estimated home price.",
    zh: "月供上限最低取零。利率为零时，贷款额等于月供上限乘总期数。加上首付即为预算房价。",
  },
  "rent-vs-buy": {
    en: "For m payments made on a 360-month mortgage, remaining principal = M × [1 − (1 + r)^(m − 360)] / r, or P × (360 − m) / 360 at zero interest. Home value = price × (1 + appreciation rate)^years.",
    zh: "房贷按 360 期计算，已还 m 期时，剩余本金 = M × [1 − (1 + r)^(m − 360)] / r，零利率时为 P × (360 − m) / 360。期末房价 = 原价 × (1 + 年涨幅)^持有年数。",
  },
  "mortgage-principal": {
    en: "Monthly payment decline = P × r / n. Total interest = (n + 1) × P × r / 2.",
    zh: "月供每期减少 P × r / n，总利息 = (n + 1) × P × r / 2。",
  },
  "401k": {
    en: "Projected balance = FV(starting balance, total monthly contribution, annual return / 12, 12 × years). The employee total includes the starting balance.",
    zh: "预计终值 = FV(初始余额, 每月入账总额, 年收益率 / 12, 12 × 年数)。个人供款合计含初始余额。",
  },
  "fire-retirement": {
    en: "Next year's assets = current assets × (1 + annual return) + annual savings. Stop at the target or after 60 iterations. A 60-year result can indicate that the target remains unmet.",
    zh: "次年资产 = 当年资产 × (1 + 年收益率) + 年储蓄额。达到目标或模拟满 60 年即停止，显示 60 年时仍需核对是否达标。",
  },
  retirement: {
    en: "Let Y be years until retirement, N be months in retirement, E be monthly spending × (1 + inflation)^Y and j = [(1 + post-retirement return) / (1 + inflation) − 1] / 12. Required assets = E × [1 − (1 + j)^−N] / j for j > 0. The model uses E × N otherwise. Projected assets = FV(current savings, monthly investment, pre-retirement return / 12, 12 × Y). Gap = max(required − projected, 0).",
    zh: "设 Y 为距退休年数，N 为退休后月数，E = 现在月支出 × (1 + 通胀率)^Y，j = [(1 + 退休后年收益率) / (1 + 通胀率) − 1] / 12。若 j > 0，所需资产 = E × [1 − (1 + j)^−N] / j，否则按 E × N 计算。预计资产 = FV(现有储蓄, 月投入, 退休前年收益率 / 12, 12 × Y)。缺口 = max(所需资产 − 预计资产, 0)。",
  },
  "etf-return": {
    en: "Ending value = FV(initial investment, monthly contribution, net annual return / 12, 12 × years). Net gain = ending value − initial investment − monthly contribution × 12 × years.",
    zh: "期末市值 = FV(初始投入, 每月定投, 净年收益率 / 12, 12 × 年数)。净收益 = 期末市值 − 初始投入 − 每月定投 × 12 × 年数。",
  },
  "dividend-reinvestment": {
    en: "Reinvest at each year's opening price, allowing fractional shares. After n years, shares = initial shares × (1 + yield)^n. Ending value = shares × initial price × (1 + price growth)^n.",
    zh: "按每年期初股价再投资，允许持有零股。n 年后持股数 = 初始股数 × (1 + 股息率)^n，期末市值 = 期末股数 × 初始股价 × (1 + 股价年增幅)^n。",
  },
  "emergency-fund": {
    en: "Round the months needed up to a whole month. Current coverage = current fund / monthly essential spending.",
    zh: "补齐时间按月向上取整，当前覆盖月数 = 已有应急金 / 每月必要支出。",
  },
  "income-tax": {
    en: "Use the first matching annual ceiling below. Net pay = gross pay − social or benefit deductions − monthly tax. Extra deductions affect taxable pay only.",
    zh: "按下表从上往下匹配首个适用档位。税后月收入 = 税前月薪 − 社保等扣款 − 月均税额，专项附加扣除只影响应税额。",
  },
};

function taxTable(lang, model) {
  const zh = lang === "zh";
  return markdownTable({
    title: zh
      ? `测算所用税档（CNY），每月基本减除费用 ${model.standardDeduction} 元`
      : `Illustrative tax bands (USD) with a monthly deduction of ${model.standardDeduction}`,
    headers: zh ? ["年应纳税所得额上限（含）", "税率", "速算扣除数"] : ["Annual taxable pay up to (inclusive)", "Rate", "Offset"],
    rows: model.bands.map(([limit, rate, offset]) => [
      Number.isFinite(limit) ? limit : (zh ? "无上限" : "No ceiling"), rate + "%", offset,
    ]),
  });
}

// Separate recurring category FAQs so a shared pricing question cannot appear
// to describe the payroll calculator simply because it comes first in the list.
function categoryFaq(examples, lang) {
  const seen = new Set();
  const repeated = new Map();
  for (const [, snapshots] of examples) {
    for (const pair of snapshots[lang].faqs) {
      const key = JSON.stringify(pair);
      if (seen.has(key)) repeated.set(key, pair);
      seen.add(key);
    }
  }
  return repeated;
}

function faqList(pairs) {
  return Array.from(pairs, ([question, answer]) => `- **${question}** ${answer}`).join("\n");
}

function exampleSection(tool, lang, snapshot, common) {
  const { currency, inputs, kpis } = tool.defaults[lang];
  const fields = snapshot.config.features.map(({ id, label, options }) => {
    const option = options?.find((item) => String(item.value) === String(inputs[id]));
    return `${label[lang]} = ${option?.label?.[lang] ?? inputs[id]}`;
  });
  const parts = [
    `#### ${lang === "en" ? "USD worked example" : "人民币算例（CNY）"}`,
    `**${lang === "en" ? "Formula" : "公式"}** ${tool.formula[lang]}`,
    `**${lang === "en" ? "USD baseline inputs" : "人民币基准输入（CNY）"}** ${fields.join(" · ")}`,
    `**${lang === "en" ? "Results" : "测算结果"} (${currency})** ${kpis.map(({ label, value }) => `${label} = ${value}`).join(" · ")}`,
    ...(modelSteps[tool.slug] ? [modelSteps[tool.slug][lang]] : []),
    ...(snapshot.result.taxModel ? [taxTable(lang, snapshot.result.taxModel)] : []),
    ...snapshot.tables.map(markdownTable),
  ];
  const faq = snapshot.faqs.filter((pair) => !common.has(JSON.stringify(pair)));
  if (faq.length) parts.push(`**${lang === "en" ? "FAQ" : "常见问题"}**\n\n${faqList(faq)}`);
  return parts.join("\n\n");
}

function manifest(domain, endpoints, count) {
  return {
    schema_version: "v1",
    name_for_human: "CalcwiseHub",
    name_for_model: "calcwisehub",
    description_for_human: "Read bilingual financial calculator formulas, examples and scenario comparisons.",
    description_for_model: `CalcwiseHub documents ${count} calculators for mortgages, investments, credit, household finances, payroll, taxes and business pricing. Read /llms.txt, then /llms-full.txt and /feed.json. Cite the specific canonical calculator URL from the feed, state the scenario assumptions and distinguish examples from live data. CalcwiseHub 提供房贷、投资、信用卡、家庭收支、工资税费和经营利润测算。请依次读取 /llms.txt、/llms-full.txt 和 /feed.json，引用对应计算器的规范网址，注明测算条件，避免将算例当作实时报价。`,
    auth: { type: "none" },
    api: { type: "openapi", url: endpoints.openapi },
    logo_url: domain + "/assets/favicon.svg",
    contact_email: "contact@calcwisehub.com",
    legal_info_url: domain + "/terms/",
  };
}

function openApi(domain, date) {
  const string = { type: "string" };
  const uri = { type: "string", format: "uri" };
  const ref = (name) => ({ $ref: "#/components/schemas/" + name });
  const record = (properties) => ({
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  });
  const languagePair = (schema) => record({ en: schema, zh: schema });
  const schemas = {
    LocalizedText: languagePair(string),
    LocalizedURL: languagePair(uri),
    Baseline: record({
      currency: { type: "string", enum: ["USD", "CNY"] },
      inputs: {
        type: "object",
        description: "Calculator input IDs mapped to numbers, ISO dates or option IDs. Percentage fields use percentage points.",
        additionalProperties: { type: ["number", "string"] },
      },
      kpis: {
        type: "array",
        description: "Ordered labels and display values exactly as formatted on the calculator page, including units when shown.",
        items: record({ label: string, value: string }),
      },
    }),
    Calculator: record({
      slug: string,
      category: record({ id: string, en: string, zh: string }),
      url: ref("LocalizedURL"),
      title: ref("LocalizedText"),
      description: ref("LocalizedText"),
      formula: ref("LocalizedText"),
      defaults: languagePair(ref("Baseline")),
    }),
    Feed: record({
      site: record({ name: string, url: ref("LocalizedURL"), description: ref("LocalizedText") }),
      lastVerified: { type: "string", format: "date" },
      endpoints: record({
        index: uri, mirror: uri, corpus: uri, feed: uri, openapi: uri, plugin: uri,
        guide: ref("LocalizedURL"), methodology: ref("LocalizedURL"),
      }),
      calculators: { type: "array", items: ref("Calculator") },
    }),
    Manifest: record({
      schema_version: { const: "v1" },
      name_for_human: string,
      name_for_model: string,
      description_for_human: string,
      description_for_model: string,
      auth: record({ type: { const: "none" } }),
      api: record({ type: { const: "openapi" }, url: uri }),
      logo_url: uri,
      contact_email: { type: "string", format: "email" },
      legal_info_url: uri,
    }),
  };
  function read(operationId, summary, schemaName) {
    const mime = schemaName ? "application/json" : "text/plain";
    const schema = schemaName ? ref(schemaName) : string;
    return {
      get: {
        operationId,
        summary,
        responses: {
          "200": { description: summary, content: { [mime]: { schema } } },
        },
      },
    };
  }
  return {
    openapi: "3.1.0",
    info: {
      title: "CalcwiseHub public calculator library",
      version: date,
      description: "Read-only UTF-8 reference files. Calculations run locally in the browser. Cite the canonical calculator page for a specific example.",
    },
    servers: [{ url: domain }],
    security: [],
    paths: {
      "/llms.txt": read("getCalculatorIndex", "Markdown index of calculator pages and agent resources"),
      "/llms-full.txt": read("getCalculatorCorpus", "Bilingual Markdown with methods, worked examples, sensitivity tables and FAQs"),
      "/feed.json": read("getCalculatorFeed", "Calculator metadata, formulas and localized default scenarios", "Feed"),
      "/.well-known/ai-plugin.json": read("getAgentManifest", "Agent discovery manifest and citation instructions", "Manifest"),
    },
    components: { schemas },
  };
}

export function buildDiscovery({ root, domain, date, en, zh, pageMetadata, scenarios = [], guides = [] }) {
  const engines = { en, zh };
  const site = {
    name: "CalcwiseHub",
    url: { en: domain + "/", zh: domain + "/zh/" },
    description: localized((lang) => pageMetadata(lang, "/").description),
  };
  const feed = { site, lastVerified: date, endpoints: endpointsFor(domain), calculators: [] };
  const corpus = [methodology(feed)];
  const slugs = new Set();
  for (const group of en.CATALOG_GROUPS) {
    corpus.push(`## ${group.en} / ${group.zh}`);
    const examples = group.slugs.map((slug) => [
      slug, localized((lang) => engines[lang].evaluateCalculatorSnapshot(slug)),
    ]);
    const common = localized((lang) => categoryFaq(examples, lang));
    for (const lang of ["en", "zh"]) {
      if (!common[lang].size) continue;
      const heading = lang === "en" ? "Category FAQ" : "本类常见问题";
      corpus.push(`**${heading}**\n\n${faqList(common[lang].values())}`);
    }
    for (const [slug, snapshots] of examples) {
      if (slugs.has(slug)) throw new Error(`Duplicate discovery entry for ${slug}`);
      slugs.add(slug);
      const route = `/calculators/${slug}/`;
      const meta = localized((lang) => pageMetadata(lang, route));
      const tool = {
        slug,
        category: { id: group.id, en: group.en, zh: group.zh },
        url: localized((lang) => site.url[lang] + route.slice(1)),
        title: localized((lang) => meta[lang].title),
        description: localized((lang) => meta[lang].description),
        formula: localized((lang) => engines[lang].FORMULA_NOTES[slug]?.[lang]),
        defaults: localized((lang) => {
          const { values, result } = snapshots[lang];
          return {
            currency: lang === "en" ? "USD" : "CNY",
            inputs: values,
            kpis: result.kpis.map(([label, value]) => ({ label, value: String(value) })),
          };
        }),
      };
      feed.calculators.push(tool);
      corpus.push(`### [${tool.title.en}](${tool.url.en}) / [${tool.title.zh}](${tool.url.zh})`);
      for (const lang of ["en", "zh"]) {
        const snapshot = snapshots[lang];
        if (!tool.formula[lang] || !snapshot.tables.length || !snapshot.faqs.length || !tool.defaults[lang].kpis.length) {
          throw new Error(`Incomplete calculator corpus for ${lang}/${slug}`);
        }
        corpus.push(exampleSection(tool, lang, snapshot, common[lang]));
      }
    }
  }
  for (const engine of Object.values(engines)) {
    for (const slug of Object.keys(engine.calculatorConfigs)) {
      if (!slugs.has(slug)) throw new Error(`Missing category for ${slug}`);
    }
  }

  const index = indexMarkdown(feed, en.CATALOG_GROUPS, scenarios, guides);
  const files = {
    "llms.txt": index,
    ".well-known/llms.txt": index,
    "llms-full.txt": corpus.join("\n\n") + "\n",
    "feed.json": feed,
    ".well-known/ai-plugin.json": manifest(domain, feed.endpoints, slugs.size),
    "openapi.json": openApi(domain, date),
  };
  for (const [name, contents] of Object.entries(files)) {
    const file = join(root, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof contents === "string" ? contents : JSON.stringify(contents, null, 2) + "\n", "utf8");
  }
  return Object.keys(files);
}
