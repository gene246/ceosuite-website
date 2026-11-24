# Official website content synchronization

## Purpose

Replace rewritten and stale CEO SUITE and Work Wise copy with the official websites' actual country/language content. Preserve the current visual components and security behavior. Source provenance and a repeatable content comparison make the result reviewable.

## Existing System

Canonical brand HTML is shared by locale routes. `scripts/locale-routes.mjs` renders/exports those routes. `shared/js/regional-navigation.js` currently applies phrase catalogs and authored interface translations after rendering. Brand scripts also construct content from brand data files and inline templates. The original imports used prelive snapshots.

## Constraints

- No Git operations or deployment.
- Retain CSS, image presentation, animation code, sanitization, CSP, dependency versions, and form submission restrictions.
- Fetch public official pages with GET only; do not import scripts, tracking, form endpoints, or event handlers.
- Exact official content takes precedence over authored wording. Never invent translations, prices, legal identities, or contacts.
- Preserve old URLs where possible; advertise official language choices rather than synthetic country/language combinations.
- Historical VA reports remain unchanged.

## Implementation Plan

1. Capture fresh official base pages, their advertised translations, country menus, and source hashes. Identify unmatched local routes and custom components.
2. Apply content through the existing canonical templates and locale renderer. Match custom components to official content explicitly. Replace runtime authored overrides with official page-specific data.
3. Align region/language options and contact values with the captured sources. Keep backward-compatible routes where official equivalents exist.
4. Build, compare rendered content against the official snapshots, and verify the UI/security invariants and representative browser flows.

## Progress

- [x] Capture and map official sources.
- [x] Synchronize static and runtime content.
- [x] Align country/language behavior.
- [x] Validate content, build, UI, and security, including retained-shell navigation and restoration.

## Validation

The verified Node 22.23.5 runtime builds 5,562 exported routes. The full Node suite has passed 52 tests, with syntax, asset and source/export dependency checks passing. Browser checks have passed 23 advertised country/language homepages at desktop and mobile widths, published prices, all three Work Wise tab languages, native FAQ placeholders and the existing security/runtime flows. All 171 canonical markup comparisons and 102 CSS/vendor/security byte comparisons pass. The final navigation regression passes for page-specific copy after retained-shell page replacement and restoration.

## Surprises and Discoveries

The official home page's actual HTML contains carousel hero copy omitted by web text extraction. HTML snapshots, not search snippets, are the content authority. Existing synthetic Chinese locale variants reuse other countries' catalogs; they cannot establish exact regional parity.

## Decision Log

- Keep the current theme and import content only; re-running `import-design.py` would overwrite UI and security changes.
- Use fresh dated snapshots and provenance; do not reuse the earlier localization cache as current evidence.
- Preserve cleaned-up Work Wise legal copy and local privacy/safety disclosures under the instruction to retain fixes. An optional legal-copy question received no answer; the assumption and literal-copy exception were communicated explicitly.
- Advertise actual published languages. Keep old synthetic URLs compatible through published editions instead of inventing translations.
- Keep page-specific dictionaries scoped to the active page, including compatible navigation that retains the shell. Ignore late responses from the previous page.

## Risks

Official pages may redirect, omit translations, contain their own inconsistent/legal placeholder wording, or change during collection. These cases must remain explicit instead of being silently translated or fabricated.

## Outcome

Official snapshot content is integrated into the current templates and runtime components. Country/language menus, contacts, native URL slugs and published prices now use actual official editions. The reproducible source packs record URLs and hashes. Legal/safety wording and project-only controls remain explicit exceptions to literal copying. No Git operations or deployment were performed. See `official-content-verification.md` for coverage, evidence and limitations.
