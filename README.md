<p align="center"><img src="web/app-icon.png" width="96" alt="Tickertwister logo"></p>

# Tickertwister Desktop - Financial Research Studio

**The Value Investor’s Notebook · v1.3.0 · build 39**

A macOS desktop app for a first, evidence-based look at a listed company. Explore financial statements, 44 weighted analysis criteria, valuation scenarios and your own investment thesis in a private research workspace.

Free software under **AGPL-3.0-only**.

[User guides](#user-guides) · [Build from source](docs/BUILDING.md) · [Contribute](CONTRIBUTING.md) · [Support](https://support.tickertwister.com/en/support/) · [Privacy](https://support.tickertwister.com/en/privacy/) · [Release notes](RELEASE-NOTES.md) · [Sponsor](https://github.com/sponsors/BobCeulemans) · [Nederlands](README.nl.md)

<p align="center"><img src="web/buffett-munger.png" width="440" alt="Original illustrated caricature of Warren Buffett and Charlie Munger at a research desk"></p>

## New in v1.3.0

- **From ticker to ratios.** Ticker lists display symbols in uppercase as you type. In Analysis, the four key figures lead into Price history, About the company and the expanded Value and price panel. Open the sources, cash flow projection or sensitivity matrix separately.
- **Financial statements and comparisons.** Inspect the income statement, balance sheet and cash flow statement for one company by fiscal year. Compare two to four dossier companies over a common period using the same definitions for the 18 financial ratios. Select a metric to read its formula and, where available, the related book chapter.
- **Your research and the AI assessment.** Important notes is shared between Analysis and the personal SWOT in the dossier. Use Conclusion to record your decision. Each new AI analysis includes one research status and a SWOT for each company. Choose **Open analysis** when the progress message shows the answer is ready. Opening a saved answer makes no further API request.
- **Company report.** Print a compact report from Analysis with the Buffett / Munger and CFA / Academic valuations, a separate price flag for each, key figures and charts. The dossier status, personal SWOT, important notes, conclusion and selected AI appendices can be included.

## What you can do

- When valuing a REIT, check which cash-flow field supplied maintenance capex. If both standard capex and the property investment fields are missing, the model can estimate maintenance capex at 35% of positive depreciation and amortization. Click a scheduled review reminder to open the corresponding company dossier.
- Fetch annual statements with yfinance and inspect up to four fiscal years in the 44-criterion model, with data coverage and editable weights.
- Explore profitability, cash conversion, debt, historical trends and additional Buffett & Clark-inspired financial relationships, with visible formulas.
- Compare the Buffett / Munger and CFA / Academic DCF lenses. Inspect the two growth stages, discount timing, share buybacks or dilution, cash and minority interests. Select Gordon Growth for a dividend-based alternative. The [financial reference](docs/ANALYSIS.md) explains the sector rules.
- Keep investment theses, research status and saved analyses; compare one to four companies using the available common periods or a clearly labelled longer-history window.
- Choose OpenAI, Google Gemini or Anthropic Claude for a seven-part interpretation with a research status and SWOT for each company, or for a translation of a saved response. The preview identifies the provider and model, and shows the figures or text you are about to send.
- Use encrypted local profiles, transfer selected research between Macs in a separately password-protected .ttdossier file, and optionally keep a separate API key per provider and local profile in macOS Keychain.
- Examine the DCF in the green Value and price panel. The flag immediately left of the right-aligned ticker compares market price with model value. A price above 115% of model value is Overvalued (red), below 85% it is Undervalued (green), and the interval including both boundaries is Fairly valued (orange). The full-width assumptions show how Yahoo’s industry classification affects the result. Credit Services uses 100% of ordinary Owner Earnings, growth caps of 10% and 12%, and its reported beta for the academic cost-of-capital calculation. Banks, insurers and financial holdings have separate rules.
- Inspect the asterisk on the working-capital assumption. A large cash outflow can trigger a multi-year estimate and a cross-check against three years of direct free cash flow. Historical source values stay visible and the starting amount remains editable.
- Refresh an open ticker in Analysis or a selection in the dossier. Company emblems are generated locally from ticker letters. Important notes with saved text open when you return to a company. Scroll longer notes within the field. Its height is remembered for that company and local profile on this Mac. Collapse My companies in the sidebar to make room for the open report’s sections. The growth note for banks, insurers and financial holdings shows the historical rate, the strict and moderate growth estimates and the rate used in your DCF.
- Print the company report from Analysis, including the selected AI appendices. Search the archive by company, ticker, period or provider and review saved SWOT notes with a dated reminder while the app is open. Each saved response identifies its provider and model.
- Choose Dutch, English, French, German, Spanish, Italian or Portuguese. App language and AI output language are independent. Optionally retain English financial terminology.

A score is a screening model, not a probability of investment success. Missing data, industry differences and accounting choices matter. The app does not place trades or provide personalized investment advice.

## Install

Download the [Tickertwister Desktop v1.3.0 for Mac](https://github.com/BobCeulemans/tickertwister-desktop/releases/tag/v1.3.0) for **Apple Silicon, macOS 14 or later**. Choose the notarized disk image and drag **Tickertwister Desktop.app** into Applications. The **Documentatie** folder for build 39 includes seven user guides, seven short field guides, the English and Dutch technical references, licenses and the corresponding source archive. The app bundles its own financial engine.

The GitHub release lists the SHA-256 checksum for the distributed disk image. The signing identity for the direct distribution is **Developer ID Application: Bob Ceulemans**. The [signing and notarization guide](docs/NOTARIZATION.md) describes the maintainer checks.

Yahoo access needs an internet connection. Saved dossiers and local calculations can be used offline. AI is optional, requires a separate API account/key and may incur charges; consumer chat subscriptions and API billing are separate. Nothing requests AI automatically when you change a language or model.

## User guides

| Language | User guide | Field guide |
|---|---|---|
| Nederlands | [Handleiding](User-Guide-NL.pdf) | [Veldgids](docs/quick-guide/Quick-Guide-NL.pdf) |
| English | [User guide](User-Guide-EN.pdf) | [Field guide](docs/quick-guide/Quick-Guide-EN.pdf) |
| Français | [Guide utilisateur](User-Guide-FR.pdf) | [Guide pratique](docs/quick-guide/Quick-Guide-FR.pdf) |
| Deutsch | [Handbuch](User-Guide-DE.pdf) | [Kurzleitfaden](docs/quick-guide/Quick-Guide-DE.pdf) |
| Español | [Manual](User-Guide-ES.pdf) | [Guía práctica](docs/quick-guide/Quick-Guide-ES.pdf) |
| Italiano | [Manuale](User-Guide-IT.pdf) | [Guida pratica](docs/quick-guide/Quick-Guide-IT.pdf) |
| Português | [Manual](User-Guide-PT.pdf) | [Guia prático](docs/quick-guide/Quick-Guide-PT.pdf) |

The Dutch and English user guides are 26 pages and include the extended workspace walkthrough. The other five user guides are 22 pages. Each field guide is five pages. All seven languages cover the valuation method from inputs to results, the direct FCF cross-check, discount and data exceptions, the scenario controls, and a reference to all 44 weighted criteria. All are included in the app’s Help menu and every release. Independent native-speaker financial review is pending; see [translation status](TRANSLATING.md).

## Technical reference

For developers and support, the 32-page v1.3.0 reference traces a ticker from the Yahoo request to its score and valuation. The KBC.BR case study shows how to diagnose a missing beta when the app still displays a price.

[English technical reference (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.3.0-EN.pdf) · [Dutch technical reference (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.3.0-NL.pdf)

## Evaluation and diploma for builds 37/38

| Language | Evaluation report (PDF) | Diploma (PDF) |
|---|---|---|
| English | [Read the evaluation report](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Evaluation-Report-EN.pdf) | [View the diploma](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Diploma-EN.pdf) |
| Dutch | [Read the evaluation report](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Evaluatieverslag-NL.pdf) | [View the diploma](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Diploma-NL.pdf) |

## Build 37 evaluation and diploma

The build 37 evaluation report documents the inputs and results of a six-company stress test using both valuation lenses. The accompanying diploma commemorates the test.

| Language | Evaluation | Diploma |
|---|---|---|
| English | [Evaluation report](docs/evaluation/Tickertwister-v1.2.0-Evaluation-Report-EN.pdf) | [Diploma](docs/evaluation/Tickertwister-v1.2.0-Diploma-EN.pdf) |
| Nederlands | [Evaluatieverslag](docs/evaluation/Tickertwister-v1.2.0-Evaluatieverslag-NL.pdf) | [Diploma](docs/evaluation/Tickertwister-v1.2.0-Diploma-NL.pdf) |

## Build and test

On an Apple Silicon Mac with Xcode Command Line Tools, Node 22+ and Python 3.14:

```sh
npm ci
npm test
npm run check:locales
npm run check:release
npm run build
```

The build creates `dist/Tickertwister Desktop.app`, including the Python engine, web UI, licenses, guides and corresponding source archive. It installs pinned engine dependencies into a temporary build environment. See [complete build instructions](docs/BUILDING.md) for Python/native tests, offline builds, manuals and DMG creation.

## Project layout

| Path | Purpose |
|---|---|
| `Sources/` | Swift/AppKit host, WebKit bridge, profile encryption and native dialogs |
| `web/` | React UI, financial models, reports and locale catalogs |
| `engine/` | yfinance adapter and original Python analysis rules |
| `tests/` | Financial, presentation, serialization and security regression tests |
| `scripts/` | Build, manual generation, source export and DMG packaging |
| `licenses/` | Third-party license texts |
| `docs/` | Build, financial-method, privacy and publication documentation |


## License and data rights

The application is licensed under the **GNU Affero General Public License v3.0 only**; see [LICENSE](LICENSE) and [NOTICE](NOTICE). The earlier Python analysis retains its Apache-2.0 notices. Dependencies retain their own licenses. Corresponding source is included with each binary in Help > License and source and in the DMG. Modified network-accessible versions must meet AGPL’s applicable source-offer obligations.

The software license does **not** grant rights to Yahoo financial data, company logos, trademarks or third-party services. The [yfinance project](https://github.com/ranaroussi/yfinance) identifies its code as Apache-2.0 and explains that Yahoo’s financial API is intended for personal use. Review the applicable provider terms and obtain appropriate data rights before commercial distribution or service use. This project is not affiliated with Yahoo, OpenAI, Berkshire Hathaway, Warren Buffett or Charlie Munger.

Copyright ©2026 Bob Ceulemans  
All Rights Reserved. Rights granted by the licenses above remain fully available.

<a name="support-this-project"></a>

## Sponsor this project

Contributions support Tickertwister maintenance and future open-source projects. [Sponsor on GitHub](https://github.com/sponsors/BobCeulemans).

Suggested sponsorship amounts are **$5, $10 or $25**, one-time or monthly. Choose your amount and frequency on GitHub Sponsors.

Sponsorship is entirely voluntary. The apps remain available to everyone; contributions do not purchase exclusive features, investment advice or priority support.
