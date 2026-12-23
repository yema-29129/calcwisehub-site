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
      title: "房贷复利与商业利润决策计算器",
      h1: "房贷、复利和经营利润怎么算？",
      description: "输入本金、利率或经营成本，马上试算房贷月供、定投复利和销售利润。再从36款计算器中选择适合的工具，查看公式、比较多组方案并导出表格。",
    },
  },
  "/calculators/": {
    en: {
      title: "Online Financial Calculators Directory",
      h1: "Browse All 36 Financial Calculators",
      description: "Find a calculator by name or category. Browse 36 tools for home loans, retirement savings, credit card debt, take-home pay and business pricing.",
    },
    zh: {
      title: "个人财务与商业计算器大全",
      h1: "按用途查找个人财务与商业计算器",
      description: "按名称搜索或分类浏览36款计算器，快速找到提前还贷、退休储蓄、信用卡计息、税后工资与商品定价工具。每款工具都附公式说明和多组测算对比。",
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
      description: "从等额本息月供、定投终值到内部收益率，逐项核对公式、利率单位和现金流日期。跟随算例一次只改一个参数，找出两次测算结果不同的原因。",
    },
  },
  "/guides/": {
    en: {
      title: "Financial Calculation Guides & Practical Q&A",
      h1: "Practical Guides to Credit Card APR, Loans, ETFs and Retirement",
      description: "Step-by-step answers to common money questions: how credit card interest works, where to find your APR, ETF fee drag, loan payoff math and retirement age.",
    },
    zh: {
      title: "个人财务测算指南与高频问题解答",
      h1: "信用卡计息、贷款提前还款、ETF费率与退休测算实战指南",
      description: "围绕日常高频财务疑问，用公开公式、真实账单规则和分步算例讲清信用卡月息与年化利率、贷款摊销省息、ETF管理费损耗及退休年龄资产测算。",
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
      description: "了解智能体读取计算器目录、公式语料和结构化数据的推荐顺序。通过 curl 和 JavaScript 示例获取默认结果，并引用对应的中英文计算器页面。",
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
      description: "了解 CalcwiseHub 如何选取房贷、投资、家庭收支和经营定价场景，在浏览器内完成计算，并通过公开公式与多组对照表帮助你核对结果。",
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
      description: "了解 CalcwiseHub 怎样在浏览器中处理测算数据、保存主题偏好，以及分享链接可能包含的参数。查看网站访问统计和第三方广告的 Cookie 说明。",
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
      description: "查看 CalcwiseHub 在线财务工具的适用范围与责任限制，了解计算结果在个人规划和经营测算中的用途，以及签约或申报前需要复核的事项。",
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
      description: "房贷月供、退休收益和税后工资估算可能与实际结果有差异。查看利率、手续费、市场波动和地区税务规则对测算的影响，以及正式决策前应核对的事项。",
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
      description: "发现公式误差、地区默认值不合适，或想建议一款新工具？查看 CalcwiseHub 团队的联系邮箱，了解如何用示例参数和预期结果说明问题。",
    },
  },
  "/calculators/loan/": {
    en: {
      title: "Loan Calculator: Monthly Payment & Total Interest",
      h1: "Calculate Monthly Loan Payments and Total Interest",
      description: "Free loan calculator for personal, auto and home loans. Enter amount, APR and term to see your exact monthly payment, total interest and CSV schedule.",
    },
    zh: {
      title: "贷款月供与总利息计算器",
      h1: "贷款每月还多少，总利息是多少？",
      description: "输入贷款本金、年利率和期限，算出每月应还金额、本息合计与利息占比。用不同还款年限和利率的对照表，比较车贷或个人贷款的月供与总成本。",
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
      description: "房贷提前还一笔，月供能降多少，保持原月供又能提前多久结清？输入剩余本金、年限和提前还款金额，直接对比缩短年限与减少月供两种方案。",
    },
  },
  "/calculators/mortgage-affordability/": {
    en: {
      title: "Home Affordability Calculator by Income & DTI",
      h1: "How Much House Can You Afford on Your Income?",
      description: "Estimate how much house you can afford from income, monthly debt, a target DTI and your down payment. Test how mortgage rates change your budget.",
    },
    zh: {
      title: "买房预算与购房承受力计算器",
      h1: "按月收入和负债反推买房预算",
      description: "月收入能支撑多高的房价？填入月收入、每月还债金额、首付款和目标负债收入比，反推可承受月供与贷款额度，再比较不同房贷利率下的购房预算。",
    },
  },
  "/calculators/rent-vs-buy/": {
    en: {
      title: "Rent vs Buy Break-Even Calculator",
      h1: "Compare Renting and Buying Over Your Planned Stay",
      description: "Compare rent with a down payment and mortgage payments over the same years. Vary home price, loan rate and appreciation to test break-even assumptions.",
    },
    zh: {
      title: "租房还是买房划算计算器",
      h1: "住几年更划算？对比租房和买房的支出",
      description: "打算在同一座城市住几年，租房还是买房划算？对比这段时间的累计租金、首付和月供支出，再调整房贷利率与房价涨幅，查看期末房屋估值。",
    },
  },
  "/calculators/down-payment/": {
    en: {
      title: "Home Down Payment & Loan-to-Value Calculator",
      h1: "How Does a Down Payment Change Your Home Loan?",
      description: "Compare down payment amounts and mortgage balances at different percentages. See how the share you finance affects your monthly principal and interest.",
    },
    zh: {
      title: "买房首付比例与月供计算器",
      h1: "首付比例不同，房贷月供相差多少？",
      description: "同一套房子首付两成、三成或四成，分别要准备多少钱？对照不同首付比例下的贷款本金，再按房贷利率和年限估算月供，安排购房后的现金储备。",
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
      description: "等额本息为什么每月还款额相同，本金和利息占比却会变化？按房贷本金、利率和期数计算固定月供，查看摊销公式并比较不同期限下的利息总额。",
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
      description: "房贷选等额本金，首月还款压力有多大？按每月固定本金与剩余本金计息，算出首月、末月月供和每月递减额，并比较不同年限下的总利息。",
    },
  },
  "/calculators/mortgage-rate-change/": {
    en: {
      title: "Mortgage Rate Change & Refinance Payment Calculator",
      h1: "Compare Mortgage Payments Before and After a Rate Change",
      description: "Enter your mortgage balance, remaining term and two rates to compare monthly payments and total interest before and after refinancing, excluding fees.",
    },
    zh: {
      title: "存量房贷利率调整月供差额计算器",
      h1: "存量房贷利率调整后，月供能少多少？",
      description: "房贷重定价后每月能少还多少钱？在剩余本金与期限不变的条件下，输入调整前后的贷款利率，查看两档月供、每月差额及剩余期限内的总利息变化。",
    },
  },
  "/calculators/combination-loan/": {
    en: {
      title: "Piggyback & Split Mortgage Calculator (80-10-10)",
      h1: "Estimate Combined Payments on Two Mortgages",
      description: "Model an 80-10-10 piggyback mortgage or another loan split. Enter two balances and rates to compare each payment, combined cost and total interest.",
    },
    zh: {
      title: "公积金与商业组合贷款计算器",
      h1: "公积金贷款和商贷合起来每月还多少？",
      description: "同时使用公积金贷款和商业贷款，如何计算总月供？分别填写两笔贷款的本金和利率，按相同还款年限测算各自月供、合计还款额和全期总利息。",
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
      description: "已有一笔本金，以后每月再投入一笔，多年后账户能有多少？输入定投金额、频率和预期年化收益率，查看不同期限的累计投入、复利收益和期末余额。",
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
      description: "每月投入一笔退休金，雇主再按比例配缴，退休时能积累多少？分别查看个人供款、雇主匹配金额与复利收益，比较不同月供款额下的账户余额。",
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
      description: "输入 Roth IRA 现有余额、每年供款额与预计收益率，比较不同持有年限的累计供款和账户增值，了解满足合格提取条件时的免税收益。",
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
      description: "每年需要多少生活费，存够多少钱才有机会提前退休？用年支出和提取率反推财务自由目标，再结合现有资产、每年储蓄与预期回报估算达标年限。",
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
      description: "退休后想维持现在的生活水平，需要准备多少养老金？考虑通胀、退休年龄与退休前后的收益率，对照所需资产和预计储蓄，算出退休资金缺口。",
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
      description: "同样的本金和每月定投金额，基金费率相差一点，长期收益会差多少？按预期年化收益率扣除管理费，对照不同费率下的期末市值、累计投入和净收益。",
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
      description: "收到股息后继续买入同一只股票，多年后会多出多少股？输入初始持股数、股息率与股价增速，逐年查看红利再投资后的持股数量和预计市值。",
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
      description: "知道每股年度分红和当前股价，怎样算出股息率？输入持股数量估算全年现金分红，再查看股价变化时股息率如何波动，以及分红金额是否随之改变。",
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
      description: "一笔投资几年间从本金涨到现在的金额，折算成年化收益率是多少？输入期初值、期末值和持有年限，按复合增长公式对比年化增速与累计回报。",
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
      description: "项目期初投入、随后分年回款，怎样判断实际回报？填写初始投资和接下来四年的现金流，用净现值为零的条件求出内部收益率，并核对累计回款。",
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
      description: "投资、分红和退出的日期间隔不固定，年化回报怎么算？按每笔资金实际进出日期和金额折现，核对持有天数、累计回款、净收益与不等期内部收益率。",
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
      description: "今天的生活费过几年需要准备多少？给定年通胀率和时间，计算维持同等购买力所需的未来金额，也能反过来查看一笔固定现金届时相当于今天多少钱。",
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
      description: "信用卡欠款一个月要付多少利息？用账单余额和年利率分别按月利率与日利率试算，比较按月计息和按日计息30天的差额，再看多月未还的累计利息。",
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
      description: "信用卡每月只还最低还款额，最终要多付多少利息？输入欠款本金、年利率和最低还款比例，查看首月应还额、预计还清月数与累计利息。",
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
      description: "信用卡账单分期的月手续费率很低，总费用也低吗？输入分期金额、期数、月费率和一次性费用，对照每期还款、累计手续费与费用占本金的比例。",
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
      description: "把每月还款总额除以税前月收入，算出负债收入比和扣除还款后的余额。对照不同收入与债务水平下的结果，判断新增贷款会给每月预算带来多大压力。",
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
      description: "如果收入暂时中断，现有存款能维持几个月的基本生活？按照每月必要支出和目标保障月数计算备用金，再根据现有余额与每月储蓄估算补齐时间。",
    },
  },
  "/calculators/monthly-budget/": {
    en: {
      title: "Monthly Budget & Savings Rate Calculator",
      h1: "Calculate Your Monthly Budget and Savings Rate",
      description: "Build a monthly budget from take-home pay, housing, food and transport. Calculate your savings rate and see how a change in rent affects cash left over.",
    },
    zh: {
      title: "月度收支预算与储蓄率计算器",
      h1: "每月收支结余多少，储蓄率有多高？",
      description: "工资到账后，扣除房租、餐饮、交通和其他开销，还能剩多少钱？按月梳理各项支出，算出收支结余、住房占比与储蓄率，再对比房租变化的影响。",
    },
  },
  "/calculators/net-worth/": {
    en: {
      title: "Net Worth Calculator: Assets, Liabilities & Debt Ratio",
      h1: "Calculate Household Net Worth and Debt as a Share of Assets",
      description: "Calculate your personal net worth by adding cash, investments and property minus all debts. Track your debt-to-asset ratio and export a clean CSV.",
    },
    zh: {
      title: "个人与家庭净资产负债表计算器",
      h1: "盘点家庭资产、负债和净资产",
      description: "把家庭现金、存款、投资和房产等资产逐项汇总，再扣除房贷及其他负债，算出家庭净资产和资产负债率。调整投资市值，查看资产负债表如何变化。",
    },
  },
  "/calculators/savings-goal/": {
    en: {
      title: "Savings Goal & Target Calculator: Monthly Deposit Plan",
      h1: "How Much Should You Save Each Month to Hit Your Target?",
      description: "Set a savings goal and deadline to calculate your exact monthly deposit. Factor in current savings and APY compound interest across timelines.",
    },
    zh: {
      title: "存钱目标每月需存多少钱计算器",
      h1: "想按时存够目标金额，每月需要存多少？",
      description: "为首付、旅行或学费定好金额和期限后，每月要存多少钱？结合已有存款和预期年化收益率倒推月储蓄额，比较提前或推迟达标时间对预算的影响。",
    },
  },
  "/calculators/paycheck/": {
    en: {
      title: "Hourly Paycheck & Net Take-Home Pay Calculator",
      h1: "Estimate Your Monthly Take-Home Pay From Hourly Wages",
      description: "Convert an hourly wage and weekly hours into gross and take-home pay. Adjust withholding and weeks per month to compare the value of different shifts.",
    },
    zh: {
      title: "时薪与排班月到手工资计算器",
      h1: "按时薪和每周排班算出月到手工资",
      description: "时薪不变，每周多排几个小时班，一个月能多拿多少钱？按每周工时和月均周数换算税前工资，再扣除预估税费，对比不同排班下的月到手收入。",
    },
  },
  "/calculators/income-tax/": {
    en: {
      title: "Income Tax & Salary Calculator: Monthly Take-Home Pay",
      h1: "Estimate Income Tax and Take-Home Pay on a Monthly Salary",
      description: "Free salary tax calculator to estimate monthly income tax and net take-home pay after pre-tax benefits and deductions under illustrative tax brackets.",
    },
    zh: {
      title: "个人所得税与税后到手月薪计算器",
      h1: "固定月薪扣除个税和五险一金后到手多少？",
      description: "输入税前月薪、个人承担的五险一金与专项附加扣除，按简化累进税率估算个人所得税。对照应纳税所得额、预估税额和预计到手工资，比较调薪前后差异。",
    },
  },
  "/calculators/profit-margin/": {
    en: {
      title: "Profit Margin & Markup Percentage Calculator",
      h1: "How Do Profit Margin and Markup Differ?",
      description: "Calculate profit from revenue and total cost. Compare the profit margin and markup formulas to see how each percentage changes when you adjust pricing.",
    },
    zh: {
      title: "销售净利润率与成本加价率计算器",
      h1: "销售净利润率和成本加价率有什么区别？",
      description: "同样赚一笔钱，为什么销售利润率和成本加价率不一样？输入营业收入与总成本，算出净利润，再按收入和成本两个分母对照公式，核对报价空间。",
    },
  },
  "/calculators/gross-margin/": {
    en: {
      title: "Gross Margin & Unit COGS Profit Calculator",
      h1: "Calculate Gross Profit and Margin per Unit",
      description: "Subtract unit cost from selling price to find gross profit per item. Compare gross margin at different prices and see how higher COGS affects your margin.",
    },
    zh: {
      title: "商品毛利率与进销差价计算器",
      h1: "一件商品能赚多少毛利，毛利率怎么算？",
      description: "商品进价和售价相差多少，毛利率就是多少吗？输入单件售价和直接进货成本，分清每件商品的毛利额与毛利率，再用不同售价对照表核对促销空间。",
    },
  },
  "/calculators/sales-tax/": {
    en: {
      title: "Sales Tax & Out-the-Door Price Calculator",
      h1: "How Much Will You Pay After Sales Tax?",
      description: "Add state and local sales tax to a listed price to estimate your checkout total. Compare tax rates and export a breakdown of price, tax and final cost.",
    },
    zh: {
      title: "消费税与美国购物税后总价计算器",
      h1: "美国购物加上销售税后实际要付多少？",
      description: "美国购物时看到的标价通常未含销售税。输入税前价格和适用的州及地方合计税率，查看应付税额、结账总价，再对比不同地区税率下的采购成本。",
    },
  },
  "/calculators/vat/": {
    en: {
      title: "VAT Calculator (Add or Remove VAT Inclusive Price)",
      h1: "Add VAT to a Quote or Work Back From the Gross Price",
      description: "Calculate VAT on a net price and check the formula for removing VAT from a gross amount. Compare invoice totals at different rates and export a CSV.",
    },
    zh: {
      title: "增值税含税与不含税价互转计算器",
      h1: "开票时含税价和不含税价怎么换算？",
      description: "开票报价时，已知不含税金额怎样加税，拿到含税总价又怎样反推税额？输入金额和增值税率，查看价税合计、反算公式与不同税率下的报价对照表。",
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
      description: "跨境收款时，银行或平台的报价相差一点，结汇金额会差多少？输入原币金额和实际兑换汇率，查看折算结果，再比较汇率上下浮动对到账金额的影响。",
    },
  },
};

export function pageMetadata(lang, route) {
  const meta = pages[route]?.[lang];
  if (!meta) throw new Error(`Missing metadata for ${lang} ${route}`);
  return meta;
}
