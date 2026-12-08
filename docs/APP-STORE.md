# Mac App Store distribution

## Tickertwister Desktop 1.3.0 (39)

Use the existing macOS app record, Apple ID `6839975825`, with bundle ID `be.bobceulemans.tickertwister.desktop`. The marketing version is `1.3.0` and the build number is `39`. Open this record when updating the listing, choosing a TestFlight build or preparing App Review. [Tickertwister Desktop in App Store Connect](https://appstoreconnect.apple.com/apps/6839975825)

The Store installer `Tickertwister-Desktop-1.3.0-build39-Mac-App-Store.pkg` was prepared on 8 December 2026 from tag `v1.3.0` (`1e02e114`). The expanded package passed the signature and provisioning checks. The host and embedded helper both identify themselves as `1.3.0 (39)`. The installer targets Apple Silicon and macOS 14 or later. Its SHA-256 is `5ddaad960a343fcf765237045f5cd7b3e73f4a3094a7b676b745e5954bebbeae`.

The earlier Transporter delivery on 27 November 2026 was version `1.1.0 (32)`. On 8 December the store draft was updated to 1.3.0, the old build was detached, and the English and Dutch metadata and review notes were saved. The build selection is ready for the processed Store package. The Developer ID disk image distributed through GitHub follows a separate signing and notarization process. [Direct distribution](NOTARIZATION.md)

## Build the Store installer

Start from a clean checkout of the release tag. Build the ordinary Desktop app there and prepare a Python 3.14 environment with the pinned engine dependencies. The Store packaging script checks the inputs against the source bundled in that app. [Desktop build instructions](BUILDING.md)

Install the Mac App Store application and installer signing identities in the local keychain. Use a Mac App Store distribution profile for the explicit bundle ID and the selected application signing certificate. Set `STORE_APP_IDENTITY` and `STORE_INSTALLER_IDENTITY` to the corresponding identity names shown by `security find-identity -v -p basic`, and `STORE_PROFILE` to the path of the downloaded provisioning profile. Select a new output path for each packaging run. [Mac App Store provisioning](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/)

```sh
python3 scripts/appstore.py \
  --app "dist/Tickertwister Desktop.app" \
  --python "/path/to/build-venv/bin/python" \
  --profile "$STORE_PROFILE" \
  --build-number 39 \
  --identity "$STORE_APP_IDENTITY" \
  --installer "$STORE_INSTALLER_IDENTITY" \
  --output "dist/Tickertwister-Desktop-1.3.0-build39-Mac-App-Store.pkg"
```

The script rebuilds the Python engine as a background helper. The host requests App Sandbox, outgoing network access, user-selected read/write access and printing. The helper inherits the host sandbox. The script signs both components, expands the installer, checks the signatures again and rejects quarantine, Finder information and resource forks in the installed payload. For a subsequent release, use its corresponding app, source tag, version and build number. [Apple’s packaging guide](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution)

## Sandbox testing and TestFlight

A local sandbox build uses a separate bundle ID and storage container. To create one from the same Desktop app, run the following command and choose a new output path. Use dossier export and import to transfer a test dossier between installations.

```sh
python3 scripts/appstore.py --sandbox-test \
  --app "dist/Tickertwister Desktop.app" \
  --python "/path/to/build-venv/bin/python" \
  --build-number 39 \
  --output "dist/Tickertwister Sandbox Test.app"
```

For TestFlight, upload the signed `.pkg` to the existing app record and wait for Apple to finish processing it. Install `1.3.0 (39)` through TestFlight and use the app to check these flows. [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)

- Retrieve a single ticker and a ticker list. Inspect the returned annual statements, ratios and valuation inputs, including how the app handles missing fields.
- Save and reopen a dossier, import and export it, and compare the selected company’s notes and AI appendices in the saved analysis and printed report.
- Check analysis and translation for each optional AI provider. Confirm the provider, model and outgoing content in the preview, the per-provider Keychain choice, and the saved answer in the local archive. Include an older seven-section answer in the translation check.

## Privacy and review preparation

The Mac retrieves financial data directly from Yahoo Finance through the bundled `yfinance` engine. These requests expose the ticker and network address to the provider. Bond-yield lookups use currency or series identifiers. Company emblems are generated locally from ticker letters.

AI analysis is optional. On confirmation, the app sends the previewed financial inputs, screening criteria, weights and scores to the selected provider (OpenAI, Google Gemini or Anthropic Claude), authenticated with the user’s own API key. A translation sends the original seven sections and target language. For newer reports it also sends each ticker, its AI-assigned status and AI-written SWOT. An older response can contain only the seven sections. The user’s own research status, SWOT, important notes, conclusion and valuation assumptions stay on the Mac during these requests. A saved or printed report can contain personal entries and selected AI appendices. Review the actual data flows and provider practices when completing the App Privacy disclosures. [Privacy and storage](PRIVACY.md) · [Apple’s App Privacy guidance](https://developer.apple.com/app-store/app-privacy-details/)

Before submitting for App Review, confirm the build selection, localized description and screenshots, age rating, pricing, availability, review instructions and private review contact in App Store Connect. Verify the public support and privacy URLs for each listing. [English support](https://support.tickertwister.com/en/support/) · [English privacy policy](https://support.tickertwister.com/en/privacy/) · [Dutch support](https://support.tickertwister.com/support/) · [Dutch privacy policy](https://support.tickertwister.com/privacy/)

On 8 December the availability settings listed 173 markets and showed France and mainland China as unavailable. Reconfirm this selection before release. France can be considered after the encryption documentation for the shipped build has been reviewed and the applicable ANSSI requirements have been addressed. The publisher still needs to substantiate third-party rights for the intended use of Yahoo Finance and upstream market data and finalize the corresponding App Review declarations. Check the selected AI providers’ applicable terms for the intended markets and API accounts. [Apple’s export compliance guidance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/) · [App Review Guidelines, section 5.2](https://developer.apple.com/app-store/review/guidelines/#intellectual-property) · [Gemini API terms](https://ai.google.dev/gemini-api/terms)
