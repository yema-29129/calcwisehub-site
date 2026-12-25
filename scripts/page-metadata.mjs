// Titles follow the 2026-12-23 keyword map. Keys are canonical paths before the /zh prefix.
// Keep headings conversational and distinct from the titles used in cards and search results.
const pages = {
  "/": {
    en: {
      title: "Financial & Business Decision Calculators",
      h1: "Financial and Business Calculators for Everyday Decisions",
      description: "Compare mortgage payments, compound investment growth and business profit margins in one place. Explore 36 calculators with formulas and CSV export.",
    },
    zh: {
      title: "房贷月供、定投复利与商业利润决策计算器",
      h1: "房贷、复利和经营利润怎么算？",
      description: "输入本金、利率、投资金额或经营成本，即可试算房贷月供、定投复利与商品利润。从36款工具中找到适合的计算器，对照公开公式和示例核算结果，再逐项调整贷款年限、预期收益或售价，看看哪些条件最影响结果。测算在浏览器中完成，对比数据可导出为 CSV。",
    },
  },
  "/calculators/": {
    en: {
      title: "Online Financial Calculators Directory",
      h1: "Browse All 36 Financial Calculators",
      description: "Find a calculator by name or category. Browse 36 tools for home loans, retirement savings, credit card debt, take-home pay and business pricing.",
    },
    zh: {
      title: "个人财务与商业决策计算器大全（36款）",
      h1: "按用途查找个人财务与商业计算器",
      description: "按名称搜索或按主题浏览36款计算器，查找提前还贷、退休储蓄、信用卡利息、税后工资或商品定价工具。各工具提供预填算例和公式说明，可直接换成自己的数字，再用对照表观察利率、年限或成本变化带来的差异。输入在浏览器内计算，测算结果可导出为 CSV。",
    },
  },
  "/guide/": {
    en: {
      title: "Financial Calculator Formulas & Methodology",
      h1: "How to Check Financial Calculator Formulas",
      description: "Check loan amortization, compound interest and IRR formulas with worked examples. Learn how to change one assumption at a time and compare results.",
    },
    zh: {
      title: "房贷摊销与复利IRR计算公式标准",
      h1: "如何核对房贷摊销、复利和内部收益率公式",
      description: "从等额本息月供、定投终值到内部收益率，逐项核对公式、利率单位和现金流日期。跟随贷款算例复算基准月供，了解零利率时如何处理，再固定本金和还款期数，对照单独调整利率后的差异。可导出对比表，并把未计入的费用与合同或账单逐项核对，避免混用计息口径。",
    },
  },
  "/guides/": {
    en: {
      title: "Financial Calculation Guides & Practical Q&A",
      h1: "Practical Guides to Credit Card APR, Loans, ETFs and Retirement",
      description: "Step-by-step answers to common money questions: how credit card interest works, where to find your APR, ETF fee drag, loan payoff math and retirement age.",
    },
    zh: {
      title: "个人财务测算与常见账单计算实用指南",
      h1: "信用卡计息、贷款提前还款、ETF费率与退休测算实战指南",
      description: "用分步算例回答五个常见财务问题，包括信用卡月息怎么算、账单上的年化利率在哪、车贷和房贷月供如何复算、ETF 管理费如何影响终值，以及如何倒推退休所需资产。阅读公式和对照表后，可打开配套工具输入自己的余额、期限或预算，继续比较不同假设。",
    },
  },
  "/for-agents/": {
    en: {
      title: "CalcwiseHub AI Agent & LLM Citation Guide",
      h1: "How AI Agents Can Read and Cite CalcwiseHub",
      description: "Read calculator formulas and example results with llms.txt, the JSON feed and OpenAPI. Use curl or JavaScript to find the right page to cite.",
    },
    zh: {
      title: "CalcwiseHub AI 智能体与大模型检索指南",
      h1: "AI 智能体如何检索和引用 CalcwiseHub",
      description: "了解智能体读取计算器目录、公式语料与结构化数据的推荐顺序。先通过 llms.txt 定位工具，再用 JSON 数据或 OpenAPI 核对输入单位、默认假设与示例结果。页面附 curl 和 JavaScript 请求示例，方便找到对应的中英文原页并准确引用。",
    },
  },
  "/about/": {
    en: {
      title: "About CalcwiseHub | Our Calculator Design Principles",
      h1: "How CalcwiseHub Builds Its Calculators",
      description: "Learn how CalcwiseHub builds 36 browser-based calculators, explains each formula and shows which assumptions affect your financial estimates.",
    },
    zh: {
      title: "关于 CalcwiseHub 与计算器设计原则",
      h1: "我们怎样设计和核对计算器",
      description: "了解 CalcwiseHub 如何选取房贷、投资、家庭收支和经营定价场景，如何参照公开资料核对公式，并用标准财务函数和边界输入复算。页面说明对比表与 CSV 如何帮助留存结果，也解释为什么薪资、贷款余额和经营数据可以直接在浏览器内完成计算。",
    },
  },
  "/privacy/": {
    en: {
      title: "Privacy & Cookie Policy | CalcwiseHub",
      h1: "How CalcwiseHub Handles Your Data",
      description: "See how CalcwiseHub processes numbers in your browser, what a shared calculation link can reveal and how analytics and advertising cookies work.",
    },
    zh: {
      title: "隐私与 Cookie 政策 | CalcwiseHub",
      h1: "计算器如何处理输入数据和浏览偏好",
      description: "了解 CalcwiseHub 如何在浏览器中处理计算输入和保存主题偏好，及复制分享链接时哪些参数可能随网址带出。页面也说明访问统计与第三方广告可能使用的 Cookie，并提供 Google 和数字广告联盟的控制入口、反馈方式以及隐私问题联系邮箱。",
    },
  },
  "/terms/": {
    en: {
      title: "Terms of Use for Calculator Tools | CalcwiseHub",
      h1: "Using CalcwiseHub Calculators and Exports",
      description: "Review the terms for using CalcwiseHub calculators, sharing scenario links and exporting CSV tables for personal planning or internal business analysis.",
    },
    zh: {
      title: "服务使用条款 | CalcwiseHub",
      h1: "使用在线计算器前需了解的服务条款",
      description: "查看 CalcwiseHub 在线财务工具的使用条款，了解计算结果有哪些适用范围，如何在个人规划或经营测算中使用示例、参数分享链接和导出的 CSV，以及使用者应承担的核对责任。正式签约、交易或申报前，请用实际合同、账单或适用规则复核相关金额。",
    },
  },
  "/disclaimer/": {
    en: {
      title: "Financial & Tax Disclaimer | CalcwiseHub",
      h1: "Limits of Financial and Tax Estimates",
      description: "Understand which fees, tax rules and market risks can change a mortgage, payroll or retirement estimate and what to verify before making a decision.",
    },
    zh: {
      title: "财务与税务免责声明 | CalcwiseHub",
      h1: "财务与税务估算有哪些局限？",
      description: "月供、退休储备与税后工资的估算会随利率、手续费、市场回报和地区税务规则变化。查看哪些成本可能没有纳入公开算例、示例利率怎样影响对比结果，以及什么时候应按合同、官方税务资料或专业意见复核。页面还说明这些估算在签约与申报前的适用边界。",
    },
  },
  "/contact/": {
    en: {
      title: "Contact CalcwiseHub | Calculator Feedback & Corrections",
      h1: "Report a Calculation Issue or Suggest a Tool",
      description: "Contact the CalcwiseHub team about a formula error, regional default or feature request. Include a sample calculation and the result you expected.",
    },
    zh: {
      title: "联系我们与公式纠错 | CalcwiseHub",
      h1: "联系团队反馈公式问题或建议新工具",
      description: "发现公式误差、地区默认值不合适，或希望增加一种测算场景？查看 CalcwiseHub 的联系邮箱及反馈方式。说明所用工具、地区与币种，附上能复现问题的示例参数、页面显示值和预期值，方便团队定位计算口径或显示问题。提交前可先把个人财务数字替换成示例值。",
    },
  },
  "/calculators/loan/": {
    en: {
      title: "Loan Calculator: Monthly Payment & Total Interest",
      h1: "Calculate Monthly Loan Payments and Total Interest",
      description: "Free loan calculator for personal, auto and home loans. Enter amount, APR and term to see your exact monthly payment, total interest and CSV schedule.",
    },
    zh: {
      title: "贷款月供与总利息计算器（等额本息对照表）",
      h1: "贷款每月还多少，总利息是多少？",
      description: "输入贷款本金、年利率和还款期限，按等额本息公式算出固定月供、还款合计和总利息。对照不同利率或年限下的还款方案，查看延长期限能少付多少月供、又会增加多少利息。适合先比较车贷和个人贷款的报价，测算在浏览器内完成，对比表可下载为 CSV。",
    },
  },
  "/calculators/prepayment/": {
    en: {
      title: "Early Mortgage Payoff Calculator (Extra Payments)",
      h1: "How Much Earlier Can You Pay Off Your Mortgage?",
      description: "See how a lump-sum mortgage payment changes your payoff time. Compare keeping the same monthly payment with reducing it over the remaining term.",
    },
    zh: {
      title: "提前还房贷计算器（缩短年限 vs 减少月供）",
      h1: "提前还房贷，缩短年限还是减少月供？",
      description: "房贷提前还一笔后，是缩短期限省息多，还是减少月供更适合眼下的预算？填写剩余本金、利率、原期限与拟提前还款额，按剩余本金重新摊销，对照两种方案的月供、结清时间和总利息。可导出 CSV 带着结果核对银行的提前还款规则和实际手续费。",
    },
  },
  "/calculators/mortgage-affordability/": {
    en: {
      title: "Home Affordability Calculator by Income & DTI",
      h1: "How Much House Can You Afford on Your Income?",
      description: "Estimate how much house you can afford from income, monthly debt, a target DTI and your down payment. Test how mortgage rates change your budget.",
    },
    zh: {
      title: "购房预算与房贷承受力计算器（按月收入反推）",
      h1: "按月收入和负债反推买房预算",
      description: "用税前月收入、每月其他债务、可用首付和目标负债收入比，倒推家庭能承担的房贷月供。再按贷款利率及期限折算贷款本金和购房预算，比较利率变化后同样的收入可以支持多高的总房价。可在浏览器里改写假设，并导出对比表留作看房、询价时参考。",
    },
  },
  "/calculators/rent-vs-buy/": {
    en: {
      title: "Rent vs Buy Break-Even Calculator",
      h1: "Compare Renting and Buying Over Your Planned Stay",
      description: "Compare rent with a down payment and mortgage payments over the same years. Vary home price, loan rate and appreciation to test break-even assumptions.",
    },
    zh: {
      title: "租房或买房成本对比计算器（含房屋估值）",
      h1: "住几年更划算？对比租房和买房的支出",
      description: "计划在同一地点住几年，先算一遍租房和买房各要付多少。输入月租、房价、首付、贷款利率、持有年限和预期房价涨幅，对照累计租金、买房现金支出与期末房屋估值。可变更利率或涨幅做敏感度比较，并下载详细对比表格记录用于比较的假设和对应结果。",
    },
  },
  "/calculators/down-payment/": {
    en: {
      title: "Home Down Payment & Loan-to-Value Calculator",
      h1: "How Does a Down Payment Change Your Home Loan?",
      description: "Compare down payment amounts and mortgage balances at different percentages. See how the share you finance affects your monthly principal and interest.",
    },
    zh: {
      title: "买房首付比例与房贷月供计算器（多档对比）",
      h1: "首付比例不同，房贷月供相差多少？",
      description: "同一套房付两成、三成或四成首付，购房时各要准备多少钱？填写房屋总价、首付比例、贷款利率与期限，先用房价减首付得出贷款本金，再按等额本息估算月供与总利息。对照不同首付比例下的现金需求和按月压力，可导出结果留作购房预算表的参考。",
    },
  },
  "/calculators/mortgage-amortized/": {
    en: {
      title: "Fixed-Rate Level Payment Mortgage Calculator",
      h1: "Calculate Your Fixed-Rate Mortgage Payment",
      description: "Use the fixed-rate mortgage formula to estimate monthly principal and interest. Compare loan terms to see how a lower payment affects total interest.",
    },
    zh: {
      title: "房贷等额本息计算器（含计算公式）",
      h1: "用等额本息公式计算固定房贷月供",
      description: "填入房贷本金、年利率与贷款年限，按月利率和总期数计算等额本息的固定月供。查看每期为何先从剩余本金计算利息、再把月供差额用于还本，并用期限与利率对照表比较总利息的变化。选定方案后可导出 CSV，再同贷款合同上的月供和费用核对。",
    },
  },
  "/calculators/mortgage-principal/": {
    en: {
      title: "Equal-Principal Declining Payment Loan Calculator",
      h1: "How Equal-Principal Loan Payments Decline Each Month",
      description: "Calculate the first and last payments on an equal-principal loan. Check the monthly drop and total interest across repayment terms and rates.",
    },
    zh: {
      title: "房贷等额本金计算器（首月月供与递减表）",
      h1: "等额本金首月还多少，每月递减多少？",
      description: "输入房贷本金、年利率和期限，把本金平均分到每期，再按逐月下降的未还本金计算利息。查看等额本金的首月月供、末月月供、每月递减额及累计利息，改变利率或期限后查看核心结果表，估算前期压力。可将数据导出，用于和同期限的等额本息方案逐项比较。",
    },
  },
  "/calculators/mortgage-rate-change/": {
    en: {
      title: "Mortgage Rate Change & Refinance Payment Calculator",
      h1: "Compare Mortgage Payments Before and After a Rate Change",
      description: "Enter your mortgage balance, remaining term and two rates to compare monthly payments and total interest before and after refinancing, excluding fees.",
    },
    zh: {
      title: "存量房贷利率调整与月供利息差额计算器",
      h1: "存量房贷利率调整后，月供能少多少？",
      description: "存量房贷重定价前后每月能少还多少？在剩余本金和期限不变时分别代入新旧年利率，按等额本息重算两档月供，并比较剩余期限内利息总额的变化。可用对照表预演其他利率报价，导出测算结果后再跟银行通知核对生效日，方便更新家庭每月还款预算。",
    },
  },
  "/calculators/combination-loan/": {
    en: {
      title: "Piggyback & Split Mortgage Calculator (80-10-10)",
      h1: "Estimate Combined Payments on Two Mortgages",
      description: "Model an 80-10-10 piggyback mortgage or another loan split. Enter two balances and rates to compare each payment, combined cost and total interest.",
    },
    zh: {
      title: "公积金与商业组合贷款月供及总利息计算器",
      h1: "公积金贷款和商贷合起来每月还多少？",
      description: "公积金贷款和商业贷款同时办理时，分别输入两笔的本金及年利率，按共同期限各自计算等额本息月供，再汇总月供、总还款和累计利息。用对照表看两类贷款条件变动时合计负担如何改变，可把 CSV 留给家人一起复核公积金额度、商贷报价与现金预算。",
    },
  },
  "/calculators/sip-compound/": {
    en: {
      title: "Monthly Compound Interest & Contribution Calculator",
      h1: "How Much Can Monthly Deposits Grow With Compound Interest?",
      description: "Project compound interest on a starting balance and recurring deposits. Compare monthly contributions, total gains and future value over different terms.",
    },
    zh: {
      title: "定投复利计算器（按月定投终值表）",
      h1: "每月定投加复利，到期能攒多少钱？",
      description: "已有一笔本金，之后每月或每年继续定投，期末能积累多少钱？输入初始金额、定投金额、频率、预期年化收益率和投资年限，按期初供款与复利口径查看累计本金和投资增值。对照不同收益率或期限的期末资产，再导出 CSV 记录适合自己的长期计划。",
    },
  },
  "/calculators/401k/": {
    en: {
      title: "401(k) Growth & Employer Match Calculator",
      h1: "Project 401(k) Growth With Your Employer Match",
      description: "Estimate your 401(k) balance with monthly contributions and an employer match. Separate your deposits, matching dollars and investment growth.",
    },
    zh: {
      title: "401(k)退休账户与雇主匹配复利计算器",
      h1: "雇主匹配能让 401(k) 多积累多少？",
      description: "在浏览器输入 401(k) 账户已有余额、个人月供款、雇主匹配条件、投资年限和预计年化回报，把个人与雇主的供款分别计入复利模型。查看累计供款与增值分别贡献多少，再用不同供款额下的账户余额评估预算变化。表格可导出，便于回头核对单位配缴规则。",
    },
  },
  "/calculators/roth-ira/": {
    en: {
      title: "Roth IRA Tax-Free Growth Calculator",
      h1: "Estimate Roth IRA Growth From Annual Contributions",
      description: "Project a Roth IRA balance from annual contributions and an assumed return. Compare deposits with potential tax-free gains on qualified withdrawals.",
    },
    zh: {
      title: "Roth IRA免税退休金增长计算器",
      h1: "逐年供款，Roth IRA 能积累多少收益？",
      description: "输入 Roth IRA 已有余额、每年计划供款、持有年限和预期年化收益率，按期初供款的复利模型拆分本金与投资增长。可比较不同持有期限下的期末余额，并导出数据留存。实际供款资格、额度及合格提取的免税条件，应按账户规则和当年要求另行核对。",
    },
  },
  "/calculators/fire-retirement/": {
    en: {
      title: "FIRE Early Retirement & 4% Rule Calculator",
      h1: "Find Your FIRE Number and Years to Early Retirement",
      description: "Find your FIRE number with the 4% rule. Adjust annual spending, savings and withdrawal rates to estimate your funding gap and years to early retirement.",
    },
    zh: {
      title: "FIRE财务自由与4%法则退休计算器",
      h1: "按 4% 法则测算财务自由目标与退休年限",
      description: "先用退休后的全年支出除以目标提取率，算出 FIRE 所需的投资资产规模，再把现有资产、年度储蓄与预计回报代入复利模型，估算达标年限。通过分别调整提取率和储蓄额，判断计划对支出和回报假设的敏感度。可导出对照结果，按家庭预算更新假设。",
    },
  },
  "/calculators/retirement/": {
    en: {
      title: "Retirement Calculator: Nest Egg, Age & Savings Gap",
      h1: "Will Your Retirement Savings Cover Your Target Retirement Age?",
      description: "Free retirement calculator to test your target retirement age, inflation-adjusted monthly spending, pension or savings gap, and safe nest egg needed.",
    },
    zh: {
      title: "退休养老金目标与退休年龄储蓄缺口计算器",
      h1: "考虑通胀与目标退休年龄后，养老金还差多少钱？",
      description: "输入当前年龄、计划退休年龄、现有储蓄、每月新增储蓄和当前月开支，把通胀、退休前后投资回报纳入测算。然后比较退休时预计积累的资产和维持开支所需的金额，查看储蓄缺口。可调整退休年龄与储蓄投入，对照结果并下载数据备查，便于和家人一起更新规划。",
    },
  },
  "/calculators/etf-return/": {
    en: {
      title: "ETF Investment & Return Calculator (Expense Ratio Drag)",
      h1: "How Much Do ETF Fees Reduce Your Investment Return?",
      description: "Free ETF investment and return calculator. Project monthly ETF contributions, compound growth and how annual expense ratios affect your ending balance.",
    },
    zh: {
      title: "ETF定投收益率与管理费损耗计算器",
      h1: "ETF 管理费会让定投收益少多少？",
      description: "输入起投金额、每月定投额、投资期限、预期年回报及 ETF 年度管理费，先扣除费率再计算定投复利。对照不同费率下的累计投入、期末市值与净收益，看看很小的费率差距经过多年能积累多少。可导出 CSV 比较候选基金，再核对基金文件中的其他费用。",
    },
  },
  "/calculators/dividend-reinvestment/": {
    en: {
      title: "DRIP Dividend Reinvestment Growth Calculator",
      h1: "Project Share Growth With Dividend Reinvestment",
      description: "Estimate how a dividend reinvestment plan (DRIP) grows your share count and portfolio value. Compare dividend yields and holding periods year by year.",
    },
    zh: {
      title: "股息红利再投资（DRIP）复利计算器",
      h1: "股息再投资后，持股数量和市值怎么变？",
      description: "收到股息后继续买入同一只股票，持股数怎样增加？填写初始持股数、股价、股息率、预计股价增速和持有期，逐年查看回投后新增股份与预计市值。调整收益假设观察对长期复利的影响，并保存 CSV；试算按设定的分红和股价路径推演，便于比较多组结果。",
    },
  },
  "/calculators/dividend-yield/": {
    en: {
      title: "Dividend Yield & Annual Income Calculator",
      h1: "Calculate Stock Dividend Yield and Yearly Income",
      description: "Divide yearly dividends per share by the stock price to find dividend yield. See how price changes affect yield and what your shares could pay each year.",
    },
    zh: {
      title: "股票股息率与年度分红现金流计算器",
      h1: "用每股分红计算股息率和全年股息收入",
      description: "给定每股年度分红、当前股价与持股数量，先用每股股息除以股价计算股息率，再乘持股数估计全年现金分红。在每股派息固定时，对照不同价格下的收益率变化，分清报价波动和实际收到的分红。可导出对照数据，用公告中的实际派息额和发放频次另行核对。",
    },
  },
  "/calculators/cagr/": {
    en: {
      title: "CAGR Compound Annual Growth Rate Calculator",
      h1: "Calculate Compound Annual Growth From Two Values",
      description: "Find CAGR from a starting value, ending value and holding period. Use the compound annual growth formula to compare annualized and total returns.",
    },
    zh: {
      title: "CAGR年复合增长率计算器（含公式）",
      h1: "从期初和期末金额算出年复合增长率",
      description: "输入投资的期初金额、期末金额和持有年限，用期末值与期初值之比开对应年数的方根，算出年复合增长率。把年化增速和累计回报放在一起看，再用对照表观察不同持有期或终值下的变化。可保存 CSV，用于比较投资项目或业务规模在不同周期的增长。",
    },
  },
  "/calculators/irr/": {
    en: {
      title: "IRR Internal Rate of Return & NPV Calculator",
      h1: "Calculate IRR From Annual Project Cash Flows",
      description: "Calculate the internal rate of return on an initial investment and four annual cash flows. Review the NPV formula and check cumulative cash receipts.",
    },
    zh: {
      title: "IRR内部收益率计算器（多期现金流）",
      h1: "用四年现金流求净现值为零时的内部收益率",
      description: "填写项目初始投资和后续四个等间隔年度的净现金流，计算使净现值等于零的内部收益率。结合累计回款、净收益与对照结果，观察调整回款条件后折现率如何变化。试算可在本地完成并导出数据；如分红和退出日期不等距，可改用同站的 XIRR 工具。",
    },
  },
  "/calculators/xirr/": {
    en: {
      title: "XIRR Irregular Cash Flow Return Calculator",
      h1: "Calculate Annualized Returns From Irregular Cash Flows",
      description: "Calculate XIRR from investment, dividend and sale dates. Use the actual days between cash flows to estimate annualized return and compare net gains.",
    },
    zh: {
      title: "XIRR非固定日期现金流年化收益率计算器",
      h1: "按实际收付款日期计算 XIRR 年化收益率",
      description: "填写初始投资、分红和退出款的日期与金额，以首笔现金流为起点按实际相隔天数折现，求净现值为零时的不等期年化收益率。核对实际持有天数、累计回款与净收益，调整金额或到账日期观察结果变化。测算在浏览器内完成，可导出按日期排序的现金流测算表备查。",
    },
  },
  "/calculators/inflation/": {
    en: {
      title: "Inflation & Future Purchasing Power Calculator",
      h1: "How Much Buying Power Will Your Money Keep?",
      description: "Estimate how inflation changes purchasing power over time. Compare the future cost of today’s purchases with the present value of a fixed cash amount.",
    },
    zh: {
      title: "通货膨胀与未来现金购买力折算计算器",
      h1: "考虑通胀后，未来的钱相当于今天多少？",
      description: "输入现有金额、预计年通胀率和时间，算出未来需要多少钱才能维持相同购买力，也能反向查看一笔固定现金以今天的价格计值相当于多少。对比不同通胀率与年份的影响，把各档结果导出后可用于规划生活费、养老金或学费预算，并按自己的开销结构复核。",
    },
  },
  "/calculators/credit-card-interest/": {
    en: {
      title: "Credit Card Interest Calculator: Monthly Charge & APR",
      h1: "How Much Credit Card Interest Will You Pay Each Month?",
      description: "Calculate monthly and 30-day credit card interest from your balance and APR. Compare daily periodic rate math, unpaid balance growth and APR rules.",
    },
    zh: {
      title: "信用卡月利息与年化APR计息计算器",
      h1: "信用卡月利息怎么算，滚动计息会多付多少？",
      description: "填入信用卡欠款余额和年利率，分别用年利率除以12和除以365计算月息与日息，比较固定一个月和30天账期的计息差异。还可查看余额持续未还时的累计利息，并导出测算数据。对照账单时，请把平均每日余额、免息期和发卡行的实际计息规则纳入核算。",
    },
  },
  "/calculators/credit-card-minimum/": {
    en: {
      title: "Credit Card Minimum Payment Payoff Calculator",
      h1: "How Long Will Minimum Credit Card Payments Take?",
      description: "Estimate how long it takes to pay off a credit card with minimum payments. Check the first payment and total interest at different APRs and balances.",
    },
    zh: {
      title: "信用卡最低还款利息与还清时间计算器",
      h1: "信用卡一直只还最低额，多久才能还清？",
      description: "每个月只还信用卡最低额，会多花多少利息？输入欠款、年利率和最低还款比例，按剩余余额逐月计息，同时考虑最低还款额下限，估算首月应还、还清月数及总利息。可调整最低还款条件，把各档还款方案导出为 CSV，选择能长期承担的月度还款额。",
    },
  },
  "/calculators/credit-card-installment/": {
    en: {
      title: "Credit Card Installment Fee & True Cost Calculator",
      h1: "What Does a Credit Card Installment Plan Really Cost?",
      description: "Compare credit card installment fees across repayment terms. Enter a monthly fee rate and any upfront charge to see each payment and the total cost.",
    },
    zh: {
      title: "信用卡账单分期手续费与真实成本计算器",
      h1: "信用卡账单分期，每期还多少、总共花多少？",
      description: "填写账单分期金额、期数、每月手续费率和一次性费用，拆开看每期本金及手续费，并比较总费用占分期本金的比例。用不同期数或费率的结果权衡月度压力与总成本，把对照表带去核对银行报价及提前结清条款。输入留在浏览器中，便于用账单数字试算。",
    },
  },
  "/calculators/debt-ratio/": {
    en: {
      title: "Debt-to-Income (DTI) Ratio Calculator",
      h1: "What Is Your Debt-to-Income Ratio?",
      description: "Calculate your debt-to-income ratio by dividing monthly debt payments by gross income. Compare DTI ranges as income or repayment obligations change.",
    },
    zh: {
      title: "负债收入比（DTI）安全线计算器",
      h1: "每月还债占收入多少？算一算负债收入比",
      description: "将房贷、车贷和分期账款等每月需还的债务合计除以税前月收入，算出负债收入比，并查看税前收入扣除这些还款后的余额。参照表中的风险区间，调整还款额估算新增贷款会让比例上升多少。可导出数据比较预算，核对时也应区分机构采用的收入和债务认定口径。",
    },
  },
  "/calculators/emergency-fund/": {
    en: {
      title: "Emergency Fund Runway & Target Calculator",
      h1: "How Many Months Can Your Emergency Fund Cover?",
      description: "Set an emergency fund target based on essential expenses. Find your current months of coverage, savings shortfall and time to reach your reserve goal.",
    },
    zh: {
      title: "家庭紧急备用金目标与存钱周期计算器",
      h1: "家庭备用金能撑几个月，多久能存够？",
      description: "填入房租、食品、交通等每月必要开支的合计额，与希望保障的月数相乘，算出家庭应急储备目标。再用现有备用金和每月新增储蓄算出缺口与补齐时间。对照不同覆盖月数的目标额，用 CSV 留存几档计划，方便收入波动或固定支出变化时重新安排。",
    },
  },
  "/calculators/monthly-budget/": {
    en: {
      title: "Monthly Budget & Savings Rate Calculator",
      h1: "Calculate Your Monthly Budget and Savings Rate",
      description: "Build a monthly budget from take-home pay, housing, food and transport. Calculate your savings rate and see how a change in rent affects cash left over.",
    },
    zh: {
      title: "家庭月度收支预算与结余储蓄率计算器",
      h1: "每月收支结余多少，储蓄率有多高？",
      description: "按月记录可支配收入，以及住房、餐饮、交通等支出项目，计算总支出、现金结余、住房支出占比和储蓄率。查看分类支出表，逐档调整房租并比较还能留下的余额，方便评估搬家或重新分配预算的影响。个人收支在浏览器计算，结果可导出供下月安排预算时核对。",
    },
  },
  "/calculators/net-worth/": {
    en: {
      title: "Net Worth Calculator: Assets, Liabilities & Debt Ratio",
      h1: "Calculate Household Net Worth and Debt as a Share of Assets",
      description: "Calculate your personal net worth by adding cash, investments and property minus all debts. Track your debt-to-asset ratio and export a clean CSV.",
    },
    zh: {
      title: "个人与家庭净资产及资产负债率计算器",
      h1: "盘点家庭资产、负债和净资产",
      description: "逐项填入现金、存款、投资和房产等资产，再扣除房贷和其他负债，汇总家庭净资产与资产负债率。可先改动投资市值，再用净资产结构表观察资产和负债所占比例如何改变，并导出一份同日口径的记录，留待月末或换年与上次数据比较，测算过程在本地浏览器中完成。",
    },
  },
  "/calculators/savings-goal/": {
    en: {
      title: "Savings Goal & Target Calculator: Monthly Deposit Plan",
      h1: "How Much Should You Save Each Month to Hit Your Target?",
      description: "Set a savings goal and deadline to calculate your exact monthly deposit. Factor in current savings and APY compound interest across timelines.",
    },
    zh: {
      title: "存钱目标月储蓄额计算器（按金额与期限倒推）",
      h1: "想按时存够目标金额，每月需要存多少？",
      description: "把首付、旅行或学费的目标金额、已有存款和准备期限填入工具，用预期年化收益率倒推每月需要存多少。对比提早或延后达标时月存款的变化，也可换成零收益假设检查只靠存款能否达成。可导出各档月存额，再按自己的工资和固定支出选定能够持续执行的一档。",
    },
  },
  "/calculators/paycheck/": {
    en: {
      title: "Hourly Paycheck & Net Take-Home Pay Calculator",
      h1: "Estimate Your Monthly Take-Home Pay From Hourly Wages",
      description: "Convert an hourly wage and weekly hours into gross and take-home pay. Adjust withholding and weeks per month to compare the value of different shifts.",
    },
    zh: {
      title: "时薪与排班工时换算税后月收入计算器",
      h1: "按时薪和每周排班算出月到手工资",
      description: "填写时薪、每周工时、月均周数和预估扣缴比例，先按排班换算税前收入，再估算每月到账的工资。可比较不同工时下税前与税后金额，评估兼职、增班或改班对整月预算的影响。测算在浏览器进行，导出表后可结合实际工资单上的代扣的各项税费逐项复核。",
    },
  },
  "/calculators/income-tax/": {
    en: {
      title: "Income Tax & Salary Calculator: Monthly Take-Home Pay",
      h1: "Estimate Income Tax and Take-Home Pay on a Monthly Salary",
      description: "Free salary tax calculator to estimate monthly income tax and net take-home pay after pre-tax benefits and deductions under illustrative tax brackets.",
    },
    zh: {
      title: "个人所得税与五险一金扣除后月薪计算器",
      h1: "固定月薪扣除个税和五险一金后到手多少？",
      description: "输入税前月薪、个人缴纳的五险一金和专项附加扣除，在收入稳定的假设下按简化的累进税率估计月均个税和到手工资。可对照不同薪资的应纳税所得额、税额及实发金额，并导出表格。若有奖金、收入波动或年度汇算差异，应结合当年适用的税务规则复算。",
    },
  },
  "/calculators/profit-margin/": {
    en: {
      title: "Profit Margin & Markup Percentage Calculator",
      h1: "How Do Profit Margin and Markup Differ?",
      description: "Calculate profit from revenue and total cost. Compare the profit margin and markup formulas to see how each percentage changes when you adjust pricing.",
    },
    zh: {
      title: "销售净利润率与按成本加价百分比计算器",
      h1: "销售净利润率和成本加价率有什么区别？",
      description: "输入销售收入与总成本，先算利润金额，再分别用收入和成本作分母计算销售利润率与成本加价率。按不同收入与成本组合对照两个比例，判断调价或成本上涨会吃掉多少利润。可导出 CSV 留存报价假设，也可用实际经营数据在浏览器中重复测算。",
    },
  },
  "/calculators/gross-margin/": {
    en: {
      title: "Gross Margin & Unit COGS Profit Calculator",
      h1: "Calculate Gross Profit and Margin per Unit",
      description: "Subtract unit cost from selling price to find gross profit per item. Compare gross margin at different prices and see how higher COGS affects your margin.",
    },
    zh: {
      title: "商品毛利额、毛利率与售价对照计算器",
      h1: "一件商品能赚多少毛利，毛利率怎么算？",
      description: "填写商品单件售价和直接进货成本，用售价减成本算单件毛利，再用毛利除以售价得到毛利率。对照不同售价下的单件毛利和毛利率，测算促销折扣还能留下多少空间。可下载数据供定价复核，估算最终净利润时另外扣除租金、广告投放和其他经营费用。",
    },
  },
  "/calculators/sales-tax/": {
    en: {
      title: "Sales Tax & Out-the-Door Price Calculator",
      h1: "How Much Will You Pay After Sales Tax?",
      description: "Add state and local sales tax to a listed price to estimate your checkout total. Compare tax rates and export a breakdown of price, tax and final cost.",
    },
    zh: {
      title: "美国购物销售税与含税结账价格计算器",
      h1: "美国购物加上销售税后实际要付多少？",
      description: "输入美国购物的税前标价和适用的州及地方合计销售税率，用税前价格乘税率算出应付税额，再核对结账总价。对比不同税率下同一商品的采购成本，必要时导出对照数据用于估算跨州采购预算或核对报价。税率与豁免条件需按交易地点和商品类型单独确认。",
    },
  },
  "/calculators/vat/": {
    en: {
      title: "VAT Calculator (Add or Remove VAT Inclusive Price)",
      h1: "Add VAT to a Quote or Work Back From the Gross Price",
      description: "Calculate VAT on a net price and check the formula for removing VAT from a gross amount. Compare invoice totals at different rates and export a CSV.",
    },
    zh: {
      title: "增值税含税报价、不含税价与税额计算器",
      h1: "开票时含税价和不含税价怎么换算？",
      description: "填写含税或不含税金额与适用增值税率，用乘法从净价计算含税总价，或用除法从报价还原不含税金额，再核对税额。可调整税率并核对每次测算的价税拆分，导出 CSV 给采购或开票环节复核。工具按填入的税率试算，便于比较不同商品或服务的价税明细报价。",
    },
  },
  "/calculators/exchange-rate/": {
    en: {
      title: "Currency Exchange Rate & FX Conversion Calculator",
      h1: "Convert Currency and Compare Exchange Rates",
      description: "Convert a currency amount using your quoted exchange rate. Compare higher and lower rates to see how a small FX spread changes the amount you receive.",
    },
    zh: {
      title: "跨境外汇汇率换算与结汇金额计算器",
      h1: "按不同汇率换算跨境结汇到账金额",
      description: "跨境收付款时填入原币金额和银行或平台实际报价，按输入汇率折算目标币种的到账金额。通过汇率上下浮动的对照表，比较同一笔款在不同报价下相差多少，并把结果导出留档。准备换汇前，可另行核对报价方向、到账币种与平台单列的跨境汇款手续费。",
    },
  },
};

export function pageMetadata(lang, route) {
  const meta = pages[route]?.[lang];
  if (!meta) throw new Error(`Missing metadata for ${lang} ${route}`);
  return meta;
}
