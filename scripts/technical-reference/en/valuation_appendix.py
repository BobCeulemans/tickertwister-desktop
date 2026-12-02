"""Build 36 valuation reference. Dates, currencies and numerical units follow the saved report."""
from layout import start, head, para, call, table, end


def render():
    start(20, 'Valuation  /  1 of 7', 'First choose the earnings basis and the recipient of the projected cash flow. The business activity in the saved report determines both.')
    table(['Company classification', 'Starting Owner Earnings (OE)', 'DCF and growth cap¹'], [
        ('Operating business', 'Net income + D&amp;A − maintenance capex + signed working-capital cash effect.', 'Enterprise value. Discount floor. 10% / 12%.'),
        ('Credit Services', 'Same operating formula, 100%. Includes V, MA, PYPL and AXP when the industry is Credit Services.', 'Enterprise value. WACC subject to floor. 10% / 12%.'),
        ('Bank', '65% of the newest available annual net income. Retained 35% models capital needs.', 'Equity value. Cost of equity. 5% / 6%.'),
        ('Insurer or financial holding', '100% of net income for an insurer. A holding previously classified as a general financial business retains net income + D&amp;A − full |capex|.', 'Equity value. Cost of equity. 6% / 8%.'),
        ('Other financial business', 'Net income + D&amp;A − full |capex|. No working-capital component.', 'Enterprise value. WACC subject to floor. 10% / 12%.'),
    ], [.23,.47,.30], 9.2)
    para('¹ Strict / moderate maximum annual growth during the explicit ten years. Credit Services takes priority. The bank branch looks for “bank” in the industry within a financial or unspecified sector. Financial Conglomerates and Asset Management fall within the insurer/holding group for financial or unspecified sectors.')
    head('Reading an annual operating cash-flow proxy')
    para('D&amp;A is depreciation and amortization. The maintenance capex estimate is the smaller of |capital expenditure| and nonnegative D&amp;A. Working capital enters with the sign on the cash-flow statement. A negative amount reduces OE. Missing net income prevents an annual OE. Missing D&amp;A, investment or working capital can receive a disclosed zero assumption in the proxy. The original source cell stays empty. Negative D&amp;A prevents the operating proxy.')
    call('Two cases that call for interpretation', 'American Express also lends and holds regulatory capital. Its Credit Services classification keeps the operating formula. Unrealized portfolio gains or losses can affect insurer/holding income. A recorded portfolio or excess cash is not added separately in a direct-equity valuation.')
    end()

    start(21, 'Valuation  /  2 of 7', 'This decision applies only to the ordinary operating earnings basis, including Credit Services. It changes the projection starting point while preserving each reported fiscal year.')
    table(['Test in order', 'Outcome'], [
        ('1 · Can the latest year be evaluated?', 'Require finite positive net income, finite raw working-capital cash effect (WC) and finite OE for that year. Let T = −25% × latest net income. If raw WC ≥ T, or required inputs are absent, apply the ordinary starting rule below.'),
        ('2 · Replace the latest effect with a mean', 'When raw WC &lt; T, average the observed WC effects in the last three fiscal-year rows, including the latest. One to three observations can contribute. Adjusted OE = latest raw OE − latest raw WC + mean WC.'),
        ('3 · Check the cash-flow statement independently', 'For each year, direct FCF = operating cash flow (OCF) − |capital expenditure|. Both annual inputs must be present. The additional test requires mean WC &lt; T, latest direct FCF &gt; 0 and adjusted OE &lt; 60% × latest direct FCF.'),
        ('4 · Choose the starting value', 'Use mean direct FCF only if all three preceding tests pass and all three latest consecutive fiscal years have valid OCF/capex pairs, 330–400 days apart. Otherwise retain adjusted OE with the mean WC. An exact boundary at 60% or a mean WC equal to T retains this estimate.'),
    ], [.27,.73], 9.4)
    head('Ordinary starting rule when there is no WC adjustment')
    para('Outside banking, start with the latest annual OE. If the three latest full-year values are valid and consecutive (330–400 days between year ends), take their arithmetic mean when |latest − mean| exceeds 30% of |mean|. At exactly 30% the latest value stands. Banks use 65% of their newest valid annual net income.')
    call('One adjustment per projection', 'Once step 2 applies, the result bypasses the 30% total-OE averaging rule. A persistent outflow alone does not establish a one-off event. The model keeps its signed mean whenever the cash-flow evidence does not justify switching. A nonpositive final starting value cannot support a positive-cash-flow DCF.')
    para('For example, consider an industrial business with net income of 100, offsetting D&amp;A and maintenance capex, and WC of −40 in each of three years. Adjusted OE is 60. If direct FCF is 50, its 60% threshold is 30. The model keeps starting OE of 60 and the structural cash outflow. In the OE detail, the asterisk distinguishes the applied mean or direct FCF from the historical source entries.')
    end()

    start(22, 'Valuation  /  3 of 7', 'Visa Inc. (V), Credit Services. The table shows the last three September year ends in the 2 December 2026 snapshot. All amounts in the tables are USD billions unless indicated.')
    table(['Fiscal year', 'Net income', 'Signed WC', 'OCF', '|Capex|', 'Direct FCF'], [
        ('2024','19.743','−15.432','19.950','1.257','18.693'),('2025','20.058','−15.172','23.059','1.482','21.577'),('2026','23.504','−19.859','23.728','1.671','22.057'),
    ], [.18,.17,.17,.16,.15,.17], 9.8)
    head('Working-capital and independent cash-flow checks')
    para('In 2026, D&amp;A of 1.403 equals the maintenance-capex estimate, so raw OE is 23.504 − 19.859 = 3.645. The raw WC and its three-year mean (−16.821) are each below −5.876, i.e. −25% of 23.504. Substituting mean WC gives adjusted OE of 6.683.')
    para('Direct 2026 FCF is 22.057. The 60% threshold is 13.2342, above adjusted OE of 6.683. All three OCF/capex pairs are present. Their mean direct FCF is (18.693 + 21.577 + 22.057) / 3 = 20.775667, the starting cash flow for the projection.')
    table(['DCF check', 'Result'], [
        ('Ten-year growth / discount / perpetual growth', '10% / 8.442265812% / 2%'),
        ('Present value of years 1–10 + discounted terminal value','224.899 + 379.365 = 604.264 enterprise value'),
        ('Equity value / share count','(604.264 − 9.133 net debt) billion / 1,724,473,215'),
        ('Model value / recorded market price','USD 345.11 / USD 424.97 per share'),
    ], [.53,.47],9.5)
    para('At USD 424.97, the share traded 23.14% above the Strict model value of USD 345.11 and 15.67% above the Moderate value of USD 367.39. Both show a red Overvalued badge. The Moderate upper limit was USD 422.50, calculated before rounding. Build 34 gave USD 56.18 in Strict using the same snapshot.')
    head('Same sector, different data: Mastercard (MA)')
    para('On its separate 2 December snapshot, the WC adjustment was inactive. Mastercard had USD 13.526bn starting OE and a USD 661.42 share price. The price was 47.14% above the Strict model value of USD 449.51 and 25.70% above the Moderate value of USD 526.20. Both badges were red.')
    end()

    start(23, 'Valuation  /  4 of 7', 'Historical growth sets the forecast input. The discount rate and perpetual growth determine how much future cash flows contribute to present value.')
    head('Annualized growth from matching fiscal endpoints')
    para('CAGR = (ending / starting value) raised to (1 / elapsed years), minus 1. Both endpoints must be positive. Elapsed years are days divided by 365.25. For operating companies and Credit Services, form a mean of available OE, net-income and revenue growth on the same pair of year ends. If all three exist and OE growth is more than 10 percentage points outside the range between income and revenue growth, use net-income growth alone.')
    para('For banks, insurers, holdings and other financial businesses, try revenue CAGR, then net income, then OE. The automatic growth floor is −20%. In the sample reports, revenue growth of 20.58% gives BRK-A 6% strict or 8% moderate. KBC.BR at 8.04% gives 5% or 6%. The footnote shows both results and the active DCF input. Strict is the default. Personal growth takes precedence. Missing estimates stay blank.')
    head('Currency-based risk-free rate and country risk premium')
    para('Cost of equity Re = risk-free rate Rf + beta × country equity risk premium (ERP). Use one currency-matched ten-year benchmark, e.g. the Bund for EUR and a Treasury yield for USD. A recognized source, the correct currency and an observation aged 0–7 days at retrieval are required. The company country selects ERP from the offline Damodaran table (5 January 2026). Unmatched countries use 5%. The rate enters Re once.')
    para('Banks, insurers and holdings use Re directly. An available reported beta below 1.0 becomes 1.0 in the automatic calculation. A personal beta overrides that floor. A missing beta stays missing. The user can set a personal cost of equity. Credit Services and general financial businesses use their ordinary beta for WACC.')
    head('Weighted average cost of capital')
    para('WACC = E/(D+E) × Re + D/(D+E) × Rd × (1−tax). E is market capitalization aligned to the statement currency. D is nonnegative closing gross debt. For D = 0, WACC equals Re. Use period-aligned interest and tax for the 12 months ending on the balance date, including an annual statement at that date.')
    para('Rd = |interest| / D, bounded to [Rf, Rf + 10 percentage points]. Missing interest implies Rf + 1.5 points before bounding. Tax = tax expense / positive pretax income, otherwise use the country benchmark (unmapped country 25%). Bound tax to 0–35%. Ordinary DCF defaults to max(6%, currency Rf), or 6% if Rf is absent. Credit Services/general financial DCF uses at least that floor and a valid WACC, otherwise the floor.')
    end()

    start(24, 'Valuation  /  5 of 7', 'Check the currency, the number of shares represented by the listing and the balance-sheet date before comparing a model value with the quoted price.')
    head('Statement currency and listing currency')
    para('The projection, starting cash flow and net debt use the financial-statement currency. The separate cost-of-capital display can use the quote currency. With debt, a reporting-currency borrowing rate cannot be turned into a foreign borrowing rate using spot FX. The cash-flow-basis WACC is calculated separately for the DCF.')
    para('For a cross-currency price comparison, require a positive FX observation from quote to statement currency, between zero and seven days old, and a verified count of ordinary shares per quoted unit. Comparable price = quoted price × FX / ordinary shares per quoted unit. The reverse translation uses the reciprocal. A missing FX or share ratio can leave the model value visible while its market-price comparison is blank.')
    head('Which share count reaches the denominator?')
    para('Start from the stored valuation share basis or Yahoo’s positive outstanding shares. Where market cap and current price are both positive and use the same major quote unit, compare implied shares = market cap / price to reported shares. If |implied − reported| / reported exceeds 15%, round implied shares to whole class equivalents and mark with *. Exactly 15% keeps the reported count. Quote subunits require a verified market-cap unit before use.')
    para('Use the displayed dated snapshot for class comparisons such as BRK-A. Implied shares express the whole capitalization in units of that particular listing. Where the primary count is absent, identifiable year-end ordinary shares or issued shares less reported treasury shares can supply a fallback. The denominator must be a positive safe integer. Previously stored fiscal share counts are used only where their basis is known.')
    head('Net debt and capital weights answer different questions')
    para('Net debt = gross debt − cash and equivalents, from the stored valuation inputs or the latest complete annual/quarterly balance with both amounts on the same date. Enterprise DCF subtracts this once. Net cash gives negative net debt and increases equity value. Enter zero only for a verified zero balance. Banks, insurers and holdings discount equity flows directly. WACC uses gross debt for capital weights.')
    end()

    start(25, 'Valuation  /  6 of 7', 'Rates below are fractions. Cash-flow and debt inputs entered in millions are converted to units before division by the whole-share count.')
    table(['Calculation', 'Formula or condition'], [
        ('1 · Forecast ten annual cash flows', 'For t = 1…10, CF(t) = starting OE × (1 + g)^t. The first forecast is one growth period beyond the starting value.'),
        ('2 · Discount each cash flow', 'PV(t) = CF(t) / (1 + r)^t. Projection PV is the sum of ten discounted cash flows.'),
        ('3 · Add terminal value', 'TV at year 10 = CF(10) × (1 + g∞) / (r − g∞). Discount TV back ten years and add it to projection PV. Default g∞ is 2%.'),
        ('4 · Equity and per-share value', 'Enterprise route: subtract net debt from the total. Equity route: use the total directly. Divide the resulting equity value by shares. Terminal weight = discounted TV / total before the debt adjustment.'),
        ('Gordon Growth (dividends)', 'Take a positive annual dividend per share D0 in statement currency. D1 = D0 × (1 + g∞). Value per share = D1 / (r − g∞). Here shares scale the total equity value. The ten-year OE forecast and debt adjustment do not enter.'),
    ], [.29,.71], 9.5)
    head('Missing inputs and mathematical limits')
    para('Both models require positive whole shares, a finite discount rate above zero and at most 100%, −100% &lt; g∞ ≤ 10%, and r &gt; g∞. The enterprise rate also meets its currency floor. DCF requires positive starting OE and −100% &lt; g ≤ 200%. An enterprise valuation needs finite net debt. Gordon uses the reported dividend, translated when needed, or the latest fiscal DPS when no current dividend is supplied. An unavailable or nonpositive dividend blocks Gordon.')
    head('Valuation badge on the left, ticker at the far right')
    para('For a positive model value M and a comparable positive price P, P &gt; 1.15 × M shows Overvalued (red). P &lt; 0.85 × M shows Undervalued (green). The inclusive range from 0.85 × M to 1.15 × M shows Fairly valued (orange). With M = 100, prices of 85 and 115 are orange, 84.99 is green and 115.01 is red.')
    para('The percentage gap is (P / M − 1) × 100 for M &gt; 0. A positive price with a finite zero or negative model value shows red without a percentage gap. An absent model value, an error or a missing comparable positive price gives no badge. Safety margin = 1 − P/M for M &gt; 0. Upside = M/P − 1 for P &gt; 0.')
    end()

    start(26, 'Valuation  /  7 of 7', 'Keep the market snapshot, the model defaults and the user’s edits distinct when reproducing a saved result or comparing two devices.')
    table(['What the user changes', 'How the app calculates the result'], [
        ('Strict / moderate growth', 'Only the selected explicit growth assumption changes in this comparison. Both values use the same initial earnings, discount rate, terminal growth, net debt and shares.'),
        ('Bear / base / bull defaults', 'Starting cash flow changes by −15% / 0 / +15%. Annual growth changes by −5 / 0 / +5 percentage points. Enterprise discount rates change by +2 / 0 / −2 points, subject to the model floor. Direct-equity cases initially share one cost of equity. Each scenario can then be edited separately.'),
        ('Sensitivity table', 'Recalculate with growth offsets of −4, −2, 0, +2, +4 points and rate offsets of −2, −1, 0, +1, +2 points. Keep enterprise rates within the model floor and 100%. Direct-equity models use one rate column. Invalid cells have no value.'),
        ('Reverse DCF', 'Hold the other inputs constant and solve for growth at a positive target price. The model bisects the interval −99% to +200% up to 60 times. A target outside the attainable range or an invalid setup yields no implied growth.'),
    ], [.27,.73], 9.5)
    head('Stored assumptions and migrating older dossiers')
    para('The saved model tag identifies the former automatic assumptions. On opening a build 34 or provisional build 35 dossier, the app reconstructs the former starting value and updates a matching automatic main or scenario amount to version 6. A separate personal starting value survives. During older migrations the app also checks earlier sector defaults, share counts and discount settings.')
    para('For example, if an old automatic share input was 1,000 and the corrected count is 1,500, the automatic input migrates to 1,500. A personal 1,100 and a separately entered scenario 1,180 remain as entered. A value identical to the former default is recognized by that match. Reset defaults restores the current automatic model.')
    call('Reproducing a result for support', 'Record report time, fiscal dates, model tag, sector and currencies. Compare the source and effective earnings, shares, beta and rate. Compare main and scenario inputs separately before checking screen or print values. The outputs express assumptions, including how working capital and forecast growth will behave.')
    end()
