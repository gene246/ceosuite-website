# Official content, countries and languages

The current content source is the official CEO SUITE and Work Wise websites, captured on 22 November 2026. The recovered theme remains the presentation layer. Text, published prices, metadata and native-language URL slugs are synchronized without importing remote scripts, tracking, form actions or styles.

## Owning files

| File | Responsibility |
| --- | --- |
| `ceosuite/` and `workwise/` canonical HTML | Existing editable components, now with official default-language copy |
| `shared/data/official-content/` | Versioned page/locale text patches, source URLs and hashes, explicit redesigned-component bindings and runtime vocabulary |
| `shared/data/localization/routes.json` | Canonical slugs, official locale-specific slugs, legacy aliases and city query routes |
| `shared/data/localization/regions.json` | Actual advertised regional languages, contacts and compatibility locale mappings |
| `scripts/official-content-bindings.py` | Explicit donor selectors for redesigned heroes, tabs, cards and other components |
| `scripts/official-content.mjs` | Text-only server/export rendering with a template checksum guard |
| `shared/js/official-content.js` | Official copy for components constructed by existing browser scripts |

The older brand phrase catalogs and `interface.json` remain historical/reference data. They no longer override the active brand copy. There is no translation service or invented regional translation in the current content path.

## Country and language behavior

CEO SUITE advertises ten official regions, including Japan, with each region's actual official language menu. This replaces the earlier invented English/Simplified/Traditional combination for every country. Old synthetic URLs continue working through an actual supported regional edition. Singapore enables English, Simplified Chinese, and Traditional Chinese by default. English is the first visitor language, and `/zh-sg/` remains the Simplified Chinese URL. The Traditional Chinese edition uses the verified Singapore Chinese source when separate Traditional Chinese copy has not been supplied in the CMS.

Work Wise retains its Hong Kong interface and its official English, Traditional Chinese and Simplified Chinese choices. Historical official English country editions remain resolvable. Several other country links on the official Work Wise site return 404 or redirect to Hong Kong; the project does not fabricate Malay, Korean, Indonesian, Filipino or Japanese Work Wise pages for those broken links.

Changing country preserves the current language when the destination offers it; otherwise it uses that region's configured default. Deep links preserve their query and fragment. Official native-language slugs are used where they differ, while older English slugs remain compatible. A missing official translation uses an available official edition instead of the former authored phrase fallback. Source provenance is exposed on the document as `data-official-source` and, when applicable, `data-content-fallback`.

Published prices are copied per edition, without exchange-rate conversion or automatic currency relabeling. The official sites contain inconsistencies: for example, the Singapore Simplified Chinese homepage publishes MYR prices, while its English edition publishes SGD. Those source differences are retained, not silently recalculated. The Japanese CEO SUITE edition also publishes its Malaysian regional phone number.

## Preserved fixes and intentional exceptions

The local enquiry flow still opens external drafts, chat remains a preview, and the privacy disclosure explaining that behavior remains. The cleaned-up Work Wise legal branding/contact wording is retained instead of restoring the official site's ABC Company/abc.com placeholders. CEO SUITE privacy also retains factual corrections for its dummy effective date, unsupported website-payment claim and website-as-email wording. Locale imports containing ABC/abc.com or dummy phone placeholders retain the corresponding canonical clause instead. These are explicit exceptions to literal source copying; approved legal copy can replace them later. The compiler protects those corrections against a subsequent source refresh.

New controls required by the retained UI, accessibility labels and safety notices may have no identical official counterpart. They remain functional. Existing closed company-profile sections and redesigned cards take verbatim copy from named official donor sections. The generic locations heading uses the official homepage directory heading: the official English listing without a city query currently returns an unrelated Thai/Shanghai heading. Explicit city pages use their published query-specific copy.

CSS, image presentation, intro animations, the Swiper 14.4.0 adapter, CSP, HTML sanitization, external-draft restrictions and dependency pinning are retained.

## Refreshing content

The scripts use the existing Python/lxml tooling and perform GET requests only. Raw snapshots and pre-sync template backups live under the ignored `docs/reports/localization/official-YYYY-MM-DD/` directory. The default snapshot for this change is `2026-11-22`. Set `OFFICIAL_CONTENT_SNAPSHOT` to a new date before a deliberately fresh capture; an existing dated snapshot is reused for reproducibility.

1. Run `python scripts/capture-official-content.py` to capture base pages and actual advertised alternate URLs, including different native slugs.
2. Run `python scripts/sync-official-regions.py` to refresh official language/contact settings.
3. Run `python scripts/sync-official-content.py --write-base`, followed by `python scripts/sync-official-content.py --compile`. The first changes copy in existing templates; the second rebuilds versioned locale patches and URL mappings. Use repeated `--page brand/path.html` options for an intentionally scoped recompile against the same snapshot.
4. Run `npm run routes:local` for ordinary static/Go Live previews. Run `npm run build` for `dist/`. Building does not refresh source-preview directories.
5. Run the syntax, asset, dependency and Node test checks; verify browser navigation and the redesigned components.

The renderer rejects stale template offsets after an HTML edit. Recompile that page before building; the preview reports the problem without stopping its server.

The static build applies merged CMS overrides from `content/` after the official patches. It marks edited text so browser localization preserves it. The CMS leaves checked-in packs and template checksums in place. Locale-specific edits fall back to approved repository copy where no override exists. See [Fixed-template CMS](cms.md).

## Why generated countries are ignored

Country directories, `dist/`, raw captures and intermediate reports are generated outputs. Their ignore rules prevent duplicate HTML and captured material from entering source control. The canonical HTML, official content packs, route mappings, region settings and synchronization scripts are the durable source. Rebuilding reproduces the country/language pages from those files. No Git operations are needed to generate or review them.
