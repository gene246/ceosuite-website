# Vulnerability Assessment & Developer Practices Report

| | |
|---|---|
| **Target** | ceosuite-website (CEO SUITE + Work Wise static site) |
| **Repository** | `E:\Projects\ceosuite-website  (branch main, commit d4f24dc, 104 commits, 2,308 tracked files)` |
| **Assessment type** | Authorised white-box static analysis (source, configuration, dependencies, git history) |
| **Date** | 2026-11-21 |
| **Prepared by** | Claude Code (automated review) at the request of the repository owner |
| **Classification** | Confidential, internal use |

## 1. Executive Summary

Overall posture: MODERATE RISK. Attack surface is small (static site, no backend, no secrets), but the host configuration lacks protective headers, one bundled library has a critical-rated CVE, and development practices lack automated safeguards.

| Severity | Vulnerabilities | Developer practices | Total |
|---|---:|---:|---:|
| Critical | 0 | 0 | 0 |
| High | 1 | 1 | 2 |
| Medium | 3 | 6 | 9 |
| Low | 8 | 5 | 13 |
| Info | 2 | 0 | 2 |
| **Total** | **14** | **12** | **26** |

Key points:

- No secrets, credentials or injectable server-side surface were found.
- Two High findings: vendored Swiper 11.0.7 (CVE-2026-27212, fixed in 12.1.2; see [NVD](https://nvd.nist.gov/vuln/detail/cve-2026-27212)), and no CI/lint/test gate (DP-01).
- Nine Medium findings: three vulnerabilities (missing security headers, ineffective CSP, staging-host leakage) and six developer-practice issues.
- The biggest process gap is the absence of CI, linting and automated tests on every change.

## 2. Scope and Methodology

- In scope: tracked source in `ceosuite/`, `workwise/`, `shared/`, `scripts/`, `docs/`, root config (`package.json`, `render.yaml`, `.env.example`, `.gitignore`), git history.
- Out of scope: live production hosts, `mirror/`, `dist/`, `dist-reference/` (gitignored build/archive output), third-party services (Google Maps, Matterport, WhatsApp).
- Method: pattern search for dangerous sinks (innerHTML, eval, window.open, storage), secret scanning of tree and history, configuration review, dependency/version identification, advisory lookup, manual code reading of contact, navigation, enquiry and dev-server code.
- Limitations: no dynamic testing or live exploitation was performed; there is no backend, so server-side classes (SQLi, SSRF, auth) do not apply. The site is static; findings reflect that architecture. Dependencies are vendored copies, so no `npm audit` is possible.

Severity scale: Critical (remote compromise, no preconditions), High (serious impact or critical-rated CVE), Medium (meaningful weakness needing conditions), Low (hardening/defence-in-depth), Info (observation).

## 3. Findings Overview

| ID | Severity | Title |
|---|---|---|
| VA-01 | High | Vendored Swiper 11.0.7 affected by prototype pollution (CVE-2026-27212) |
| VA-02 | Medium | No HTTP security headers configured at the host |
| VA-03 | Medium | Content-Security-Policy is ineffective and inconsistently applied |
| VA-04 | Medium | Staging host (prelive.ceosuite.com) leaks into production pages |
| VA-05 | Low | Unescaped HTML from data files injected with innerHTML (latent stored XSS) |
| VA-06 | Low | Third-party iframes are not sandboxed |
| VA-07 | Low | target="_blank" links without rel="noopener noreferrer" |
| VA-08 | Low | WordPress implementation details disclosed in markup |
| VA-09 | Low | Malformed inline onclick handler on career pages |
| VA-10 | Low | Enquiry answers (PII) persisted in sessionStorage |
| VA-11 | Low | Development server hardening gaps |
| VA-12 | Low | Declared Node runtime range includes end-of-life version |
| VA-13 | Info | Enquiries hand user data to third-party URL schemes |
| VA-14 | Info | Secrets and repository exposure review: no secrets found |
| DP-01 | High | No CI/CD, linting, formatting or automated gate |
| DP-02 | Medium | Test suite is scattered and not wired into npm scripts |
| DP-03 | Medium | Dense, minified-style source and monolithic files |
| DP-04 | Medium | Duplicated helpers and global namespace coupling |
| DP-05 | Medium | Generated and bulky artefacts committed; repository bloat |
| DP-06 | Medium | Vendored third-party code has no provenance or update process |
| DP-07 | Medium | Inline scripts, handlers and styles block a strict CSP |
| DP-08 | Low | Errors are silently swallowed |
| DP-09 | Low | Debug output and local paths left in production code |
| DP-10 | Low | Duplicate and ambiguous content files |
| DP-11 | Low | Vague commit messages and no change policy |
| DP-12 | Low | Planning documents sprawl without an index |

## 4. Vulnerability Findings

### VA-01: Vendored Swiper 11.0.7 affected by prototype pollution (CVE-2026-27212)

- **Severity:** High
- **Weakness:** CWE-1321
- **Location:** shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/js/app.js; same in workwise/wp-content/themes/ceo-suite-workwise/js/app.js
- **Description:** Both recovered theme bundles embed Swiper 11.0.7. Advisories list versions 6.5.1 to 12.1.1 as vulnerable (OSV/NVD CVSS 4.0 ≈ 9.4). Fixed in 12.1.2.
- **Impact:** Prototype pollution via crafted objects passed to Swiper helpers. Practical exposure here is low because no attacker-controlled objects are passed to Swiper, but the library is flagged by every scanner and fails compliance checks.
- **Remediation:** Upgrade the bundle to Swiper ≥ 12.1.2 or replace it with the project's own carousels. Record library versions in a manifest (see DP-06).

### VA-02: No HTTP security headers configured at the host

- **Severity:** Medium
- **Weakness:** CWE-693 / CWE-1021
- **Location:** render.yaml (no `headers:` block)
- **Description:** The Render static service defines only redirects. No Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options / frame-ancestors, Referrer-Policy or Permissions-Policy are set.
- **Impact:** Pages can be framed by any site (clickjacking), MIME sniffing is allowed, and referrer data leaks to third parties. `frame-ancestors` cannot be delivered through a `<meta>` CSP, so the existing meta tag cannot compensate.
- **Remediation:** Add a `headers:` section in render.yaml for `/*`: HSTS (max-age 31536000; includeSubDomains), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a CSP including `frame-ancestors 'self'`.

### VA-03: Content-Security-Policy is ineffective and inconsistently applied

- **Severity:** Medium
- **Weakness:** CWE-1021 / CWE-79 (mitigation gap)
- **Location:** 347 of 428 HTML pages; absent from index.html, workwise/*.html, partials/*, localized workwise pages
- **Description:** The only policy is `connect-src 'self'; form-action 'self'` (meta tag). There is no default-src, script-src, object-src, base-uri or frame-src. 81 pages (including the root index.html and all partials) have no policy at all.
- **Impact:** Any XSS would run unrestricted: inline script, remote scripts, and framing are all allowed. Coverage is uneven so the control cannot be relied on.
- **Remediation:** Deliver one CSP via response header for all routes: `default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-src https://www.google.com https://my.matterport.com; img-src 'self' data:; frame-ancestors 'self'`. First remove inline handlers/styles (DP-07).

### VA-04: Staging host (prelive.ceosuite.com) leaks into production pages

- **Severity:** Medium
- **Weakness:** CWE-200 / CWE-1188
- **Location:** 347 pages, ~1,059 hrefs; e.g. 16 search forms with `action="https://prelive.ceosuite.com/en-my/"` and Workwise forms posting to `https://prelive.ceosuite.com/workwise/zh-hk/blogs/`
- **Description:** Recovered WordPress markup still points at the pre-live environment for links, canonicals, search form actions and inline scripts.
- **Impact:** Discloses internal environment naming, sends visitors' search terms to a non-production host, creates SEO duplication, and gives an attacker an additional, likely weaker, target. The CSP `form-action 'self'` will block those forms, so search is also broken.
- **Remediation:** Rewrite all `prelive.ceosuite.com` references to relative or production URLs in the recovery pipeline (`scripts/localize-mirror.mjs`) and add a `check.mjs` rule that fails the build if the hostname appears.

### VA-05: Unescaped HTML from data files injected with innerHTML (latent stored XSS)

- **Severity:** Low
- **Weakness:** CWE-79
- **Location:** ceosuite/js/pages/post.js (post.body), career.js (job.html), legal.js:8 (CEO_LEGAL), workwise/js/pages/blogs.js (post.body); 69 innerHTML/outerHTML uses across 34 files
- **Description:** Titles and short fields are escaped through `CEO.esc` / `WW.esc`, which is good practice, but article bodies, job descriptions and legal text are deliberately raw HTML from first-party `data/*.js`. URL parameters (`slug`, `type`) are only used for lookups or constrained to an allow-list, so no reflected XSS was found.
- **Impact:** Safe today because content is committed by the team. It becomes stored XSS the day this data is fed from a CMS, form, or any untrusted source.
- **Remediation:** Sanitise rich content at build time or with DOMPurify before insertion; add a comment/lint rule marking the three raw-HTML sinks as trusted-content only.

### VA-06: Third-party iframes are not sandboxed

- **Severity:** Low
- **Weakness:** CWE-1021
- **Location:** 41 Google Maps iframes, 5 Matterport iframes (`allow="autoplay; fullscreen; xr-spatial-tracking"`, no sandbox, no referrerpolicy)
- **Description:** Embeds run with full privileges of their own origin and receive the page URL as referrer (Matterport tag has no referrerpolicy).
- **Impact:** Limited, cross-origin isolation already applies. Privacy exposure and reliance on third-party availability.
- **Remediation:** Add `referrerpolicy="strict-origin-when-cross-origin"` and `sandbox="allow-scripts allow-same-origin allow-popups"` where the embed works with it; load maps on user click for privacy.

### VA-07: target="_blank" links without rel="noopener noreferrer"

- **Severity:** Low
- **Weakness:** CWE-1022
- **Location:** ~570 occurrences in HTML/JS (e.g. atlas-state-map.js:24 sets noopener; many recovered pages do not)
- **Description:** Reverse tabnabbing is mitigated by default in modern browsers, but not in older ones.
- **Impact:** Minimal on current browsers.
- **Remediation:** Add `rel="noopener noreferrer"` through a build-time rewrite or the link checker.

### VA-08: WordPress implementation details disclosed in markup

- **Severity:** Low
- **Weakness:** CWE-200
- **Location:** 347 pages: ~694 `wp-json/` links, `wp-content`/`wp-includes` asset paths, REST namespaces `ceo-suite/v1/location-listing`, `location-hero`, `ceo/v1/location-near-you`
- **Description:** Recovered head markup advertises the original CMS, its REST namespaces and theme names although the site is now static.
- **Impact:** Fingerprinting aid for attackers; also dead links and wasted bytes.
- **Remediation:** Strip `<link rel="https://api.w.org/">`, `wp-json` and generator tags during recovery; rename `wp-content` asset paths.

### VA-09: Malformed inline onclick handler on career pages

- **Severity:** Low
- **Weakness:** CWE-710 / CWE-79 (CSP blocker)
- **Location:** ceosuite/career/marketing-manager-ceo-suite.html:562, sales-amp-business-development-manager.html:562, sales-business-development-manager-1.html:551
- **Description:** Handler contains `new url(https://prelive.ceosuite.com/…/document.referrer)`: wrong casing, unquoted URL, `return` outside a function. The expression is a syntax error so the "Back" behaviour never works.
- **Impact:** Functional bug, leaks staging URL (VA-04), and inline handlers prevent a strict script-src policy.
- **Remediation:** Replace with an external script using `history.back()` when same-origin referrer exists; remove the inline attribute.

### VA-10: Enquiry answers (PII) persisted in sessionStorage

- **Severity:** Low
- **Weakness:** CWE-922
- **Location:** shared/js/enquiry-flow.js:379-405
- **Description:** Name, email, phone and message fields are saved as a draft in plaintext. They are removed on completion (line 405) but remain if the user abandons the form on a shared device until the tab closes.
- **Impact:** Readable by any script on the origin (amplifies any XSS) and by the next user of an unattended session.
- **Remediation:** Exclude contact fields from the draft or clear after a short idle timeout; document retention in the privacy policy.

### VA-11: Development server hardening gaps

- **Severity:** Low
- **Weakness:** CWE-22 / CWE-693
- **Location:** scripts/serve.mjs
- **Description:** Positive: binds 127.0.0.1, GET/HEAD only, blocks dotfiles, `scripts/` and `reports/`, and prevents `../` traversal. Gaps: serves the whole repo root (docs, package.json, git-tracked reports), does not resolve symlinks (`fs.realpath`) before the root check, sends no `X-Content-Type-Options`, and the dotfile regex `/[\\/\\\\]/` is redundant.
- **Impact:** Local-only; risk arises if a developer changes the bind address or runs it on a shared machine.
- **Remediation:** Use `fs.realpathSync` in the root check, serve an allow-list of folders, add nosniff, and keep the loopback bind.

### VA-12: Declared Node runtime range includes end-of-life version

- **Severity:** Low
- **Weakness:** CWE-1104
- **Location:** package.json `engines.node: ">=18"`
- **Description:** Node 18 reached end of life in April 2025 and no longer receives security fixes. No `.nvmrc` pins the version.
- **Impact:** Build and dev tooling may run on an unpatched runtime.
- **Remediation:** Set `>=22` (current LTS) and add `.nvmrc`.

### VA-13: Enquiries hand user data to third-party URL schemes

- **Severity:** Info
- **Weakness:** CWE-359
- **Location:** shared/js/contact.js (whatsappUrl, mailtoUrl, send)
- **Description:** There is no backend: forms build `wa.me` and `mailto:` links from form values. Input is URL-encoded, `Object.hasOwn` guards template keys, `opener` is nulled, and nothing is auto-sent. No injection issue found.
- **Impact:** Messages are processed by WhatsApp/email clients outside the company's control; no server-side validation, spam filtering or audit trail exists.
- **Remediation:** State this in the privacy policy; consider a server-side form endpoint with validation and rate limiting if volume grows.

### VA-14: Secrets and repository exposure review: no secrets found

- **Severity:** Info
- **Weakness:** CWE-540
- **Location:** tree + 104 commits
- **Description:** `.env` is gitignored and untracked; `env.mjs` emits only four whitelisted public contact values even though it merges `process.env`. No API keys, private keys or tokens found in tree or history (pattern scan). `.env.example` contains real business phone/email, which are public by design. `scripts/test-company-photo-orbit.py:51` hard-codes a local Windows user path.
- **Impact:** None for secrets. Minor local-username disclosure in a committed script.
- **Remediation:** Use `tempfile` in that script. Keep the "never put secrets in .env" rule and add a secret-scan step to CI.

## 5. Developer Practices Findings

### DP-01: No CI/CD, linting, formatting or automated gate

- **Priority:** High
- **Location:** repo root (no .github/, no eslint/prettier/editorconfig)
- **Description:** Nothing runs on push or pull request. `npm run check` exists but is manual; Render builds whatever is on main.
- **Recommendation:** Add a GitHub Actions workflow running `npm run check`, node tests, link check, a secret scanner (gitleaks) and ESLint; protect `main`.

### DP-02: Test suite is scattered and not wired into npm scripts

- **Priority:** Medium
- **Location:** scripts/test-*.py (~80 Playwright scripts), scripts/*.test.mjs
- **Description:** Only `test:recovery` is exposed in package.json. Python tests need undocumented setup, hard-code paths and have no common runner, so regressions cannot be detected reliably.
- **Recommendation:** Add `npm test` that runs the node tests, and a documented `pytest`/Playwright target; remove obsolete one-off visual scripts.

### DP-03: Dense, minified-style source and monolithic files

- **Priority:** Medium
- **Location:** shared/js/brand-pages.js (1,957 lines), chat-preview.js:94, site-search.js:6, regional-navigation.js, office-*.js
- **Description:** Many files place whole features on single lines with chained statements, making review, diffing and security audit difficult. brand-pages.js mixes navigation, atlas, forms, blog and search concerns.
- **Recommendation:** Split by feature into modules, format with Prettier, enforce a max line length.

### DP-04: Duplicated helpers and global namespace coupling

- **Priority:** Medium
- **Location:** ceosuite/js/components.js vs workwise/js/components.js; window.CEO_*, WW_*, SiteLocale, BrandView
- **Description:** `esc`, `qs`, `fmtDate`, header/footer builders are copy-pasted per brand; state shared via window globals; ES5 IIFEs coexist with ES modules.
- **Recommendation:** Move shared utilities to `shared/js` as an ES module and import them; reduce window globals.

### DP-05: Generated and bulky artefacts committed; repository bloat

- **Priority:** Medium
- **Location:** shared/js/env.generated.js (tracked), reports/**/*.json, wireframes/, .git ≈ 1.2 GB, 2,308 tracked files
- **Description:** A generated file is tracked although the build regenerates it, so diffs carry noise and values may go stale. Large binaries (media, images) live directly in git history without LFS; cloning is slow.
- **Recommendation:** Gitignore `env.generated.js`, move media to Git LFS or object storage, prune report snapshots, consider `git filter-repo` for history.

### DP-06: Vendored third-party code has no provenance or update process

- **Priority:** Medium
- **Location:** shared/site-assets/**, shared/js/vendor/paper-shaders, WordPress theme bundles (jQuery 3.7.1, Swiper 11.0.7, Leaflet 1.9.4)
- **Description:** Libraries are minified inside recovered bundles with no manifest of name, version, licence and source, so CVEs like VA-01 are found only by accident.
- **Recommendation:** Create `THIRD_PARTY.md` (or SBOM) listing each library/version; add Dependabot/Renovate or a periodic check.

### DP-07: Inline scripts, handlers and styles block a strict CSP

- **Priority:** Medium
- **Location:** recovered HTML (inline onclick, `<script>` blocks), `style="…"` strings generated in ceosuite/js/pages/*.js and workwise/js/pages/*.js
- **Description:** Inline code is used throughout, forcing `unsafe-inline` if CSP is ever enforced.
- **Recommendation:** Move to classes and external scripts; adopt nonces or hashes in the CSP rollout (VA-03).

### DP-08: Errors are silently swallowed

- **Priority:** Low
- **Location:** contact.js (`.catch(()=>{})`), enquiry-flow.js:387 `catch{}`, brand-pages.js, navigation.js
- **Description:** Empty catch blocks hide template-load and storage failures, so users see dead buttons with no diagnostics.
- **Recommendation:** Log through one small reporting helper and show a user-facing fallback.

### DP-09: Debug output and local paths left in production code

- **Priority:** Low
- **Location:** 18 console.log/debug calls in shared/js, ceosuite/js, workwise/js; test-company-photo-orbit.py:51
- **Description:** Console noise ships to visitors; a developer path is committed.
- **Recommendation:** Strip console calls at build; ESLint `no-console`; parameterise paths.

### DP-10: Duplicate and ambiguous content files

- **Priority:** Low
- **Location:** location/lotte-center-copy.html, blog/*-2.html and *-3.html, news/*-2.html pairs
- **Description:** Copy/suffix pages create duplicate content, confusing routing and larger attack/maintenance surface.
- **Recommendation:** Delete or redirect duplicates; keep canonical slugs.

### DP-11: Vague commit messages and no change policy

- **Priority:** Low
- **Location:** git log ("card bug", "template update")
- **Description:** Messages do not describe what or why, hampering audit and rollback. Single developer pushes directly to main.
- **Recommendation:** Adopt Conventional Commits, use pull requests, add a PR template with a security checklist.

### DP-12: Planning documents sprawl without an index

- **Priority:** Low
- **Location:** docs/*-plan.md (14 files)
- **Description:** Many overlapping plans, some likely stale; no security or architecture overview, no SECURITY.md.
- **Recommendation:** Archive completed plans, add `docs/README.md`, and a `SECURITY.md` with a contact route.

## 6. Positive Observations

- Output escaping helper (`esc`) used consistently for titles, dates, image paths and attributes in page scripts.
- `.env` is gitignored, not tracked, and the build whitelists exactly four public values; deploy.test.mjs asserts that other env vars do not reach the browser.
- Dev server binds to loopback, rejects non-GET methods, blocks dotfiles, scripts/reports and `../` traversal.
- No `eval`, `new Function`, `document.write` or string `setTimeout` found in first-party code.
- Links opened by script use `noopener`; contact flow never auto-sends messages and guards template keys with `Object.hasOwn`.
- Fetches of page fragments verify same-origin and site/language before DOM insertion (navigation.js).
- Zero runtime npm dependencies, so no npm supply-chain exposure.

## 7. Remediation Roadmap

| Phase | Actions |
|---|---|
| Now (this week) | VA-01 upgrade/replace Swiper; VA-02 add security headers in render.yaml; VA-04 purge prelive references; VA-09 fix career handlers |
| Next (2 weeks) | VA-03 enforce CSP via header; DP-01 CI pipeline with secret scan and lint; DP-02 `npm test`; VA-12 Node LTS |
| Later (quarter) | DP-03/04 refactor and formatting; DP-05 history/media cleanup; DP-06 SBOM; VA-05 sanitiser; VA-10 PII draft policy |

## 8. Disclaimer

This report is based on static review at a point in time and does not guarantee the absence of other vulnerabilities. Re-test after remediation, and perform dynamic testing against the deployed site before relying on it.

## References

- [CVE-2026-27212 (NVD)](https://nvd.nist.gov/vuln/detail/cve-2026-27212)
- [CVE-2026-27212 (OSV)](https://osv.dev/vulnerability/CVE-2026-27212)
- [Snyk: swiper prototype pollution](https://security.snyk.io/vuln/SNYK-JS-SWIPER-15322690)
