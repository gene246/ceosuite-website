# VA remediation and runtime reliability

## Purpose
Address the November 21 VA findings and delayed/glitchy entrances while preserving both brands' current visual design. Work locally; do not run Git commands, commit, push, or deploy.

## Existing System
Static HTML/CSS/JS with recovered theme bundles, shared navigation and BrandView frames. `scripts/locale-routes.mjs` generates regional routes. `scripts/build.mjs` exports to dist. Shared enquiry and chat modules manage browser-only contact flows.

## Constraints
Preserve existing URLs, regional variants, brand typography, layouts and interaction design. Keep public assets under their current paths. Do not delete content or rewrite repository history. Legal entity and approved policy text require owner input; do not invent these.

## Implementation Plan
1. Reconcile reports and trace intro/runtime failures.
2. Fix entrance timing, career navigation and personal-data lifecycle.
3. Harden vendored merge code, HTML destinations/content, headers and preview paths.
4. Improve build isolation, validation gates, dependency and documentation records.
5. Run Node, export, security and browser checks; record each finding's disposition.

## Progress
- [x] Read original and compiled VA registers and evidence.
- [x] Runtime, retention and security fixes.
- [x] Build and validation improvements.
- [x] Browser regression checks and findings disposition.
- [x] Follow-up: replaced both Swiper engines with integrity-verified upstream 14.4.0; 20 desktop/mobile slider combinations match baseline geometry, with controls and logical accessibility counts verified.
- [x] Follow-up: inventoried 60 vendor assets, checked eight component versions against OSV, pinned/validated Node 22.23.5, verified source/export integrity and updated dispositions without Git or deployment changes.

## Validation
Build, syntax and asset checks passed. All 44 Node tests pass, including 5,332 exported routes. Current browser checks pass nine routes at 1440/390/320 pixels, chat/draft cleanup, private HTTP paths and reduced motion. Slow shader and BrandView CTA probes pass. Full evidence and limits are recorded in `va-remediation-results.md`.

## Surprises and Discoveries
The CEO entrance awaits logo decode, a dynamic import and shader initialization before adding its animation-ready class. The compiled report distinguishes confirmed bugs from conditional risks and informational observations.

## Decision Log
Preserve theme structure and patch demonstrated weaknesses. Avoid broad cosmetic refactors while diagnosing behavior. Ask for approved legal wording while continuing independent engineering work.

## Risks
Hosting headers can only be verified after a separately authorized deployment. Legal text approval and hosted branch policies cannot be manufactured from source. Similar slug suffixes do not establish duplicate content.

## Outcome
Local engineering work and validation completed. Findings were reconciled individually; source mitigations are distinguished from deferred hosting/Git/business actions. All 155 canonical documents passed the final browser load smoke test, and 5,332 physical preview routes were refreshed. No Git operations or deployment were performed. See `va-remediation-results.md` for remaining external/version-based limitations.


Follow-up outcome: upstream Swiper 14.4.0 is installed; 44 Node tests and all 155 canonical browser route loads pass. Current runtime checks pass at 1440/390/320 pixels. All 5,332 exported locale routes match source rendering. Source/export scans reject affected Swiper signatures and verify exact upstream bytes. The normal local preview now uses checksum-verified Node 22.23.5. Only external release/process actions and explicitly unknown upstream provenance for adapted snapshots remain; no Git or deployment operations were performed.
