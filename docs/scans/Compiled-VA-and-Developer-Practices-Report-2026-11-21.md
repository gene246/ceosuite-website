CONFIDENTIAL / INTERNAL USE

Vulnerability Assessment& Developer Practices

Consolidated review report

CEO SUITE + Work Wise static website

| DOCUMENT CONTROL | DETAIL |
|---|---|
| Report date | 21 November 2026 (Asia/Singapore) |
| Assessment basis | Fresh local source review + existing Markdown and HTML reports |
| Revision / baseline | 1.0 | main @ d4f24dc35bc5 |
| Prepared by | Codex automated assessment, requested by the repository owner |
| Change authority | Assessment and reporting only. No remediation applied. |
| Target | E:\Projects\ceosuite-website |

30 labelled review items

26 original entries reconciled. Four additional developer-practice findings. Security risks, correctness defects and process priorities are explicitly distinguished.

The report includes code examples, evidence locations, a remediation sequence and full original reports as embedded reference attachments. Earlier claims are retained for traceability and corrected in the main assessment.

01 / Management brief

## Management brief

Address dependency hygiene, browser policy and data retention first.

The reviewed architecture is a static website. No Critical or High remote compromise was demonstrated. The principal open security questions concern an affected embedded library, configuration controls that need deployed-header verification, and enquiry data retained in the browser. This is a Moderate remediation posture based on judgement, not a compliance certification or a calculated risk score.

| REVIEW REGISTER | MEDIUM | LOW | INFO | TOTAL |
|---|---|---|---|---|
| VA entries - risks, defects and observations | 3 | 6 | 5 | 14 |
| Developer practices - engineering priority | 10 | 6 | 0 | 16 |
| Total review items (not vulnerability count) | 13 | 12 | 5 | 30 |

Read the ratings correctly

VA-01 is Medium conditional site risk with High dependency-remediation priority; the maintainer's component score is Critical [R1]. VA-02/03 are source-confirmed configuration gaps with unverified production effects. VA-09 is a functional defect. VA-14 is a positive observation. Developer-practice ratings describe engineering priority and are not CVSS scores.

| FIRST DECISION | RELEVANT ITEMS |
|---|---|
| Schedule dependency inventory and a tested Swiper replacement/upgrade. | VA-01, DP-06 |
| Verify effective hosting headers; prepare a compatible CSP rollout. | VA-02, VA-03, DP-07 |
| Set a draft/chat retention policy and approve accurate legal copy. | VA-10, DP-15, DP-16 |
| Define a release gate and expand validation coverage. | DP-01, DP-02, DP-13 |

Verified outcomes

38 / 38 existing Node tests passed. The local link/media check passed within its limited scope. All 87 checked first-party JavaScript/module files parsed; three of 47 inline handlers failed. No application source, configuration, dependency or original report was changed.

Read next: scope and evidence boundaries, then the finding register. Use the PDF bookmarks to jump directly to a labelled item.

02 / Scope, method and limits

## Scope, method and limits

| INCLUDED | EXCLUDED / NOT VERIFIED |
|---|---|
| Current tracked source and configuration for both brands; shared browser modules; build/preview tooling; targeted documentation. | Live production/staging hosts, third-party services, traffic interception, exploitation and customer-data submission. |
| 2,308 tracked paths inventoried; 553 tracked text files pattern-screened; 176 tracked brand/root HTML files parsed. | No exhaustive manual review of all 2,308 files. Generated preview copies were not used as independent findings. |
| Existing docs/scans Markdown and HTML assessed together; every original VA/DP identifier retained. | No new full Git-history secret scan. The prior 104-commit result remains inherited evidence. |
| Read-only Node checks and existing tests; isolated syntax/path validation; authoritative advisory and browser-specification lookup. | No production deployment, DNS change, dependency installation, code fix, rebuild, or service message was performed. |

Method and evidence standard

Map an entry point to its input, effective control and sensitive operation. Check counterevidence before reporting a defect. Separate component presence from exploitable application reachability, and local configuration from deployed behaviour. Reconcile overlap by retaining existing IDs rather than counting the same issue again.

The review is a white-box source assessment with local regression and syntax checks. It is not a network penetration test, authenticated DAST assessment or complete supply-chain audit. The managed Codex Security registration service did not return a handoff; its waiting call was ended and the assessment was completed directly. No completed managed-scan ID or engine certification is claimed. There was no independent second reviewer.

Severity and confidence

Critical / High require demonstrated or strongly source-supported serious security impact in this application. Medium denotes a material conditional weakness or control gap; Low denotes limited-impact exposure or correctness/hardening work; Info records context, compatibility or a positive control. "Confirmed" refers to the observed source property, not automatically to remote exploitability. DP ratings are repair priorities.

Assessment date and external evidence

Vendor advisories and standards were checked on 21 November 2026. Product source was reviewed offline. Those external references do not constitute testing of the client's production infrastructure. No legal or regulatory compliance opinion is expressed.

03 / Architecture and trust boundaries

## Architecture and trust boundaries

| FLOW | CONTROL / OPEN QUESTION |
|---|---|
| Developer source -> Node build -> dist -> static host | Build copies index.html, ceosuite, workwise and shared. docs/scans, scripts, reports and .env are outside the production copy list. Hosting dashboard controls remain unknown. |
| Visitor URL -> locale resolver / local search -> DOM | Type/slug lookups, textContent and escaping constrain reviewed paths. Same-origin and brand/language checks protect partial navigation. No reflected XSS was established. |
| First-party content files -> rich HTML renderers | Raw article/legal/job HTML is trusted committed content today. A future CMS or user-content feed would create a different boundary. |
| Enquiry fields -> sessionStorage / WhatsApp / mailto | Browser drafts persist on pagehide; external clients receive encoded drafts after user action. App opening is not delivery confirmation. |
| External provider -> embedded frame; source -> preview server | Maps/Matterport use separate origins. Same-origin BrandView frames serve navigation. Preview server is loopback-only and has a Windows path-filter bypass. |

Protected assets

Visitor personal details, integrity of public content and enquiry destinations, build/release integrity, and confidential repository/report content. No application accounts, database, payment service or first-party authenticated API were identified in the reviewed static architecture.

Attacker assumptions

A remote visitor can choose URL/query inputs and supply form values. They are not assumed to write repository files, change trusted build variables, modify library prototypes, or control same-origin hosting. Source readers and local preview users have different access; a local-only weakness is not promoted to a production compromise without that missing exposure.

Positive controls retained from the first report

Contextual text escaping; constrained article selection; same-origin partial-page validation; public-environment output allow-list; encoded messaging URLs; opener protection in the contact engine; no automatic message delivery; loopback preview binding; production export allow-list. Zero declared npm runtime dependencies reduces one dependency channel but does not remove vendored-code exposure.

04 / Vulnerability review register

## Vulnerability review register

These 14 entries include security gaps, a correctness defect and observations. They must not be described as 14 confirmed exploitable vulnerabilities.

| ID | CURRENT RATING | TYPE / DISPOSITION |
|---|---|---|
| VA-01 | Medium | Affected Swiper code remains bundled Component confirmed; exploit conditional |
| VA-02 | Medium | Security headers are absent from the blueprint Confirmed in source; live headers unknown |
| VA-03 | Medium | The existing CSP covers only forms and connections Confirmed partial policy |
| VA-04 | Low | Recovered pages retain active staging destinations Confirmed references; behaviour varies by handler |
| VA-05 | Low | Rich-content renderers rely on trusted HTML Latent risk; no active reflected XSS established |
| VA-06 | Info | Third-party embeds lack explicit sandbox limits Confirmed attributes; no origin escape shown |
| VA-07 | Info | New-tab links lack explicit opener policy Confirmed markup; modern-browser mitigation exists |
| VA-08 | Info | Static markup discloses legacy CMS details Confirmed metadata; backend not established |
| VA-09 | Low | Three career-page handlers do not parse Reproduced by syntax compilation |
| VA-10 | Low | Enquiry drafts retain personal fields after handoff Confirmed retention path; no external theft shown |
| VA-11 | Low | Preview-server path filtering differs on Windows Source-level path bypass reproduced |
| VA-12 | Low | The runtime declaration permits unsupported Node lines Confirmed declaration; host runtime unverified |
| VA-13 | Info | Enquiries open drafts in external messaging apps Intended handoff; no automatic delivery |
| VA-14 | Info | No credential exposure established in the current review No match is not a clean-bill guarantee |

05 / Developer-practices register

## Developer-practices register

The 12 original practice entries are retained; DP-13 to DP-16 are additional findings from this review. Ratings are engineering priorities.

| ID | PRIORITY | PRACTICE / FINDING |
|---|---|---|
| DP-01 | Medium | No repository-defined release gate |
| DP-02 | Medium | Tests exist without one discoverable execution path |
| DP-03 | Medium | Large first-party modules increase review cost |
| DP-04 | Medium | Shared helpers depend on duplicated global contracts |
| DP-05 | Medium | Generated configuration and validation artifacts are tracked |
| DP-06 | Medium | Vendored dependencies lack a complete version inventory |
| DP-07 | Medium | Inline behaviour complicates a consistent CSP |
| DP-08 | Low | Some recoverable failures have no diagnostic signal |
| DP-09 | Low | A browser test assumes a specific Windows user path |
| DP-10 | Low | Similar slugs need an explicit canonical-content policy |
| DP-11 | Low | Some commit subjects provide weak audit context |
| DP-12 | Low | Project documentation lacks a clear ownership index |
| DP-13 | Medium | The local checker does not cover shared code or root routes [NEW] |
| DP-14 | Medium | The production build also writes source-preview output [NEW] |
| DP-15 | Low | Closing the chat preview does not clear entered details [NEW] |
| DP-16 | Medium | Public legal pages contain unapproved template placeholders [NEW] |

SECURITY & EXPOSURE REVIEW  /  VA-01

Affected Swiper code remains bundled

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Dependency risk | Component confirmed; exploit conditional | High |

What the review establishes

Both theme bundles identify Swiper 11.0.7 and contain the affected merge pattern. The maintainer identifies CVE-2026-27212, patched in 12.1.2 [R1]. Its published proof changes Array.prototype.indexOf before merging crafted data. Reviewed site initializers use developer-defined options; no attacker-controlled object path or application-level compromise was established. The upstream Critical 9.4 score is not a demonstrated Critical exposure of this website.

Source evidence

shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/js/app.js:1707,1862-1878,9611

shared/site-assets/prelive.ceosuite.com/workwise/wp-content/themes/ceo-suite-workwise/js/app.js:1707

ceosuite/career/marketing-manager-ceo-suite.html:124

Observed code / configuration

```
/* Swiper 11.0.7 */
// Merge helper, excerpt:
t = ["__proto__", "constructor", "prototype"];
return t.indexOf(e) < 0;
```

Recommended next change - not applied

Plan a compatible upgrade or retire unused bundled sliders. Inventory the embedded dependency and regression-test all remaining sliders. High remediation priority for dependency hygiene; Medium conditional site risk until reachability is established.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-02

Security headers are absent from the blueprint

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Configuration gap | Confirmed in source; live headers unknown | Medium |

What the review establishes

The static-host blueprint declares redirects but no security-header rules. Missing framing and MIME controls are a hardening gap, not proof of an exploited clickjacking attack. Render dashboard settings, CDN defaults, TLS and effective production headers were not inspected. A default browser referrer policy also prevents treating absence of an explicit header as proof of full-URL disclosure.

Source evidence

render.yaml:2-15

scripts/serve.mjs:67-69

Suggested blueprint excerpt - not applied

```
headers:
  - path: /*
    name: X-Content-Type-Options
    value: nosniff
  - path: /*
    name: Referrer-Policy
    value: strict-origin-when-cross-origin
```

Recommended next change - not applied

Define and verify a shared header baseline on every route. Choose frame-ancestors around the same-origin BrandView frames. Assess HSTS only after confirming HTTPS and subdomain readiness; do not enable includeSubDomains or preload indiscriminately [R3, R4].

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-03

The existing CSP covers only forms and connections

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Browser hardening | Confirmed partial policy | Medium |

What the review establishes

A CSP meta tag is present in 158 of 176 tracked brand/root HTML files. It limits connect-src and form-action but leaves scripts, objects and base URLs unrestricted. It is useful within its two directives and should not be called wholly ineffective. A meta policy cannot enforce frame-ancestors. The older 347/428 count used a different file population and is not evidence of a change in coverage [R3].

Source evidence

scripts/import-design.py:324

ceosuite/career/marketing-manager-ceo-suite.html

shared/js/brand-view.js:121-124

Observed code / configuration

```
<meta http-equiv="Content-Security-Policy"
      content="connect-src 'self'; form-action 'self'">
```

Recommended next change - not applied

Inventory actual scripts, fonts, images, frames and inline code before introducing a header policy. Trial CSP in Report-Only, resolve violations, then enforce. Preserve same-origin frames used by BrandView and approved Maps/Matterport embeds; a blanket default-src proposal is not ready for deployment.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-04

Recovered pages retain active staging destinations

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Configuration / routing | Confirmed references; behaviour varies by handler | Medium |

What the review establishes

The fresh HTML parse found 17 absolute staging form actions and 2,668 attributes beginning with the staging origin. This includes metadata, language links and other attributes, not 2,668 confirmed leaks. Shared JavaScript intercepts recognised search forms, CSP can block cross-origin form submission, and locale generation replaces canonical links. Local /shared/site-assets/prelive.ceosuite.com paths are local assets, not remote requests.

Source evidence

ceosuite/blog/ceo-suite-launches-its-blog-2.html

workwise/blog.html

shared/js/brand-pages.js:1256-1264

scripts/locale-routes.mjs:44-49

Observed staging action - attributes abridged

```
<form role="search" method="get"
      class="search-form"
      action="https://prelive.ceosuite.com/en-my/">
```

Recommended next change - not applied

Review each live URL by role. Rewrite unintended remote actions and navigation, retain required source attribution, and add build assertions for executable destinations. Do not rename all local asset paths solely because their directory contains the staging hostname. Verify no-script fallbacks separately.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-05

Rich-content renderers rely on trusted HTML

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Trust-boundary risk | Latent risk; no active reflected XSS established | Low |

What the review establishes

Article bodies, job HTML and legal copy enter innerHTML without sanitization. Their current sources are first-party JavaScript data files. URL type is allow-listed and slugs select existing records; they are not directly interpolated as raw article HTML. A source writer already controls shipped scripts, so this is not a newly established attacker capability today. The trust boundary would change with a CMS or user-supplied content.

Source evidence

ceosuite/js/pages/post.js:7-9,19-23

ceosuite/js/pages/career.js:6-7,15-18

ceosuite/js/pages/legal.js:8

workwise/js/pages/blogs.js:18-24

Observed code / configuration

```
'<div class="article__body">' + post.body + '</div>'
// post is selected from window.CEO_BLOG / CEO_NEWS.
```

Recommended next change - not applied

Document the trusted-content contract. Use textContent for plain strings and introduce an explicit rich-HTML allow-list/sanitization step before connecting an untrusted content source. Do not assume text escaping also validates URL schemes.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-06

Third-party embeds lack explicit sandbox limits

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Info | Third-party observation | Confirmed attributes; no origin escape shown | Low |

What the review establishes

The tracked-page inventory contains 27 Google Maps and five Matterport frames, all without sandbox attributes. Cross-origin browser isolation still applies; these frames do not inherit unrestricted access to the parent origin. Missing sandbox is not, by itself, a demonstrated vulnerability or a clickjacking control. The previous 41/5 count is retained as historical inventory only.

Source evidence

ceosuite/

workwise/

shared/js/brand-view.js

Illustrative policy attribute - URL abridged; not applied

```
<iframe src="https://my.matterport.com/..."
         loading="lazy"
         referrerpolicy="strict-origin-when-cross-origin">
</iframe>
```

Recommended next change - not applied

Define allowed embed capabilities and an explicit referrer policy, test provider compatibility, and consider click-to-load. Do not apply third-party restrictions blindly to same-origin BrandView frames. Keep embed availability and privacy review separate from an origin-isolation vulnerability.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-07

New-tab links lack explicit opener policy

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Info | Compatibility hardening | Confirmed markup; modern-browser mitigation exists | Low |

What the review establishes

There are 856 target=_blank anchors in tracked HTML; 527 lack explicit noopener/noreferrer. Modern HTML semantics give ordinary _blank links implicit noopener, so these counts are not 527 exploitable tabnabbing flaws. Script-based enquiry handoffs separately null opener or request noopener. Legacy browser behaviour remains a compatibility consideration.

Source evidence

ceosuite/ and workwise/ tracked HTML

shared/js/contact.js:229-242

HTML Standard, link-type-noopener [R5]

Suggested compatibility pattern - not applied

```
<a href="https://example.com/" target="_blank"
   rel="noopener">External page</a>
```

Recommended next change - not applied

Adopt explicit rel=noopener for clarity and older clients. Add noreferrer only when suppressing referrer information is intended; it is a privacy choice, not a prerequisite for opener isolation.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-08

Static markup discloses legacy CMS details

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Info | Fingerprinting observation | Confirmed metadata; backend not established | Low |

What the review establishes

Recovered markup names WordPress REST routes, theme directories, wp-json, pingback and XML-RPC URLs. These strings identify the original platform but do not prove that WordPress, its plugins or an exploitable administrative endpoint runs on the static deployment. Empty nonce fields are not exposed credentials. Original claims about additional likely-weaker infrastructure are unverified.

Source evidence

ceosuite/career/marketing-manager-ceo-suite.html:15,119,128

shared/site-assets/prelive.ceosuite.com/

Observed settings excerpt - fields omitted

```
var wpApiSettings = {
  root: "https://prelive.ceosuite.com/en-sg/wp-json/",
  nonce: ""
};
```

Recommended next change - not applied

Remove unused remote CMS metadata and settings through the import pipeline when safe. Preserve licensing and source attribution. Verify whether a route is actually served before reporting a backend CVE against the current static site.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-09

Three career-page handlers do not parse

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Correctness defect | Reproduced by syntax compilation | Low |

What the review establishes

All three inline handlers fail JavaScript compilation with &quot;missing ) after argument list&quot;. The malformed new url expression contains an unquoted URL. This is a real functional defect and a CSP migration obstacle, not evidence of XSS. A return statement is valid inside an event handler; the earlier &quot;return outside a function&quot; diagnosis was incorrect. The href fallback can still navigate even when the handler fails.

Source evidence

ceosuite/career/marketing-manager-ceo-suite.html:562

ceosuite/career/sales-amp-business-development-manager.html:562

ceosuite/career/sales-business-development-manager-1.html:551

Suggested progressive-enhancement pattern - not applied

```
<a href="../careers.html" data-career-back>Back</a>
// External script can attach the optional back behaviour.
```

Recommended next change - not applied

Remove the malformed inline handler and implement the optional history behaviour in the existing external career/navigation script. Keep a normal careers link as the no-script fallback and test both direct entry and same-origin back navigation.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-10

Enquiry drafts retain personal fields after handoff

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Privacy / retention | Confirmed retention path; no external theft shown | Low |

What the review establishes

The pagehide handler serializes the full answers map to sessionStorage without an expiry or field allow-list. Name, email, phone and message may be included. Contact.send does not clear it; the only removal is in the navbar reset handler. The old claim that drafts are removed on completion is incorrect. Storage is origin-scoped but readable by same-origin scripts, and shared-tab reuse extends exposure.

Source evidence

shared/js/enquiry-flow.js:320-323,377-389,394-405

Observed saveDraft excerpt - try/catch omitted

```
sessionStorage.setItem(draftKey, JSON.stringify({
  locale: document.documentElement.lang,
  purpose, index, answers: [...answers]
}));
```

Recommended next change - not applied

Choose a documented draft policy: omit personal fields or obtain an intentional restore choice, expire drafts, provide a clear action, and define cleanup on handoff. Avoid clearing on app opening if the product must preserve failed sends. Remove listeners and references when views are retired.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-11

Preview-server path filtering differs on Windows

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Local file exposure | Source-level path bypass reproduced | Low |

What the review establishes

The deny-list recognises forward-slash scripts/reports paths before Windows filesystem normalization. /scripts%5Cserve.mjs decodes to a backslash path that misses the regex but resolves inside scripts; case variants also matter on case-insensitive filesystems. docs is served by design. Dotfiles and lexical traversal are blocked, and the server binds 127.0.0.1. No remote exposure, credential read or symlink escape was demonstrated.

Source evidence

scripts/serve.mjs:34-38,60-72

Observed code / configuration

```
// Current deny-list:
/^\/(?:scripts|reports)(?:\/|$)/.test(urlPath)
// Windows case checked offline:
// /scripts%5Cserve.mjs -> /scripts\serve.mjs
```

Recommended next change - not applied

Normalize separators and casing before policy checks or, preferably, allow only public roots. Resolve real filesystem paths before enforcing containment. Keep loopback binding and add nosniff. This issue affects developer preview, not the Render static runtime.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-12

The runtime declaration permits unsupported Node lines

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Toolchain hygiene | Confirmed declaration; host runtime unverified | Low |

What the review establishes

engines.node >=18 permits unsupported Node 18 and 20 as well as newer releases. The local assessment used Node v22.13.0; this does not identify Render&#x27;s actual build version or prove that the local patch level is current. Node is build/preview tooling here, not a deployed application server. The previous description of Node 22 as the current LTS is time-dependent [R2].

Source evidence

package.json:19-21

render.yaml:7

Observed code / configuration

```
"engines": {
  "node": ">=18"
}
```

Recommended next change - not applied

Pin a supported major and maintain its security patch level in local development and hosting. At the assessment date, Node 26 is listed as Active LTS; validate compatibility before choosing a release. An open-ended lower bound alone is not an update policy.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-13

Enquiries open drafts in external messaging apps

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Info | Data-flow observation | Intended handoff; no automatic delivery | Info |

What the review establishes

Form values become encoded WhatsApp URL text or mailto subject/body values. The contact flow opens a visitor-controlled draft; the application does not send a message, create a booking, or confirm delivery. Data can appear in the external URL/client and browser history. Encoding and escaped HTML previews were verified in source and covered by existing tests; no injection path was established.

Source evidence

shared/js/contact.js:176-184,220-252

scripts/contact-templates.test.mjs:105-140

Observed code / configuration

```
return 'mailto:' + ENV.email +
  '?subject=' + encodeURIComponent(subject) +
  '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
```

Recommended next change - not applied

Explain the external handoff, destinations and retention to visitors. Avoid treating app opening as successful delivery. If a backend is introduced later, design validation, rate limits and delivery status at that new boundary. Do not count absent backend controls as vulnerabilities of this static design.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

SECURITY & EXPOSURE REVIEW  /  VA-14

No credential exposure established in the current review

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Info | Positive control | No match is not a clean-bill guarantee | Info |

What the review establishes

A fresh high-signal credential-pattern screen covered 553 tracked text files with no matches. env.mjs emits only four intended public contact settings. The production copy list omits .env, scripts, reports and docs. The original report says it screened 104 commits; that historical result is preserved but was not independently repeated. No discovered credential was used and private .env contents were not printed.

Source evidence

scripts/env.mjs:48-66

scripts/build.mjs:28-36

.gitignore:1-3

scripts/deploy.test.mjs:51-74

Observed allow-list excerpt - Work Wise fields omitted

```
const config = {
  ceosuite: { whatsapp: cleanNumber(env.CEOSUITE_WHATSAPP_NUMBER),
              email: cleanEmail(env.CEOSUITE_CONTACT_EMAIL) },
  // Only the corresponding public Work Wise pair is also emitted.
};
```

Recommended next change - not applied

Keep public configuration separate from secrets, retain the output allow-list, and add current-tree and history secret scanning to a future gate. Zero npm runtime dependencies does not eliminate risk from vendored browser code. The committed local test path is a portability issue under DP-09.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-01

No repository-defined release gate

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Release controls | Confirmed local configuration gap | High |

What the review establishes

No tracked CI workflow, linter/formatter configuration or release-check script was found. Render&#x27;s buildCommand runs the build without invoking the available checks or tests. This supports a missing repository-defined gate, not the original assertions that nothing runs on every push or that branch protection is absent: hosted settings were not inspected. Process priority is separate from vulnerability severity.

Source evidence

package.json:6-18

render.yaml:6-8

repository root inventory

Observed code / configuration

```
branch: main
buildCommand: npm run build
staticPublishPath: ./dist
```

Recommended next change - not applied

Define one release verification command for existing checks and tests, then require it in the repository&#x27;s actual delivery workflow. Review hosted branch protection with the owner later. Formatting is a review aid; prioritize functional and security regression checks.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-02

Tests exist without one discoverable execution path

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Test operations | Confirmed; documentation partly exists | Medium |

What the review establishes

The fresh inventory contains seven Node test files and 66 test-*.py browser scripts. Only mirror.test.mjs has a dedicated package script. README documents several browser commands and their dependencies, so &quot;undocumented setup&quot; is too broad. Different hard-coded ports and ad hoc scripts still make complete coverage difficult to discover and reproduce.

Source evidence

package.json:6-18

scripts/*.test.mjs

scripts/test-*.py

README.md:Design validation / Validation and export

Observed code / configuration

```
"test:recovery": "node --test scripts/mirror.test.mjs"
// Seven *.test.mjs files exist; no npm test script.
```

Recommended next change - not applied

Expose a standard Node test target, distinguish read-only unit tests from build-dependent deployment tests, and document one browser runner with base URL and environment requirements. Classify old visual scripts before retiring them; do not delete useful regression checks just to reduce file count.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-03

Large first-party modules increase review cost

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Maintainability | Confirmed concentrated responsibilities | Medium |

What the review establishes

brand-pages.js combines page adaptation, navigation-related behaviour, forms, location controls and article rendering across 1,957 lines. Dense statements in custom modules obscure state transitions and increase the chance of incomplete fixes. Compiled third-party bundles and generated geography data are a different class; their size alone is not evidence of poor hand-written code.

Source evidence

shared/js/brand-pages.js:1-1957

shared/js/enquiry-flow.js:1-414

shared/js/chat-preview.js:94-101

Observed modular pattern worth extending

```
// Existing focused dependencies in enquiry-flow.js:
import {formatPrice} from './regional-settings.js';
import {mountSchedule,scheduleValid}
  from './enquiry-schedule.js';
```

Recommended next change - not applied

Format hand-written code consistently and extract only cohesive responsibilities when changing them. Add focused contracts/tests at existing module boundaries. Avoid a broad rewrite of recovered vendor bundles or geography data solely for aesthetic reasons.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-04

Shared helpers depend on duplicated global contracts

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Architecture consistency | Confirmed duplication; intentional brand differences exist | Medium |

What the review establishes

CEO and WW each define escaping/query/date helpers and publish globals. Additional SiteLocale, BrandView and BrandNavigation globals create ordering and availability contracts. Some duplication is legitimate because chrome and content differ by brand; the risk is shared behaviour drifting and implicit initialization order, not the mere presence of IIFEs.

Source evidence

ceosuite/js/components.js:25-29,104

workwise/js/components.js:24-28,48

shared/js/navigation.js:31-60

Observed global contract - equivalent shorthand excerpt

```
window.WW = { esc, qs, fmtDate, faqHtml, locationCard, ARROW };
// CEO exposes a separate, overlapping helper contract.
```

Recommended next change - not applied

Consolidate genuinely shared pure helpers when next touched and make module loading dependencies explicit. Retain brand-specific layout behaviour. Preserve existing global compatibility while moving consumers incrementally.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-05

Generated configuration and validation artifacts are tracked

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Repository hygiene | Confirmed tracking; clone-time claim unmeasured | Medium |

What the review establishes

The generated public configuration file is tracked and regenerated by tooling. Git also tracks 104 reports artifacts totalling about 60.8 MiB, plus wireframe images. Such files can be intentional evidence, so committing them is not inherently defective; the concern is unclear retention and source-of-truth rules. The original ~1.2 GB .git estimate and slow-clone claim were not remeasured.

Source evidence

shared/js/env.generated.js:1

scripts/env.mjs:71-74

.gitignore

reports/ and wireframes/ tracked inventory

Observed code / configuration

```
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, script);
// OUT_FILE is the tracked shared/js/env.generated.js.
```

Recommended next change - not applied

Choose whether generated contact configuration is a checked-in default or build-only output, and enforce that policy. Retain useful evidence with a deliberate size/expiry policy. Consider LFS or artifact storage for future large binaries. History rewriting is destructive and is not required by this report.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-06

Vendored dependencies lack a complete version inventory

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Dependency governance | Inventory gap confirmed; licences partly present | Medium |

What the review establishes

Swiper, jQuery and Leaflet are bundled or vendored outside npm dependency declarations. There is no complete component/version/source/update inventory. However, Paper Shaders includes NOTICE/LICENSE and the liquid-logo implementation has an MIT licence, so the old &quot;no provenance&quot; statement is too broad. Package-only scanning cannot identify all embedded components.

Source evidence

shared/site-assets/prelive.ceosuite.com/

shared/js/vendor/paper-shaders/NOTICE

shared/js/vendor/paper-shaders/LICENSE

shared/js/liquid-logo-reveal.LICENSE

Suggested inventory entry - not applied

```
{
  "component": "swiper", "version": "11.0.7",
  "status": "affected; upgrade planned",
  "advisory": "CVE-2026-27212", "patchedIn": "12.1.2"
}
```

Recommended next change - not applied

Create a component inventory or SBOM with exact versions, bundle locations, upstream source, licence, owner and patch status. Scan recovered bundles as well as npm metadata. Confirm which bundled features still execute before replacing them, and preserve all licence notices.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-07

Inline behaviour complicates a consistent CSP

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Browser-code hygiene | Confirmed; unsafe-inline is not the only option | Medium |

What the review establishes

Tracked HTML contains 47 inline event attributes across eight files and 635 script elements without src after excluding JSON and JSON-LD types. These counts include recovered script content, not 635 confirmed executable defects. Inline styles and dynamically assigned styles add CSP compatibility work. Inline code does not inevitably force unsafe-inline: external scripts, hashes, and carefully scoped policies are alternatives.

Source evidence

ceosuite/ and workwise/ tracked HTML

scripts/import-design.py:324

shared/js/enquiry-flow.js

Illustrative external-handler pattern - not applied

```
// External event registration avoids an onclick attribute.
document.querySelector('[data-career-back]')
  ?.addEventListener('click', event => {
    // Preserve the normal link unless back navigation is valid.
  });
```

Recommended next change - not applied

Externalize event attributes first, inventory executable script blocks separately from inert data, and adopt stable hashes where appropriate for static output. Treat style-src, script-src and CSP rollout as distinct tasks. Nonces need a trusted per-response mechanism and should not be constant values in a static export.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-08

Some recoverable failures have no diagnostic signal

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Error handling | Partly confirmed; user fallback already exists | Low |

What the review establishes

Storage failures are swallowed without an observable reason, and link preloads discard errors. However, Contact.send catches template failures, closes its reserved tab and shows a retry toast. Existing tests explicitly cover unavailable templates and HTML fallback responses. The old statement that these catches always produce dead buttons is not supported.

Source evidence

shared/js/enquiry-flow.js:379-387

shared/js/contact.js:96,245-249,294

scripts/contact-templates.test.mjs:120-140

Observed user-facing recovery already present

```
catch (_) {
  draftWindow?.close();
  toast('Your message could not be loaded. Please try again.');
  return false;
}
```

Recommended next change - not applied

Keep graceful degradation but add redacted, actionable diagnostics where a failure otherwise stays invisible. Report feature and error category rather than enquiry bodies or personal fields. Do not add noisy logging to catches that intentionally absorb cancellation.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-09

A browser test assumes a specific Windows user path

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Test portability | Path confirmed; production debug claim qualified | Low |

What the review establishes

The orbit browser test writes to one named user&#x27;s AppData path, which can fail on another machine. The earlier 18 production log/debug calls were not reproduced in the current first-party browser modules; the fresh 19 log/debug matches were CLI tooling. Vendor shader diagnostics are guarded by a performance flag, and contact console.warn is operational feedback.

Source evidence

scripts/test-company-photo-orbit.py:51

shared/js/vendor/paper-shaders/shaders/liquid-metal.js:384-389

shared/js/contact.js:216

Suggested portable replacement - not applied

```
from pathlib import Path
from tempfile import gettempdir
target = Path(gettempdir()) / "company-orbit-mobile.png"
orbit.screenshot(path=str(target))
```

Recommended next change - not applied

Use a configurable report directory or tempfile for test screenshots. Review vendor diagnostic flags rather than stripping every console call, and preserve actionable, non-sensitive operational warnings. No secret exposure was established from the committed username/path.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-10

Similar slugs need an explicit canonical-content policy

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Content maintenance | Similar names confirmed; equivalence not proven | Low |

What the review establishes

Copy, -2 and -3 slugs exist in recovered content. A suffix alone does not prove duplicate text: it may reflect a regional or language variant. Unexplained parallel pages can still confuse editors, search indexing and route ownership. The original suggestion to delete duplicates requires content and backlink analysis first.

Source evidence

ceosuite/location/lotte-center-copy.html

ceosuite/blog/ceo-suite-launches-its-blog-2.html

ceosuite/news/ceo-suite-3.html

shared/data/localization/routes.json

Observed path examples - no deletion proposed here

```
// Examples requiring editorial comparison:
// location/lotte-center-copy.html
// blog/ceo-suite-launches-its-blog-2.html
// news/ceo-suite-3.html
```

Recommended next change - not applied

Compare text, locale, canonical intent and inbound links before consolidation. Document canonical slugs and redirect intentional aliases. Preserve regional/language differences and current URL compatibility.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-11

Some commit subjects provide weak audit context

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Change traceability | Commit wording confirmed; remote policy unknown | Low |

What the review establishes

The subjects &quot;card bug&quot; and &quot;template update&quot; do not explain the affected behaviour, while several adjacent commits are clear and specific. This is inconsistent traceability rather than proof of a universally poor history. The local log cannot establish who may push to main, hosted PR requirements, or whether review happened outside Git.

Source evidence

git log: 67e91d9

git log: c14aa8f

git log: d4f24dc

Observed recent commit subjects

```
67e91d9  card bug
c14aa8f  template update
d4f24dc  Implement shared regional settings and fix enquiry and office UI
```

Recommended next change - not applied

Use concise subjects that name the affected flow and behaviour, with a reason and validation for material changes. A particular Conventional Commits syntax is optional. Review remote branch/review controls separately; no Git history was changed.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-12

Project documentation lacks a clear ownership index

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Documentation governance | Index gap; individual plans not judged stale | Low |

What the review establishes

There are 15 top-level docs files, many historical design or implementation plans, with no docs/README index or tracked SECURITY.md. Useful setup, validation and asset information already exists. The review did not read every plan and cannot label them stale solely from filenames. SECURITY.md is a reporting/ownership aid, not evidence that code is insecure.

Source evidence

docs/ top-level inventory

README.md

docs/asset-optimization.md

Suggested documentation structure - not applied

```
// Suggested ownership index topics:
// Architecture | Deployment | Content pipeline
// Validation | Security contact | Archived decisions
```

Recommended next change - not applied

Index current architecture, deployment, content workflow and completed plans. Identify maintainers and the vulnerability-reporting route. Archive only documents confirmed to be superseded; retain decisions and evidence that still guide the build.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-13

The local checker does not cover shared code or root routes

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Validation coverage | New finding; confirmed checker blind spot | New in this assessment |

What the review establishes

npm run check walks ceosuite and workwise only. It does not start at shared or the root entry page, and its patterns cover selected media and .html references rather than all module imports, fonts, CSS URLs and generated extensionless routes. A passing result is useful for that narrow scope but cannot establish complete deployment integrity.

Source evidence

scripts/check.mjs:18,30-48

package.json:6-18

shared/js/

index.html

Observed checker structure - body abridged

```
const SITES = ['ceosuite', 'workwise'];
for (const site of SITES) {
  for (const file of walk(path.join(ROOT, site))) {
    // shared/ and root index.html are not starting points.
  }
}
```

Recommended next change - not applied

Extend the existing checker around an explicit public-asset/route inventory and add missing-file fixtures. Make its success message describe measured coverage. Keep a separate exported-site check after build and avoid contacting external destinations during an offline check.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-14

The production build also writes source-preview output

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Build reproducibility | New finding; confirmed source side effects | New in this assessment |

What the review establishes

npm run build regenerates the tracked env.generated.js, deletes/recreates dist, exports locale pages to dist, and then also exports locale pages into the workspace root. It combines deployment packaging with preview preparation, so a build is not read-only with respect to the checkout. Generated preview routes are ignored, but stale output and local configuration can still confuse reproducibility.

Source evidence

scripts/build.mjs:24-25,38-40

scripts/locale-routes.mjs:53-74

Observed build operations - logging omitted

```
writeEnvFile();
fs.rmSync(DIST, { recursive: true, force: true });
exportLocaleRoutes(DIST);
exportLocaleRoutes(ROOT);
```

Recommended next change - not applied

Separate preview preparation from deployment packaging using the existing commands, and define how public environment values are supplied. Validate the export from a clean temporary checkout before claiming repeatable builds. No build was run in this assessment because it would write outside report outputs.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-15

Closing the chat preview does not clear entered details

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Low | Privacy-conscious UX | New finding; confirmed local retention | New in this assessment |

What the review establishes

The preview collects name, email, company and request fields, then keeps them in the lead object and chat DOM. Closing the dialog only resets launcher state and returns focus. Reopening the same page retains prior details. The interface clearly says requests are not sent; no network transmission or persistent storage was found in the chat flow. This is a shared-session UX/retention gap, not an external data breach.

Source evidence

shared/js/chat-preview.js:16,35-40,85-89,94-101

Observed close handler - whitespace expanded

```
panel.addEventListener('close', () => {
  launcher.setAttribute('aria-expanded', 'false');
  launcher.focus();
});
```

Recommended next change - not applied

Offer an explicit Clear conversation / Start over action or a suitable idle reset. Define whether close should retain context and make that choice visible. Avoid collecting contact details before demonstrating a preview-only feature unless the fields are necessary.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

DEVELOPER PRACTICES  /  DP-16

Public legal pages contain unapproved template placeholders

| RATING / PRIORITY | EVIDENCE STATUS | ORIGINAL RATING |
|---|---|---|
| Medium | Content-release quality | New finding; confirmed shipped source | New in this assessment |

What the review establishes

Work Wise&#x27;s privacy and terms source pages identify &quot;ABC Company&quot; and abc.com, use a dummy +852 xxxx xxxx contact, and retain &quot;Month date, year&quot; policy text. These pages are in the published brand tree and route catalog. This weakens the accuracy of visitor-facing information about ownership and data handling; it is not a finding of legal non-compliance or evidence that data was disclosed.

Source evidence

workwise/privacy-policy.html:407,432-437

workwise/terms-of-use.html:407,450

workwise/data/legal.js:3-4

shared/data/localization/routes.json

Observed prose excerpts - shortened for readability

```
ABC Company ... operates http://www.abc.com
This Privacy Policy is effective as of Month date, year
Contact: +852 xxxx xxxx or info@abc.com
```

Recommended next change - not applied

Have the responsible business/privacy owner approve the correct entity, dates, contacts and actual WhatsApp/email/draft handling. Replace both page and fallback data copies through the content workflow. Add a release check for known placeholder patterns after approval.

Assessment-only finding. Examples labelled "suggested" or "illustrative" are proposals, not tested patches. Observed snippets may be shortened and are not full source files.

06 / Prioritised remediation programme

## Prioritised remediation programme

Planning sequence only. None of these changes has been authorised or applied by this report. Effort is an indicative range for a developer familiar with this repository; scheduling depends on business review and hosting access.

| ORDER / EFFORT | ACTION & OWNER | ACCEPTANCE EVIDENCE |
|---|---|---|
| 1 | 0.5-1 day | Engineering: inventory bundled dependencies and plan the Swiper upgrade/retirement (VA-01, DP-06). | Known versions and licences; affected code replaced; slider interactions and browser regressions pass. |
| 2 | 0.5-1 day + CSP follow-up | Hosting + engineering: measure production headers, add compatible baseline controls, stage CSP reports (VA-02/03, DP-07). | Header evidence across both brands/locales; no breakage to BrandView, Maps, Matterport, fonts or enquiries; intentional policy exceptions recorded. |
| 3 | 0.5-1 day + business approval | Product/privacy owner: approve draft/chat retention and correct legal copy (VA-10, DP-15/16). | Personal fields have explicit lifecycle; reset/expiry verified; correct approved business entity and contact details appear on all routes. |
| 4 | 1-2 days | Engineering: establish a release gate, standard test entry points, checker scope and deterministic export (DP-01/02/13/14). | A clean checkout produces a validated export; missing shared imports/routes fail the gate; existing 38 tests remain green. |
| 5 | planned maintenance | Engineering/content: fix career handlers and preview path rules, curate staging URLs, improve module/asset/document ownership (VA-04/09/11/12; DP-03/04/05/08/09/10/11/12). | 47 handlers parse; Windows path fixtures pass; intentional external URLs documented; runtime pin and maintenance owners recorded. |

Avoid unreviewed broad changes

Do not rewrite Git history, delete apparently duplicate pages, replace all asset paths containing the staging hostname, apply HSTS preload/includeSubDomains, or enforce a restrictive CSP without compatibility checks. Each would change behaviour or operational assumptions beyond this assessment.

Retest the actual boundary

After future fixes, repeat affected local checks and measure the deployed configuration. A clean local build does not establish production headers, branch protection, external-client delivery, or absence of all vulnerabilities.

07 / Validation record and measured coverage

## Validation record and measured coverage

| CHECK | RESULT | INTERPRETATION |
|---|---|---|
| Existing Node test files | PASS: 38 tests, 0 failed, 0 skipped; 7 files; ~377.4 s. | Executed all scripts/*.test.mjs through Node v22.13.0. Includes contact failure recovery, output allow-list, routing, regional settings, schedules and parser/rewrite tests. |
| Deployment tests | PASS against the existing dist/ and source-preview files. | No build was run. This validates the existing exported snapshot and its preview parity, not a fresh reproducible build or a live deployment. |
| npm run check | PASS: no broken local links/images in the checker's measured scope. | The checker omits shared/ and root starting points and does not validate every dependency/route; see DP-13. |
| First-party JavaScript/module syntax | PASS: 87 files parsed, 0 syntax failures. | Includes first-party shared/browser/tooling JS modules; excludes vendored library implementations. Syntax parsing is not runtime behaviour validation. |
| Inline handler syntax | 47 parsed; 3 FAIL. | All failures are the career Back handlers under VA-09. Existing tests and link checks did not catch them. |
| Windows path-policy simulation | Bypass reproduced for a backslash path; dotfile denied. | Offline execution of the source-equivalent guard plus Windows path resolution; no live HTTP exploit or external file read. See VA-11. |
| Credential-pattern screening | 553 tracked text files; 0 high-signal matches. | Patterns for common access tokens and private-key headers are partial evidence, not a full secret audit. History result inherited only. |

Commands and execution boundaries

The preview server and npm run build were intentionally not started: serve writes generated configuration at startup; build writes configuration, dist and preview routes. Browser/production probing was not performed. Report generation and PDF rendering do not remediate the application.

08 / Reconciliation with the original reports

## Reconciliation with the original reports

One original assessment, two formats

docs/scans/VA-Scan-Report-2026-11-21.md and .html present the same 26 identifiers. They are not two independent scans. Their original executive totals were Critical 0, High 2, Medium 9, Low 13 and Info 2. Those totals are historical and are not carried forward as current vulnerability counts. All original issues, recommendations, positive controls, scope and limitations are represented or expressly qualified here.

Material corrections

| ORIGINAL CLAIM | COMPILED DISPOSITION |
|---|---|
| Swiper advisory severity establishes a High site exposure. | Affected code confirmed; no attacker input path established. Medium conditional site rating; High update priority; upstream Critical score kept distinct. |
| Security headers are absent from the host; CSP is ineffective. | Blueprint lacks rules; effective host headers unknown. Existing meta policy protects two directives but is incomplete. |
| Staging forms are broken or leak searches. | Residual actions confirmed; search interception and form-action policy change behaviour. Remote transmission was not observed. |
| PII drafts are removed on completion. | Incorrect. The removal is a navbar reset, not the contact handoff. Full answers may be saved on pagehide. |
| No automated tests; no vendor provenance; production debug noise. | Tests and README instructions exist. Some vendor licences exist. The original production log/debug count was not reproduced; local-path portability is confirmed. |
| Duplicate slugs and stale plans should be removed. | Names alone do not prove duplicate content or obsolete decisions. Compare intent before deletion; no such cleanup was performed. |

Original inventory vs this review

The old counts (428 HTML pages, 347 CSP tags, ~570 new-tab occurrences, 41 Maps frames, 69 HTML sinks and ~80 Python scripts) used an unspecified/broader population. This assessment fixes the population to tracked brand/root HTML and tracked test files: 176 HTML, 158 CSP tags, 856 new-tab anchors, 27 Maps frames, 64 assignment sinks across reviewed first-party/tooling JS, and 66 Python test scripts. These are different definitions and populations, not a trend or evidence that issues were fixed.

09 / Legacy-to-current identifier crosswalk

## Legacy-to-current identifier crosswalk

Original identifiers remain stable in the detailed pages and PDF bookmarks. Each original entry is counted once. Recommendations are retained as proposals and qualified where assumptions were unsupported.

| ID | BEFORE | NOW | CURRENT CLASSIFICATION |
|---|---|---|---|
| VA-01 | High | Medium | Dependency risk |
| VA-02 | Medium | Medium | Configuration gap |
| VA-03 | Medium | Medium | Browser hardening |
| VA-04 | Medium | Low | Configuration / routing |
| VA-05 | Low | Low | Trust-boundary risk |
| VA-06 | Low | Info | Third-party observation |
| VA-07 | Low | Info | Compatibility hardening |
| VA-08 | Low | Info | Fingerprinting observation |
| VA-09 | Low | Low | Correctness defect |
| VA-10 | Low | Low | Privacy / retention |
| VA-11 | Low | Low | Local file exposure |
| VA-12 | Low | Low | Toolchain hygiene |
| VA-13 | Info | Info | Data-flow observation |
| VA-14 | Info | Info | Positive control |
| DP-01 | High | Medium | Release controls |
| DP-02 | Medium | Medium | Test operations |
| DP-03 | Medium | Medium | Maintainability |
| DP-04 | Medium | Medium | Architecture consistency |
| DP-05 | Medium | Medium | Repository hygiene |
| DP-06 | Medium | Medium | Dependency governance |
| DP-07 | Medium | Medium | Browser-code hygiene |
| DP-08 | Low | Low | Error handling |
| DP-09 | Low | Low | Test portability |
| DP-10 | Low | Low | Content maintenance |
| DP-11 | Low | Low | Change traceability |
| DP-12 | Low | Low | Documentation governance |

Added in this review

DP-13: checker coverage. DP-14: build side effects. DP-15: chat detail retention. DP-16: placeholder legal content. Additional evidence was also added within existing VA-10 (draft lifecycle) and VA-11 (Windows path filtering); these are not counted as duplicate new issues.

10 / Source preservation and references

## Source preservation and references

Original evidence retained in full

Both original reports are embedded as PDF reference attachments, unchanged, so their complete wording, tables, references and original design are preserved. Open the PDF's Attachments panel in a compatible reader. They also remain in docs/scans. They are historical source records; when a claim differs, the compiled assessment and its stated uncertainty take precedence.

docs\scans\VA-Scan-Report-2026-11-21.md

SHA-256: 9eb0de687052fe735221cbd06906672b4fcadeb8c2418321713cea0b9a81284a

docs\scans\VA-Scan-Report-2026-11-21.html

SHA-256: 66f6951cc577d7d8c0f9fe9c4408cc6c7aeb63b053a054397ae0ad5349e26220

Evidence package

The PDF also embeds assessment-evidence.json with measured inventories, syntax/path results, validation outcomes and the source-integrity check. Counts are repeatable definitions, not a claim of exhaustive coverage. Companion Markdown provides an editable version of this compiled report.

Authoritative references checked for the fresh review

R1 - Swiper maintainer security advisory: CVE-2026-27212 / GHSA-hmx5-qpq5-p643https://github.com/nolimits4web/swiper/security/advisories/GHSA-hmx5-qpq5-p643

R2 - Node.js Release Working Group: support schedulehttps://github.com/nodejs/Release#release-schedule

R3 - W3C Content Security Policy Level 3: policy delivery and meta restrictionshttps://www.w3.org/TR/CSP3/

R4 - Render: HTTP headers for static siteshttps://render.com/docs/static-site-headers

R5 - WHATWG HTML Standard: noopener link semanticshttps://html.spec.whatwg.org/multipage/links.html#link-type-noopener

R6 - Fetch Standard: default referrer policyhttps://fetch.spec.whatwg.org/#concept-request-referrer-policy

H1 - Original report reference: NVD CVE record (historical reference retained)https://nvd.nist.gov/vuln/detail/CVE-2026-27212

H2 - Original report reference: OSV CVE record (historical reference retained)https://osv.dev/vulnerability/CVE-2026-27212

H3 - Original report reference: Snyk advisory (historical reference retained)https://security.snyk.io/vuln/SNYK-JS-SWIPER-15322690

H1-H3 were listed in the original report and are retained for completeness; the fresh Swiper conclusion uses the maintainer's R1 advisory. No compliance or certification claim is based on those historical references.

Review integrity

Repository baseline: d4f24dc35bc569b2b154660551ea446ed5460555. Original reports were untracked at review start and were preserved. All tracked-file contents and both original-report hashes were checked again before final delivery. No commit, push, merge, deployment, remediation or production message was performed.
