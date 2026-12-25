// High-Citability Financial Guides Answering Real GSC User Questions
// Structured per claude-blog (Answer-First + Key Takeaways + SVG Chart + Sourced Tables + Zero AI Slop)
// and geo-seo-claude (134-167 word self-contained citable passages, definition openers, primary institutional sources).

export const GUIDES = [
  {
    slug: "how-to-calculate-credit-card-interest",
    relatedCalculators: ["credit-card-interest", "credit-card-minimum", "credit-card-installment"],
    relatedScenarios: [
      "/calculators/credit-card-interest/interest-on-8000-credit-card-at-25-apr/",
      "/calculators/credit-card-minimum/pay-off-10000-credit-card-debt-at-24-apr/",
      "/calculators/credit-card-minimum/pay-off-5000-credit-card-debt-at-22-apr/",
    ],
    en: {
      title: "How to Calculate Credit Card Interest Per Month (APR Guide)",
      h1: "How to Calculate Monthly Credit Card Interest From Your APR",
      badge: "Credit Card Math · CFPB Reg Z",
      readTime: "6 min read",
      description: "Learn how to calculate monthly credit card interest using your daily periodic rate (APR ÷ 365) and average daily balance, with worked $1k–$15k examples.",
      answerBox: {
        summary: "To calculate monthly credit card interest, divide your Annual Percentage Rate (APR) by 365 to get the daily periodic rate, multiply by your average daily balance, and multiply by the days in your billing cycle. On a $5,000 balance at 24% APR over 30 days, monthly interest equals $98.63 ($5,000 × 0.0006575 × 30).",
        sourceLabel: "CFPB Daily Periodic Rate Rule",
        sourceUrl: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-daily-periodic-rate-on-a-credit-card-en-46/",
      },
      takeaways: [
        "Daily Periodic Rate (DPR) = Purchase APR ÷ 365 (some issuers divide by 360; check your card agreement).",
        "30-Day Finance Charge = Average Daily Balance × (APR ÷ 365) × Billing Cycle Days (typically 28 to 31 days).",
        "Quick Monthly Estimate = Balance × (APR ÷ 12): on $5,000 at 24% APR, APR ÷ 12 estimates $100.00 versus $98.63 for a 30-day month.",
        "Paying your full statement balance by the due date preserves your grace period and reduces purchase interest to $0.00.",
      ],
      bodyHtml: `
        <h2>How Do You Calculate Monthly Credit Card Interest Step by Step?</h2>
        <p>Monthly credit card interest is a finance charge calculated by multiplying a cardholder's average daily balance by the daily periodic rate and the number of days in the billing cycle. According to Consumer Financial Protection Bureau (CFPB) Regulation Z disclosures, most U.S. card issuers divide the stated Annual Percentage Rate (APR) by 365 days rather than dividing by 12 months. For example, a credit card carrying a 24.00% APR produces a daily periodic rate of 0.06575% (0.24 ÷ 365 = 0.00065753). Multiplying a $5,000 average daily balance by 0.00065753 generates $3.29 in interest per day. Across a 30-day billing statement, those daily charges total $98.63, whereas a 31-day billing statement produces $101.92. When the issuer compounds interest daily, each day's accrued interest is added to the next day's balance, adding roughly $0.96 more over 30 days on a $5,000 balance.</p>

        <ol class="verification-steps">
          <li><strong>Convert APR to a Daily Periodic Rate:</strong> Divide your purchase APR by 365. At 21.99% APR, <code>0.2199 ÷ 365 = 0.00060247</code> (0.06025% per day).</li>
          <li><strong>Find Your Average Daily Balance (ADB):</strong> Add up each day's ending balance across the billing period (including new purchases minus payments) and divide by the number of days in the cycle.</li>
          <li><strong>Multiply by Billing Cycle Days:</strong> Compute <code>ADB × Daily Rate × Days</code>. For $5,000 ADB over 30 days at 21.99% APR: <code>$5,000 × 0.00060247 × 30 = $90.37</code>.</li>
        </ol>

        <figure class="chart-box" style="margin:18px 0;">
          <div>
            <h3>30-Day Credit Card Interest Charge by Balance & APR</h3>
            <p>Comparing 30-day periodic interest across 18%, 22%, 24%, and 29.99% APR tiers (APR ÷ 365 × 30).</p>
          </div>
          <svg class="chart-svg" viewBox="0 0 600 185" role="img" aria-label="Bar chart comparing 30-day credit card interest on a $5,000 balance across 18% to 29.99% APR">
            <line x1="60" y1="145" x2="560" y2="145" stroke="currentColor" stroke-opacity="0.15" />
            <rect x="95" y="75" width="72" height="70" rx="8" fill="#3b82f6" fill-opacity="0.82" />
            <text x="131" y="67" text-anchor="middle" font-size="12" fill="currentColor" font-weight="600">$73.97</text>
            <text x="131" y="165" text-anchor="middle" font-size="12" fill="currentColor">18% APR</text>
            <rect x="215" y="59" width="72" height="86" rx="8" fill="#2563eb" fill-opacity="0.88" />
            <text x="251" y="51" text-anchor="middle" font-size="12" fill="currentColor" font-weight="600">$90.41</text>
            <text x="251" y="165" text-anchor="middle" font-size="12" fill="currentColor">22% APR</text>
            <rect x="335" y="51" width="72" height="94" rx="8" fill="#1d4ed8" />
            <text x="371" y="43" text-anchor="middle" font-size="12" fill="currentColor" font-weight="600">$98.63</text>
            <text x="371" y="165" text-anchor="middle" font-size="12" fill="currentColor">24% APR</text>
            <rect x="455" y="28" width="72" height="117" rx="8" fill="#dc2626" fill-opacity="0.88" />
            <text x="491" y="20" text-anchor="middle" font-size="12" fill="currentColor" font-weight="600">$123.25</text>
            <text x="491" y="165" text-anchor="middle" font-size="12" fill="currentColor">29.99% APR</text>
          </svg>
        </figure>

        <h2>What Is the Difference Between APR ÷ 12 and the Daily Periodic Rate?</h2>
        <p>The monthly periodic rate method (APR ÷ 12) is a simplified fixed-month formula that treats all 12 calendar months as equal, whereas the daily periodic rate method (APR ÷ 365) charges interest for the exact calendar days in each statement period. According to Federal Reserve G.19 Consumer Credit data, commercial credit card accounts carrying interest averaged over 21% APR in recent reporting cycles, making day-count differences noticeable on larger balances. On an $8,000 balance at 25.00% APR, dividing APR by 12 estimates $166.67 per month ($8,000 × 0.25 ÷ 12). Using the 365-day daily periodic rate (0.06849% per day), a 28-day February statement charges $153.42, a 30-day statement charges $164.38, and a 31-day statement charges $169.86. Use APR ÷ 12 for quick household budgeting, and use APR ÷ 365 × days when reconciling an exact bank PDF statement.</p>

        <h2>How Much Monthly Interest Will You Pay on $1,000 to $15,000 Balances?</h2>
        <p>Monthly credit card interest scales linearly with your unpaid balance during a single billing cycle, then accelerates over multiple months if unpaid interest compounds or if you make only minimum payments. Data from the CFPB Consumer Credit Card Market Report shows that revolving borrowers who pay only a 2% to 3% minimum payment spend the majority of each early installment covering periodic interest rather than retiring principal. The reference table below compares exact 30-day daily-rate charges (APR ÷ 365 × 30), standard monthly-rate estimates (APR ÷ 12), and 12-month unpaid compounding totals across common household balances from $1,000 to $15,000 at 22% and 24% APR. To run your own exact balance and APR, open the interactive <a href="/calculators/credit-card-interest/">Credit Card Interest Calculator</a>.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Carried Balance</th>
                <th>APR</th>
                <th>Daily Cost (APR÷365)</th>
                <th>30-Day Charge</th>
                <th>Monthly Estimate (APR÷12)</th>
                <th>12-Mo Unpaid Interest</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>$1,000</td><td>22.00%</td><td>$0.60/day</td><td>$18.08</td><td>$18.33</td><td>$243.60</td></tr>
              <tr><td>$3,000</td><td>22.00%</td><td>$1.81/day</td><td>$54.25</td><td>$55.00</td><td>$730.79</td></tr>
              <tr><td>$5,000</td><td>22.00%</td><td>$3.01/day</td><td>$90.41</td><td>$91.67</td><td>$1,217.98</td></tr>
              <tr><td>$8,000</td><td>25.00%</td><td>$5.48/day</td><td>$164.38</td><td>$166.67</td><td>$2,245.85</td></tr>
              <tr><td>$10,000</td><td>24.00%</td><td>$6.58/day</td><td>$197.26</td><td>$200.00</td><td>$2,682.42</td></tr>
              <tr><td>$15,000</td><td>24.00%</td><td>$9.86/day</td><td>$295.89</td><td>$300.00</td><td>$4,023.63</td></tr>
            </tbody>
          </table>
        </div>

        <h2>How Does the Credit Card Grace Period Eliminate Interest Completely?</h2>
        <p>A credit card grace period is an interest-free window—mandated by the CARD Act of 2009 to last at least 21 days from statement closing to payment due date when offered—during which new purchases accrue zero finance charges if the statement balance is paid in full. According to CFPB credit card billing rules, carrying even $1.00 of unpaid statement balance past the due date forfeits the grace period for both the remaining debt and new purchases charged in the next billing cycle. Furthermore, after paying off a revolved balance in full, borrowers often see one final charge called trailing or residual interest on the following statement, representing daily interest accrued between the statement closing date and the day the payoff cleared. Always check the next month's statement after paying off a card to confirm a true $0.00 balance.</p>
      `,
    },
    zh: {
      title: "信用卡月利息怎么算？日利率、月利率与滚动计息完整指南",
      h1: "信用卡月利息怎么算？看懂年化 APR、日息万五与账单计息规则",
      badge: "信用卡计息指南 · 公开公式",
      readTime: "阅读约 5 分钟",
      description: "从账单平均每日余额和年化利率出发，先除以365得到日利率，再乘实际账单天数。用分步例子对照按月估算、按天计息与不同余额的利息差异，理解免息期失效后可能出现的费用。文末可进入互动计算器，把自己的账期条件代入，继续比较最低还款成本。",
      answerBox: {
        summary: "计算信用卡月利息的标准公式为：日利率（年化利率 APR ÷ 365）× 日均欠款余额 × 账单天数。以欠款 50,000 元、年化利率 18.25%（即常见日息万分之五）计息 30 天为例，单日利息为 25 元，30 天账单利息为 750.00 元；若持续未还按月滚动 12 个月，累计利息将升至 9,923.38 元。",
        sourceLabel: "中国人民银行支付结算参考",
        sourceUrl: "https://www.pbc.gov.cn/",
      },
      takeaways: [
        "标准日利率换算：日利率 = 年化利率（APR）÷ 365（例如年化 18.25% ÷ 365 = 0.05%，即日息万分之五）。",
        "单期账单利息 = 计息日均余额 × 日利率 × 计息天数（常见 28–31 天）；快速估算可用 欠款 × 年利率 ÷ 12。",
        "免息期保护原则：在到期还款日前全额还清当期账单，消费交易享受免息期（利息为 0 元）；少还部分通常会失去免息待遇。",
        "现金预借（取现）通常无免息期，自取现当日起按日计息并另收一次性取现手续费。",
      ],
      bodyHtml: `
        <h2>一、信用卡月利息的分步计算公式是什么？</h2>
        <p>信用卡账单利息通常采用“日利率 × 日均余额 × 计息天数”逐日累加核算。发卡银行会将协议约定的年化利率（APR）除以 365 天折算为日利率：国内信用卡常见的透支日利率上限为万分之五（0.05%），折合单利年化为 18.25%（0.05% × 365）。假设持卡人有 20,000 元账单未在还款日前全额结清、整月日均欠款保持 20,000 元，单日利息即为 20,000 × 0.05% = 10.00 元，30 天账单周期合计产生 300.00 元利息。若做家庭月度预算快速估算，也可直接用“欠款本金 × 年化利率 ÷ 12”（20,000 × 18.25% ÷ 12 = 304.17 元），两者仅因自然月天数（28/30/31天）产生细微差异。</p>

        <h2>二、1 万至 10 万元欠款一个月和一年会产生多少利息？</h2>
        <p>单月未还的信用卡利息与本金成正比，但一旦跨月未结清，未还利息在下一账单日计入本金滚动计息（或长期只还 5% 最低还款额），总利息支出就会显著放大。下表汇总了 1 万元至 10 万元常见欠款规模在 18.25% 年化利率（日息万五）下的每日利息、30 天利息及连续 12 个月未还的滚动利息，您也可以直接打开 <a href="/zh/calculators/credit-card-interest/">信用卡月利息与年化APR计算器</a> 输入自己的账单数字实时复核。</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>欠款本金</th>
                <th>年化利率 (APR)</th>
                <th>每日利息</th>
                <th>30天单期利息</th>
                <th>按月估算 (APR÷12)</th>
                <th>12个月滚动累计利息</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>¥10,000</td><td>18.25%</td><td>¥5.00/天</td><td>¥150.00</td><td>¥152.08</td><td>¥1,984.68</td></tr>
              <tr><td>¥20,000</td><td>18.25%</td><td>¥10.00/天</td><td>¥300.00</td><td>¥304.17</td><td>¥3,969.35</td></tr>
              <tr><td>¥50,000</td><td>18.25%</td><td>¥25.00/天</td><td>¥750.00</td><td>¥760.42</td><td>¥9,923.38</td></tr>
              <tr><td>¥100,000</td><td>18.25%</td><td>¥50.00/天</td><td>¥1,500.00</td><td>¥1,520.83</td><td>¥19,846.75</td></tr>
            </tbody>
          </table>
        </div>

        <h2>三、为什么还清账单后下个月还会看到一笔“尾随利息”？</h2>
        <p>当一张已经失去免息期的信用卡在某天一次性还清全部已出账单余额时，“账单日”到“实际还款到账日”这几天之间仍按日产生了透支利息，这笔利息会在下一个账单日才结算显示，业内称为尾随利息（Residual Interest）。因此，彻底结清循环欠款后的次月，务必再打开一次银行 App 核对最新账单是否为 0 元，避免几十九元的尾随利息因疏忽引发逾期记录。</p>
      `,
    },
  },
  {
    slug: "how-to-find-your-credit-card-apr-and-lower-it",
    relatedCalculators: ["credit-card-interest", "credit-card-minimum", "debt-ratio"],
    relatedScenarios: [
      "/calculators/credit-card-interest/interest-on-8000-credit-card-at-25-apr/",
      "/calculators/credit-card-minimum/pay-off-15000-credit-card-debt-at-24-apr/",
      "/calculators/credit-card-minimum/pay-off-5000-credit-card-debt-at-22-apr/",
    ],
    en: {
      title: "How to Find Your Credit Card Interest Rate (APR) & Lower It",
      h1: "Where to Find Your Credit Card Interest Rate (APR) and How to Reduce It",
      badge: "APR Lookup & Reduction · CARD Act",
      readTime: "5 min read",
      description: "Find your exact credit card interest rate (APR) on any monthly statement, reverse-calculate APR from a finance charge, and compare ways to lower high APR.",
      answerBox: {
        summary: "Your exact credit card interest rate appears in the mandatory 'Interest Charge Calculation' table near the bottom of your monthly PDF statement (usually page 2 or 3). You can also reverse-calculate your effective APR from any statement charge: divide the monthly interest paid by the balance Subject to Interest Rate, then multiply by 12.",
        sourceLabel: "CFPB Credit Card Statement Guide",
        sourceUrl: "https://www.consumerfinance.gov/consumer-tools/credit-cards/",
      },
      takeaways: [
        "Monthly PDF Statement: Federal Truth in Lending (Reg Z) rules require every U.S. issuer to list your current Purchase APR, Cash Advance APR, and Balance Subject to Interest Rate in a dedicated box on every statement.",
        "Reverse-Calculate Effective APR: Effective Annual Rate ≈ (Monthly Interest Charge ÷ Balance Subject to Interest) × (365 ÷ Billing Days) × 100.",
        "Why Mobile Apps Hide APR: Most banking apps show your balance and due date on the home screen but place the APR inside 'Account Details' or downloadable PDF statements.",
        "3% Balance Transfer Break-Even: Moving an $8,000 balance at 24% APR ($160/mo interest) to a 0% intro APR card with a 3% fee ($240) breaks even in just 45 days.",
      ],
      bodyHtml: `
        <h2>Where Do You Find the Interest Rate on Your Credit Card Statement?</h2>
        <p>The Interest Charge Calculation table is a mandatory federal disclosure printed on every U.S. monthly credit card statement that lists your active Annual Percentage Rate (APR) for each balance category. According to CFPB Regulation Z (12 CFR § 1026.7) under the Credit CARD Act of 2009, card issuers must display separate rows for regular Purchases (typically 18.99% to 28.99%), Balance Transfers (0.00% intro or standard variable APR), and Cash Advances (often 29.99%+) alongside the exact dollar Balance Subject to Interest Rate. For example, if a 30-day statement lists $4,500.00 subject to a 23.99% Purchase APR, the row prints an exact $88.73 periodic finance charge. Because banking apps summarize transactions on the home tab, downloading your monthly PDF statement and checking page 2 or page 3 verifies your live variable rate after Prime Rate changes.</p>

        <h2>How Can You Reverse-Calculate Your Credit Card APR From Last Month's Bill?</h2>
        <p>Reverse-calculating your credit card APR means dividing the dollar interest charge on your bill by the balance subject to interest, dividing by the number of billing days, and multiplying by 365 days. This check is especially helpful when you only see a finance charge notification in your mobile app without the PDF table attached. Suppose your 30-day statement shows an $82.19 interest charge on a $4,000.00 carried balance: dividing $82.19 by $4,000.00 yields 0.0205475 for 30 days; multiplying by (365 ÷ 30) produces 0.2500, or an exact 25.00% APR. For a 5-second estimate, multiply the one-month percentage by 12 (2.055% × 12 = 24.66% approximate APR), then plug that APR into our <a href="/calculators/credit-card-interest/">Credit Card Interest Calculator</a> to test payoff timelines.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>APR Type on Statement</th>
                <th>Typical U.S. Range</th>
                <th>Grace Period?</th>
                <th>When It Applies</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Purchase APR (Variable)</td><td>18.99% – 28.99%</td><td>Yes (21+ days if paid in full)</td><td>Unpaid retail & online purchases carried past due date</td></tr>
              <tr><td>Intro / Promotional APR</td><td>0.00% for 12–21 mos</td><td>Yes (must pay minimum on time)</td><td>Qualifying balance transfers or new-card intro windows</td></tr>
              <tr><td>Cash Advance APR</td><td>28.99% – 31.99%</td><td>No (accrues Day 1 + 3%–5% fee)</td><td>ATM withdrawals, cash equivalents, wire/money orders</td></tr>
              <tr><td>Penalty APR</td><td>29.99% (often indefinite)</td><td>No</td><td>Triggered when a minimum payment is 60+ days past due</td></tr>
            </tbody>
          </table>
        </div>

        <h2>What Are the Most Effective Ways to Lower a 22% to 29% Credit Card APR?</h2>
        <p>Borrowers carrying high-APR credit card debt can cut interest expenses immediately through three verified mechanisms: requesting a direct APR reduction or hardship plan from the card issuer, executing a 0% intro APR balance transfer, or refinancing into a fixed-rate debt consolidation loan. According to CFPB consumer debt data, borrowers with prime or improving credit scores (690+ FICO) often qualify for 12- to 21-month 0% intro balance transfer offers charging a one-time 3% to 5% transfer fee. On a $10,000 balance at 24% APR ($200/month in interest), a 3% transfer fee ($300) pays for itself in 1.5 months and routes 100% of subsequent payments to principal. Compare your exact payoff savings before applying using the <a href="/calculators/credit-card-minimum/">Credit Card Minimum Payment Payoff Calculator</a>.</p>
      `,
    },
    zh: {
      title: "怎么查自己的信用卡年化利率（APR）？账单反算与降息指南",
      h1: "在哪里查看信用卡真实年化利率（APR）？一招从账单利息反推真实成本",
      badge: "年化利率核查 · 防坑指南",
      readTime: "阅读约 4 分钟",
      description: "在信用卡账单利率栏与服务条款中查找适用的年化利率，分清透支计息、分期费率和宣传优惠。若手上只有已收利息、平均余额与账期天数，可用算例倒推年化数字，再比较调息、转贷或改变还款节奏的成本。配套工具可用于核对自己的账单余额及计息假设。",
      answerBox: {
        summary: "查看信用卡真实年化利率（APR）最准确的位置是电子对账单底部的“计息说明/收费标准”栏，或手机银行分期确认页强制披露的“折算年化利率（单利）”。若只看到上月被扣了利息，也可用公式快速反推：近似年化利率 ≈（当月利息 ÷ 计息欠款本金）×（365 ÷ 账单天数）× 100%。",
        sourceLabel: "中国人民银行明示贷款年化利率公告",
        sourceUrl: "https://www.pbc.gov.cn/",
      },
      takeaways: [
        "监管强制披露：根据中国人民银行《关于明示贷款年化利率的公告》（〔2021〕第3号），银行在分期、取现及透支协议中均须明示折算年化利率。",
        "利息反推公式：若 30,000 元欠款 30 天被扣息 450 元，年化利率 = (450 ÷ 30,000) × (365 ÷ 30) = 18.25%。",
        "警惕“月手续费率”错觉：账单分期每月 0.60% 手续费并不等于年化 7.2%，由于本金逐月归还但手续费按全额收取，真实 IRR 年化约为 13.0%–13.5%。",
        "优先停掉高息取现：信用卡取现通常无免息期且叠加手续费，应优先结清取现部分再处理普通消费账单。",
      ],
      bodyHtml: `
        <h2>一、手机银行和电子账单的哪个位置能查到真实年化利率？</h2>
        <p>查找信用卡年化利率有三个直接入口：第一，打开每月发送到邮箱的 PDF 电子对账单，拉到底部“计息规则提示”即可看到透支日利率（如 0.05%/日，折合年化 18.25%）；第二，在银行 App 信用卡频道点击“卡片管理 / 费率与额度说明”，可查看循环信用利率与违约金标准；第三，若办理账单分期，在点击最终确认前的协议弹窗或订单底部，均会以醒目字样标注“近似折算年化利率（单利）”。切勿仅凭宣传页上的“每期费率 0.55%”判断借贷成本，可使用本站 <a href="/zh/calculators/credit-card-installment/">信用卡账单分期真实成本计算器</a> 一键核对总费率。</p>

        <h2>二、只知道上个月被扣了多少利息，怎么反算真实年化利率？</h2>
        <p>当您在账单明细中看到一笔“循环利息”或“透支利息”扣款时，只需用该笔利息除以当期未还本金、再按计息天数折算到全年 365 天即可。举例说明：上期欠款 40,000 元未还满 30 天，账单扣息 591.78 元，则单日利率 = 591.78 ÷ 40,000 ÷ 30 = 0.0493%，乘以 365 天即得出真实年化利率为 18.00%。掌握这一反算公式，无论面对信用卡透支、消费分期还是网贷账单，都能在 10 秒内识别真实资金价格，再配合 <a href="/zh/calculators/credit-card-minimum/">信用卡最低还款还清时间计算器</a> 制定最快减债顺序。</p>
      `,
    },
  },
  {
    slug: "how-to-calculate-loan-payments-and-pay-off-early",
    relatedCalculators: ["loan", "prepayment", "mortgage-rate-change"],
    relatedScenarios: [
      "/calculators/loan/250k-mortgage-monthly-payment-at-6-5-percent/",
      "/calculators/loan/400k-mortgage-monthly-payment-at-6-5-percent/",
      "/calculators/prepayment/extra-200-a-month-on-300k-mortgage/",
    ],
    en: {
      title: "How to Calculate Loan Payments & Pay Off Any Loan Early",
      h1: "How Fixed-Rate Loan Payments Are Calculated (Auto, Personal & Mortgage)",
      badge: "Loan Amortization · Worked Table",
      readTime: "6 min read",
      description: "Master the standard loan payment formula for $35k auto, $70k personal and $250k–$500k home loans, and see how extra principal cuts total interest.",
      answerBox: {
        summary: "Fixed-rate monthly loan payments follow the amortization formula M = P × [r(1 + r)^n] / [(1 + r)^n − 1], where P is principal, r is monthly rate (APR ÷ 12), and n is total payments. A $35,000 loan at 7.5% over 5 years (60 months) costs $701.33/month ($7,079.66 total interest), while $250,000 at 6.5% over 30 years costs $1,580.17/month.",
        sourceLabel: "CFPB Amortization Formula",
        sourceUrl: "https://www.consumerfinance.gov/ask-cfpb/how-do-mortgage-lenders-calculate-monthly-payments-en-1965/",
      },
      takeaways: [
        "Monthly Rate Conversion: Always divide the stated annual interest rate by 1200 (e.g., 6.5% APR → r = 0.065 ÷ 12 = 0.0054167).",
        "Term Length vs. Interest Cost: Doubling a loan's term lowers the monthly payment modestly (~20%–35%) while more than doubling total lifetime interest.",
        "Front-Loaded Interest Schedule: On a 30-year loan at 6.5%, 85.7% of your first monthly payment goes to interest and only 14.3% reduces principal.",
        "Verify Prepayment Rules: Before sending extra principal, confirm on your CFPB Loan Estimate or promissory note that your loan uses simple amortization with $0 prepayment penalty.",
      ],
      bodyHtml: `
        <h2>How Does the Fixed-Rate Loan Payment Formula Work?</h2>
        <p>A fixed-rate amortizing loan payment is the constant monthly installment that pays each period's accrued interest on the remaining debt while retiring the exact principal balance to zero on the final payment date. According to Consumer Financial Protection Bureau (CFPB) lending disclosures, personal loans, auto loans, and fixed-rate mortgages all use the same discrete monthly compounding equation: <code>M = P × [r(1 + r)^n] / [(1 + r)^n − 1]</code>. In Month 1 on a $35,000 5-year auto or personal loan at 7.50% APR (<code>r = 0.00625</code>, <code>n = 60</code>), the formula outputs $701.33. First-month interest consumes $218.75 ($35,000 × 0.00625), leaving $482.58 to reduce principal to $34,517.42. In Month 2, interest is calculated on $34,517.42 ($215.73), shifting $3.02 more toward principal automatically every month.</p>

        <h2>What Are Monthly Payments on Common $35k, $70k, and $250k–$500k Loans?</h2>
        <p>Loan term sensitivity refers to the trade-off between a lower monthly installment on an extended repayment schedule and a much larger cumulative lifetime interest bill. According to CFPB consumer loan comparisons, stretching an installment contract reduces monthly cash outflow modestly while leaving principal exposed to interest across dozens of extra billing cycles. For instance, extending a $35,000 auto or personal loan at 7.50% APR from 5 years (60 months) to 7 years (84 months) lowers the monthly payment by $164.49 ($701.33 down to $536.84), yet increases total interest by 42.6% ($10,094.71 versus $7,079.66). Similarly, financing a $250,000 home mortgage at 6.50% APR over 30 years costs $1,580.17/month and $318,861.22 in interest, whereas a 15-year term costs $2,177.77/month and cuts interest to $141,998.31. Model any custom principal or term in our <a href="/calculators/loan/">Loan Calculator</a>.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Loan Type & Principal</th>
                <th>APR</th>
                <th>Loan Term</th>
                <th>Monthly Payment</th>
                <th>Total Interest</th>
                <th>Total Repaid</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>$20,000 Auto / Personal Loan</td><td>7.00%</td><td>4 Years (48 mos)</td><td>$478.92</td><td>$2,988.40</td><td>$22,988.40</td></tr>
              <tr><td>$35,000 Auto / Personal Loan</td><td>7.50%</td><td>5 Years (60 mos)</td><td>$701.33</td><td>$7,079.66</td><td>$42,079.66</td></tr>
              <tr><td>$70,000 Home Equity / Debt Loan</td><td>8.00%</td><td>10 Years (120 mos)</td><td>$849.29</td><td>$31,915.17</td><td>$101,915.17</td></tr>
              <tr><td>$250,000 Fixed Mortgage</td><td>6.50%</td><td>15 Years (180 mos)</td><td>$2,177.77</td><td>$141,998.31</td><td>$391,998.31</td></tr>
              <tr><td>$250,000 Fixed Mortgage</td><td>6.50%</td><td>30 Years (360 mos)</td><td>$1,580.17</td><td>$318,861.22</td><td>$568,861.22</td></tr>
              <tr><td>$400,000 Fixed Mortgage</td><td>6.50%</td><td>30 Years (360 mos)</td><td>$2,528.27</td><td>$510,177.95</td><td>$910,177.95</td></tr>
            </tbody>
          </table>
        </div>

        <figure class="chart-box" style="margin:18px 0;">
          <div>
            <h3>Where Each $1,580.17 Payment Goes on a $250,000 30-Year Loan (6.5%)</h3>
            <p>Interest vs. principal split inside a single monthly installment at Year 1, Year 10, Year 20, and Year 28.</p>
          </div>
          <svg class="chart-svg" viewBox="0 0 600 175" role="img" aria-label="Stacked horizontal bars showing interest share falling from 86% in Month 1 to 17% in Year 28">
            <text x="15" y="42" font-size="12" fill="currentColor" font-weight="600">Month 1</text>
            <rect x="95" y="26" width="411" height="22" rx="5" fill="#ef4444" fill-opacity="0.82" />
            <rect x="506" y="26" width="69" height="22" rx="5" fill="#2563eb" />
            <text x="300" y="41" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="600">$1,354 Interest (86%)</text>
            <text x="15" y="82" font-size="12" fill="currentColor" font-weight="600">Year 10</text>
            <rect x="95" y="66" width="338" height="22" rx="5" fill="#ef4444" fill-opacity="0.76" />
            <rect x="433" y="66" width="142" height="22" rx="5" fill="#2563eb" />
            <text x="260" y="81" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="600">$1,112 Interest (70%)</text>
            <text x="15" y="122" font-size="12" fill="currentColor" font-weight="600">Year 20</text>
            <rect x="95" y="106" width="210" height="22" rx="5" fill="#ef4444" fill-opacity="0.70" />
            <rect x="305" y="106" width="270" height="22" rx="5" fill="#2563eb" />
            <text x="440" y="121" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="600">$889 Principal (56%)</text>
            <text x="15" y="160" font-size="12" fill="currentColor" font-weight="600">Year 28</text>
            <rect x="95" y="144" width="60" height="22" rx="5" fill="#ef4444" fill-opacity="0.65" />
            <rect x="155" y="144" width="420" height="22" rx="5" fill="#2563eb" />
            <text x="365" y="159" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="600">$1,382 Principal (87%)</text>
          </svg>
        </figure>

        <h2>Should You Make Extra Monthly Principal Payments or Request a Loan Recast?</h2>
        <p>Extra monthly principal curtailment shortens your loan maturity date while keeping your required minimum payment unchanged, whereas a mortgage recast applies a lump-sum payment and re-amortizes the smaller balance over the original remaining years to lower your required monthly bill. On a $300,000 30-year mortgage at 6.5% APR ($1,896.20/month), adding $200/month toward principal retires the loan in 277 months (6 years and 11 months early) and saves $103,448.79 in interest. Conversely, paying a $25,000 lump sum with a lender recast lowers the required payment immediately while preserving cash-flow flexibility. Always verify that your loan contract has no prepayment penalty or precomputed Rule-of-78s clause, then compare both options side by side in the <a href="/calculators/prepayment/">Early Mortgage Payoff Calculator</a>.</p>
      `,
    },
    zh: {
      title: "贷款月供与总利息怎么算？车贷、消费贷与房贷提前还款省息指南",
      h1: "贷款月供是怎么算出来的？一文看懂等额本息摊销与提前还款省息逻辑",
      badge: "贷款摊销指南 · 多档算例",
      readTime: "阅读约 5 分钟",
      description: "用一条等额本息公式复算车贷、个人消费贷与房贷的固定月供，从年利率换算月利率，再把贷款年限换成总期数。文章以15万元车贷、30万元消费贷和多档房贷金额对照月供与总息，并解释提前偿还本金后怎样比较缩短期限和降低月供。也可打开配套工具重算。",
      answerBox: {
        summary: "固定利率等额本息贷款的标准月供公式为 M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1]，其中 P 为本金，r 为月利率（年利率 ÷ 12），n 为还款总月数。例如 20 万元车贷/消费贷按 4.5% 年利率分 5 年（60 期）偿还，每月月供为 3,728.60 元，总利息为 23,716.21 元。",
        sourceLabel: "中国人民银行信贷计息基准",
        sourceUrl: "https://www.pbc.gov.cn/",
      },
      takeaways: [
        "月利率换算：代入公式前必须把年利率除以 12（如年利率 3.2% → 月利率 r = 0.032 ÷ 12 = 0.002667）。",
        "前期利息占比高：30 年等额本息房贷在 3.2% 利率下，第 1 个月月供中有 61.7% 是利息，因此提前还款越早办理省息越多。",
        "缩短年限 vs 减少月供：同样提前还 15 万元本金，“保持月供缩短年限”节省的总利息显著高于“年限不变减少月供”。",
        "签约前必查违约金：确认借款合同关于提前还款锁定期（如满 1 年）及违约金条款，避免违约手续费抵消省息。",
      ],
      bodyHtml: `
        <h2>一、常见车贷、消费贷与房贷金额的月供和总利息是多少？</h2>
        <p>无论是银行按揭房贷、新能源汽车分期还是正规消费信贷，只要合同约定“按月等额本息计息”，底层数学公式完全一致。拉长期限虽然能压低每月还款额，但会让本金占用的时间成倍增加，从而显著推高累计利息。下表列出了从 15 万元 3 年期车贷到 150 万元 30 年期房贷的精确月供与总利息对照，您也可以在 <a href="/zh/calculators/loan/">贷款月供与总利息计算器</a> 中输入任意金额实时复算。</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>贷款类型与本金</th>
                <th>年化利率</th>
                <th>还款期限</th>
                <th>每月固定月供</th>
                <th>累计总利息</th>
                <th>本息合计</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>¥150,000 购车贷款</td><td>4.20%</td><td>3 年（36 期）</td><td>¥4,442.98</td><td>¥9,947.42</td><td>¥159,947.42</td></tr>
              <tr><td>¥200,000 个人消费/装修贷</td><td>4.50%</td><td>5 年（60 期）</td><td>¥3,728.60</td><td>¥23,716.21</td><td>¥223,716.21</td></tr>
              <tr><td>¥700,000 刚需商业房贷</td><td>3.20%</td><td>30 年（360 期）</td><td>¥3,027.27</td><td>¥389,816.50</td><td>¥1,089,816.50</td></tr>
              <tr><td>¥1,000,000 标准商业房贷</td><td>3.20%</td><td>20 年（240 期）</td><td>¥5,646.63</td><td>¥355,190.79</td><td>¥1,355,190.79</td></tr>
              <tr><td>¥1,000,000 标准商业房贷</td><td>3.20%</td><td>30 年（360 期）</td><td>¥4,324.67</td><td>¥556,880.71</td><td>¥1,556,880.71</td></tr>
              <tr><td>¥1,500,000 改善商业房贷</td><td>3.20%</td><td>30 年（360 期）</td><td>¥6,487.00</td><td>¥835,321.07</td><td>¥2,335,321.07</td></tr>
            </tbody>
          </table>
        </div>

        <h2>二、提前还贷选“缩短年限”还是“减少月供”更划算？</h2>
        <p>当手头有一笔闲置资金准备部分提前还贷时，如果家庭当前月收入稳定、原月供毫无压力，选择“月供不变、缩短剩余还款年限”能够砍掉尾部上百期的计息周期，省息总额往往是“年限不变、降低月供”方案的 1.8 至 2.3 倍；反之，如果家庭面临育儿、换岗或收入波动，优先降低每月刚性月供能换取更安全的月度现金流。建议直接打开 <a href="/zh/calculators/prepayment/">提前还房贷计算器</a> 同时输出两种方案的精确省息差额。</p>
      `,
    },
  },
  {
    slug: "how-etf-returns-and-expense-ratios-work",
    relatedCalculators: ["etf-return", "dividend-reinvestment", "dividend-yield", "sip-compound"],
    relatedScenarios: [
      "/calculators/sip-compound/investing-500-a-month-at-8-percent-for-20-years/",
      "/calculators/sip-compound/investing-1000-a-month-at-8-percent-for-15-years/",
      "/calculators/roth-ira/maxing-out-roth-ira-7000-a-year-for-25-years/",
    ],
    en: {
      title: "How to Calculate ETF Returns & Expense Ratio Fee Drag",
      h1: "How ETF Investment Returns, Dividends and Expense Ratios Compound Over Time",
      badge: "ETF Investing · SEC Fee Math",
      readTime: "6 min read",
      description: "Calculate net ETF returns after expense ratios and reinvested dividends. Compare a 0.03% index ETF vs 0.75% active fund fees over 10, 20 and 30 years.",
      answerBox: {
        summary: "Net annualized ETF return equals the fund's gross total return (share price appreciation plus reinvested dividends) minus its annual expense ratio. Investing $15,000 initially plus $650/month for 20 years at an 8.50% gross return yields $489,039 in a 0.03% broad index ETF versus $447,417 in a 0.75% fund—a $41,622 fee drag.",
        sourceLabel: "SEC Investor.gov Expense Ratio Guide",
        sourceUrl: "https://www.investor.gov/introduction-investing/investing-basics/glossary/expense-ratio",
      },
      takeaways: [
        "Net Compounding Rate: Net Annual Return ≈ Gross Market Return − Annual Expense Ratio (deducted daily from fund Net Asset Value).",
        "Two Cost Layers on Every ETF: Ongoing annual expense ratio (0.03%–0.95%+) plus the bid-ask trading spread when buying or selling shares.",
        "0.72% Fee Gap Over 20–30 Years: Paying 0.75% instead of 0.03% costs $41,622 over 20 years and $142,800+ over 30 years on a $15k + $650/mo plan.",
        "Reinvested Dividends Drive Total Return: Automatically reinvesting a 1.5%–3.5% ETF dividend yield (DRIP) compounds share count alongside share price.",
      ],
      bodyHtml: `
        <h2>What Is an ETF Expense Ratio and How Is It Deducted?</h2>
        <p>An ETF expense ratio refers to the annual percentage of fund assets deducted by the fund manager to cover portfolio management, administration, custody, and index licensing costs. According to the U.S. Securities and Exchange Commission (SEC) Investor.gov glossary, investors never receive a separate bill for an ETF expense ratio; instead, the fund accrues 1/365th of the annual fee out of the fund's Net Asset Value (NAV) each calendar day. A broad S&amp;P 500 or Total Stock Market ETF charging a 0.03% expense ratio costs just $3.00 per year for every $10,000 invested, whereas a specialized thematic or actively managed fund charging 0.75% deducts $75.00 per year per $10,000. Because deducted fees never stay in your account to earn future market gains, even a 0.50% to 0.75% fee spread compounds into tens of thousands of lost retirement dollars.</p>

        <figure class="chart-box" style="margin:18px 0;">
          <div>
            <h3>20-Year ETF Ending Portfolio Value by Expense Ratio ($15k + $650/mo at 8.5% Gross)</h3>
            <p>Total out-of-pocket deposits = $171,000 across 240 months. Higher expense ratios shrink net compounded wealth.</p>
          </div>
          <svg class="chart-svg" viewBox="0 0 600 180" role="img" aria-label="Bar chart comparing 20-year ETF balances across 0.03%, 0.25%, 0.50%, and 0.95% expense ratios">
            <line x1="55" y1="145" x2="565" y2="145" stroke="currentColor" stroke-opacity="0.15" />
            <rect x="85" y="25" width="80" height="120" rx="8" fill="#16a34a" fill-opacity="0.88" />
            <text x="125" y="18" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="600">$489,039</text>
            <text x="125" y="164" text-anchor="middle" font-size="11.5" fill="currentColor">0.03% Fee</text>
            <rect x="205" y="34" width="80" height="111" rx="8" fill="#2563eb" fill-opacity="0.88" />
            <text x="245" y="27" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="600">$475,856</text>
            <text x="245" y="164" text-anchor="middle" font-size="11.5" fill="currentColor">0.25% Fee</text>
            <rect x="325" y="45" width="80" height="100" rx="8" fill="#d97706" fill-opacity="0.88" />
            <text x="365" y="38" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="600">$461,390</text>
            <text x="365" y="164" text-anchor="middle" font-size="11.5" fill="currentColor">0.50% Fee</text>
            <rect x="445" y="63" width="80" height="82" rx="8" fill="#dc2626" fill-opacity="0.85" />
            <text x="485" y="56" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="600">$436,690</text>
            <text x="485" y="164" text-anchor="middle" font-size="11.5" fill="currentColor">0.95% Fee</text>
          </svg>
        </figure>

        <h2>How Do You Calculate Total ETF Return With Monthly Contributions?</h2>
        <p>Total ETF return is a combined growth measure equal to share price appreciation plus reinvested cash dividends minus the fund's annual expense ratio. According to SEC Investor.gov compound interest guidelines, recurring monthly ETF purchases combine compound growth on your initial lump-sum balance with an annuity-due deposit series compounded at the net monthly rate (gross annual return minus expense ratio, divided by 12). For example, investing $15,000 upfront plus $650/month for 20 years (240 months, $171,000 total contributed) at an 8.50% gross market return produces $489,038.68 in a 0.03% index ETF (8.47% net return) compared with $447,416.84 in a 0.75% active fund (7.75% net return)—a $41,621.84 wealth gap. Enter any ticker's expense ratio and deposit schedule in our <a href="/calculators/etf-return/">ETF Investment &amp; Return Calculator</a>.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Fund Tier & Expense Ratio</th>
                <th>Net Annual Return</th>
                <th>Total Deposited (20 Yrs)</th>
                <th>20-Year Ending Value</th>
                <th>Wealth Lost vs. 0.03% ETF</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Core Broad Index ETF (0.03%)</td><td>8.47%</td><td>$171,000.00</td><td>$489,038.68</td><td>Baseline ($0 drag)</td></tr>
              <tr><td>Factor / Sector ETF (0.25%)</td><td>8.25%</td><td>$171,000.00</td><td>$475,856.28</td><td>-$13,182.40</td></tr>
              <tr><td>Smart-Beta / Thematic ETF (0.50%)</td><td>8.00%</td><td>$171,000.00</td><td>$461,390.15</td><td>-$27,648.53</td></tr>
              <tr><td>Active Mutual Fund (0.75%)</td><td>7.75%</td><td>$171,000.00</td><td>$447,416.84</td><td>-$41,621.84</td></tr>
              <tr><td>High-Fee Active Fund (0.95%)</td><td>7.55%</td><td>$171,000.00</td><td>$436,689.91</td><td>-$52,348.77</td></tr>
            </tbody>
          </table>
        </div>

        <h2>How Does Dividend Reinvestment (DRIP) Change Long-Term ETF Growth?</h2>
        <p>A Dividend Reinvestment Plan (DRIP) automatically uses quarterly ETF cash distributions to purchase fractional additional shares at the current market price rather than leaving dividends sitting in uninvested brokerage cash. When you quote an historical 8% to 10% total return for a broad equity index, roughly 1.5% to 2.2% of that annual return comes from reinvested dividends; spending the dividends in cash reduces your compounding rate to pure share-price appreciation alone. For dividend-focused ETFs yielding 3.5% to 4.5%, you can model exact share accumulation separately using our <a href="/calculators/dividend-reinvestment/">DRIP Dividend Reinvestment Calculator</a> and check current cash income in the <a href="/calculators/dividend-yield/">Dividend Yield Calculator</a>.</p>
      `,
    },
    zh: {
      title: "ETF定投收益怎么算？管理费率长期复利损耗实测",
      h1: "ETF 定投总收益怎么算？看清管理费与托管费对 20 年复利的真实损耗",
      badge: "ETF定投指南 · 费率损耗实测",
      readTime: "阅读约 5 分钟",
      description: "用定投复利公式拆开初始本金、每月投入、预期回报和年度管理费，了解基金费率计入净值后如何逐年累积。对照0.20%与1.20%费率在20年定投期间对净资产的影响，再借配套计算器更改投入期限、定投金额或回报假设，看看自己的费用差会有多大。",
      answerBox: {
        summary: "ETF 定投净年化收益率 ≈ 指数毛年化总回报（含分红再投资）− 年度综合费率（管理费 + 托管费）。以初始投入 5 万元、每月初定投 3,000 元坚持 20 年（毛年化 8.5%）为例：总费率 0.20% 的宽基 ETF 期末可达 214.08 万元，而 1.20% 高费率基金期末仅 189.26 万元，费率损耗高达 24.82 万元。",
        sourceLabel: "中国投资者网基金费率科普",
        sourceUrl: "https://www.investor.org.cn/",
      },
      takeaways: [
        "费率按日直接扣净值：基金管理费与托管费按前一日基金资产净值的年费率除以 365 每日计提，不会单独发账单，但每天直接拉低复利斜率。",
        "认准低费率宽基标准：主流沪深300/中证A500/纳指宽基 ETF“管理费 0.15% + 托管费 0.05% = 0.20%/年”，显著低于传统主动权益基金（1.20% + 0.20%）。",
        "总回报必须包含分红再投资：若将年度现金分红消费掉而非红利再投，20 年复利终值将大幅缩水。",
      ],
      bodyHtml: `
        <h2>一、0.20% 与 1.40% 基金年费率在 20 年定投中会拉开多大差距？</h2>
        <p>很多投资者容易忽视每年 1% 左右的基金管理费差异，误以为“涨一个停板就回来了”。事实上，无论当年股市涨跌，管理费与托管费每天都在按存量总资产扣减，并永久失去后续十余年的复利增值能力。下表以期初本金 50,000 元 + 每月初定投 3,000 元（20 年累计本金 77 万元）、市场毛年化回报 8.50% 为基准，对比四档常见基金费率的 20 年终值差距；您可在 <a href="/zh/calculators/etf-return/">ETF定投收益率与管理费损耗计算器</a> 中输入任意费率自行核验。</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>基金类型与综合年费率</th>
                <th>扣除费率后净年化</th>
                <th>20年累计本金</th>
                <th>20年期末预计市值</th>
                <th>相比0.20%费率少赚金额</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>低费率宽基 ETF（0.20%）</td><td>8.30%</td><td>¥770,000</td><td>¥2,140,819</td><td>基准最优方案</td></tr>
              <tr><td>行业/主题 ETF（0.60%）</td><td>7.90%</td><td>¥770,000</td><td>¥2,036,412</td><td>-¥104,407</td></tr>
              <tr><td>降费后主动基金（1.20%）</td><td>7.30%</td><td>¥770,000</td><td>¥1,892,598</td><td>-¥248,221</td></tr>
              <tr><td>传统高费率基金（1.50%）</td><td>7.00%</td><td>¥770,000</td><td>¥1,825,650</td><td>-¥315,169</td></tr>
            </tbody>
          </table>
        </div>

        <h2>二、分红派现与红利再投资（DRIP）应该怎么选？</h2>
        <p>在长达 10–20 年的资产积累期，将股票或红利 ETF 派发的现金分红持续再买入份额（DRIP），能够实现“持股数量增加 × 份额净值上涨”的双轮复利；而进入退休提领期后，则可改为现金分红补充日常生活现金流。您可以搭配使用 <a href="/zh/calculators/dividend-reinvestment/">股息红利再投资复利计算器</a> 单独拆解股息率与股价增速的贡献比例。</p>
      `,
    },
  },
  {
    slug: "when-can-i-retire-nest-egg-and-age-guide",
    relatedCalculators: ["retirement", "fire-retirement", "401k", "roth-ira"],
    relatedScenarios: [
      "/calculators/fire-retirement/retire-on-5000-a-month-4-percent-rule/",
      "/calculators/roth-ira/maxing-out-roth-ira-7000-a-year-for-25-years/",
      "/calculators/sip-compound/investing-1000-a-month-at-8-percent-for-15-years/",
    ],
    en: {
      title: "When Can I Retire? Retirement Age, Pension & Nest Egg Guide",
      h1: "When Can You Retire? Matching Target Retirement Age With Your Nest Egg",
      badge: "Retirement Age & SWR · IRS / SSA",
      readTime: "7 min read",
      description: "Find out when you can retire by combining Social Security age milestones (59½, 62, 65, 67), pension offsets, inflation math and the 3.5%–4% rule.",
      answerBox: {
        summary: "You can retire as soon as your invested portfolio covers the annual gap between your inflation-adjusted living expenses and guaranteed pension or Social Security income at a sustainable 3.5%–4.0% withdrawal rate. Retiring at age 62 vs. 67 requires funding 5 extra drawdown years while accepting up to a 30% permanent reduction in Social Security benefits.",
        sourceLabel: "IRS Retirement Plan Topics",
        sourceUrl: "https://www.irs.gov/retirement-plans",
      },
      takeaways: [
        "Core Nest Egg Formula: Required Portfolio = (Annual Retirement Spending − Annual Pension / Social Security) ÷ Safe Withdrawal Rate.",
        "Key U.S. Age Gates: Age 55 (401(k) Rule of 55), Age 59½ (penalty-free IRA/401(k) access), Age 62 (earliest Social Security), Age 65 (Medicare), Age 67 (Full Retirement Age for birth years 1960+).",
        "Early Retirement SWR Adjustment: Standard 30-year retirements (age 65–95) often use a 4.0% withdrawal rate (25× gap), whereas retiring at age 50–58 favors 3.5% (28.6× gap).",
        "Inflation Multiplies Future Bills: At 2.5% annual inflation, $4,000/month in today's spending becomes $6,554/month in 20 years.",
      ],
      bodyHtml: `
        <h2>How Do Key Retirement Ages (55, 59½, 62, 65, and 67) Affect Your Money?</h2>
        <p>Full Retirement Age (FRA) is the statutory Social Security claiming age—set at age 67 for workers born in 1960 or later—at which retirees collect 100% of their primary monthly benefit without early-claiming reductions. According to Internal Revenue Service (IRS) Code Section 72(t) and Social Security Administration rules, five distinct age gates shape your retirement budget. Leaving an employer in or after the year you turn 55 unlocks penalty-free 401(k) withdrawals under the Rule of 55, while age 59½ removes the 10% early withdrawal penalty across all IRAs and 401(k) plans. Claiming Social Security early at age 62 permanently cuts monthly checks by 30% ($1,400 instead of $2,000 at age 67), whereas waiting until age 70 boosts payments to 124% ($2,480/month), and age 65 marks Medicare health coverage eligibility.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Age Milestone</th>
                <th>U.S. Program / Tax Rule</th>
                <th>Financial Planning Impact</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Age 50</td><td>IRS Catch-Up Contributions Begin</td><td>Higher annual 401(k) and IRA contribution limits allowed</td></tr>
              <tr><td>Age 55</td><td>401(k) Rule of 55</td><td>Penalty-free withdrawals from current employer's 401(k) after leaving job in/after year turning 55</td></tr>
              <tr><td>Age 59½</td><td>Standard Penalty-Free IRA / 401(k) Age</td><td>10% early withdrawal penalty ends on Traditional IRA &amp; 401(k) accounts; qualified Roth gains tax-free</td></tr>
              <tr><td>Age 62</td><td>Earliest Social Security Claiming Age</td><td>Up to 30% permanent benefit reduction vs. age-67 Full Retirement Age</td></tr>
              <tr><td>Age 65</td><td>Medicare Eligibility</td><td>Ends private ACA bridge insurance costs; lowers out-of-pocket medical premiums</td></tr>
              <tr><td>Age 67</td><td>Full Retirement Age (Born 1960+)</td><td>100% of Primary Insurance Amount (PIA) Social Security benefit</td></tr>
              <tr><td>Age 70</td><td>Maximum Delayed Retirement Credits</td><td>124% of age-67 benefit (+8%/year delayed past 67)</td></tr>
            </tbody>
          </table>
        </div>

        <h2>How Do Pensions and Social Security Lower Your Required Savings Target?</h2>
        <p>Guaranteed monthly pension or Social Security checks reduce your required retirement portfolio dollar-for-dollar before applying the 4% withdrawal multiplier. Many savers overestimate their gap by multiplying total spending ($6,000/month = $72,000/year) by 25 to get $1,800,000, forgetting guaranteed retirement income. If a household expects $2,600/month ($31,200/year) in combined Social Security or pension benefits at age 65, personal investments only need to supply the remaining $3,400/month ($40,800/year). Dividing that $40,800 annual gap by a 4.0% withdrawal rate lowers the required portfolio from $1,800,000 down to $1,020,000 (or $1,165,714 under a more conservative 3.5% early-retirement rate). Test your exact current age, target retirement age, and inflation assumption in our <a href="/calculators/retirement/">Retirement Calculator</a> and <a href="/calculators/fire-retirement/">FIRE 4% Rule Calculator</a>.</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Monthly Spending Need</th>
                <th>Monthly Pension / Social Security</th>
                <th>Monthly Portfolio Gap</th>
                <th>4.0% Rule Target (25×)</th>
                <th>3.5% Conservative Target (28.6×)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>$4,000/mo ($48k/yr)</td><td>$1,800/mo ($21.6k/yr)</td><td>$2,200/mo ($26.4k/yr)</td><td>$660,000</td><td>$754,286</td></tr>
              <tr><td>$5,000/mo ($60k/yr)</td><td>$0 (Early FIRE Bridge)</td><td>$5,000/mo ($60.0k/yr)</td><td>$1,500,000</td><td>$1,714,286</td></tr>
              <tr><td>$5,000/mo ($60k/yr)</td><td>$2,200/mo ($26.4k/yr)</td><td>$2,800/mo ($33.6k/yr)</td><td>$840,000</td><td>$960,000</td></tr>
              <tr><td>$7,500/mo ($90k/yr)</td><td>$3,000/mo ($36.0k/yr)</td><td>$4,500/mo ($54.0k/yr)</td><td>$1,350,000</td><td>$1,542,857</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Why Does Retiring 3 Years Later Shrink Your Savings Gap Twice as Fast?</h2>
        <p>Delayed retirement compounding is a triple-leverage effect where working 2 to 3 extra years expands your invested portfolio, adds peak-career savings, and shortens your withdrawal horizon at the same time. According to IRS retirement contribution data and Social Security delayed-credit schedules, postponing retirement from age 62 to age 65 reduces required drawdown years from 33 to 30 while lifting monthly Social Security benefits by roughly 20% to 24%. On a $750,000 retirement balance earning 7.0% annually while adding $1,500/month ($18,000/year), three extra working years grow the portfolio to $976,400 (+$226,400), generating an extra $9,056/year under the 4% rule. Compare your exact retirement age and workplace match scenarios in the <a href="/calculators/401k/">401(k) Growth Calculator</a> and <a href="/calculators/roth-ira/">Roth IRA Calculator</a>.</p>
      `,
    },
    zh: {
      title: "存够多少钱可以退休？退休年龄、通胀缺口与4%提领率完整指南",
      h1: "多少岁能安心退休？结合基础养老金、通胀率与安全提领率算出真实缺口",
      badge: "退休规划指南 · 年龄与资产池",
      readTime: "阅读约 6 分钟",
      description: "按不同退休年龄梳理还有多少年可储蓄，把基础养老金等收入从退休后的生活费中扣除，再用通胀假设和3.5%至4%的提取率倒推所需资产。跟着算例查看预计储蓄与目标之间的缺口，随后可打开配套工具，代入自己的年龄、月开支和投入安排重新测算。",
      answerBox: {
        summary: "决定你何时能够退休的核心公式为：所需个人养老资产池 =（通胀调整后的退休年支出 − 基础养老金/年金年收入）÷ 安全提领率（3.5%–4.0%）。若退休后每月需花 12,000 元，其中社保养老金覆盖 4,500 元，个人投资组合只需补足每月 7,500 元（年 9 万元），按 4% 法则准备 225 万元即可达标。",
        sourceLabel: "中国投资者网养老投资专栏",
        sourceUrl: "https://www.investor.org.cn/",
      },
      takeaways: [
        "先扣养老金再算缺口：不要直接把全部生活费乘以 25 倍，先减去退休后确定的社保养老金、企业年金或租金净现金流。",
        "提前退休需下调提领率：60–65 岁常规退休可参考 4.0% 提领率（年缺口 25 倍）；40–50 岁提前退休建议按 3.5%（年缺口 28.6 倍）留足安全垫。",
        "通胀会放大远期账单：按每年 2.5% 温和通胀计算，今天的每月 8,000 元购买力在 20 年后约等于每月 13,109 元。",
      ],
      bodyHtml: `
        <h2>一、不同月支出与基础养老金组合下，个人还需存够多少退休金？</h2>
        <p>规划退休资金最常见的误区，是忽略社保基础养老金的兜底作用导致目标过高而焦虑，或是忽略通胀与长寿周期导致准备不足。科学做法是只针对“每月理想开支减去基础养老金后的净缺口”配置稳健投资组合。下表展示了四组典型家庭退休预算在扣除预期养老金后，分别按 4.0% 标准法则与 3.5% 保守提领率所需的个人金融资产规模；需要结合当前年龄与通胀率精确测算时，请使用 <a href="/zh/calculators/retirement/">退休养老金目标与退休年龄储蓄缺口计算器</a>。</p>

        <div class="table-shell" style="margin:16px 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>退休目标月开支</th>
                <th>预计社保/年金月收入</th>
                <th>每月需投资补足缺口</th>
                <th>4.0% 法则所需本金 (25倍)</th>
                <th>3.5% 保守所需本金 (28.6倍)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>¥8,000/月（9.6万/年）</td><td>¥3,500/月</td><td>¥4,500/月（5.4万/年）</td><td>¥1,350,000</td><td>¥1,542,857</td></tr>
              <tr><td>¥12,000/月（14.4万/年）</td><td>¥4,500/月</td><td>¥7,500/月（9.0万/年）</td><td>¥2,250,000</td><td>¥2,571,429</td></tr>
              <tr><td>¥15,000/月（18.0万/年）</td><td>¥0（提前FIRE过渡期）</td><td>¥15,000/月（18.0万/年）</td><td>¥4,500,000</td><td>¥5,142,857</td></tr>
              <tr><td>¥20,000/月（24.0万/年）</td><td>¥6,000/月</td><td>¥14,000/月（16.8万/年）</td><td>¥4,200,000</td><td>¥4,800,000</td></tr>
            </tbody>
          </table>
        </div>

        <h2>二、为什么晚退 2–3 年能让退休资金缺口迅速归零？</h2>
        <p>当测算发现距离目标退休金还有一定缺口时，将目标退休年龄往后微调 2–3 年往往具有“三重杠杆效应”：第一，存量养老资产多享受 2–3 年复利增值；第二，收入高峰期多出 2–3 年新增储蓄与社保缴费年限；第三，需要靠纯本金支取的退休总年数同步缩短。您可在 <a href="/zh/calculators/fire-retirement/">FIRE财务自由与4%法则计算器</a> 中动态调整年储蓄额与提领率，找到最舒适的退休时间表。</p>
      `,
    },
  },
];
