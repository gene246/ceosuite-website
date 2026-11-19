# Client development checklist

## Purpose
Implement the client's shared language, regional, contact, enquiry, navigation and functional requirements across CEO SUITE and Work Wise. Success requires browser verification of locale persistence, forms, links, maps and responsive layouts.

## Existing System
`shared/data/localization/regions.json` owns locale/contact configuration. `regional-navigation.js` loads catalogs and rewrites links. `location-directory.js` supplies grouped locations. `enquiry-flow.js` supplies both brands' guided forms. `scripts/locale-routes.mjs` renders localized pages.

## Constraints
Preserve existing routes and unrelated working changes. No deployment, pricing changes, photo updates, chatbot, hosting, domain or SEO work. Do not invent contact accounts.

## Implementation Plan
1. Extend central language configuration; restrict advertised Work Wise regions and retain old URLs. Verify route/catalog tests and language switching.
2. Centralize location ordering, Chinese Hong Kong classification, currencies and channel capabilities. Verify grouping/config tests.
3. Audit forms, room preselection, intervals, review/edit, optional phone and outgoing copy. Verify targeted tests and browser journeys.
4. Audit reciprocal logos/cards, dropdowns, icons and maps. Verify desktop/tablet/mobile browser behavior.

## Progress
- [x] Language and regional configuration
- [x] Currency/contact integration
- [x] Forms and message audit
- [x] Cross-brand links and functional UI audit
- [x] Final browser verification and build

## Validation
28 targeted tests passed: regional configuration, locale routes/catalogs, templates, scheduling and office time zones. Browser: all 12 city maps fit their building pins and show previews; mobile map open/preview; cross-brand links retain all three languages; all 27 advertised CEO SUITE variants at mobile width; representative pages at 1440/768/390; both logos; language-switch draft retention; room preselection; service disclosure; Kuala Lumpur pins/preview. Fresh build generated 5,332 export routes and 5,332 preview routes. All 3 deployment tests passed after the rebuild and final asset sync. The route equality test retains its assertions but uses bounded parallel reads to avoid serialized disk waits. Total targeted/deployment tests: 31 passing. Local link/image and diff checks passed.

## Surprises and Discoveries
Existing Work Wise configuration advertises Singapore and defaults to Traditional Chinese. Existing country comparator puts Singapore first but otherwise sorts alphabetically. Existing translations use official catalogs plus a shared interface dictionary.

## Decision Log
Retain old locale URLs for compatibility while limiting advertised languages/regions. Reuse Chinese catalogs for additional region-specific Chinese locale variants.

## Risks
Full translation coverage must be measured in rendered UI; adding locale URLs alone is insufficient. Currency formatting must not imply foreign exchange conversion or new client pricing.

## Outcome
Implemented and verified locally. Both brands share operational ordering, currency formatting, platform capabilities and translated navigation/form infrastructure. Work Wise advertises Hong Kong only and defaults to English. Forms retain drafts through language switching, expose room preselection/editing, omit duplicate message names and accept optional phone numbers. Reciprocal navbar logos, blue Work Wise promotional actions, map framing and the 320px navbar correction are included. Browser verification used emulation, not physical devices. No commit, push or deployment was performed.
