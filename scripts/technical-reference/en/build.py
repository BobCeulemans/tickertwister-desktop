from layout import *
import layout as doc
start(1,'')
rect(0,0,W,H,'#123C32')
rect(0,H-10,W,10,gold)
txt(L,H-60,'TICKERTWISTER  /  FINANCIAL RESEARCH STUDIO','SansB',10.5,'#E9CC91')
im=Image.open(REPO/'web/app-icon.png').convert('RGBA')
c.drawImage(ImageReader(im),L,H-174,77,77,mask='auto')
txt(L,H-230,'Tickertwister Desktop','Serif',36,'#FFFFFF')
txt(L,H-288,'Technical reference','Serif',42,'#F0CB85')
for idx,s in enumerate(['How a ticker becomes a report, and how to answer','developers’ questions about the results.']):
    txt(L,H-337-idx*24,s,'Sans',15,'#E2EDE4')
rule(L,H-393,R,'#547568')
txt(L,H-429,'REFERENCE RELEASE','SansB',9,'#DEBE7F')
txt(L,H-458,'v1.3.0  ·  build 39  ·  Apple Silicon','SansB',15,'#FFFFFF')
txt(L,H-483,'Valuation rules, data sources and troubleshooting for this release.','Sans',10.6,'#DCE8DE')
for i,(name,pgno) in enumerate([('From ticker to report',4),('KBC.BR beta and valuation',12),('An incomplete Yahoo response',13),('Answering support emails',17)]):
    yy=H-550-i*35
    txt(L,yy,name,'Sans',12.3,'#FFFFFF');right(R,yy,f'{pgno:02}  ›','SansB',11,'#E9CC91')
    rule(L,yy-9,R,'#426B5C');jump(L,yy-8,CW,21,pgno)
txt(L,43,'English support reference  ·  8 December 2026','Sans',9,'#DCE8DE')
end()

start(2,'Contents','Start with the user’s question. Select a topic below or open the bookmarks in your PDF reader.')
for i in range(3,N+1):
    yy=doc.y
    txt(L,yy-13,f'{i:02}','SansB',10,green)
    txt(L+32,yy-13,pages[i-1][0],'SansB',10.4)
    right(R,yy-13,pages[i-1][1],size=8.65,color=muted)
    rule(L,yy-16.5,R);jump(L,yy-16.5,CW,16.5,i);doc.y-=15.9
head('How to read the evidence')
para('Footers link to the public repository. Use the source ZIP supplied with this build to match its exact implementation. Pages 20–30 cover valuation. Pages 31–32 explain the research workflow and financial ratios.')
end([gl('Release source','README.md'),gl('Financial methods','docs/ANALYSIS.md')])

start(3,'01  /  Runtime','Three languages share the work on the same Mac, from the native window to the financial data and valuation.')
table(['Layer','Components in v1.3.0','Responsibilities'],[
('macOS · Swift','AppKit, WebKit and PDFKit. Sources/main.swift and CompanyTools.swift.','Window, menus, file pickers, request validation, launching the analysis helper, Keychain access, chart and AI requests, and the print dialog.'),
('Interface · JavaScript','React and React DOM 19.2.6, JSX and .mjs files in web/. WKWebView loads the bundled interface.','Ticker input, lists, research files, personal score weights, discounted cash flow (DCF), Gordon Growth, comparisons, display and report layout.'),
('Financial engine · Python','CPython 3.14.10, yfinance 1.8.0, pandas 3.1.0, NumPy 2.5.4 and curl_cffi 0.17.0.','Retrieves financial data, aligns statements by date, evaluates 44 criteria, and returns ratios and source information as JSON.'),
('Build tools','Node.js ≥22, esbuild 0.28.2, PyInstaller 6.22.3 and the Swift compiler.','esbuild bundles React. PyInstaller packages Python. The release contains the web assets and the YahooEngine executable.')
],[.19,.36,.45])
head('Where does Java fit?')
para('The interface uses <b>JavaScript</b>. The installed app runs without a Java Virtual Machine, a separate Node server or a user-installed copy of Python. Java entries in an Apple Transporter log belong to Apple’s upload tool. The bundled Python process performs the financial analysis.')
call('WHERE TO START','If the app fails before a window appears, check the Mac app and its installation package. If the window opens with gaps in the financial tables, check the inputs returned to Python. A price chart has its own Swift implementation.')
head('One analysis from start to finish')
top=doc.y
for k,(name,line2) in enumerate([('React','select ticker'),('Swift','launch helper'),('Python','query Yahoo'),('React','value the company')]):
    x=L+k*(CW/4)
    rect(x,top-40,CW/4-13,40,'#E4EEE7')
    txt(x+7,top-15,name,'SansB',10.5,green);txt(x+7,top-29,line2,'Sans',9)
    if k<3:txt(x+CW/4-11,top-24,'›','SansB',14,green)
doc.y-=53
end([gl('Native app','Sources/main.swift'),gl('Web package','package.json'),gl('Python versions','requirements-engine.txt'),gl('Build script','scripts/build.sh')])

start(4,'02  /  Call sequence','The same analysis function handles a single ticker and each symbol in a list.')
table(['Step','What happens'],[
('1  Input','The interface trims whitespace, converts the ticker to uppercase and validates its format. The first character must be a letter, a digit or ^. Subsequent characters may also include a period, a hyphen or =. The limit is 20 characters. Examples include KBC.BR, BRK-A and ^TNX. The compact input clears after a successful lookup. A failed symbol stays available for correction.'),
('2  Message bridge','loadAnalysis() shares a single in-flight request for identical tickers. nativeCall() passes the analyse action, ticker and request ID to Swift. The ID returns the eventual response to the request that originated in the window.'),
('3  Execution','Swift checks the local main frame and the symbol. It launches a YahooEngine process with the ticker as its argument and provides the path to the local yfinance cache. Up to two helper processes can run at once.'),
('4  Python','MarketData opens the ticker. FinAnalysis computes the original score. convert() assembles the report. The engine then adds quarterly data, currencies, valuation inputs and the applicable ten-year yield.'),
('5  Return to the app','The helper writes one JSON result to standard output. Swift reads it and returns it to React. The interface displays the source data and calculates the selected valuation and personal score locally.')
],[.205,.795])
head('Lists, cancellation and timeouts')
para('A ticker list accepts whitespace, commas and semicolons as separators. The app removes duplicate symbols, retains their order and processes them one at a time. A stop request takes effect after the current ticker. Each failed ticker has its own result, so the user can retry just the failed symbols.')
para('Swift terminates a helper still running after 150 seconds. The interface allows up to 165 seconds for an analysis. Swift expects a JSON result smaller than 5,000,000 bytes. The released app discards the helper’s standard error output. A generic error message alone cannot establish which HTTP status Yahoo returned.')
head('Reading an analysis')
para('Refresh the open company in Analysis. At the top of the green panel, the valuation badge sits immediately to the left of the ticker. The ticker is at the far right (p. 25). Price history and the company description sit between the four indicators and the initially expanded valuation panel. Open Sources and assumptions below the panel to inspect the valuation inputs and calculation formulas. Expand section 05, Score criteria, for the quality score explanation above the criteria.')
end([gl('Input','web/data.mjs'),gl('Batch processing','web/tickerBatch.mjs'),gl('Message bridge','web/native.mjs'),gl('Process management','Sources/main.swift')])

start(5,'03  /  Yahoo Finance','These are the library calls made by Desktop build 39. One call can issue several HTTP requests or reuse data already available to the library.')
table(['Trigger','Call or source','What comes back and how it is used'],[
('Start of each new analysis','yf.Ticker(symbol), followed by get_info()','Company profile and quote fields. yfinance combines company statistics, profile and quote information. Optional fields may require another request.'),
('Next, in sequence','get_income_stmt(), get_balance_sheet(), get_cashflow()','Each uses freq="yearly" and pretty=False. Rows contain line items, columns contain actual fiscal year ends. If one statement is missing, the others can still be used.'),
('Dividend calculations','get_dividends() for the score when needed. The fiscal table can reuse the daily series.','The score uses completed calendar years. The annual table adds individual payments in each fiscal year. The fiscal table requests history() only when daily data do not cover the full fiscal range.'),
('Quarterly statements','The same three statement methods, with freq="quarterly" and pretty=False.','Three requests run in parallel. Comparable quarters feed the display. Actual fiscal quarter ends also feed the WACC calculation.'),
('When applicable','Yahoo FX history and a benchmark yield for the relevant currency.','Used to convert amounts and set the discount rate. Yield sources include central banks, the US Treasury and FRED. See p. 8.'),
('Opening the price chart','Swift’s URLSession requests a Yahoo price series for the selected period.','A separate request runs outside the Python analysis. Changing the chart period triggers another request.')
],[.205,.34,.455],9.15)
call('WHY CAN YAHOO RETURN ONLY PART OF A REPORT?','Price history, company profiles and financial statements are separate data products. Yahoo may return one series while another request yields no data or is refused. Coverage can vary by field, library version and time. Yahoo controls access and publication timing.')
head('How does a Yahoo response reach the app?')
para('get_info() combines fields from financialData, defaultKeyStatistics, assetProfile and summaryDetail into one dictionary. The statement methods turn time series into pandas tables indexed by line item and period end. The app then validates the individual values.')
end([gl('MarketData','engine/market_data.py'),gl('Conversion','engine/engine.py'),gl('Quarters','engine/period_data.py'),gl('Price chart','Sources/CompanyTools.swift')])

start(6,'04  /  Data contract','The Python report uses the yahoo39-v1 schema. Numeric fields reach the interface only when they contain valid, finite numbers.')
table(['Source field','Report field and meaning'],[
('beta · sharesOutstanding', 'Yahoo supplies beta and reportedShares. valuationShares is the DCF count (see p. 10).'),
('financialCurrency · currency','currency is the reporting currency. quoteCurrency is the currency of the listed security. Check both for an American depositary receipt (ADR) or foreign listing.'),
('currentPrice · regularMarketPrice','quote.price defaults to currentPrice. A usable regularMarketTime supplies the quote timestamp. Otherwise the report uses its retrieval time.'),
('TotalRevenue · NetIncome · DilutedEPS','years[].revenue, income and eps. The engine matches values by statement and fiscal year end. EPS here is reported diluted earnings per share.'),
('OperatingCashFlow · CapitalExpenditure','years[].cfo and capex. The annual table shows capital expenditure as a positive outflow. FCF = CFO − capex. FCFE = FCF + net borrowing when both are known.'),
('Ordinary shares on the balance sheet','If the profile share count is unavailable, the valuation can use OrdinarySharesNumber, or issued shares less treasury shares when both figures are usable. This field counts individual shares.'),
('score · years · quarters · warnings','score carries points, attainable maxima, coverage and criteria. years and quarters contain dated rows. warnings and periodWarnings help explain a partial report.')
],[.38,.62],9.2)
head('Selected fields from the KBC measurement')
code(['{ "symbol": "KBC.BR", "currency": "EUR", "quoteCurrency": "EUR",','  "beta": 0.684, "latestEnd": "2025-12-31" }'])
para('JSON uses a decimal point for 0.684. The Dutch interface displays the same value as 0,684. Monetary amounts in the report generally use individual currency units. A table headed “million EUR” applies the scale for display.')
para('originalTables retains the original statements and originalHistories holds the criterion histories. waccAccounts carries interest and tax items aligned to the balance sheet date. valuationData records net debt and its date. riskFreeRates holds dated yields by currency.')
end([gl('Field names and units','engine/engine.py'),gl('Valuation inputs','engine/valuation_data.py'),gl('Source aliases','engine/tickertwister.py')])

start(7,'05  /  Timing and coverage','The quote date, reporting period, fiscal year end and retrieval time each answer a different question.')
head('Aligning annual figures by fiscal year end')
para('Enterprise value is reduced by net debt and positive minority interests. Net debt = gross debt less cash and reported short-term investments at the same balance date. A net cash position adds value. WACC always weights gross debt.')
para('The adapter excludes ambiguous rows or columns when an item name or date appears more than once within a statement. It recognizes known alternative field names in the appropriate statement. A missing amount stays blank. Ratios that require a positive denominator also stay blank when the denominator is zero or negative.')
head('Quarters and trailing twelve months')
para('The quarterly comparison examines the eight most recent reported income statement dates and requires revenue. A period end must fall within seven days of a calendar quarter end to receive a comparison label. A company with a non-calendar fiscal year may therefore have more data available for WACC than quarters shown in the comparison.')
para('For WACC, the engine follows the actual balance sheet date. Four consecutive income statement quarters must be 75 to 105 days apart, with the last quarter ending on that date. A completed fiscal year ending on the same date also covers the twelve-month window. When interest or tax is missing, check that the balance sheet and income statement dates align.')
table(['Three uses of dividends','Source and period'],[
('Dividend score','Cash dividends paid in the cash flow statement and, when available, the per-share trend over four completed calendar years.'),
('Historical dividends per share','Payments with ex-dividend dates after the previous fiscal year end and through the current year end. The table requires matching currencies, valid amounts and history extending to within seven days of both boundaries.'),
('Gordon Growth starting dividend','The recent trailingAnnualDividendRate in the profile, subject to the currency check. The most recent fiscal dividend per share may be available when the profile amount is missing.')
],[.36,.64],9.1)
end([gl('Reporting periods','engine/period_data.py'),gl('Dividend score','engine/tickertwister.py'),gl('Fiscal dividend table','engine/engine.py')])

start(8,'06  /  Comparability','A company can report in one currency while its shares or depositary receipts trade in another.')
head('Comparing model value with market price')
para('The model uses the financial statements’ reporting currency. To compare with the market price, the app checks the quote currency and the security’s share basis. When currencies differ, the engine may request five days of history for a Yahoo currency pair. It also accounts for prices quoted in minor units, such as pence.')
para('One depositary receipt can represent several ordinary shares. The release explicitly recognizes a 1-to-1 ratio for SONY. If the app cannot establish the ratio, both the model value and market price may still appear while the margin of safety remains blank.')
table(['Cash flow currency','Ten-year benchmark used by the app'],[
('USD', 'The US Treasury annual CSV supplies the 10Y rate. Before noon in New York the previous weekday’s close is current. FRED DGS10 is consulted if Treasury is late or stale. Yahoo ^TNX is a fallback.'),
('EUR · GBP · CHF','German Bund via the Bundesbank, UK gilt via the Bank of England and Swiss Confederation bond via the Swiss National Bank.'),
('JPY · CAD','Japanese government bond yield via Japan’s Ministry of Finance and the Canadian government bond benchmark via the Bank of Canada.'),
('SEK · NOK · DKK', 'Each currency uses its own ten-year series via Sveriges Riksbank. Automatic CAPM requires a valid matching benchmark.')
],[.29,.71])
head('Which balance sheet supplies net debt?')
para('Enterprise value is reduced by net debt and positive minority interests. Net debt = gross debt less cash and reported short-term investments at the same balance date. A net cash position adds value. WACC always weights gross debt.')
head('What does the cache retain?')
para('The app can reuse a recent yield check for about 15 minutes. A stored observation may still be available during a source outage. The model checks the currency and accepts an observation dated between the analysis date and seven days earlier. An archived report retains its own reference date. The on-disk yfinance cache also serves library metadata. Use the report timestamp and coverage to judge freshness and completeness.')
end([gl('Currencies','engine/currency_data.py'),gl('Yields by currency','engine/sovereign_rates.py'),gl('Validity checks','web/riskFree.mjs'),gl('Price and ADR basis','web/currency.mjs')])

start(9,'07  /  Reproducing the score','Python calculates the original research score. Users can then apply their own weights in the interface.')
head('How a rule contributes to the score')
para('FinAnalysis applies the original rules to financial statements aligned by fiscal year-end. A criterion can award fixed points, points for a trend, or partial credit. If data are missing or a calculation is invalid, the engine removes both the points and the maximum for the failed rule. The total points available can therefore vary by company.')
code(['score = 100 × points earned / maximum points available','coverage = number of available criteria / 44'])
para('In the snapshot on p. 12, KBC.BR earned 19.5 out of 57.5 available points. This gives 33.913… out of 100, displayed as 34/100. Coverage was 17/39. Two companies may have the same score even when there is sufficient evidence to assess a different set of criteria for each.')
head('Three calculations to check by hand')
table(['Item','Calculation','Data requirements'],[
('Quick ratio','(Cash + short-term investments + receivables) / current liabilities.','A missing numerator component or a non-positive denominator leaves the ratio unavailable.'),
('Cash conversion cycle','Days inventory outstanding + days sales outstanding − days payable outstanding. Components use revenue or cost of revenue and a 365-day year.','Inventory may be immaterial or absent from a financial institution’s statements.'),
('Historical FCF growth','CAGR from positive starting and ending values. Years = elapsed days / 365.25. This rule awards full credit at 20% or higher and half credit for positive growth below 20%.','The rule needs two valid dated observations with positive values. Standard CAGR is undefined here with a negative starting value.')
],[.20,.47,.33],9)
head('Original and personal scores')
para('Each criterion starts with a multiplier of 1. Users can set a personal multiplier from 0 to 100 and override a criterion that was available, had positive weight and earned less than full credit. When investigating a discrepancy, ask for the original score, the personal score and coverage. Page 18 lists all 44 rules.')
end([gl('Scoring rules','engine/analysis_rules.py'),gl('Rule execution','engine/tickertwister.py'),gl('Personal weights','web/weights.mjs')])
start(10,'08  /  On-screen valuation','Python supplies the financial inputs. The interactive on-screen valuation is calculated in web/valuation.mjs.')
table(['Yahoo activity', 'Starting earnings and growth limits'],[
('Banks', 'Within Financial Services, an industry containing “Bank” uses 65% of the latest fiscal net income. Strict / moderate growth caps are 5% / 6%. The retained 35% models regulatory capital.'),
('Insurers and financial holdings', '100% of the sector basis. This group includes Insurance, Financial Conglomerates and Asset Management. Insurers use net income. A holding previously valued as a general financial business uses net income + depreciation − capex. Growth caps are 6% / 8%.'),
('Credit Services', '100% of operating Owner Earnings (OE), as for a nonfinancial business. Strict / moderate growth caps are 10% / 12%. Examples include V, MA, PYPL and AXP when classified as Credit Services.'),
('Other businesses', 'Other financial businesses use net income + depreciation − total capex. Operating businesses use the OE formula below. Growth caps are 10% / 12%.'),
],[0.29, 0.71],9.2)
head('Operating Owner Earnings and growth')
para('Annual OE = net income + depreciation and amortization − min(|capex|, depreciation and amortization) + the signed working-capital cash effect. For operating businesses and Credit Services, an extreme outflow triggers the starting-value calculation on pp. 21–22. Otherwise the three-year earnings rule still applies outside banking when the latest earnings proxy differs from the three-year mean by more than 30%.')
para('Credit Services blends available OE, net-income and revenue growth over matching fiscal endpoints. If OE growth lies more than 10 percentage points outside the range of the other two, use net-income growth. Growth has a −20% floor. AXP also lends and holds regulatory capital. Review its assumptions individually.')
head('Share count and investment portfolios')
para('If market cap / share price in comparable units differs from reported shares by more than 15%, the model rounds the implied share count to whole class equivalents and marks it with *. At exactly 15%, reported shares stand.')
para('Insurer and holding profits may include unrealized gains or losses (GAAP ASU 2016-01). Excess cash or equity portfolios are not added separately. A user can enter operating earnings as a personal starting value.')
end()
start(11,'09  /  Discount rate','Check which sector model is in use. An industrial company can show a DCF valuation even when Yahoo has supplied no beta.')
head('Currency, domicile and beta')
para('Re = Rf + model beta × country ERP. Cash-flow currency selects the ten-year benchmark. Every EUR cash flow uses the German Bund. A separate calculation in a different quote currency uses its corresponding yield. Company domicile from the Yahoo profile selects the total equity risk premium. Country risk is already included.')
para('The bundled damodaran_erp_2026.json is dated 5 January 2026. It gives Belgium 5.01%, the United States 4.46% and Germany 4.23%. An unmatched country uses the disclosed 5.00% fallback. The offline table expresses premiums in percentage points.')
para('Banks, insurers and financial holdings use max(Yahoo beta, 1.0). A personal beta takes precedence, including below 1.0. Without either beta the automatic CAPM is unavailable. A personal discount rate is a separate assumption.')
head('Projection and capital costs')
para('Buffett / Munger · The default uses strict growth, year-end discounting and 0% buybacks. The enterprise rate is the higher of 6% and the ten-year government yield in the cash-flow currency. Banks, insurers and financial holdings use their cost of equity (Re). CFA / Academic · Enterprise valuations use WACC, falling back to Re. Direct-equity valuations use Re. No 6% floor applies. Annual flows are discounted at mid-year by default. Terminal value is discounted from the end of year ten.')
head('Gordon Growth and price comparisons')
para('Gordon Growth value per share = current annual dividend per share × (1 + perpetual growth) / (r − perpetual growth). The app requires a positive dividend, a positive discount rate above perpetual growth and a valid share count. A narrow gap between r and growth makes the result particularly sensitive to rounding and assumptions.')
para('With comparable currencies and share bases, margin of safety = 1 − market price/model value. Upside potential = model value/market price − 1. The two percentages use different denominators.')
para('<b>Abbreviations.</b> Rf = risk-free rate. Re = cost of equity. Rd = cost of debt. WACC = weighted average cost of capital. DCF = discounted cash flow. TTM = trailing twelve months.')
end([gl('Valuation','web/valuation.mjs'),gl('WACC inputs','web/waccAccounts.mjs'),gl('Tax references','web/statutoryTax.mjs')])

start(12,'10  /  Recorded case study','Recorded on 30 November 2026 at approximately 04:29 CET using public Desktop build 31. The figures in this table belong to that snapshot.')
table(['Ticker','Yahoo beta','Re','DCF per share','Coverage'],[
('AXP','1.077','10.321%','USD 351.34','21/39'),('KBC.BR','0.684','6.710%','EUR 316.82','17/39'),('BRK-A','0.571','7.791%','USD 4,568,022.43','20/39')
],[.15,.17,.17,.32,.19],10)
head('Tracing the KBC result')
para('<b>1. Source.</b> The report identifies the sector as Financial Services and the industry as Banks – Diversified. Both the financial statements and the quote were in EUR. The engine read 0.684 from the profile’s beta field. The figure came from Yahoo. Tickertwister did not choose a market index or estimate beta by regression.')
para('<b>2. Dates.</b> The latest fiscal year ended on 31 December 2025. The EUR 111.15 quote in this report was dated 27 November 2026. The 3.29% German ten-year yield also came from 27 November. The analysis ran on 30 November.')
para('<b>3. Comparison.</b> Build 31 gave 3.29% + 0.684 × 5% = 6.710%. On the same dated Bund and source beta, v1.1.1 gives this Belgian bank 3.29% + 1.0 × 5.01% = <b>8.30%</b>. A personal beta of 0.684 yields 6.71684%.')
para('<b>4. Investigating a discrepancy.</b> Compare the date, beta, yield, starting earnings, growth, perpetual growth and share basis. The Desktop snapshots used 670,552,018 shares for AXP and 480,476 for BRK-A. Using a balance-sheet figure or a different share class can change the result per share.')
call('MOBILE BUILD 7 COMPARISON','In a separate single-ticker test on a physical iPad mini, Mobile build 7 requested KBC.BR. Yahoo returned HTTP 429 for the session token and HTTP 401 (Invalid Crumb) for the profile. All six annual and quarterly statement requests succeeded. This accounts for the missing input in that test. Yahoo’s precise reason for treating the two clients differently remains unknown.')
end([gl('Beta source field','engine/engine.py'),gl('CAPM calculation','web/valuation.mjs')])
start(13,'11  /  Diagnosing data retrieval','A missing field, a rejected request and a report that fails to open are different symptoms. Start with the exact message and the action that produced it.')
table(['What do you see?','What does it tell you?','What should you check?'],[
('Price visible, beta blank','The chart and the company profile use separate data requests. A valid profile response can also omit a numeric beta.','Are other profile fields populated? Is this a fresh analysis or a saved report? Was an HTTP status actually recorded?'),
('401 / Invalid Crumb in a technical log','The service rejected the session for this specific profile request. A crumb is a temporary token the library uses with its session data.','Record the service, request stage and time. Yahoo uses its own session. Record AI provider and API-key issues separately.'),
('429 on a request','The service is limiting requests. The public quote page may still be accessible at the same time.','Pause and respect any stated waiting period. Record whether this was one ticker or a list. The app cannot establish Yahoo’s individual reason.'),
('Annual statements missing','NO_ANNUAL_DATA can occur when the profile exists but there are no usable annual columns. Entirely empty source results usually lead to YAHOO_UNAVAILABLE.','Check the ticker, exchange suffix and security type. A fund or a recent listing may have limited annual data.'),
('PRICE_UNAVAILABLE','The separate chart request returned no usable series. A timeout, unexpected response format or empty series can all produce this message.','Record the requested range. Compare the quote timestamp in the report with the dates shown in the chart.'),
('ENGINE_BUSY or ENGINE_UNAVAILABLE','The native app already has two engines running, or it could not launch the bundled helper.','Record the build, installation channel and operations in progress. For launch issues, check the package on p. 16.')
],[.255,.385,.36],9.1)
para('HTTP 200 establishes that the request succeeded at the HTTP level. Check that the response contains the expected table, date and field. The Desktop interface also groups several failures under a single message, so a generic error cannot establish a specific Yahoo status or a change in access rights.')
para('The stale flag refers to the age of the annual financial statements. It is set when the latest available fiscal year-end is more than 550 days old. A freshly retrieved report can therefore carry the flag.')
end([gl('Per-request errors','engine/market_data.py'),gl('Engine error handling','engine/engine.py'),('HTTP 429 · RFC 6585','https://www.rfc-editor.org/rfc/rfc6585#section-4')])
start(14,'12  /  Data on the Mac','A saved analysis, the research dossier and an encrypted transfer file each serve a different purpose.')
table(['Storage form','Contents and behavior'],[
('Standalone .tickertwister file','A readable JSON snapshot containing the format version, report, save date and settings. Reopening uses the saved figures. Opening the price chart can request price history. Ticker letters are rendered locally.'),
('Research dossier','The local company list, notes, investment thesis and saved analyses. The app supports up to 30 entries and can compare up to four companies. Users can remove or restore multiple items before saving once.'),
('Local profile','The app stores profiles and dossiers under the Application Support directory assigned by macOS. Protected profiles use AES-256-GCM. A key derived from the password using 600,000 PBKDF2-HMAC-SHA256 rounds protects a random encryption key. The profile index includes readable identifying metadata.'),
('.ttdossier transfer','Selected research and optional AI archive items, protected by a separate export password of at least 12 characters. The transfer uses authenticated encryption. Personal API keys are excluded.'),
('AI archive','Completed responses have their own files in the profile or local storage. Removing a company from the dossier leaves its separately archived AI analysis available.')
],[.27,.73],9.4)
head('Opening and refreshing saved companies')
para('Drag the divider beside the sidebar to change its width. Click the My companies heading to expand or collapse the list. Record strengths, weaknesses, opportunities and threats in the SWOT fields. Schedule a review and save the dossier to follow up on the reminder. The AI archive shows the newest analysis first. Search for a familiar title or ticker to retrieve earlier responses.')
head('What can support recover?')
para('A save writes the dossier atomically. Revision checks protect simultaneous edits in two windows. On conflict, the user’s typed text stays in the window. An entirely failed refresh leaves the dossier clean. Use an encrypted export to transfer it to another Mac.')
para('Ask which profile and file type the user opened. To compare two Macs, the data source, date and assumptions from a redacted snapshot are usually sufficient. The user can keep their profile directory and Keychain contents private.')
end([gl('Profile storage','Sources/ProfileStore.swift'),gl('Dossier transfer','Sources/DossierTransfer.swift'),gl('Report format','web/saved.mjs')])
start(15,'13  /  Optional features','The user explicitly starts any paid AI request. A standard financial analysis runs independently.')
table(['Action', 'Data and destination'],[
('Choose an AI provider', 'OpenAI is the default for existing profiles. Select OpenAI, Google Gemini or Anthropic Claude and a supported model. The provider selector and its key controls are grouped in Preferences. Each provider uses its own key. Keyboard focus remains visible, and clicking a control no longer leaves a yellow outline. A protected profile can store keys separately in the macOS Keychain.'),
('Confirm an analysis', 'For one to four companies, preview the selected provider/model and the exact financial input. The Mac sends scores, criteria, ratios and history directly to the chosen provider over HTTPS. Personal notes and valuation targets stay outside the request.'),
('Request adapters', 'OpenAI uses Responses with store=false. Gemini uses generateContent and Claude uses Messages. Each adapter requests structured JSON. The app checks that all seven named sections contain text before accepting an answer.'),
('Archive and translate', 'The archive records the provider, model, input, language and answer. To translate an existing answer, review the destination and confirm a separate paid request. The preview includes its seven sections, target language and, for new reports, each ticker, status code and SWOT. The translation is linked to the original.'),
('Company details', 'Apple Translation handles company descriptions on supported macOS 15+ devices and may download a language pack. Company identifiers use local ticker letters. Opening Apple Stocks is a separate user action.'),
('Print and export','The compact company report includes both valuations with separate flags, historical charts, personal SWOT, notes, conclusion and research status. New AI responses are selected by default.'),
],[0.25, 0.75],9.2)
para('New responses add a status and SWOT for each company to the seven narrative sections. Older archive entries keep their original content. Personal notes, SWOT, conclusions and dossier status stay on the Mac.')
call('IF AN AI REQUEST FAILS', 'Record the provider, model and message. A rejected credential, unavailable model, exhausted account credit or temporary rate limit require different action. A timeout does not automatically retry a paid request. Keep keys out of support mail.')
end([gl('AI inputs and consent','web/aic.mjs'),gl('Native AI client','Sources/main.swift'),gl('Apple Translation','Sources/CompanyTools.swift')])

start(16,'14  /  Releases and performance','Ask for the build number and installation channel when comparing results or response times.')
table(['Build','What changed'],[
('31 / 32 · v1.1.0','31 was the notarized GitHub distribution. 32 was packaged for Apple’s store channel. They shared the financial engine and pinned Python libraries.'),
('33–34 · v1.1.1','Currency-matched yields and ERP, multi-class shares, sector-specific cash flows, concurrent saves, local ticker letters and three AI providers.'),
('35','Added the working-capital / cash-flow cross-check, valuation badge and revised research dossier, AI settings and navigation.'),
('36 / 37','My companies collapses in the sidebar. The report explains historical, capped and active growth. The engine reads the current Treasury annual table and reuses dividend history with complete fiscal coverage. Build 37 adds the two lenses, REITs, 44 weighted criteria and the single report.')],[.26,.74],9.5)
head('Visa from click to visible model value')
para('On 2 December 2026 a macOS test used the packaged engines, the same interface and a fresh data cache for each run. The two build 35 requests took 9.05 and 9.39 seconds. The revised engine took 20.96 seconds on first launch and 3.78 seconds on the second run. The first launch included local macOS checks. These are individual observations.')
para('The official 1 December Treasury 10Y rate was 5.060%. Reading the annual file took 0.41 seconds. A second lookup reused the cached rate. The former engine selected Yahoo ^TNX at 5.054%. With the same company inputs, the strict Visa value moved from USD 345.11 to USD 344.74 per share.')
end([gl('Benchmark retrieval','engine/valuation_data.py'),gl('Fiscal dividends','engine/engine.py'),gl('Direct distribution','docs/NOTARIZATION.md')])
start(17,'15  /  Support practice','Ask for the smallest action that reproduces the problem, preferably with a single ticker.')
head('What to ask for')
para('Record the app version and build number, macOS version, installation channel, ticker including its exchange suffix, local time and time zone. Identify the action that led to the issue: starting a new analysis, refreshing, opening a saved report or chart, or requesting AI. Ask for the exact message and criterion coverage displayed.')
para('For valuation questions, also check the sector model, quote and reporting currencies, beta and its source, the dated benchmark yield, share count and any personal inputs. A cropped view of “Sources and assumptions” is usually enough. Keep private notes and credentials out of support email.')
table(['Question from a user','Suggested reply and first check'],[
('“Why did the Visa value change?”', 'On the same 2 December 2026 snapshot, build 34 gave USD 56.18 per share and build 35 USD 345.11. The starting cash flow changed from USD 3.645bn to USD 20.776bn. Page 22 traces the source entries, the 60% comparison and the resulting ten-year valuation.'),
('“KBC has a price. Why is the model value blank?”','The chart can work with an incomplete company profile. Check beta and the correct ten-year yield, then starting earnings and share count. Identify Yahoo inputs and personal assumptions. See pp. 11–13.'),
('“My score changed after refreshing.”','Compare latestEnd, fetchedAt, coverage and personal weights. A new fiscal year, a revised figure, a missing criterion or a change in weighting can affect both points earned and the available maximum. See pp. 7 and 9.'),
('“It’s taking ten seconds. Has the app frozen?”','Identify what is running: one analysis, a ticker list, a chart or AI. Record a time for that particular build and ticker. The previous FRED timeout explains one observation. See pp. 4 and 16.'),
('“Why do current and saved figures differ?”','Check the retrieval date first. A saved report retains the data and assumptions at that time. A fresh analysis may receive new figures, share counts or interest rates. See pp. 6–8 and 14.'),
('“My API key works. Why is Yahoo failing?”','The user’s selected AI provider and Yahoo use separate credentials. Ask what action failed and check the source label. See pp. 13 and 15.')
],[.33,.67],9.4)
end([('English support','https://support.tickertwister.com/en/support/'),('Privacy policy','https://support.tickertwister.com/en/privacy/'),gl('Financial methods','docs/ANALYSIS.md')])
start(18,'Appendix A  /  Index','Find a criterion by name on the left. Its implementation name on the right follows the order in the published release.')
import subprocess
method = json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {scoreMethods} from './web/original-methods.mjs'; console.log(JSON.stringify(scoreMethods));"],cwd=REPO,text=True))
labels=json.loads((REPO/'engine/labels.json').read_text(encoding='utf-8'))['labels']
assert len(set(method))==44
for i,key in enumerate(method,1):
    top=doc.y
    if i%2:rect(L,top-12.1,CW,12.1,'#EAF0EB')
    name=labels[key]
    sz=min(8.9,222/pdfmetrics.stringWidth(name,'Sans',1))
    txt(L+6,top-9.2,f'{i:02}','SansB',8.4,green);txt(L+29,top-9.2,name,'Sans',sz)
    txt(L+267,top-9.2,key,'Mono',8.0);doc.y-=12.1
doc.y-=9
end([gl('Method list','web/original-methods.mjs'),gl('Scoring rules','engine/analysis_rules.py'),gl('On-screen criteria','web/criterionEvidence.mjs')])
start(19,'Appendix B  /  References','Use the source archive and tests for the same edition as the reported valuation.')
head('Source for this release')
para('Open Contents/Resources/Source/Tickertwister-source.zip in the app bundle. The archive includes web/valuationSector.mjs and web/valuation.mjs for the sector rules, engine/data/damodaran_erp_2026.json for ERP and Sources/AIProvider.swift for provider requests and response validation. GitHub links point to the public repository.')
head('Reproducible checks')
para('Check deviations exactly at and either side of 15%. For KBC.BR use an EUR Bund and Belgian domicile. Compare reported, effective and personal beta and exercise Reset. Compare identical inputs across a bank, an insurer, Credit Services and an operating company. Check that the ordinary beta reaches the Credit Services WACC.')
code(['node --test tests/*.test.mjs','python -m pytest engine tests','node scripts/check-locales.mjs'])
head('Following a valuation through the source')
para('Start with the model identifier damodaran-sector-v6, the sector and the report timestamp. Pages 20–21 show the route from fiscal statements to starting earnings. Page 22 gives all three annual cash-flow observations for Visa and the model result of the former build 35 value of USD 345.11 per share.')
para('For a different result, compare the fiscal-year dates, the reported and averaged working-capital effects, and operating cash flow and capital spending. Then check the growth estimate, discount currency, share basis and personal assumptions. Pages 23–26 cover these steps.')
head('Provider documentation')
def ext(label,url):
    a,h=pg('<link href="'+url+'" color="#155D4B"><u>'+label+'</u></link>',CW,10.2,14)
    paint(a,h,L,doc.y);doc.y-=h+4
ext('yfinance · Ticker and supported methods','https://ranaroussi.github.io/yfinance/reference/api/yfinance.Ticker.html')
ext('yfinance · Source code for library version 1.8.0','https://github.com/ranaroussi/yfinance/tree/1.8.0')
ext('Yahoo Finance · Market data and providers','https://help.yahoo.com/kb/SLN2310.html')
end([gl('Build instructions','docs/BUILDING.md'),gl('Yahoo adapter checks','docs/YFINANCE-1.8.0.md'),gl('Financial methods','docs/ANALYSIS.md')])
from valuation_appendix import render
render()
import sys
sys.path.insert(0,str(REPO/'scripts/technical-reference'))
from edition37 import add_pages
add_pages(doc,'en')
from research_reference import render as research_reference
research_reference(doc, 'en')
c.save()
print('Page clearance:',verified)
