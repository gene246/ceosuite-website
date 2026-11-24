# Deployed frontend recovery

## Purpose
Recover a browsable, editable frontend baseline from the CEO SUITE Singapore staging site, Work Wise Hong Kong staging site, and existing production site. Preserve the separate static rebuild already present.

## Existing System
`mirror/` has a manifest of 1,172 page URL records and 1,809 asset records from an earlier crawl, plus 145 failures. `ceosuite/`, `workwise/`, and `shared/` contain a separate hand-built frontend. `scripts/serve.mjs` serves files; `scripts/build.mjs` packages only the rebuild. No Git repository is present.

## Constraints
Recover public frontend resources only. Do not submit forms, make purchases, deploy, or overwrite existing rebuild work. Preserve failed-download evidence and distinguish source failures from local failures. Private PHP, database contents, and backend integrations cannot be scraped.

## Implementation Plan
1. Audit existing mirror and live entry points; identify missing dependencies and routes.
2. Add a repeatable, bounded crawler with URL mapping, asset recovery, incremental reuse, and a machine-readable report. Refresh entry points and discover missing public resources.
3. Provide a local preview route and mirror packaging without changing the existing rebuild entry points.
4. Check local references, browser rendering, desktop/mobile navigation, and build output. Document coverage and backend limitations.

## Progress
- [x] Audit existing mirror and live entry points.
- [x] Implement and run recovery (staging refresh and dependency repairs complete).
- [x] Integrate preview and packaging.
- [x] Validate and document results.

## Validation
`npm run check` and `npm run build` pass for the existing rebuild. Seven recovery regression tests pass. HTTP checks confirmed reference GET/HEAD 200, hidden/configuration access 403, POST 405, malformed URL 400, and reference CSP headers. Browser sampling of seven pages (three source homepages, CEO serviced offices/about, Work Wise spaces/Nan Fung Tower) found no failed local asset responses or broken loaded images. Work Wise mobile menu open/close passed at 390px. Final integrity passed with 2,867 files, zero missing files and zero broken local references. Export build passed; all exported manifest file byte sizes matched. Independent static-server browser checks passed for the chooser and all three homepages, including persisted CSP metadata. CEO SUITE mobile menu, local cross-brand navigation, and Singapore query navigation also passed. See `docs/reports/recovery/summary.md` for results and remaining source failures.

## Surprises and Discoveries
The historical failure list includes malformed URLs extracted from JavaScript expressions, not just real dead links. The initial integrity audit found 623 candidate broken references; some were false positives from inline JavaScript, and others were damaged booking URLs or unrewritten root-relative links. Full refresh of staging page files removes prior rewrite damage. Work Wise CSS also contains duplicate `/workwise/workwise/` prefixes; the corrected single-prefix WooCommerce assets were verified HTTP 200. The Work Wise brand root redirects to Chinese HK on the source; the local reference intentionally maps it to the requested English HK homepage. The production homepage throws a Mailchimp `replace` TypeError and an invalid Contact Form 7 selector on the live source too; these are retained source behavior, not a newly introduced frontend fault. Manifest counts are URL records, not necessarily unique physical pages. README currently describes only the mirror despite the default start/build targeting the rebuild.

## Decision Log
Keep the recovered WordPress frontend in `mirror/`; do not replace the separate rebuild with scraped markup. Keep production and staging paths separate to avoid collisions between different site versions.

## Risks
Some source URLs fail upstream. Third-party embeds and backend-dependent features require network access and cannot become standalone services through scraping. Additional languages beyond the supplied staging locales are outside this recovery pass.

## Outcome
Delivered a reproducible, locally browsable frontend archive and separate static export. Seven regression tests, archive integrity, rebuild validation, browser navigation/mobile checks, and independent export checks passed. Five active source failures and historical remote dependencies remain documented; no backend or deployment is claimed.
