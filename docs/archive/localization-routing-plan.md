# Official locale routes and regional contacts

## Purpose
Match the current public CEO SUITE and Work Wise locale URLs, provide usable country/flag and language controls, and show the correct regional contact channels. Keep phone and chat available, with short accessible labels on every contact bubble. Preserve the existing redesign and enquiry functionality.

## Existing System
The site is static HTML with shared JavaScript and CSS. `render.yaml` currently redirects two locale roots to internal brand folders. `shared/js/brand-pages.js` removes the original region controls and provides a fixed phone/WhatsApp dock. `shared/js/navigation.js` handles enhanced navigation. The recovery archive contains original source pages and URL manifests. Editable message-template changes are present locally and must be preserved.

## Constraints
- Keep current layouts, map fixes, animations, and enquiry flows.
- Verify official locale/region/contact behaviour rather than infer destinations from flags.
- Use official translated text where the source provides corresponding content; identify gaps for newly authored UI.
- Preserve legacy local URLs and deep links; do not send enquiries while testing.
- Keep regional configuration and translation content editable. No commit or push is authorised for this task.

## Implementation Plan
1. Audit official region/language routes, localized pages and contact destinations. Record source evidence and coverage.
2. Implement locale routes for development and static deployment, with backward-compatible local paths.
3. Add regional/language navigation and localized content while preserving functional data attributes and routes.
4. Configure regional contact bubbles with mandatory phone/chat and keyboard/hover labels.
5. Exercise locale switching, refresh/deep links, forms, map pages and desktop/mobile layouts; fix regressions.

## Progress
- [x] Official source and architecture audit: 20 CEO SUITE and 7 Work Wise locale homepages.
- [x] Locale routes and translation data: 2,792 static directories, legacy URL compatibility, city query preservation and source-attributed catalogs.
- [x] Navbar and regional contact controls: separate country/language selectors, local flags/QR artwork, mandatory phone/chat and regional extras.
- [x] Functional and responsive verification: source and final static export passed the responsive controls, regional QR, city/language refresh, hash preservation, Compare Plans and calendar/time-zone integration checks.

## Validation
Passed the 15 localization/contact-template tests, source link/image checks, build and deployment manifest tests. Browser checks at 320, 390, 768, 1280 and 1440 pixels covered menus, long translated navigation labels, country/language switching, retained hashes/city queries, regional QR dialogs, mandatory contacts and Compare Plans additions/removals. Existing enquiry regression tests passed for all five CEO SUITE purposes at desktop, 390px and 320px, plus optional fields and Work Wise smoke. No messages were sent. Final static-export integration passed against a plain HTTP server, including translated Bangkok office/Singapore time switching. Deployment manifest tests passed again. Final 390px CEO SUITE and 320px Work Wise screenshots were reviewed after entry animations completed.

## Layout Review — 17 November 2026
Reviewed homepage, enquiry, comparison, service, building-listing, space and blog layouts across both brands: 30 page/viewport combinations at 320, 768 and 1440px, including top, content and footer screenshots. All returned HTTP 200 with no document overflow, JavaScript page errors or broken visible footer images. Additional Malay, Vietnamese, Japanese, Korean and Work Wise Chinese checks at 1024/1280px found the translated navigation overflow described below; the compact-menu fix passed subsequent 1024/1200px checks. Phone/tablet touch-emulation checks at 390/820px confirmed country menus and chat panels remain within the viewport. The final localization interaction suite and 17 targeted Node tests passed. The mobile CTA alignment defect was also fixed. Screenshots/reports remain in ignored `docs/reports/localization/layout-review/`. Verification is local Chromium/browser emulation, not a production deployment or physical-device certification.

## Surprises and Discoveries
- The production root can present a region-dependent selection; explicit locale URLs are the reliable audit targets.
- Work Wise's current root redirects to Hong Kong Chinese; retained as the public default. Its selectable country links are Hong Kong and Singapore, while additional locale roots are published in hreflang.
- Some official alternate-language links lose the city query and return unrelated Thai content. The importer now preserves city queries, rejects unrelated writing systems, and tests those invariants.
- Several official locale pages and archived articles lack matching translated copy. Unmatched text remains English; authored interface translations are maintained separately.
- Work Wise omits some regional phones. Mandatory phone controls use the existing Hong Kong office number or the verified parent-brand regional team, with provenance in configuration.
- Locale navigation uses complete document loads to avoid retaining the wrong translation catalog in the old partial-navigation cache.

## Decision Log
- Keep region (commercial contact context) and language separate, matching the official site's controls.
- Use CEO SUITE's existing compact navigation below 1280px on localized pages. Malay and Vietnamese labels otherwise pushed the language/search controls outside a 1024px viewport; 1280px retains the complete desktop navigation.
- Match the mobile Enquire Now CTA by its destination as well as its legacy class, so current menu markup receives centered text and horizontal padding.

## Source-root preview routing fix — 17 November 2026
The clean URLs existed only in `dist`, while the root redirect and language navigation also emitted them when served from source. A plain source-root server therefore returned `Cannot GET /en-sg/`. Restored the original Live Server configuration. The shared route generator now prepares physical source-preview pages via `npm run routes:local` and during the regular build, as well as independently generating Render's `dist` pages. Generated copies are ignored by Git, protected from overwriting hand-authored files, and excluded from subsequent deployment copies. Shared assets still resolve to their original roots. Validation passed: `npm run build`; 18 localization, contact-template and deployment tests; exact content parity for all 2,792 source/dist route files; `npm run check`; and browser suites against plain source/dist servers at 320–1440px. Both suites verified the root redirect, enquiry deep links, real 404s, country/language controls, state-listing refreshes, anchor preservation, comparison controls and calendar/time-zone switching. All 27 locale enquiry routes also returned correct content on the source-aware development server. Repeating `npm run routes:local` preserved unchanged page timestamps. The link checker now honors HTML base URLs; fragment templates are checked for parity without requiring full-document metadata. Render's configured build/output were verified locally, not deployed. Live Server settings match their original tracked contents.

## Risks
- Some official locales may have missing translations or different page inventories.
- Static generation and enhanced navigation must agree on public routes without duplicating or breaking assets.

## Outcome
Implemented and verified locally. No commit, push or production deployment was performed. Official source gaps retain English, and the existing chat remains a clearly labelled preview; these limits and editable configuration are documented in `docs/localization.md`.
