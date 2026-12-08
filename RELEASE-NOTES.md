# Tickertwister Desktop v1.3.0 · Build 39

Apple Silicon · macOS 14 or later.

- New AI analyses pair the seven report sections with one research status and a SWOT per company. The possible statuses are Investment candidate, Too hard, Reject and Watch. Your own status and SWOT can be edited separately.
- AI requests show progress, completion or a failure message. **Open analysis** opens the completed answer locally. Reading an archived answer or retrying a local save makes no further paid request. Older seven-section responses can still be opened, translated and printed.
- Important notes is shared between Analysis and the research dossier. A separate Conclusion field holds your own decision. Ticker lists display uppercase symbols as you enter them.
- Analysis groups annual figures into the income statement, balance sheet and cash flow statement. The dossier compares those groups and the 18 financial ratios over a common period, with formulas and available chapter references.
- The sidebar follows the order of the analysis. Value and price opens expanded, with separate controls for sources and assumptions, cash flow projection and sensitivity.
- The compact company report includes both DCF lenses with their own price flags, key figures, charts, dossier status, personal SWOT, important notes, conclusion and selected AI appendices.

The [v1.3.0 release](https://github.com/BobCeulemans/tickertwister-desktop/releases/tag/v1.3.0) includes the Mac disk image and SHA-256 checksums. The **Documentatie** folder in the disk image contains seven user guides, seven field guides, the English and Dutch technical references, licenses and the matching source archive. [Documentation in all seven languages](README.md#user-guides).

---

# Tickertwister Desktop v1.2.0 · Build 38

4 December 2026 · Apple Silicon · macOS 14 or later.

A real-estate company can leave the standard CapEx line blank and still report its property investments elsewhere in the cash flow statement. The AFFO model now checks the same fiscal year's alternative lines. When no qualifying figure is available, the app can estimate maintenance spending at 35% of positive depreciation and amortisation. **Sources and assumptions** shows the source or estimate. You can enter your own starting AFFO.

When a research review falls due, select the company in the reminder to open its dossier. The seven user guides, seven illustrated field guides and both technical references cover the updated workflow and valuation method.

## Also included in v1.2.0

The DCF offers two valuation lenses, a two-stage forecast, optional mid-year discounting and buyback or dilution projections. Enterprise models include short-term investments in cash and deduct positive minority interests. REITs use an AFFO-like cash-flow estimate. Banks retain 5%/6% annual growth caps and 65% of latest net income. Insurers and holdings retain 100% of their sector base and 6%/8% growth caps.

Five historical tests join the original 39 weighted criteria. Saved reports preserve their earlier score until refreshed. The Mac workspace adds a resizable sidebar, SWOT fields, in-app review reminders, searchable AI archives and a complete company report printed from Analysis. Seven user guides, seven illustrated field guides and two technical references explain the changes. See the [documentation table](README.md#user-guides).

---

# Tickertwister Desktop v1.1.1 · Build 36

2 December 2026 · Apple Silicon · macOS 14 or later.

- Collapse **My companies** in the sidebar to see more of the open report’s navigation. Expand the list to return to a saved company.
- In **Sources and assumptions**, the DCF now shows how historical growth feeds the strict and moderate scenarios for banks, insurers and financial holdings. It displays the rate used in the active calculation, including a personal growth assumption. For example, 20.58% historical growth at Berkshire Hathaway gives 6% and 8%, while 8.04% at KBC gives 5% and 6%.
- Dollar valuations use the current official Treasury download. The app checks whether a newer observation is due in New York before consulting FRED. The dividend table reuses a complete daily series already retrieved for the company.
- The release includes the seven updated user guides, Dutch and English technical references, and corresponding source archive.

## Earlier changes included in v1.1.1

An asterisk explains the choice of starting Owner Earnings after a working-capital outflow greater than 25% of the latest positive net income. Tickertwister first uses the mean working-capital effect from the last three fiscal rows with available observations. If that mean also falls below the negative threshold, and the resulting Owner Earnings are below 60% of the latest positive direct free cash flow, the app uses the three-year mean of operating cash flow less absolute capital expenditure. This second check requires three consecutive fiscal years with both figures. Otherwise the forecast keeps the working-capital mean. Historical figures stay visible. A personal starting amount is available.

On 2 December 2026, Visa’s working-capital mean was USD −16.821bn and its equivalent starting estimate was USD 6.683bn. The latest direct free cash flow was USD 22.057bn. Its three-year average of USD 20.7757bn supplied the starting amount. At a discount rate of 8.4423%, the strict 10% growth model gave USD 345.11 per share and the moderate 12% growth model gave USD 367.39. Both used 2% perpetual growth. The USD 424.97 market price exceeded the strict model value by 23.14% and the moderate value by 15.67%. Both flags read Overvalued (red). The flag sits immediately left of the ticker, which is aligned to the far right. The moderate upper threshold was USD 422.50. Mastercard’s price of USD 661.42 also exceeded 115% of both its strict value (USD 449.51) and its moderate value (USD 526.20). The flag compares market price with model value after changes to DCF or Gordon inputs. With a positive price and a zero or negative model value it shows red without a premium percentage. Missing model value or comparable price gives no verdict.

The score explanation appears in section 08 alongside its criteria. A successful lookup clears the ticker field for the next company. AI analysis now appears under Workspace. Expand My companies to see the company picker and View analysis together. In Preferences the AI provider and its key controls are aligned. The seven guides and both technical references describe this edition.

## Local test build 34

In Analysis, refresh the open ticker. In the dossier, refresh the selected companies beside the transfer actions. My companies in the sidebar opens the saved list. The four key figures lead to the green Value and price panel. Expand its sources to trace the calculation. Company emblems use locally generated ticker letters.

Credit Services uses 100% of ordinary Owner Earnings and caps automatic growth at 10% or 12%. The discount starts at the higher of the applicable WACC and the model minimum, using the reported or personally entered beta. American Express also has lending exposure. Banks use 65% of latest annual net income, 5%/6% growth caps and cost of equity. Insurers and financial holdings retain their full existing earnings base and 6%/8% caps. The automatic beta floor of 1.0 applies to banks, insurers and financial holdings.

Optional interpretation and translation support OpenAI, Google Gemini and Anthropic Claude. Review the recipient, model and payload and confirm any API charges. The Mac keeps provider keys separate. The archive identifies who produced each response and retains the original when you request a translation. The seven illustrated guides and the Dutch and English technical references cover these changes.

## Local test build 33

This test edition updates the DCF share count for multiple share classes, uses country-specific equity risk premiums with currency-specific ten-year yields, and distinguishes banks from insurers and financial holdings. It includes the prepared efficiency changes for benchmark retrieval, dividend requests, report display and printing. The seven guides and both technical references describe the revised assumptions.

# Tickertwister Desktop v1.1.0 - Financial Research Studio

27 November 2026 · build 31 · Apple Silicon · macOS 14 or newer.

## What’s new

- Banks and insurers use equity cash flow and the cost of equity. Payment processors exclude settlement working capital. Financial companies start with revenue CAGR when available. Operating companies use the historical growth blend. A large one-year deviation can trigger a three-year starting average.
- Currency-specific ten-year yields support USD, EUR, GBP, CHF, CAD and JPY. Cost-of-debt inputs use a trailing year aligned to the balance sheet and the calculation explains its tax and interest assumptions.
- The neutral dark appearance includes light editable fields. Cash flow projections and sensitivity tables span the analysis window. Quick notes, formulas, sponsor placement and the research selection controls have been revised.

- Payment networks start with the available WACC for their cash-flow currency. Banks and insurers start with their CAPM cost of equity. Enter a personal equity rate to explore a different assumption. Restore initial values returns to the model defaults.
- The opening quotation from Buffett or Munger is centered above ticker entry. The Sponsors link sits above Workspace in the sidebar. The dossier search is compact and the export and comparison controls have dedicated space.

## Research workspace

- Remove companies consecutively in list or card view, undo them in reverse order and save the dossier once.
- Save a company from its analysis screen. Use the sidebar to revisit open analyses, including results from a pasted or imported list of tickers. Record quick notes alongside the financial snapshot.
- View Yahoo price history by period or open the ticker in Apple Stocks. On macOS 15 or newer, company descriptions can be translated on the Mac using Apple language packs.
- New DCFs use 2% perpetual growth. Existing saved assumptions can be reopened. Sources and assumptions includes the WACC inputs and formulas. The value card shows upside and margin of safety. The projection and historical growth figures are available alongside the result.
- Selected missing Owner Earnings components can be treated as zero in an explicitly labelled estimate. Reported source cells keep their missing status.
- Export and import companies, assumptions, theses, scratchpads and associated AI records in one password-encrypted .ttdossier file. Use Select all to include standalone AI records. Review matching tickers before importing.
- Delete individual saved AI analyses after confirmation. AI-AIC uses the user’s OpenAI API account and requires explicit consent for each paid request.
- The bundled financial engine uses Python 3.14.10.

## Installation and moving to another Mac

Save edits and quit the app before updating. Open the disk image and drag **Tickertwister Desktop.app** into Applications. When moving research to a second Mac, export the dossier first and follow the illustrated guide. Enter the OpenAI key separately on the second Mac.

The direct-distribution signing identity is **Developer ID Application: Bob Ceulemans**. The release assets include the installation image, the matching source, the guides and SHA-256 checksums.
