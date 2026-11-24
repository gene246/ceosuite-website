# Official content verification — 22 November 2026

The existing CEO SUITE and Work Wise presentation now uses source-backed official copy, published prices, metadata, contacts and native-language routes. This is a content synchronization into the retained UI, not a replacement with the official sites' layouts or executable code.

## Sources and coverage

Public pages were captured with GET requests from [CEO SUITE](https://www.ceosuite.com/) and [Work Wise](https://www.ceosuite.com/workwise/). The dated collection includes 175 base routes and 2,579 unique advertised alternate URLs. Page packs record the selected official source URL and snapshot SHA-256; raw captures and pre-sync template backups are under the ignored `docs/reports/localization/official-2026-11-22/` directory.

| Coverage | Result |
| --- | --- |
| Canonical templates with official packs | 171 |
| Source-backed page/locale entries, including compatibility aliases | 3,140 |
| Generated deployment routes, including native and legacy paths | 5,562 |
| Advertised homepage editions | CEO SUITE: 20 across ten regions; Work Wise: three Hong Kong languages |
| Editorial default titles and excerpts compared with captured article bodies | 50 matched; no differences |
| Published editorial date comparisons across locale editions | 996 matched; no differences |

The counts describe this project's mapped pages and captured editions. They are not a claim that every possible URL or all visible text on the live official sites was independently crawled and verified. Official source changes after this snapshot require a deliberate refresh.

## Validation

The verified Node 22.23.5 runtime was used. Evidence logs are saved beside the dated captures.

| Check | Result |
| --- | --- |
| Deployment build | Passed; 5,562 locale routes |
| Node tests | 52 passed, zero failures |
| JavaScript syntax, asset/link and source/export dependency checks | Passed |
| Preserved template markup, excluding intended text/metadata/presentation attributes | 171 of 171 passed |
| CSS, vendor assets and selected security/intro files against the previous VA snapshot | 102 of 102 byte comparisons passed |
| Official homepage heroes and prices, retained location menus and comparison links | All 23 editions passed at 1,440 px and 390 px |
| Interactive copy | Work Wise tabs passed in all three languages; native FAQ placeholders passed after initialization |
| Existing runtime/security browser checks | Nine routes passed at 1,440/390/320 px; chat reset, legacy draft purge, non-personal drafts, private-path restrictions and reduced motion passed |

Retained-shell navigation also remounts the active page's content rules and discards late responses from the previous page. Its browser regression checks navigation to a different page and restoration of the original homepage without a document reload.

Useful evidence files: `browser-verification.json`, `ui-security-verification.json`, `editorial-data-audit.json`, `editorial-locale-dates.json`, `build.txt` and `node-tests.txt` under the dated report directory. Re-run `scripts/test-official-content.py` and `scripts/verify-official-content.py` to reproduce browser and preservation checks. Set `VA_BASE_URL` for a different local preview port.

## Explicit exceptions and source inconsistencies

- **Legal and safety fixes remain.** The official Work Wise legal pages still contain ABC Company/abc.com placeholders. The cleaned-up local legal branding/contact wording and the disclosures about enquiry drafts and preview chat were retained. They are intentional exceptions to literal copying, not independently approved legal wording.
- **The current UI remains.** Project-only controls such as Compare Plans and utility/accessibility labels with no official counterpart remain functional. Redesigned sections take verbatim text from explicit official donor sections; official sections absent from the current design were not added wholesale.
- **Missing official editions are not invented.** Unsupported language combinations use an available published edition. Broken or redirecting official country links do not establish independent translations. Source/fallback details are exposed through `data-official-source` and `data-content-fallback` on the document.
- **Published inconsistencies remain visible.** For example, the Singapore Chinese homepage publishes MYR while its English edition publishes SGD; the Japanese CEO SUITE homepage publishes a Malaysian phone number. Prices are not converted or relabeled. The generic directory uses the official homepage directory heading because the unfiltered English listing currently returns an unrelated Thai/Shanghai heading; city-specific pages use their published city copy.

Imported changes are text and non-executable metadata only. Existing CSS, photos, intro animations, Swiper 14.4.0 compatibility behavior, CSP, sanitization and enquiry restrictions remain. No Git operations, deployment, external messages or enquiry submissions were performed. Earlier VA reports remain historical and unchanged.

See [localization.md](localization.md) for the owning files, country/language behavior, generated-directory ignore rules and refresh procedure.
