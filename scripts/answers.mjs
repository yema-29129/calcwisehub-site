// These are worked examples for the default scenario, independent of live form edits.
// The links provide background on the method or topic, not the example inputs.
const references = {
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
  sba: ["SBA", "https://www.sba.gov/counseling/manage-your-business/"],
  fx: ["Federal Reserve", "https://www.federalreserve.gov/releases/h10/"],
};

// v holds numeric inputs, m formats amounts, and k contains the engine's localized KPI values.
const examples = {
  guide: {
    en: ["mortgage", ({ v, m, k }) => `To verify a payment, divide the annual rate by 12 and multiply the term in years by 12. A ${m(v.principal)} loan at ${v["annual-rate"]}% over ${v.years} years gives ${k[0]} per month. Multiply the unrounded payment by ${v.years * 12} and subtract principal to check total interest of ${k[1]}.`],
    zh: ["pbc", ({ v, m, k }) => `核对等额本息月供，先把年利率除以12，再把年限换成月数。以贷款${m(v.principal)}、年利率${v["annual-rate"]}%、期限${v.years}年为例，月供为${k[0]}。用未取整的月供乘期数再减本金，就能核对总利息。`],
  },
  loan: {
    en: ["mortgage", ({ v, m, k }) => `Borrowing ${m(v.principal)} at a fixed ${v["annual-rate"]}% for ${v.years} years costs ${k[0]} per month in principal and interest. The payment amortizes the balance over ${v.years * 12} months at the annual rate divided by 12. Total payments less the original loan equal ${k[1]} in interest, excluding fees.`],
    zh: ["pbc", ({ v, m, k }) => `贷款${m(v.principal)}，年利率${v["annual-rate"]}%固定，分${v.years}年按月等额本息偿还，月供为${k[0]}，总利息约${k[1]}。每期按剩余本金乘月利率计息，月供扣除当期利息后，余款用于归还本金。`],
  },
  prepayment: {
    en: ["mortgage", ({ v, m, k }) => `Paying ${m(v["prepay-amount"])} toward a ${m(v["remaining-balance"])} mortgage reduces the balance to ${m(v["remaining-balance"] - v["prepay-amount"])}. Recalculating over the remaining ${v["remaining-years"]} years at ${v["annual-rate"]}% cuts the monthly payment from ${k[0]} to ${k[1]} if the lender allows a recast. Keeping the original payment instead clears the loan in ${k[2]}.`],
    zh: ["pbc", ({ v, m, k }) => `剩余本金${m(v["remaining-balance"])}，年利率${v["annual-rate"]}%，还需还款${v["remaining-years"]}年。提前还${m(v["prepay-amount"])}后，按新本金重算等额本息月供，期限不变时每月少还${k[3]}。若保持原月供，约${k[2].replace("月", "个月")}可结清，未计违约金。`],
  },
  "mortgage-affordability": {
    en: ["dti", ({ v, m, k }) => `Multiply ${m(v["monthly-income"])} in gross monthly income by a ${v["dti-limit"]}% debt limit and subtract ${m(v["other-debt"])} in other monthly debt. That leaves ${k[0]} for principal and interest. At ${v["annual-rate"]}% for ${v.years} years with ${m(v["down-payment"])} down, the estimated price is ${k[2]} before taxes and insurance.`],
    zh: ["pbc", ({ v, m, k }) => `税前月收入${m(v["monthly-income"])}乘以${v["dti-limit"]}%的负债收入比上限，再减去其他月供${m(v["other-debt"])}，可留出${k[0]}还房贷。按年利率${v["annual-rate"]}%贷${v.years}年，加${m(v["down-payment"])}首付，预算约${k[2]}。`],
  },
  "rent-vs-buy": {
    en: ["mortgage", ({ v, m, k }) => `Renting for ${v.years} years at ${m(v["monthly-rent"])} a month costs ${k[0]}. Buying a ${m(v["home-price"])} home with ${v["down-ratio"]}% down and a 30-year mortgage at ${v["mortgage-rate"]}% takes ${k[1]} in cash over that period. Add the down payment to ${v.years * 12} installments before comparing outflows, excluding resale proceeds and upkeep.`],
    zh: ["pbc", ({ v, m, k }) => `月租${m(v["monthly-rent"])}不变，${v.years}年共付${k[0]}。买${m(v["home-price"])}的房子，首付${v["down-ratio"]}%，按年利率${v["mortgage-rate"]}%贷30年，首付加同期月供共${k[1]}。两项均为现金支出，未扣售房净值。`],
  },
  "down-payment": {
    en: ["mortgage", ({ v, m, k }) => `A ${v["down-ratio"]}% down payment on a ${m(v["home-price"])} home is ${k[0]}. Subtract that amount from the purchase price to get a ${k[1]} mortgage, or ${100 - v["down-ratio"]}% loan to value. Financing that balance for ${v.years} years at ${v["annual-rate"]}% costs ${k[2]} monthly before taxes and insurance.`],
    zh: ["pbc", ({ v, m, k }) => `房价${m(v["home-price"])}，按${v["down-ratio"]}%付首付，需要${k[0]}。房价减首付就是贷款本金，占房价的${100 - v["down-ratio"]}%。按${v.years}年等额本息、固定年利率${v["annual-rate"]}%测算，月供约${k[2]}，另需预留购房税费。`],
  },
  "mortgage-amortized": {
    en: ["mortgage", ({ v, m, k }) => `A ${v.years}-year fixed mortgage of ${m(v.principal)} at ${v["annual-rate"]}% has a level monthly payment of ${k[0]}. First-month interest equals the opening balance times ${v["annual-rate"]}% divided by 12, or ${m(v.principal * v["annual-rate"] / 1200)}. As the balance falls, less of each payment goes to interest and more retires principal.`],
    zh: ["pbc", ({ v, m, k }) => `房贷${m(v.principal)}，年利率固定为${v["annual-rate"]}%，分${v.years}年等额本息偿还，每月还${k[0]}。首月利息为本金乘年利率再除以12。往后剩余本金逐月减少，月供中的利息随之下降，归还的本金逐渐增加。`],
  },
  "mortgage-principal": {
    en: ["mortgage", ({ v, m, k }) => `Divide ${m(v.principal)} by ${v.years * 12} months to find the fixed principal portion. Each month, add interest on the outstanding balance at ${v["annual-rate"]}% divided by 12. Payments start at ${k[0]} and drop by about ${k[3]} each month, reaching ${k[1]} in the final month.`],
    zh: ["pbc", ({ v, m, k }) => `贷款${m(v.principal)}，年利率${v["annual-rate"]}%，分${v.years}年等额本金偿还。把本金均摊到${v.years * 12}个月，每月再按剩余本金计算利息。首月还${k[0]}，之后每月少还约${k[3]}，末月还${k[1]}。`],
  },
  "mortgage-rate-change": {
    en: ["mortgage", ({ v, m, k }) => `On a ${m(v.principal)} balance with ${v.years} years left, changing the fixed rate from ${v["old-rate"]}% to ${v["new-rate"]}% lowers monthly principal and interest from ${k[0]} to ${k[1]}. Multiply the unrounded payment difference by ${v.years * 12} months to estimate the interest change of ${k[3]}, before refinancing costs.`],
    zh: ["pbc", ({ v, m, k }) => `房贷还剩${m(v.principal)}、${v.years}年还清，年利率从${v["old-rate"]}%降至${v["new-rate"]}%后，等额本息月供从${k[0]}降至${k[1]}。用新旧月供之差乘以剩余${v.years * 12}期，可估算总利息变动，未计手续费用。`],
  },
  "combination-loan": {
    en: ["mortgage", ({ v, m, k }) => `A ${m(v["fund-principal"])} first mortgage at ${v["fund-rate"]}% and a ${m(v["commercial-principal"])} second loan at ${v["commercial-rate"]}% together cost ${k[0]} per month. Calculate each fixed payment separately over ${v.years} years, then add the two amounts. Total interest on both loans comes to ${k[2]}, excluding fees.`],
    zh: ["pbc", ({ v, m, k }) => `公积金贷款${m(v["fund-principal"])}、年利率${v["fund-rate"]}%，商贷${m(v["commercial-principal"])}、年利率${v["commercial-rate"]}%，都按${v.years}年等额本息偿还。两笔贷款按各自本金和利率单独计算，再把月供相加，每月合计还款${k[0]}。`],
  },
  "sip-compound": {
    en: ["compound", ({ v, m, k }) => `Starting from zero and investing ${m(v["periodic-invest"])} at the beginning of every month for ${v.years} years produces an estimated ${k[0]}. The model adds each deposit before applying the monthly return of ${v["annual-rate"]}% divided by 12. Contributions total ${k[1]}, leaving ${k[2]} in projected growth.`],
    zh: ["investorCN", ({ v, m, k }) => `从零开始，每月初定投${m(v["periodic-invest"])}，坚持${v.years}年，本金累计${k[1]}。假设年收益率稳定在${v["annual-rate"]}%，每次先投入，再按年收益率除以12逐月复利，期末预计有${k[0]}，未扣税费。`],
  },
  "401k": {
    en: ["plan", ({ v, m, k }) => `A ${v["employer-match"]}% employer match adds ${m(v["monthly-contribution"] * v["employer-match"] / 100)} to each ${m(v["monthly-contribution"])} monthly contribution. Starting from zero, investing both amounts at the start of each month for ${v.years} years at ${v["annual-rate"]}% compounded monthly projects a balance of ${k[0]}. The example assumes the entire contribution qualifies for matching.`],
    zh: ["plan", ({ v, m, k }) => `账户已有${m(v["starting-balance"])}，个人每月存${m(v["monthly-contribution"])}，雇主按${v["employer-match"]}%匹配。假设两笔钱都在月初到账，按年收益率${v["annual-rate"]}%逐月复利，${v.years}年后预计有${k[0]}。人民币仅用于演示，实际匹配以雇主计划为准。`],
  },
  "roth-ira": {
    en: ["roth", ({ v, m, k }) => `Depositing ${m(v["annual-contribution"])} into a Roth IRA at the start of each year for ${v.years} years yields a projected ${k[0]} from a zero balance. Each deposit compounds annually at an assumed ${v["annual-rate"]}%. The ${k[2]} gain is federally tax-free if the withdrawal qualifies under IRS rules.`],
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
    en: ["cpi", ({ v, m, k }) => `With prices rising ${v["inflation-rate"]}% per year, goods costing ${m(v.amount)} today would cost ${k[0]} in ${v.years} years. Multiply the current price by ${1 + v["inflation-rate"] / 100} once per year. Conversely, keeping ${m(v.amount)} in cash without interest would leave purchasing power equivalent to ${k[1]} in today’s dollars.`],
    zh: ["cpiCN", ({ v, m, k }) => `今天价值${m(v.amount)}的商品，假设每年涨价${v["inflation-rate"]}%，${v.years}年后约需${k[0]}。每年把上年价格乘以${1 + v["inflation-rate"] / 100}。若现金一直不生息，同一笔钱届时的购买力仅相当于今天的${k[1]}。`],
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
    en: ["cards", ({ v, m, k }) => `Splitting ${m(v["purchase-amount"])} into ${v.months} installments costs ${k[0]} a month with no upfront fee. Each payment includes one equal share of principal plus ${v["monthly-fee-rate"]}% of the original purchase price. Total fees of ${k[1]} equal ${k[3]} of the purchase, a flat cost ratio distinct from APR.`],
    zh: ["pbc", ({ v, m, k }) => `账单${m(v["purchase-amount"])}分${v.months}期，无前置费用，每月还${k[0]}。每期先均摊本金，再按分期原额的${v["monthly-fee-rate"]}%收取手续费。累计手续费${k[1]}，占原额的${k[3]}，该比例不能直接当作实际年利率。`],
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
  "income-tax": {
    en: ["withholding", ({ v, m, k }) => `On ${m(v["monthly-income"])} gross monthly pay, subtract ${m(v["social-insurance"])} in benefits, a $1,250 example allowance and ${m(v["special-deduction"])} in extra deductions. Applying illustrative brackets to annualized taxable income gives ${k[1]} average monthly tax and ${k[0]} take-home pay. Check actual federal withholding separately using current IRS rules.`],
    zh: ["taxCN", ({ v, m, k }) => `税前月薪${m(v["monthly-income"])}，减去社保${m(v["social-insurance"])}、基本减除费用5000元和专项附加扣除${m(v["special-deduction"])}。假设全年收入稳定，按年计算个税再除以12，月均税额${k[1]}，月均到手${k[0]}。`],
  },
  "profit-margin": {
    en: ["sba", ({ v, m, k }) => `Revenue of ${m(v.revenue)} less ${m(v.cost)} in total costs leaves ${k[0]} in profit. Dividing that profit by revenue gives a margin of ${k[1]}. Dividing the same profit by cost gives a markup of ${k[4]}. The percentages differ because each uses a different base.`],
    zh: ["sba", ({ v, m, k }) => `销售收入${m(v.revenue)}，扣除全部成本${m(v.cost)}，利润为${k[0]}。用利润除以销售收入，得到销售利润率${k[1]}。把分母换成总成本，得到成本加价率${k[4]}。两项指标的差别在于计算基数。`],
  },
  "gross-margin": {
    en: ["sba", ({ v, m, k }) => `A product selling for ${m(v["sale-price"])} with a direct unit cost of ${m(v["product-cost"])} earns ${k[0]} in gross profit per sale. Divide that difference by the selling price to get a gross margin of ${k[1]}. Rent, advertising and other overhead still have to come out of gross profit.`],
    zh: ["sba", ({ v, m, k }) => `商品每件售价${m(v["sale-price"])}，减去直接进货成本${m(v["product-cost"])}，单件毛利为${k[0]}。将这笔毛利除以售价，得出毛利率${k[1]}。要核算最终净利润，还需从毛利中扣除房租、推广费等经营开支。`],
  },
  "sales-tax": {
    en: ["salesTax", ({ v, m, k }) => `A ${m(v.amount)} purchase at an assumed ${v["tax-rate"]}% sales tax rate adds ${k[1]} in tax, bringing the checkout total to ${k[2]}. Multiply the taxable price by the combined rate, then add the tax to the price. Actual rates and exemptions depend on the item and location.`],
    zh: ["salesTax", ({ v, m, k }) => `以人民币演示美国购物结算，税前标价${m(v.amount)}，假设州和地方销售税率合计${v["tax-rate"]}%，两者相乘得税额${k[1]}。税额加回标价后共需支付${k[2]}。不同地区和商品的适用税率可能不同。`],
  },
  vat: {
    en: ["sba", ({ v, k }) => `At an illustrative ${v["vat-rate"]}% VAT rate, multiplying a net price of ${k[0]} by ${1 + v["vat-rate"] / 100} gives a gross price of ${k[2]}. To remove VAT, divide that gross amount by ${1 + v["vat-rate"] / 100}. The difference of ${k[1]} is the tax, calculated on the net price.`],
    zh: ["taxCN", ({ v, k }) => `未税价${k[0]}，若适用${v["vat-rate"]}%增值税率，乘以${1 + v["vat-rate"] / 100}后含税价为${k[2]}。反算时先除以${1 + v["vat-rate"] / 100}还原未税金额，再用含税价减去未税金额，所得税额为${k[1]}。`],
  },
  "exchange-rate": {
    en: ["fx", ({ v, m, k }) => `At an example exchange rate of ${k[1]} US dollars per source unit, converting ${k[2]} units yields ${m(v.amount * v.rate)}. Multiply the source amount by the quoted rate, then subtract any separate fees. The calculation assumes a fixed quote and does not retrieve live market prices.`],
    zh: ["pbc", ({ v, m, k }) => `假设每单位外币可兑换${k[1]}元人民币，用${k[2]}单位外币乘以该汇率，可换得${m(v.amount * v.rate)}。这里使用手动输入的示例汇率，实际结汇要看银行当时报价，另收的手续费还需从到账金额中扣除。`],
  },
};

export function answerFirst(lang, slug, snap, date = "2026-12-23") {
  const zh = lang === "zh";
  const [source, explain] = examples[slug][lang];
  const [label, url] = references[source];
  const currency = new Intl.NumberFormat(zh ? "zh-CN" : "en-US", {
    style: "currency", currency: zh ? "CNY" : "USD", trailingZeroDisplay: "stripIfInteger",
  });
  const m = value => {
    if (zh && value >= 10000 && value % 1000 === 0) return (value / 10000) + "万元";
    return currency.format(value);
  };
  const summary = explain({ v: snap.values, m, k: snap.result.kpis.map(([, value]) => value) });
  if (/undefined|NaN|Infinity/.test(summary)) throw new Error(`Invalid baseline in ${lang}/${slug}`);
  const verified = (zh ? "最后核验：" : "Last verified: ") + date;
  const full = [summary, verified, label].join(" ");
  const fits = zh
    ? summary.length >= 80 && full.length <= 120
    : summary.split(/\s+/).length >= 40 && full.split(/\s+/).length <= 60;
  if (!fits) throw new Error(`Answer length outside policy for ${lang}/${slug}`);
  const text = summary.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<aside class="answer-first-box"><p>${text}</p> <div class="answer-first-meta"><span>${verified}</span> <a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></div></aside>`;
}
