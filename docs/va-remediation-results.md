# VA remediation results — 2026-11-22

This is a local implementation record against the November 21 compiled assessment. Original reports are preserved. No Git command, commit, push, history operation, remote setting change or deployment was performed in this task. Existing visual layouts, colors, typography, route identities and slider APIs were retained. Source code necessarily changed to implement the repairs.

## Runtime fixes

- CEO SUITE mounts the existing entrance at body parse. CSS animation starts immediately; shader preparation has a 200 ms budget and cannot cause a late visual swap. Failed/slow WebGL uses the existing CSS fallback. Dismissal aborts shader resources.
- Internal public locale referrers now suppress entrance replay, matching legacy internal routes. Refresh and reduced-motion behavior remain deliberate.
- Careers Back links no longer contain malformed JavaScript. Their normal href works without script; optional same-origin history behavior is external. The openings button also works in BrandView documents and after partial visits.
- Chat clears contact details and the conversation on close. Enquiry storage excludes contact and free-text fields, rejects legacy personal drafts, and limits restore eligibility to 15 minutes. Restored choices restart the guided steps so missing personal fields cannot be skipped. Storage/listener failures have redacted diagnostics.
- A missing recovered header decoration now renders the same empty background without requesting a nonexistent WordPress path.

## Findings disposition

“Local fix” describes source and preview validation. It does not claim a production rollout or an independent clean VA rescan.

| ID | Disposition and evidence |
| --- | --- |
| VA-01 | Fixed by full upstream Swiper 14.4.0 replacement in both theme bundles. The old engine and local backport are removed. npm tarball SHA-512 and embedded upstream payload SHA-256 are verified; malicious merge tests pass with both Array methods modified. Source and dist checks find no affected Swiper runtime/version signatures. Legacy CSS declarations remain identical and are accurately labeled as theme compatibility styles; copyright/licenses remain. The original external scanner product was not supplied or rerun; the code/export is ready for that recheck. |
| VA-02 | Local fix: shared preview headers and Render blueprint cover MIME sniffing, same-origin framing, referrer and permissions controls. HSTS configured for HTTPS hosting without subdomains/preload. Effective hosted headers await an authorized deployment. |
| VA-03 | Local fix: consistent CSP blocks executable inline scripts and eval, limits base/object/connect/form/frame sources, and permits BrandView. Inline styles remain deliberately permitted for existing layouts/animation. Alpine switched to its CSP build to preserve header behavior. |
| VA-04 | Local fix: executable staging destinations and metadata origins removed from canonical HTML and extracted scripts. Local historical asset-directory names retained. Source regression test forbids absolute staging origins. |
| VA-05 | Local fix: explicit rich-content allow-list at article, career and legal data sinks; plain-text escaping shared while retaining CEO/WW APIs. Browser malicious-content check removes scripts, handlers and javascript URLs. |
| VA-06 | Local fix: provider iframes have explicit referrer policy and tested sandbox capabilities. Same-origin BrandView frames intentionally retain their existing integration. Matterport initialized in browser checks; provider availability is external. |
| VA-07 | Local fix: source new-tab anchors have explicit noopener; existing noreferrer choices retained. Generated component links already specify opener protection. |
| VA-08 | Local fix: unused API discovery, pingback and generator markup removed. Legacy local asset paths and upstream license notices retained for compatibility and attribution. Not a claim that the static site runs WordPress. |
| VA-09 | Local fix: all three malformed career Back handlers removed; external progressive enhancement and normal links retained. |
| VA-10 | Local fix: allow-listed non-personal drafts, expiry checks, legacy cleanup, restart validation and listener retirement. Chat/draft lifecycle covered by browser checks. |
| VA-11 | Local fix: public-root allow-list, separator/case policy, realpath containment and rechecking the actual symlink destination. HTTP tests deny scripts, docs, package metadata and dotfiles. Loopback binding retained. |
| VA-12 | Local fix: Node 22.23.5 pinned in tool-version files and Render NODE_VERSION, with package engines requiring at least that security patch within Node 22. Follow-up build/check/tests ran on checksum-verified Node v22.23.5 in a temporary tools folder; the machine-wide Node installation was not modified. |
| VA-13 | Intended handoff retained. Both privacy sources describe external drafts, delivery limits and draft/chat lifecycle. No messages were sent during validation. |
| VA-14 | Original positive observation retained. Existing env allow-list tests pass; CI secret scanning prepared. No new claim about an exhaustive history scan. |
| DP-01 | Local workflow prepared: syntax, links/assets, build, all Node tests and Gitleaks. Remote execution/required checks/branch protection are not enabled or verified by editing YAML. |
| DP-02 | Local fix: npm test discovers all Node suites; validation and current Python browser command documented. Historical visual tests remain separate from current-page acceptance. |
| DP-03 | Scoped mitigation: entrance responsibility extracted; formerly inline scripts externalized with a provenance index. Broader monolithic-module reorganization deliberately avoided to preserve architecture during functional/security repairs. |
| DP-04 | Scoped mitigation: one shared escaping/content boundary with backwards-compatible CEO/WW wrappers. Existing global integration contracts retained; wholesale module conversion is not required for the confirmed vulnerabilities. |
| DP-05 | Build/configuration side effects fixed: production writes only dist; preview generation is explicit. De-tracking generated files, LFS migration, deletion of tracked reports and history cleanup deferred under the user's no-Git constraint. |
| DP-06 | Complete local inventory now covers all 60 vendored executable/style files with SHA-256 identities, sizes and available version evidence; known component versions, licenses and upstream integrity are recorded. Unknown adapted upstream releases are explicitly identified as content-addressed source snapshots. Offline verification detects vendor drift; online OSV check returned no advisories for eight identified component versions. |
| DP-07 | Local fix: canonical source HTML has external executable scripts and event handlers; JSON-LD stays data. Reimport cleanup is repeatable. Style attributes remain a documented CSP exception. |
| DP-08 | Storage failures now produce feature-only warnings; contact's existing user-facing retry behavior retained. Intentional cancellation/preload catches are not turned into noisy errors. |
| DP-09 | Local fix: screenshot uses tempfile instead of a named user's Windows directory. Operational warnings and vendor license/debug code are preserved appropriately. |
| DP-10 | Canonical-content policy documented. Suffixes alone do not establish duplicate content; no regional variants or existing URLs were deleted or redirected speculatively. |
| DP-11 | Change/review policy documented. No past commit subjects, remote branch settings or history modified. |
| DP-12 | Documentation ownership index, security maintenance policy and dependency/update records added. Historical decision documents preserved. |
| DP-13 | Local fix: checker now includes root/shared module imports, scripts, stylesheets, CSS URLs and fonts. Missing-asset fixtures pass; complete rendered-route equivalence checked against dist. This is not an external link availability scan. |
| DP-14 | Local fix: build writes generated contact config only into dist; source previews separate. Locale writes are bounded concurrently to avoid thousands of serialized disk waits. All 5,332 exported pages match current renderer output. |
| DP-15 | Local fix: close clears lead object, input DOM and composer; reopening shows empty details. Browser test passes. |
| DP-16 | Placeholder brand/contact/date strings replaced with verified Work Wise labeling/contact and factual draft/retention behavior in source and fallback copies. No legal entity or approval date invented. Formal business/legal approval remains outside what source code can establish. |

## Validation performed

- `npm run build`: passed; 5,332 locale pages generated, deployment contains public roots only.
- `npm run check:syntax`: passed for tooling, first-party shared/brand JS and extracted scripts.
- `npm run check`: passed for brand links/media plus root/shared imports, CSS, scripts and fonts.
- `npm test`: **44 passed, 0 failed**; includes upstream Swiper integrity and malicious prototype merge, header parity, private path fixtures, missing-asset fixtures, contact templates, schedules, locales, recovery and full exported-route equivalence.
- `VA_BASE_URL=http://127.0.0.1:8082 python scripts/test-va-runtime.py`: passed nine routes at **1440, 390 and 320 px** with no page errors or horizontal overflow; chat reset, old draft purge, non-personal drafts, private path HTTP responses and reduced motion pass.
- Additional browser checks: artificial 1.8-second shader-module delay leaves entrance immediately ready and dismissed normally; career CTA inside BrandView scrolls openings to 90 px; rich-content attack attributes/scripts are removed. CSP blocks deliberate malicious event probes as expected.
- Final canonical-route smoke pass: **155 document routes checked, 0 failed** at 1440 px with reduced motion, HTTP status and JavaScript page-error checks. Evidence: `docs/reports/va-remediation/all-routes.json`. This is loading coverage, not exhaustive interaction testing of every route. Final affected-page probes also had no failed first-party requests.
- `npm run routes:local`: passed; all **5,332** physical source previews refreshed explicitly. The regular localhost:8080 development server was restarted and its careers response confirmed HTTP 200, nosniff and the configured CSP.
- Existing `test-workwise-motion.py`: its entry/refresh/clipping/resize/skip/Escape/completion/internal-navigation/reduced-motion/focus/scroll section passes. The later hero-wordmark assertion is stale: current homepage source no longer contains that older hero. It is not reported as a fully passing suite. The current runtime suite covers the actual homepage instead.

Early deployment-test attempts ran while an export was still incomplete; they failed on missing output files. The final ordered build/check/test run above passed. No assertion was relaxed to hide an incomplete export.

## Remaining release work

Hosting header activation and production retest, hosted CI/branch controls, optional Git storage migration, and business/legal approval remain external release/process work. The Swiper upstream upgrade and complete local asset inventory are now implemented. Exact upstream release identification for adapted snapshots remains an explicit provenance limit; no versions were invented. No production requests were used for exploitation and no deployment was authorized in this task.


## Swiper and remaining-local-issues follow-up

- Swiper **14.4.0** is the genuine upstream distribution in both runtime bundles, not an altered old version label. The upstream distribution is byte-verified separately from compatibility code. The original 11.0.7 JavaScript engine and vulnerable merge code are absent from source and export.
- A compatibility adapter preserves navigation arrows and the v11 offset-sizing convention. Work Wise's insufficient-slide loops repeat existing artwork internally while retaining its logical image count and inactive-copy visibility. Six successive next-button checks alternate the original artwork correctly; cloned active images remain visible and correctly labeled.
- Before/after checks cover **20 initialized slider/viewport combinations** at 1440 and 390 pixels across nine representative gallery routes. Container dimensions, original logical slide counts/widths, spacing, effects and navigation icon counts match the baseline. Screenshot review found 19 combinations within 0.1% significant changed pixels; the largest difference was approximately 1%, confined to rasterization inside the same photo bounds. Surrounding layout and controls were identical in that pair. No CSS declarations changed.
- The broader current runtime suite passes nine routes at 1440/390/320 pixels, including drafts/chat, private paths and reduced motion. Source and exported dependency integrity/signature checks pass. All **44 Node tests** pass on **Node 22.23.5**. The build exports **5,332** matching locale routes.
- Online advisory lookup of Swiper, Alpine CSP, jQuery, jQuery Migrate, jQuery UI, Leaflet, International Telephone Input and Vanilla LazyLoad returned **zero matching OSV advisories** for the recorded versions. Evidence is in `docs/reports/va-remediation/dependency-advisories.json`; this is version-specific evidence at lookup time, not a guarantee about future or unknown vulnerabilities.
- The actual external VA scanner has not been rerun. There is no deployment or Git operation in this follow-up. Static reports and historical source archives remain audit evidence and are not disguised as current runtime assets.
- Swiper 14's supported browser baseline is Chrome/Edge 110+, Firefox 110+ and Safari/iOS 16.4+. Current Chromium desktop/mobile emulation was tested; physical Safari/iOS devices and older unsupported browsers were not available.

Final follow-up smoke result: **155 canonical documents checked, 0 failed** after the Swiper upgrade (`docs/reports/va-remediation/all-routes-swiper-14.json`). The regular preview was restarted on verified Node 22.23.5. Final gallery screenshots explicitly wait for image loading so deferred photos are not confused with visual regressions. Both source and dist dependency verification pass.
