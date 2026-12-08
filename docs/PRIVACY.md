# Privacy and storage

Tickertwister is a local desktop app. It has no hosted user-account service, email registration, telemetry dashboard or automatic cloud synchronization. Local profiles are separate app profiles on the same Mac, not online accounts.

## Local data

Password-protected profile dossiers and AI archives are encrypted. Each AI provider has a separate API key per local profile. You can keep a key in memory for the session or save it in macOS Keychain with the profile’s protection. API keys are excluded from the financial prompt and dossier exports. There is no server password reset. Keep secure backups and remember your password.

An encrypted .ttdossier transfer can include saved analyses, financial assumptions, important notes, investment theses and selected AI records. The export has its own password and excludes all API keys.

Desktop v1.3.0 (build 39) stores your research status, personal SWOT, important notes and conclusion on the Mac. The app checks review dates locally and opens the chosen dossier when you select a reminder. A printed report may include these personal entries and the selected AI appendices. Saved analyses can also contain selected AI appendices. Review the file before sharing it.

Guest/legacy storage, exported analyses, printed PDFs and earlier backups may be unencrypted. Protect those separately. Encryption does not protect an unlocked session against someone using your Mac or malware. Removing a company from the study list does not automatically remove archived paid AI responses; review your archive separately.

## Network access

- **Yahoo Finance / yfinance:** requested ticker data and related market/currency information. The provider can observe requests and your network address. Notes are not sent.
- **Government bond yields:** US and foreign reference series used for valuation are retrieved from the relevant public market-data and government sources. These lookups use a currency or series identifier.
- **Company emblems and external links.** From build 34 onward, company emblems are generated on the Mac from ticker letters. Displaying an emblem sends no request to a company website. When you choose to open an external site, its operator receives the visit.
- **Optional AI interpretation.** The app sends requests directly to the provider selected in AI settings, using your own API key. The available services are OpenAI, Google Gemini and Anthropic Claude. Before each request the preview identifies the provider and model and shows the outgoing input. An interpretation uses the selected companies’ financial figures, criteria, weights and scores. Your personal research status, SWOT, important notes, conclusion, dossier files and valuation assumptions stay on the Mac during the request.
- **Optional AI translation.** A translation request sends the seven sections of the selected AI answer and the target language. If the answer includes assessments, the request also contains each ticker, its AI research status and its four AI-written SWOT entries. For an older answer containing only the seven sections, the request contains those sections and the target language. You can choose a different provider for the translation. The preview shows the text to be transmitted. Confirm the recipient, content and possible charges for each request.

The API key is used for authentication and is excluded from prompt text. Processing and retention depend on the chosen service and the terms of your API account. OpenAI Responses requests set `store` to `false`. This setting is specific to that API.

The Mac locally archives the financial-input snapshot and answer with its provider, model and language. Older records without a provider are read as OpenAI records. A translation is stored separately alongside the original. Changing the interface language or provider sends no request.

For privacy-sensitive bug reports, reproduce with synthetic fixtures rather than attaching your dossier. No author credential is bundled with the app.
