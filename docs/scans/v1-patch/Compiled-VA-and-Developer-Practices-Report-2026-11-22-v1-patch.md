# V1 Patch Vulnerability Assessment and Developer Practices

22 November 2026 | CEO SUITE and Work Wise | Internal project assessment

## Assessment summary

This fresh assessment reviews the current V1 patched source of the CEO SUITE and Work Wise static website. No exploitable security vulnerability was confirmed in the reviewed paths. The previous Swiper issue is remediated in the local runtime bundles. Release readiness remains conditional on residual content and validation gaps and on controls that cannot be verified from local source.

| Result class | Current result |
| --- | --- |
| Confirmed security vulnerabilities | 0 Critical / 0 High / 0 Medium / 0 Low established |
| Open developer practice findings | 4 total: 2 Medium priority and 2 Low priority |
| Robustness observations | 2: one current prefill path and one legacy renderer without a proven current caller |
| Assurance and maintenance notes | Hosted controls, intentional architecture and precise draft expiry wording |

### Priority decisions

- Correct the remaining legal template wording in both brands and fallback data before treating content remediation as complete.
- Extend brand asset checking and compare the real vendor file set with its inventory. Passing current checks does not cover these negative cases.
- Keep the patched code local until the owner authorizes release. Then verify effective hosted headers, required CI checks and deployment sequencing.

### Assessment identity

Report ID V1-PATCH-2026-11-22. Assessment date 22 November 2026, Asia/Singapore. Prepared by Codex through a parent audit and three separate source-review tracks. Audience: repository owner, developers and release reviewer. Classification: internal project assessment.

This is not a production clearance or an independent scanner certification. The managed scanner launch did not return a scan context; no managed scan ID or sealed result is available. The report is based on the offline source review and recorded local validation described below.

## Scope and method

The target is the current patched workspace at E:\Projects\ceosuite-website, including changes not committed to Git. Application files were treated read-only. Output was restricted to docs/scans/v1-patch. The source snapshot covers 634 files; it is an identity/inventory measurement, not a claim that every line received manual review.

| Included | Boundary |
| --- | --- |
| Production source | ceosuite, workwise, shared, canonical HTML/data and bundled controls |
| Build and developer tooling | scripts, package/runtime pins, Render blueprint, workflow and security policy |
| Supporting evidence | Existing dist export, relevant documentation and previous reports as claims to reconcile |
| Excluded execution targets | Git internals/history, mirror and dist-reference archives, generated preview trees, live hosts/CDNs and third-party services |

### Review sequence

- Independent baseline audit mapped entry points and trust boundaries without receiving parent hypotheses.
- Focused browser review traced queries, DOM, sanitizer, navigation, storage, chat and contact consumers.
- Focused practice review reconciled the earlier registers against actual config, checkers, content and inventory.
- The parent validated distinct gaps with temporary fixtures or isolated VM harnesses and reran existing read-only checks. No candidate was promoted solely because a keyword or an earlier report said it was vulnerable.

Offline evidence includes 44 passing Node tests, source/export dependency verification, syntax/reference checks, targeted negative fixtures, and a secret-pattern/context review of 654 text files. No application build, source remediation, Git command, deployment, production request, external advisory request or message handoff was run in this assessment.

The policy resolver returned root SECURITY.md as applicable guidance. Prior reports and remediation notes were not treated as proof. The v1-patch evidence folder preserves the source identity, checks and reproduction harnesses. Detailed reviewers used targeted sections in large modules; their coverage is not exhaustive line-by-line verification.

## Architecture and trust boundaries

The production application is static HTML, CSS and JavaScript. Node packages locale pages and serves developer previews; Node is not the deployed application server. No repository-owned authenticated API, database, tenant boundary, booking transaction or message-delivery backend was identified. Recovered frontend AJAX/REST code does not prove that its original server exists here.

| Input or authority | Control and sensitive consumer |
| --- | --- |
| Queries, hashes and typed form values | Text/value assignment, encoded URL components and record lookups constrain DOM use. Rich first-party bodies pass SafeContent. |
| Navigation and BrandView | Destination and final-response origin/layout checks gate same-origin page/frame promotion. Intentional same-origin frames remain part of the UI. |
| Browser storage | Versioned draft selections are filtered and time-checked. Chat is local-only and resets on close. |
| Contact handoff | Public configured recipients and encoded draft text reach WhatsApp/mail clients after visitor action; opener is severed. |
| Preview filesystem | Loopback requests pass method, normalized public-path and real-destination checks before streaming. |
| Source and release authority | Maintainers control shipped scripts, content, policy and vendor manifests. No additional privilege is established merely by their ability to change those files. |

### Protected assets and realistic attackers

The relevant assets are visitor-entered contact information, page/navigation integrity, correct public content, private local configuration and trustworthy release inputs. An unauthenticated visitor can choose queries/hashes and enter form text. A source reader may inspect shipped files; any genuine embedded credential could grant additional authority. Neither role is assumed able to rewrite trusted source, hosting settings or another visitor's browser storage.

Repository and build authority are separate from production visitor authority. A speculative future CMS, same-origin upload service, publicly exposed preview server or separately operated WordPress backend requires its own evidence and assessment. Such prerequisites were not invented to inflate findings.

## Security results and counterevidence

No confirmed exploitable security finding survived review and validation. This conclusion is bounded by the source paths, tested controls and exclusions; it does not establish that the entire deployment or future dependency ecosystem is vulnerability-free.

| Surface | Observed defense and source evidence |
| --- | --- |
| Rich HTML and URL input | SafeContent allow-lists tags/attributes/schemes; post, career and legal sinks use it. Queries select existing records or reach text/value consumers. shared/js/content-safety.js:3-23; ceosuite/js/pages/post.js:7-23. |
| Cross-origin navigation | BrandView rejects a different origin before frame creation; partial navigation verifies final response origin and layout. shared/js/brand-view.js:121-165; navigation.js:276-310. |
| Personal draft and chat data | Selection allow-list, bounded restore conditions and chat reset are present. shared/js/enquiry-flow.js:377-394; chat-preview.js:36-41,100. |
| External drafts and opener | Message text is encoded; recipient configuration is separate; popup opener is cleared. shared/js/contact.js:178-184,224-243. |
| Local file exposure | Normalized public roots and real paths are checked; the listener is loopback. scripts/serve.mjs:37-79; preview-policy.mjs:2-9. |
| Credentials and secrets | No supported credential exposure identified. Browser config emits four public fields; no unrelated env values are emitted. scripts/env.mjs:49-66. |

### Claims deliberately not made

- No SQL injection, SSRF, authorization bypass or server-wide denial of service is inferred from a static frontend with no corresponding privileged backend.
- Same-origin BrandView frames and the documented inline-style CSP exception are not new vulnerabilities by themselves.
- A latent trusted-content sink, a malformed visitor-specific query or a committer-controlled manifest is not presented as remote code execution without a concrete attacker path.
- Hosted headers and branch controls remain unverified; local YAML cannot prove their deployment state.

## Open content and asset validation findings

### VP DP 01  Published legal template text

Priority Medium; confidence High; legacy DP-16. Work Wise terms still refer to ABC eight times in intellectual-property, reporting, warranty, liability, indemnity and amendment provisions. CEO SUITE privacy text retains Month date, year, website payment-processing wording and a staging hostname presented as an email contact. The corresponding fallback data also retains these strings.

Evidence: workwise/terms-of-use.html:411,424,429,435,438,441; ceosuite/privacy-policy.html:575,589,593; workwise/data/legal.js:4; ceosuite/data/legal.js:3. The route catalog publishes these canonical documents at shared/data/localization/routes.json:353-376,817-870. Counts and locations are in evidence/legal-residuals.json.

The primary brand/contact replacement and new external-draft notices are real improvements. They do not make the complete legal documents accurate. This is an open content/release finding, not a determination of legal non-compliance or a demonstrated attacker exploit. Remediation: obtain owner-reviewed full wording, update HTML and fallback data together, and test rendered locale output for known template tokens.

### VP DP 02  Brand dependency checker blind spot

Priority Medium; confidence High; legacy DP-13. Root/shared parsing was added, but brand traversal still collects selected media and .html references. It omits brand HTML JavaScript/stylesheets and brand JavaScript module imports. Evidence: scripts/check.mjs:20,30-49 and scripts/check-public.mjs:6-27.

Validation copied the real checker into a temporary source-shaped fixture. Its brand page referenced a missing script and stylesheet, and a brand script imported a missing module. The checker exited 0 and printed its success message. This validates a coverage gap, not a currently broken production asset or an attacker privilege gain. Remediation: apply the existing asset parser to canonical brand files and add a checker-entry integration fixture. See evidence/local-validation.json and validate-local.mjs.

## Open dependency and workflow findings

### VP DP 03  Unlisted vendor additions are not rejected

Priority Low; confidence High; legacy DP-06. The dependency checker hashes recorded entries and scans actual site-assets for selected old Swiper signatures, but does not require equality between the actual and recorded vendor file sets. scripts/check-dependencies.mjs:21-29; scripts/vendor-inventory.mjs:7-14.

Validation copied the current inventoried assets/checker to a temporary fixture and added a harmless unlisted vendor script. Verification still exited 0. Current source separately has 60 recorded vendor files with matching hashes; no malicious or unlisted current vendor file was established. This is future-change governance coverage, not a remote source-write vulnerability. Reject unreviewed path additions/removals before hash checking.

### VP DP 04  Validate has an implicit export prerequisite

Priority Low; confidence High; legacy DP-02. package.json:18-24 invokes the complete Node test set through validate without building. scripts/deploy.test.mjs:8-45 immediately requires dist and compares it with current rendering. The documented workflow and CI already build before testing; those are counterevidence against a broken hosted pipeline.

A clean source checkout or stale export can therefore fail local validation for reasons the command does not make explicit. This was validated by tracing the command and export test consumer; no destructive clean-checkout experiment was run. Include build/export verification in validate or separate and name export-dependent tests.

### Release and maintenance observations

- CI configuration now exists, but the source cannot show that hosted required checks are enabled, that a run succeeded, or that deployment waits for it. render.yaml uses npm run build; verify real release sequencing when authorized.
- Large shared modules and global integration contracts remain. Shared escaping and intro extraction reduce duplication; compatibility globals are intentional. A wholesale rewrite is not justified solely to close a maintenance observation.
- Build side effects are repaired. Tracking/LFS/history disposition was deliberately not established or changed under the no-Git constraint.

## Robustness and retention observations

### VP FN 01  Work Wise alias lookup accepts inherited properties

Informational robustness issue; security impact not established. workwise/js/pages/forms.js:25-29 reads a normal object with an untrusted normalized space query. Values constructor and __proto__ can resolve to inherited non-string values, after which label.toLowerCase throws. The current get-in-touch source has an eligible interest select at :458 and loads this script at :905.

An isolated VM harness executed the actual source: coworking selected Coworking Space; constructor and __proto__ produced TypeError: label.toLowerCase is not a function. The demonstrated consequence is interruption of optional processing for the visitor opening that URL. No cross-user effect, persistent mutation, disclosure or privilege change was established. Use Object.hasOwn, a Map or a null-prototype lookup.

### VP FN 02  Legacy service filter lacks an unknown-key fallback

Informational legacy-code observation. ceosuite/js/pages/locations.js:25,39-41 reads SERVICE_MATCH[state.service] and invokes re.test without validating the key. The actual-source VM harness accepts virtual-offices but throws for not-a-service and constructor. No canonical HTML caller of this legacy script was found in the parent search, so current route reachability is not asserted.

Validate the key before dereferencing or retire the legacy renderer after confirming callers. Do not classify this visitor-local or inactive-path issue as server-wide denial of service.

### Draft expiry is restore eligibility

shared/js/enquiry-flow.js:377-390 omits named contact fields and free-text messages, permits bounded selection strings and rejects old/future/expired state when the form mounts. It does not run a timer that physically deletes sessionStorage exactly at 15 minutes. The room preference is still free text and may contain whatever a visitor chooses to type. Report and policy wording should describe these actual boundaries, not promise automatic redaction of arbitrary text or guaranteed timed erasure.

Both alias/filter probes and the checker fixtures are preserved in evidence/local-validation.json. These observations were not silently counted as security vulnerabilities.

## Earlier vulnerability register reconciliation

All 14 legacy VA identifiers are retained for traceability. A locally remediated control is not equivalent to a verified production deployment. Informational entries and positive observations are not counted as newly discovered vulnerabilities.

| ID | Current status | Basis and qualification |
| --- | --- | --- |
| VA-01 | Locally remediated | Both Swiper engines are 14.4.0; local payload/bundle digests and modified-Array merge tests pass. Upstream/download and advisory freshness were not reacquired. |
| VA-02 | Configured locally | Preview and Render header rules exist. Production/CDN header activation was not measured. |
| VA-03 | Configured locally | Script policy forbids inline scripts/eval; object/base/form/frame restrictions exist. Inline styles and same-origin frames are documented exceptions. |
| VA-04 | Remediated for checked destinations | Canonical HTML and extracted-script staging-origin assertions pass. Bare staging prose remains in legal content and is tracked under VP-DP-01. |
| VA-05 | Reviewed sinks remediated | Article, career and legal rich HTML passes SafeContent; normal values use escaping/text/value APIs. No sanitizer bypass or attacker write path established. |
| VA-06 | Source hardening present | Third-party frame referrer/sandbox attributes exist. Same-origin BrandView is intentional. Provider behavior was not retested online. |
| VA-07 | Source hardening present | Canonical new-tab anchors have explicit noopener regression coverage; script handoffs sever opener. |
| VA-08 | Metadata cleanup present | API discovery, pingback and generator cleanup exists. Historical local asset names do not establish a running CMS. |
| VA-09 | Malformed handlers removed | External career Back behavior retains a normal href. Source handler/syntax checks pass. |
| VA-10 | Personal-field draft issue repaired | Allowed selection fields and restore checks replace full contact drafts. Fifteen minutes is restore eligibility, not guaranteed timed erasure. |
| VA-11 | Source control repaired | Loopback, separator normalization, public roots, lexical containment and real-destination checks are present; relevant offline tests pass. |
| VA-12 | Declarations remediated | Node 22.23.5 is pinned and used for this scan validation. Actual hosted build runtime was not inspected. |
| VA-13 | Intentional behavior disclosed | Contact opens external drafts and does not send messages or confirm delivery. Corresponding visitor notice is present. |
| VA-14 | Positive control corroborated | Four public contact fields are emitted. No supported credential exposure found; history and remote credential validity were not tested. |

## Earlier developer practice register reconciliation

All 16 legacy DP identifiers are retained. Prior remediation notes were claims to verify. This review changes DP-16 and DP-13 from an overly broad closure interpretation to partially remediated/open and records the specific inventory and validation-command gaps.

| ID | Current status | Basis and qualification |
| --- | --- | --- |
| DP-01 | Local CI repaired; remote unknown | Workflow exists. Required checks and deploy sequencing need hosted evidence. |
| DP-02 | Partial | Node tests are discoverable; validate still has an implicit dist prerequisite (VP-DP-04). |
| DP-03 | Scoped mitigation | Intro extraction improved separation; large/dense modules remain a maintenance observation. |
| DP-04 | Scoped mitigation | Shared escaping is in place; intentional globals and duplicated query/date contracts remain. |
| DP-05 | Build side effects repaired | Build writes dist only. Tracking, LFS and history disposition were not inspected under the no-Git constraint. |
| DP-06 | Partial | 60 current vendor files match inventory; future unlisted-file detection is incomplete (VP-DP-03). Adapted upstream versions remain explicit unknowns. |
| DP-07 | Script hardening repaired | Executable inline code is externalized; inline styles remain intentional. |
| DP-08 | Relevant diagnostics improved | Feature-only storage warnings exist; intentional cancellation catches are not defects by themselves. |
| DP-09 | Named path repaired | The screenshot path uses tempfile. Historical visual tests still carry scenario-specific assumptions. |
| DP-10 | Policy documented | Suffixes are not proof of duplicate content; no speculative deletion or redirect is justified. |
| DP-11 | Forward policy documented | No history or hosted review controls were inspected or changed. |
| DP-12 | Index and guidance added | Documentation ownership, security guidance and dependency records exist. |
| DP-13 | Partial | Root/shared coverage improved; brand script/style/import coverage remains incomplete (VP-DP-02). |
| DP-14 | Original side effect repaired | Production packaging and source-preview generation are separate. No build was run in this scan. |
| DP-15 | Close reset present | Lead state, conversation DOM and composer are reset on chat close. |
| DP-16 | Partial and open | Primary brand/contact changes are incomplete across complete legal documents and fallback data (VP-DP-01). |

## Validation evidence and source identity

| Fresh check | Measured result |
| --- | --- |
| Node validation | 44 passed, 0 failed on Node 22.23.5; source, fixture and export tests ran without rebuilding the application. |
| Existing export comparison | All 5,332 locale outputs match the current renderer in the deployment tests. This is output equivalence, not fresh packaging or live deployment evidence. |
| Syntax and references | Existing syntax and asset checks pass. VP-DP-02 demonstrates the scope limit of the latter success message. |
| Dependency integrity | Source and dist checks pass; both recorded Swiper payloads/bundles match local digests. VP-DP-03 limits future file-addition coverage. |
| Negative fixtures | Missing brand JS/CSS/imports and an unlisted vendor file passed their current gates; exact commands and outcomes are recorded. |
| Secret review | 654 text files screened; 0 high-confidence pattern candidates and no private-key filename candidates in scoped code. Public env key names were reviewed; no credential used. |
| Source preservation | 634 recorded source paths compared; 0 changed during the assessment. |

### Snapshot identity

The root source snapshot includes 176 canonical/non-generated HTML files, 252 JavaScript files, 63 CSS files, 81 Python files, 26 MJS files and supporting configuration/data. These are inventory counts, not manual audit completion counts. The protected source snapshot aggregate SHA-256 is:

```text
0b86a3b6de2330657551eee29067c2cb9668617121d7cae12f9a702cc1a7ac3b
```

The snapshot excludes newly created report artifacts. The aggregate is not a Git commit ID. No Git state or history was queried. Source-preservation comparison proves only that the recorded paths stayed unchanged; it is not a declaration about every unrelated workspace file.

### Advisory and browser evidence boundary

The earlier eight-component OSV lookup and earlier 155-route/20-gallery browser checks remain historical supporting evidence. They were not re-presented as fresh checks in this scan. This offline scan reran the Node/control harnesses and integrity checks, not browser workflows, network traversal, third-party provider behavior or a new advisory-database query.

## Remediation and release acceptance

| Order | Owner and action | Acceptance evidence |
| --- | --- | --- |
| 1 | Content owner and developer: finish legal documents | No known placeholder tokens or incorrect email/payment claims in canonical HTML, fallback data or rendered locale output; owner approval recorded. |
| 2 | Developer: complete checker coverage | A brand integration fixture fails for missing JS, CSS and imports, while valid public assets still pass. |
| 3 | Developer: enforce vendor file-set equality | An unlisted vendor addition and a removed recorded file both fail verification; 60 current reviewed files remain accepted. |
| 4 | Developer: clarify local validation command | A clean prepared checkout has an explicit build prerequisite or a single ordered build/export/test path. |
| 5 | Release owner when authorized: verify hosting and CI | Actual HTTPS headers, hosted runtime, required checks, workflow results and deploy sequencing are captured. No release authorization is implied by this report. |

### Changes intentionally not made

This task generated a report and evidence. It did not fix the newly found gaps, rewrite policy text, reorganize application modules, change Git, run a production build, send a message, contact a production host or deploy. Historical audit reports remain intact.

### Coverage and confidence limits

Three read-only reviewer tracks and parent validation covered the main production and tooling boundaries. Source-backed conclusions have higher confidence than unmeasured hosting behavior. A full source-scope assessment is not proof of exhaustive vulnerability discovery. Future CMS/backend changes, unrelated same-origin services, platform configuration, dependency advisory changes and externally operated systems require separate review.

The managed launch did not return a context or result. Its wait was terminated and no replacement managed scan was launched. This report is the independently compiled offline assessment; it must not be labeled a sealed output of that unavailable managed service.

## Evidence index and review coverage

| Artifact in evidence | Purpose |
| --- | --- |
| scope-and-source-snapshot.json | Scope, exclusions, source file identities and aggregate fingerprint |
| source-preservation-check.json | Recorded source comparison before final reporting |
| node-tests.txt | Fresh 44-test TAP output |
| dependency-source-check.txt and dependency-export-check.txt | Fresh local source and existing-export verification |
| syntax-check.txt and asset-check.txt | Fresh existing checker results |
| local-validation.json | Negative fixture and actual-source VM outcomes |
| validate-local.mjs and validate-legacy-filter.mjs | Reproduction harnesses; temporary fixtures clean themselves up |
| secret-pattern-review.json | Redacted candidate results and env-key boundary; no credential values |
| legal-residuals.json | Placeholder/wording occurrence counts with exact source lines |
| review-coverage.json | Independent review tracks, source anchors and limitations |

### Source anchors for key conclusions

Security boundary anchors include scripts/serve.mjs:37-79; preview-policy.mjs:2-9; env.mjs:49-66; shared/js/content-safety.js:3-23; brand-view.js:121-165; navigation.js:276-310; contact.js:178-184,224-243; enquiry-flow.js:377-394; chat-preview.js:36-41,100. Practice and content anchors appear with each finding and in the legacy register.

Primary reference pointers retained from the earlier assessment are the Swiper maintainer advisory GHSA-hmx5-qpq5-p643, follow-up issue 8189 and the upstream changelog. No external reference was fetched in this offline audit. Current source declarations, regression tests and recorded manifests are the fresh evidence, not an independently refreshed upstream advisory feed.

Reference pointers: https://github.com/nolimits4web/swiper/security/advisories/GHSA-hmx5-qpq5-p643 ; https://github.com/nolimits4web/swiper/issues/8189 ; https://swiperjs.com/changelog .
