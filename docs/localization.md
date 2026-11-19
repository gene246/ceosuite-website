# Locale routes, languages and regional contacts

The route catalog uses the original site slugs. Advertised languages and regions follow the client development checklist:

- CEO SUITE advertises English, Simplified Chinese (`zh-hans-<region>`) and Traditional Chinese (`zh-hant-<region>`) for each operating region. Existing native-language and historical locale routes remain available for compatibility. Region defaults and catalog aliases are defined in `regions.json`.
- Work Wise operates in Hong Kong only, defaults to English (`en-hk`), and offers Traditional Chinese (`zh-hk`) and Simplified Chinese (`zh-hans`). Historical locale URLs remain available but use Hong Kong contact details.
- Deep pages retain official slugs, for example `/en-sg/serviced-office/` and `/workwise/zh-hk/space/coworking/`. State listings retain `location-listing/?ceo_loc=...` rather than exposing the old capture hashes.
- Legacy brand HTML URLs remain functional. No account, cart, checkout or uncaptured WordPress endpoint is recreated.

## Editing

Internal navigation uses `SiteLocale.identify(url)` to map public locale URLs back to template paths. The shared router fetches compatible page content and resolves assets against the destination's `<base>`; legacy widgets and language changes use the existing isolated brand view. Article filters update query parameters without reloading. Run `python scripts/test-editorial-navigation.py` with the source server on port 5500 to verify both brands, history, filters and compatibility views.

| File | What to edit |
| --- | --- |
| `shared/data/localization/regions.json` | Country labels, flag files, default/available languages, phone numbers, social links, QR images and account IDs |
| `shared/js/regional-settings.js` | Operational location order, Chinese Hong Kong classification, ISO currencies and messaging capabilities |
| `shared/data/localization/routes.json` | Internal page to public slug/query mapping and state-specific hero content |
| `shared/data/localization/ceosuite-*.json`, `workwise-*.json` | Official text pairs, page-specific overrides and their source URLs |
| `shared/data/localization/interface.json` | Authored translations for the redesigned navigation, homepage and enquiry interface |
| `shared/assets/regional/` | Local copies of the verified flags, channel icons and QR artwork |

Locale entries can optionally set `email` to override the brand email. Messaging destinations, account names and QR files remain editable in each locale’s `channels` list; the capability list in `regional-settings.js` controls which platform types can appear. Missing WhatsApp/email destinations fall back to the existing brand environment configuration.

Edit values without renaming the existing configuration keys. Catalog values are plain text, never HTML. Page-specific text takes precedence over shared source text; interface text takes precedence where the new design uses different wording. Refresh the page after edits. Build/deploy the updated files to change the live site.

## Translation coverage and source gaps

The source collector compares corresponding text nodes within matching blocks and corresponding header routes. Text is copied verbatim from official native-language pages where a matching source exists. It preserves prices, addresses, office identities, form values and links rather than translating data arbitrarily. City queries must be retained on alternate URLs: the official site sometimes drops them and returns unrelated city content. The collector rejects translations using an unrelated writing system.

The official sites do not provide matching translated text for every archived article or every phrase added during the redesign. Unmatched source text stays in English; no external machine-translation service receives visitor input. The editable interface catalog covers the new common controls and principal homepage/enquiry copy. This is not a claim that every historical article has a complete native-language translation. Work Wise's incomplete `zh-cn` source uses the published `zh-hans` catalog as its Simplified Chinese fallback.

Translated text is applied to visible text nodes after the existing widgets initialize, with an observer for subsequently rendered controls. Select option values, data attributes, office slugs, date/time values and enquiry templates remain stable. Locale page navigation loads a complete document to keep language-specific content isolated from the legacy partial-navigation cache.

## Regional contacts

Phone and the existing local sales-chat preview are available for both brands. Regional extras follow the source: WhatsApp where published, WeChat in China, Kakao Talk in Korea, and Line in Thailand/Japan. Every bubble has a short hover/focus label and an accessible name. QR channels open keyboard-accessible dialogs; they do not invent public chat URLs where the source only supplies a QR/account ID.

Use the `source` and `phoneSource` fields when reviewing destinations. The official Japanese locale currently publishes the Malaysian regional team number; it is retained verbatim. Work Wise Hong Kong uses its existing published office-directory number; where Work Wise omits a regional phone, the mandatory phone control uses the verified CEO SUITE regional team and records that fallback. Work Wise's official Hong Kong WhatsApp currently points at its published Malaysian number; it is preserved rather than guessed.

The chat remains the existing clearly labelled **preview**, without a messaging backend. This change adds it to Work Wise and scopes its office choices to the brand. It does not install the official site's third-party live-chat account. Enquiry email/WhatsApp handoffs continue using the existing public enquiry configuration and editable `.txt` templates.

## Build and preview

`npm run dev` resolves clean routes directly from current source. Plain file servers cannot execute that resolver, so `npm run routes:local` generates the configured locale HTML pages as physical directories in the workspace. This supports VS Code Go Live with its original `/` root, including direct links and refreshes. Regenerate after changing original page HTML or the route catalog; shared CSS, JavaScript and translation catalogs remain live source assets. Generated directories are Git-ignored and marked; the generator refuses to overwrite hand-authored pages. `npm run build` independently exports the routes into `dist/` for Render and also refreshes the local copies. Render publishes `dist/`; no catch-all SPA rewrite, runtime translation API or frontend dependency is required.

Replace obsolete Render locale-to-legacy redirects with the current `render.yaml` rules. Appending the new redirects while retaining the old reverse rules can create a redirect loop. No deployment or DNS changes are performed by the localization tools.

## Refresh official source evidence

The refresh scripts use the project's existing Python/lxml tooling. They perform public read-only requests, never submit forms, and keep raw snapshots in ignored `reports/localization/`.

1. `python scripts/audit-locales.py` refreshes locale homepages, region contacts and source evidence.
2. `python scripts/configure-locales.py` rebuilds regional configuration and local artwork. Review any manual settings before regenerating.
3. `python scripts/collect-locale-content.py` refreshes route metadata and corresponding official text catalogs. Cached page snapshots can be retained for reproducible extraction; remove only the relevant cached snapshot when deliberately refreshing an individual source.
4. `python scripts/complete-locale-interface.py` adds route-keyed official navigation labels and authored common interface copy; `python scripts/complete-enquiry-translations.py` updates the custom enquiry vocabulary. These preserve other manually edited interface entries.
5. Run `node --test scripts/localization.test.mjs scripts/contact-templates.test.mjs`, `npm run check`, `npm run build`, and `node --test scripts/deploy.test.mjs`.

The route collector's public source URLs and each catalog's `pages` list make every imported text pair reviewable. Native-language editorial review remains appropriate for authored interface translations and the remaining English fallbacks.
