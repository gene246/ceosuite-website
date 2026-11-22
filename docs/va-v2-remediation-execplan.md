# V2 VA remediation and verification

## Purpose

Resolve the current-source issues recorded in the 22 November 2026 v1-patch assessment, then assess the resulting source again. Preserve the website's layout, animations, official regional content and existing security controls. Do not use Git or deploy.

## Existing System

The website is static HTML/CSS/JavaScript with a Node preview/export toolchain. Official locale copy is applied from versioned page packs. Asset and vendor checks, export-dependent Node tests, and form query lookups contain the reported gaps. The latest report records four developer-practice findings and two robustness observations, with no confirmed exploitable vulnerability.

## Constraints

- Keep UI, URLs and normal enquiry/filter behavior compatible.
- Preserve existing local changes, official copy except necessary factual legal-template corrections, CSP, sanitizer, draft limits and Swiper patch.
- Do not invent a legal entity, policy approval date or unverified private contact.
- No Git, deployment, external messages or active production testing.
- Separate confirmed vulnerabilities, quality gaps and hosting evidence unavailable locally.

## Implementation Plan

1. Reproduce current checker/query gaps and reconcile legal residuals against current source.
2. Close asset/vendor coverage gaps, make validation build its prerequisite, and guard query record lookups. Correct demonstrably false template claims without changing layout; keep canonical/fallback/localized copy consistent.
3. Run focused negative and legitimate controls, full validation and desktop/mobile regression checks.
4. Run a fresh v2 source assessment and compile its evidence, remediation dispositions and limitations.

## Progress

- [x] Read the latest report and map its current owning code.
- [x] Repair remaining issues and verify the real checker/query boundaries with negative fixtures and normal controls.
- [x] Validate code, exports and website behavior.
- [x] Seal the registered v2 assessment and compile its PDF/evidence.

## Validation

`npm run validate` passed using Node 22.23.5: syntax, canonical/root/shared references, source dependency integrity, 5,562 freshly exported routes, export dependency integrity and 57 Node tests. Real checker-entry negative fixtures reject missing brand scripts/styles/modules, absolute imports, module-relative URLs, unlisted vendor JS/CSS and recorded removals. Actual-source query fixtures pass supported values and inherited/unknown keys. Legal checks pass every configured edition and fallback data. All 23 official home editions pass at desktop/mobile, all three Work Wise tab languages pass, and retained-shell navigation/restoration passes. The existing nine-route runtime checks pass at three widths. Additional local sanitizer, encoded-private-path, POST, malformed-query and late legal-copy checks pass. Live OSV queries return no advisories for eight established dependency versions.

All 171 markup comparisons pass. The old strict critical-file identity helper reports one expected difference: the deliberately strengthened dependency checker. The other 101 of 102 CSS/vendor/security file hashes match. This difference is retained in the evidence rather than reported as an unchanged-byte pass.

## Surprises and Discoveries

Work Wise ABC placeholders were already removed during the official-content synchronization. CEO SUITE privacy still contains a placeholder effective date and payment-processing wording; its website URL is incorrectly described as an email address. These are content accuracy findings rather than demonstrated security exploits.

The official Vietnam English policy editions also supplied ABC/dummy-contact text through locale patches. The compiler now retains the corresponding canonical clause for these known placeholders and protects factual local corrections against refreshes. A first managed launch collided with an export rebuild; the successful registered scan uses a stable 917-file canonical source snapshot with byte-for-byte identity verified against the original workspace. Its scan ID is `c19f2162-7836-4cb9-8f83-2b5c5a8307a2`. No independent reviewer was delegated.

## Decision Log

Use the existing asset parser and lookup implementation boundaries rather than replacing the frontend architecture. Preserve public lookup behavior for supported values and safely ignore unknown/prototype keys. Keep legal business approval as an explicit assurance limit rather than claiming approval from technical cleanup.

## Risks

Source review cannot establish active production headers, hosted CI enforcement, deployment sequencing or legal approval. Advisory coverage for adapted legacy assets with unknown package versions is bounded by exact file identities.

## Outcome

The registered Standard scan `c19f2162-7836-4cb9-8f83-2b5c5a8307a2` completed successfully with no confirmed exploitable findings in the reviewed paths. Its sealed canonical report and five-page PDF/Markdown/HTML supplement are retained under `C:/Users/ezinn/.codex/state/plugins/codex-security/scans/source/unversioned_20261122T125656Z_f2f3b0bf/`. The workbench storage policy owns those outputs; earlier project VA reports remain unchanged.

All six code-fixable v1-patch items are technically addressed. Formal legal approval, hosted control activation and exact upstream release identities for adapted snapshots remain stated limits. The website's UI and previous security patches are retained; full local validation and browser regressions pass. Generated legal preview routes are refreshed separately from the deployment build. No Git operations or deployment were performed.
