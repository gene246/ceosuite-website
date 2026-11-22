"""Build the compiled assessment from explicit scan evidence. Writes report artifacts only."""
from pathlib import Path
import json
import html
import re
from datetime import datetime, timezone, timedelta

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / 'docs/scans/v1-patch'
EVIDENCE = OUT / 'evidence'
STEM = 'Compiled-VA-and-Developer-Practices-Report-2026-11-22-v1-patch'
snapshot = json.loads((EVIDENCE / 'scope-and-source-snapshot.json').read_text(encoding='utf8'))
validation = json.loads((EVIDENCE / 'local-validation.json').read_text(encoding='utf8'))
secrets = json.loads((EVIDENCE / 'secret-pattern-review.json').read_text(encoding='utf8'))
preservation = json.loads((EVIDENCE / 'source-preservation-check.json').read_text(encoding='utf8'))

def para(text): return {'type': 'paragraph', 'text': text}
def heading(text): return {'type': 'heading', 'text': text}
def table(headers, rows, widths=None): return {'type': 'table', 'headers': headers, 'rows': rows, 'widths': widths}
def bullets(items): return {'type': 'bullets', 'items': items}
def code(text): return {'type': 'code', 'text': text}

practices = [
 {'id':'VP-DP-01','legacy':'DP-16','priority':'Medium','title':'Published legal content still contains template text',
  'evidence':['workwise/terms-of-use.html:411,424,429,435,438,441','ceosuite/privacy-policy.html:575,589,593','workwise/data/legal.js:4','ceosuite/data/legal.js:3'],
  'impact':'Visitors receive inaccurate ownership, effective-date, payment or contact wording. This is content and release quality, not a demonstrated legal violation or attacker exploit.',
  'recommendation':'Have the responsible owner review the complete policies and terms, update canonical HTML and fallback data together, and add rendered-output placeholder checks. Do not invent a legal entity or approval date.'},
 {'id':'VP-DP-02','legacy':'DP-13','priority':'Medium','title':'Brand asset dependencies remain outside the full checker',
  'evidence':['scripts/check.mjs:20,30-49','scripts/check-public.mjs:6-27','scripts/check-public.test.mjs:7-12'],
  'impact':'A missing brand script, stylesheet or imported module can pass the advertised asset check and fail at runtime. No current missing production asset was established by this fixture.',
  'recommendation':'Run assetProblems over canonical brand HTML, JS and CSS, not only root/shared files. Add an integration fixture through the actual checker entry point.'},
 {'id':'VP-DP-03','legacy':'DP-06','priority':'Low','title':'New unlisted vendor files escape the inventory hash gate',
  'evidence':['scripts/check-dependencies.mjs:21-29','scripts/vendor-inventory.mjs:7-14'],
  'impact':'A new non-Swiper vendor file may be unreviewed while the gate says dependency verification passed. This does not grant a remote visitor source-write privileges.',
  'recommendation':'Compare the actual vendor JS/CSS path set with the recorded inventory before hash checks. Reject additions and removals until reviewed.'},
 {'id':'VP-DP-04','legacy':'DP-02','priority':'Low','title':'The validate command requires an existing export implicitly',
  'evidence':['package.json:18-24','scripts/deploy.test.mjs:8-45','.github/workflows/validate.yml:18-20','docs/README.md:18'],
  'impact':'Local validation can fail on a clean source checkout or compare stale dist output. CI and the documented sequence already build first.',
  'recommendation':'Include the build/export check in validate, or separate source-only tests from export-dependent tests and name the prerequisite explicitly.'},
]

va = [
 ['VA-01','Locally remediated','Both Swiper engines are 14.4.0; local payload/bundle digests and modified-Array merge tests pass. Upstream/download and advisory freshness were not reacquired.'],
 ['VA-02','Configured locally','Preview and Render header rules exist. Production/CDN header activation was not measured.'],
 ['VA-03','Configured locally','Script policy forbids inline scripts/eval; object/base/form/frame restrictions exist. Inline styles and same-origin frames are documented exceptions.'],
 ['VA-04','Remediated for checked destinations','Canonical HTML and extracted-script staging-origin assertions pass. Bare staging prose remains in legal content and is tracked under VP-DP-01.'],
 ['VA-05','Reviewed sinks remediated','Article, career and legal rich HTML passes SafeContent; normal values use escaping/text/value APIs. No sanitizer bypass or attacker write path established.'],
 ['VA-06','Source hardening present','Third-party frame referrer/sandbox attributes exist. Same-origin BrandView is intentional. Provider behavior was not retested online.'],
 ['VA-07','Source hardening present','Canonical new-tab anchors have explicit noopener regression coverage; script handoffs sever opener.'],
 ['VA-08','Metadata cleanup present','API discovery, pingback and generator cleanup exists. Historical local asset names do not establish a running CMS.'],
 ['VA-09','Malformed handlers removed','External career Back behavior retains a normal href. Source handler/syntax checks pass.'],
 ['VA-10','Personal-field draft issue repaired','Allowed selection fields and restore checks replace full contact drafts. Fifteen minutes is restore eligibility, not guaranteed timed erasure.'],
 ['VA-11','Source control repaired','Loopback, separator normalization, public roots, lexical containment and real-destination checks are present; relevant offline tests pass.'],
 ['VA-12','Declarations remediated','Node 22.23.5 is pinned and used for this scan validation. Actual hosted build runtime was not inspected.'],
 ['VA-13','Intentional behavior disclosed','Contact opens external drafts and does not send messages or confirm delivery. Corresponding visitor notice is present.'],
 ['VA-14','Positive control corroborated','Four public contact fields are emitted. No supported credential exposure found; history and remote credential validity were not tested.'],
]
dp = [
 ['DP-01','Local CI repaired; remote unknown','Workflow exists. Required checks and deploy sequencing need hosted evidence.'],
 ['DP-02','Partial','Node tests are discoverable; validate still has an implicit dist prerequisite (VP-DP-04).'],
 ['DP-03','Scoped mitigation','Intro extraction improved separation; large/dense modules remain a maintenance observation.'],
 ['DP-04','Scoped mitigation','Shared escaping is in place; intentional globals and duplicated query/date contracts remain.'],
 ['DP-05','Build side effects repaired','Build writes dist only. Tracking, LFS and history disposition were not inspected under the no-Git constraint.'],
 ['DP-06','Partial','60 current vendor files match inventory; future unlisted-file detection is incomplete (VP-DP-03). Adapted upstream versions remain explicit unknowns.'],
 ['DP-07','Script hardening repaired','Executable inline code is externalized; inline styles remain intentional.'],
 ['DP-08','Relevant diagnostics improved','Feature-only storage warnings exist; intentional cancellation catches are not defects by themselves.'],
 ['DP-09','Named path repaired','The screenshot path uses tempfile. Historical visual tests still carry scenario-specific assumptions.'],
 ['DP-10','Policy documented','Suffixes are not proof of duplicate content; no speculative deletion or redirect is justified.'],
 ['DP-11','Forward policy documented','No history or hosted review controls were inspected or changed.'],
 ['DP-12','Index and guidance added','Documentation ownership, security guidance and dependency records exist.'],
 ['DP-13','Partial','Root/shared coverage improved; brand script/style/import coverage remains incomplete (VP-DP-02).'],
 ['DP-14','Original side effect repaired','Production packaging and source-preview generation are separate. No build was run in this scan.'],
 ['DP-15','Close reset present','Lead state, conversation DOM and composer are reset on chat close.'],
 ['DP-16','Partial and open','Primary brand/contact changes are incomplete across complete legal documents and fallback data (VP-DP-01).'],
]

sections = []
sections.append({'title':'Assessment summary','blocks':[
 para('This fresh assessment reviews the current V1 patched source of the CEO SUITE and Work Wise static website. No exploitable security vulnerability was confirmed in the reviewed paths. The previous Swiper issue is remediated in the local runtime bundles. Release readiness remains conditional on residual content and validation gaps and on controls that cannot be verified from local source.'),
 table(['Result class','Current result'],[['Confirmed security vulnerabilities','0 Critical / 0 High / 0 Medium / 0 Low established'],['Open developer practice findings','4 total: 2 Medium priority and 2 Low priority'],['Robustness observations','2: one current prefill path and one legacy renderer without a proven current caller'],['Assurance and maintenance notes','Hosted controls, intentional architecture and precise draft expiry wording']], [0.35,0.65]),
 heading('Priority decisions'),
 bullets(['Correct the remaining legal template wording in both brands and fallback data before treating content remediation as complete.','Extend brand asset checking and compare the real vendor file set with its inventory. Passing current checks does not cover these negative cases.','Keep the patched code local until the owner authorizes release. Then verify effective hosted headers, required CI checks and deployment sequencing.']),
 heading('Assessment identity'),
 para('Report ID V1-PATCH-2026-11-22. Assessment date 22 November 2026, Asia/Singapore. Prepared by Codex through a parent audit and three separate source-review tracks. Audience: repository owner, developers and release reviewer. Classification: internal project assessment.'),
 para('This is not a production clearance or an independent scanner certification. The managed scanner launch did not return a scan context; no managed scan ID or sealed result is available. The report is based on the offline source review and recorded local validation described below.'),
]})
sections.append({'title':'Scope and method','blocks':[
 para('The target is the current patched workspace at E:\\Projects\\ceosuite-website, including changes not committed to Git. Application files were treated read-only. Output was restricted to docs/scans/v1-patch. The source snapshot covers 634 files; it is an identity/inventory measurement, not a claim that every line received manual review.'),
 table(['Included','Boundary'],[['Production source','ceosuite, workwise, shared, canonical HTML/data and bundled controls'],['Build and developer tooling','scripts, package/runtime pins, Render blueprint, workflow and security policy'],['Supporting evidence','Existing dist export, relevant documentation and previous reports as claims to reconcile'],['Excluded execution targets','Git internals/history, mirror and dist-reference archives, generated preview trees, live hosts/CDNs and third-party services']], [0.29,0.71]),
 heading('Review sequence'),
 bullets(['Independent baseline audit mapped entry points and trust boundaries without receiving parent hypotheses.','Focused browser review traced queries, DOM, sanitizer, navigation, storage, chat and contact consumers.','Focused practice review reconciled the earlier registers against actual config, checkers, content and inventory.','The parent validated distinct gaps with temporary fixtures or isolated VM harnesses and reran existing read-only checks. No candidate was promoted solely because a keyword or an earlier report said it was vulnerable.']),
 para('Offline evidence includes 44 passing Node tests, source/export dependency verification, syntax/reference checks, targeted negative fixtures, and a secret-pattern/context review of 654 text files. No application build, source remediation, Git command, deployment, production request, external advisory request or message handoff was run in this assessment.'),
 para('The policy resolver returned root SECURITY.md as applicable guidance. Prior reports and remediation notes were not treated as proof. The v1-patch evidence folder preserves the source identity, checks and reproduction harnesses. Detailed reviewers used targeted sections in large modules; their coverage is not exhaustive line-by-line verification.'),
]})
sections.append({'title':'Architecture and trust boundaries','blocks':[
 para('The production application is static HTML, CSS and JavaScript. Node packages locale pages and serves developer previews; Node is not the deployed application server. No repository-owned authenticated API, database, tenant boundary, booking transaction or message-delivery backend was identified. Recovered frontend AJAX/REST code does not prove that its original server exists here.'),
 table(['Input or authority','Control and sensitive consumer'],[['Queries, hashes and typed form values','Text/value assignment, encoded URL components and record lookups constrain DOM use. Rich first-party bodies pass SafeContent.'],['Navigation and BrandView','Destination and final-response origin/layout checks gate same-origin page/frame promotion. Intentional same-origin frames remain part of the UI.'],['Browser storage','Versioned draft selections are filtered and time-checked. Chat is local-only and resets on close.'],['Contact handoff','Public configured recipients and encoded draft text reach WhatsApp/mail clients after visitor action; opener is severed.'],['Preview filesystem','Loopback requests pass method, normalized public-path and real-destination checks before streaming.'],['Source and release authority','Maintainers control shipped scripts, content, policy and vendor manifests. No additional privilege is established merely by their ability to change those files.']], [0.32,0.68]),
 heading('Protected assets and realistic attackers'),
 para('The relevant assets are visitor-entered contact information, page/navigation integrity, correct public content, private local configuration and trustworthy release inputs. An unauthenticated visitor can choose queries/hashes and enter form text. A source reader may inspect shipped files; any genuine embedded credential could grant additional authority. Neither role is assumed able to rewrite trusted source, hosting settings or another visitor\'s browser storage.'),
 para('Repository and build authority are separate from production visitor authority. A speculative future CMS, same-origin upload service, publicly exposed preview server or separately operated WordPress backend requires its own evidence and assessment. Such prerequisites were not invented to inflate findings.'),
]})
sections.append({'title':'Security results and counterevidence','blocks':[
 para('No confirmed exploitable security finding survived review and validation. This conclusion is bounded by the source paths, tested controls and exclusions; it does not establish that the entire deployment or future dependency ecosystem is vulnerability-free.'),
 table(['Surface','Observed defense and source evidence'],[['Rich HTML and URL input','SafeContent allow-lists tags/attributes/schemes; post, career and legal sinks use it. Queries select existing records or reach text/value consumers. shared/js/content-safety.js:3-23; ceosuite/js/pages/post.js:7-23.'],['Cross-origin navigation','BrandView rejects a different origin before frame creation; partial navigation verifies final response origin and layout. shared/js/brand-view.js:121-165; navigation.js:276-310.'],['Personal draft and chat data','Selection allow-list, bounded restore conditions and chat reset are present. shared/js/enquiry-flow.js:377-394; chat-preview.js:36-41,100.'],['External drafts and opener','Message text is encoded; recipient configuration is separate; popup opener is cleared. shared/js/contact.js:178-184,224-243.'],['Local file exposure','Normalized public roots and real paths are checked; the listener is loopback. scripts/serve.mjs:37-79; preview-policy.mjs:2-9.'],['Credentials and secrets','No supported credential exposure identified. Browser config emits four public fields; no unrelated env values are emitted. scripts/env.mjs:49-66.']], [0.29,0.71]),
 heading('Claims deliberately not made'),
 bullets(['No SQL injection, SSRF, authorization bypass or server-wide denial of service is inferred from a static frontend with no corresponding privileged backend.','Same-origin BrandView frames and the documented inline-style CSP exception are not new vulnerabilities by themselves.','A latent trusted-content sink, a malformed visitor-specific query or a committer-controlled manifest is not presented as remote code execution without a concrete attacker path.','Hosted headers and branch controls remain unverified; local YAML cannot prove their deployment state.']),
]})
sections.append({'title':'Open content and asset validation findings','blocks':[
 heading('VP DP 01  Published legal template text'),
 para('Priority Medium; confidence High; legacy DP-16. Work Wise terms still refer to ABC eight times in intellectual-property, reporting, warranty, liability, indemnity and amendment provisions. CEO SUITE privacy text retains Month date, year, website payment-processing wording and a staging hostname presented as an email contact. The corresponding fallback data also retains these strings.'),
 para('Evidence: workwise/terms-of-use.html:411,424,429,435,438,441; ceosuite/privacy-policy.html:575,589,593; workwise/data/legal.js:4; ceosuite/data/legal.js:3. The route catalog publishes these canonical documents at shared/data/localization/routes.json:353-376,817-870. Counts and locations are in evidence/legal-residuals.json.'),
 para('The primary brand/contact replacement and new external-draft notices are real improvements. They do not make the complete legal documents accurate. This is an open content/release finding, not a determination of legal non-compliance or a demonstrated attacker exploit. Remediation: obtain owner-reviewed full wording, update HTML and fallback data together, and test rendered locale output for known template tokens.'),
 heading('VP DP 02  Brand dependency checker blind spot'),
 para('Priority Medium; confidence High; legacy DP-13. Root/shared parsing was added, but brand traversal still collects selected media and .html references. It omits brand HTML JavaScript/stylesheets and brand JavaScript module imports. Evidence: scripts/check.mjs:20,30-49 and scripts/check-public.mjs:6-27.'),
 para('Validation copied the real checker into a temporary source-shaped fixture. Its brand page referenced a missing script and stylesheet, and a brand script imported a missing module. The checker exited 0 and printed its success message. This validates a coverage gap, not a currently broken production asset or an attacker privilege gain. Remediation: apply the existing asset parser to canonical brand files and add a checker-entry integration fixture. See evidence/local-validation.json and validate-local.mjs.'),
]})
sections.append({'title':'Open dependency and workflow findings','blocks':[
 heading('VP DP 03  Unlisted vendor additions are not rejected'),
 para('Priority Low; confidence High; legacy DP-06. The dependency checker hashes recorded entries and scans actual site-assets for selected old Swiper signatures, but does not require equality between the actual and recorded vendor file sets. scripts/check-dependencies.mjs:21-29; scripts/vendor-inventory.mjs:7-14.'),
 para('Validation copied the current inventoried assets/checker to a temporary fixture and added a harmless unlisted vendor script. Verification still exited 0. Current source separately has 60 recorded vendor files with matching hashes; no malicious or unlisted current vendor file was established. This is future-change governance coverage, not a remote source-write vulnerability. Reject unreviewed path additions/removals before hash checking.'),
 heading('VP DP 04  Validate has an implicit export prerequisite'),
 para('Priority Low; confidence High; legacy DP-02. package.json:18-24 invokes the complete Node test set through validate without building. scripts/deploy.test.mjs:8-45 immediately requires dist and compares it with current rendering. The documented workflow and CI already build before testing; those are counterevidence against a broken hosted pipeline.'),
 para('A clean source checkout or stale export can therefore fail local validation for reasons the command does not make explicit. This was validated by tracing the command and export test consumer; no destructive clean-checkout experiment was run. Include build/export verification in validate or separate and name export-dependent tests.'),
 heading('Release and maintenance observations'),
 bullets(['CI configuration now exists, but the source cannot show that hosted required checks are enabled, that a run succeeded, or that deployment waits for it. render.yaml uses npm run build; verify real release sequencing when authorized.','Large shared modules and global integration contracts remain. Shared escaping and intro extraction reduce duplication; compatibility globals are intentional. A wholesale rewrite is not justified solely to close a maintenance observation.','Build side effects are repaired. Tracking/LFS/history disposition was deliberately not established or changed under the no-Git constraint.']),
]})
sections.append({'title':'Robustness and retention observations','blocks':[
 heading('VP FN 01  Work Wise alias lookup accepts inherited properties'),
 para('Informational robustness issue; security impact not established. workwise/js/pages/forms.js:25-29 reads a normal object with an untrusted normalized space query. Values constructor and __proto__ can resolve to inherited non-string values, after which label.toLowerCase throws. The current get-in-touch source has an eligible interest select at :458 and loads this script at :905.'),
 para('An isolated VM harness executed the actual source: coworking selected Coworking Space; constructor and __proto__ produced TypeError: label.toLowerCase is not a function. The demonstrated consequence is interruption of optional processing for the visitor opening that URL. No cross-user effect, persistent mutation, disclosure or privilege change was established. Use Object.hasOwn, a Map or a null-prototype lookup.'),
 heading('VP FN 02  Legacy service filter lacks an unknown-key fallback'),
 para('Informational legacy-code observation. ceosuite/js/pages/locations.js:25,39-41 reads SERVICE_MATCH[state.service] and invokes re.test without validating the key. The actual-source VM harness accepts virtual-offices but throws for not-a-service and constructor. No canonical HTML caller of this legacy script was found in the parent search, so current route reachability is not asserted.'),
 para('Validate the key before dereferencing or retire the legacy renderer after confirming callers. Do not classify this visitor-local or inactive-path issue as server-wide denial of service.'),
 heading('Draft expiry is restore eligibility'),
 para('shared/js/enquiry-flow.js:377-390 omits named contact fields and free-text messages, permits bounded selection strings and rejects old/future/expired state when the form mounts. It does not run a timer that physically deletes sessionStorage exactly at 15 minutes. The room preference is still free text and may contain whatever a visitor chooses to type. Report and policy wording should describe these actual boundaries, not promise automatic redaction of arbitrary text or guaranteed timed erasure.'),
 para('Both alias/filter probes and the checker fixtures are preserved in evidence/local-validation.json. These observations were not silently counted as security vulnerabilities.'),
]})
sections.append({'title':'Earlier vulnerability register reconciliation','blocks':[
 para('All 14 legacy VA identifiers are retained for traceability. A locally remediated control is not equivalent to a verified production deployment. Informational entries and positive observations are not counted as newly discovered vulnerabilities.'),
 table(['ID','Current status','Basis and qualification'],va,[0.09,0.25,0.66]),
]})
sections.append({'title':'Earlier developer practice register reconciliation','blocks':[
 para('All 16 legacy DP identifiers are retained. Prior remediation notes were claims to verify. This review changes DP-16 and DP-13 from an overly broad closure interpretation to partially remediated/open and records the specific inventory and validation-command gaps.'),
 table(['ID','Current status','Basis and qualification'],dp,[0.09,0.27,0.64]),
]})
sections.append({'title':'Validation evidence and source identity','blocks':[
 table(['Fresh check','Measured result'],[['Node validation','44 passed, 0 failed on Node 22.23.5; source, fixture and export tests ran without rebuilding the application.'],['Existing export comparison','All 5,332 locale outputs match the current renderer in the deployment tests. This is output equivalence, not fresh packaging or live deployment evidence.'],['Syntax and references','Existing syntax and asset checks pass. VP-DP-02 demonstrates the scope limit of the latter success message.'],['Dependency integrity','Source and dist checks pass; both recorded Swiper payloads/bundles match local digests. VP-DP-03 limits future file-addition coverage.'],['Negative fixtures','Missing brand JS/CSS/imports and an unlisted vendor file passed their current gates; exact commands and outcomes are recorded.'],['Secret review','654 text files screened; 0 high-confidence pattern candidates and no private-key filename candidates in scoped code. Public env key names were reviewed; no credential used.'],['Source preservation',f"{preservation['filesCompared']} recorded source paths compared; 0 changed during the assessment."]], [0.27,0.73]),
 heading('Snapshot identity'),
 para('The root source snapshot includes 176 canonical/non-generated HTML files, 252 JavaScript files, 63 CSS files, 81 Python files, 26 MJS files and supporting configuration/data. These are inventory counts, not manual audit completion counts. The protected source snapshot aggregate SHA-256 is:'),
 code(snapshot['sourceAggregateSHA256']),
 para('The snapshot excludes newly created report artifacts. The aggregate is not a Git commit ID. No Git state or history was queried. Source-preservation comparison proves only that the recorded paths stayed unchanged; it is not a declaration about every unrelated workspace file.'),
 heading('Advisory and browser evidence boundary'),
 para('The earlier eight-component OSV lookup and earlier 155-route/20-gallery browser checks remain historical supporting evidence. They were not re-presented as fresh checks in this scan. This offline scan reran the Node/control harnesses and integrity checks, not browser workflows, network traversal, third-party provider behavior or a new advisory-database query.'),
]})
sections.append({'title':'Remediation and release acceptance','blocks':[
 table(['Order','Owner and action','Acceptance evidence'],[['1','Content owner and developer: finish legal documents','No known placeholder tokens or incorrect email/payment claims in canonical HTML, fallback data or rendered locale output; owner approval recorded.'],['2','Developer: complete checker coverage','A brand integration fixture fails for missing JS, CSS and imports, while valid public assets still pass.'],['3','Developer: enforce vendor file-set equality','An unlisted vendor addition and a removed recorded file both fail verification; 60 current reviewed files remain accepted.'],['4','Developer: clarify local validation command','A clean prepared checkout has an explicit build prerequisite or a single ordered build/export/test path.'],['5','Release owner when authorized: verify hosting and CI','Actual HTTPS headers, hosted runtime, required checks, workflow results and deploy sequencing are captured. No release authorization is implied by this report.']], [0.08,0.45,0.47]),
 heading('Changes intentionally not made'),
 para('This task generated a report and evidence. It did not fix the newly found gaps, rewrite policy text, reorganize application modules, change Git, run a production build, send a message, contact a production host or deploy. Historical audit reports remain intact.'),
 heading('Coverage and confidence limits'),
 para('Three read-only reviewer tracks and parent validation covered the main production and tooling boundaries. Source-backed conclusions have higher confidence than unmeasured hosting behavior. A full source-scope assessment is not proof of exhaustive vulnerability discovery. Future CMS/backend changes, unrelated same-origin services, platform configuration, dependency advisory changes and externally operated systems require separate review.'),
 para('The managed launch did not return a context or result. Its wait was terminated and no replacement managed scan was launched. This report is the independently compiled offline assessment; it must not be labeled a sealed output of that unavailable managed service.'),
]})
sections.append({'title':'Evidence index and review coverage','blocks':[
 table(['Artifact in evidence','Purpose'],[['scope-and-source-snapshot.json','Scope, exclusions, source file identities and aggregate fingerprint'],['source-preservation-check.json','Recorded source comparison before final reporting'],['node-tests.txt','Fresh 44-test TAP output'],['dependency-source-check.txt and dependency-export-check.txt','Fresh local source and existing-export verification'],['syntax-check.txt and asset-check.txt','Fresh existing checker results'],['local-validation.json','Negative fixture and actual-source VM outcomes'],['validate-local.mjs and validate-legacy-filter.mjs','Reproduction harnesses; temporary fixtures clean themselves up'],['secret-pattern-review.json','Redacted candidate results and env-key boundary; no credential values'],['legal-residuals.json','Placeholder/wording occurrence counts with exact source lines'],['review-coverage.json','Independent review tracks, source anchors and limitations']], [0.49,0.51]),
 heading('Source anchors for key conclusions'),
 para('Security boundary anchors include scripts/serve.mjs:37-79; preview-policy.mjs:2-9; env.mjs:49-66; shared/js/content-safety.js:3-23; brand-view.js:121-165; navigation.js:276-310; contact.js:178-184,224-243; enquiry-flow.js:377-394; chat-preview.js:36-41,100. Practice and content anchors appear with each finding and in the legacy register.'),
 para('Primary reference pointers retained from the earlier assessment are the Swiper maintainer advisory GHSA-hmx5-qpq5-p643, follow-up issue 8189 and the upstream changelog. No external reference was fetched in this offline audit. Current source declarations, regression tests and recorded manifests are the fresh evidence, not an independently refreshed upstream advisory feed.'),
 para('Reference pointers: https://github.com/nolimits4web/swiper/security/advisories/GHSA-hmx5-qpq5-p643 ; https://github.com/nolimits4web/swiper/issues/8189 ; https://swiperjs.com/changelog .'),
]})

report = {'reportId':'V1-PATCH-2026-11-22','date':'2026-11-22','timezone':'Asia/Singapore',
          'title':'V1 Patch Vulnerability Assessment and Developer Practices',
          'securityFindings':[],'developerPracticeFindings':practices,
          'functionalObservations':['VP-FN-01 current Work Wise prefill inherited-key TypeError','VP-FN-02 legacy service key TypeError; canonical caller not established'],
          'legacyVA':va,'legacyDP':dp,'sections':sections,
          'managedResultAvailable':False,'applicationSourceChanged':False}
(OUT/'scan-results.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')

md = ['# '+report['title'],'','22 November 2026 | CEO SUITE and Work Wise | Internal project assessment','']
for section in sections:
    md += ['## '+section['title'],'']
    for block in section['blocks']:
        t=block['type']
        if t=='paragraph':md += [block['text'],'']
        elif t=='heading':md += ['### '+block['text'],'']
        elif t=='bullets':md += ['- '+item for item in block['items']]+['']
        elif t=='code':md += ['```text',block['text'],'```','']
        elif t=='table':
            md += ['| '+' | '.join(block['headers'])+' |','| '+' | '.join('---' for _ in block['headers'])+' |']
            md += ['| '+' | '.join(str(v).replace('|','\\|') for v in row)+' |' for row in block['rows']]+['']
(OUT/(STEM+'.md')).write_text('\n'.join(md),encoding='utf8')

body=[]
for n,section in enumerate(sections,1):
    body.append('<section class="page" id="section-'+str(n)+'">')
    if n==1:body.append('<p class="meta">CEO SUITE and Work Wise · 22 November 2026</p><h1>'+html.escape(report['title'])+'</h1>')
    body.append('<h2>'+html.escape(section['title'])+'</h2>')
    for b in section['blocks']:
        t=b['type']
        if t=='paragraph':body.append('<p>'+html.escape(b['text'])+'</p>')
        elif t=='heading':body.append('<h3>'+html.escape(b['text'])+'</h3>')
        elif t=='bullets':body.append('<ul>'+''.join('<li>'+html.escape(x)+'</li>' for x in b['items'])+'</ul>')
        elif t=='code':body.append('<pre>'+html.escape(b['text'])+'</pre>')
        elif t=='table':body.append('<table><thead><tr>'+''.join('<th>'+html.escape(x)+'</th>' for x in b['headers'])+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in row)+'</tr>' for row in b['rows'])+'</tbody></table>')
    body.append('</section>')
style='''body{font:15px/1.55 Arial,sans-serif;color:#192431;background:#e9edf1;margin:0}.page{max-width:900px;margin:30px auto;padding:54px 60px;background:white;box-shadow:0 4px 24px #0001}h1{font-size:31px;line-height:1.2;margin:12px 0 30px}h2{font-size:24px;margin:0 0 22px}h3{font-size:17px;margin:24px 0 8px}h1,h2,h3{color:#000}p{margin:0 0 15px}.meta{font-size:12px;color:#536272}table{border-collapse:collapse;width:100%;margin:16px 0 24px;font-size:13px}th,td{border:1px solid #d9d9d9;padding:10px;text-align:left;vertical-align:middle;overflow-wrap:anywhere}th{background:#243c55;color:#fff}tbody tr:nth-child(even){background:#f4f7fa}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px Consolas,monospace;background:#f3f5f7;padding:12px}li{margin-bottom:9px}@media print{@page{size:A4;margin:17mm}body{background:white;font-size:10pt}.page{box-shadow:none;margin:0;padding:0;break-before:page;max-width:none}.page:first-child{break-before:auto}table{font-size:8.5pt}tr{break-inside:avoid}h1{font-size:24pt}h2{font-size:19pt}h3{font-size:12pt}p,li{orphans:3;widows:3}}'''
(OUT/(STEM+'.html')).write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+report['title']+'</title><style>'+style+'</style><main>'+''.join(body)+'</main></html>',encoding='utf8')

# PDF uses the same structured content as Markdown and HTML.
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont('Arial','C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('Arial-Bold','C:/Windows/Fonts/arialbd.ttf'))
pdfmetrics.registerFont(TTFont('Consolas','C:/Windows/Fonts/consola.ttf'))
styles=getSampleStyleSheet()
styles.add(ParagraphStyle('ReportTitle',fontName='Arial-Bold',fontSize=23,leading=27,spaceAfter=19,textColor=colors.black))
styles.add(ParagraphStyle('SectionTitle',fontName='Arial-Bold',fontSize=17,leading=21,spaceAfter=14,textColor=colors.black))
styles.add(ParagraphStyle('Subheading',fontName='Arial-Bold',fontSize=11.5,leading=15,spaceBefore=12,spaceAfter=7,textColor=colors.black,keepWithNext=True))
styles.add(ParagraphStyle('ReportBody',fontName='Arial',fontSize=9.4,leading=13.2,spaceAfter=9,textColor=colors.HexColor('#192431')))
styles.add(ParagraphStyle('ReportBullet',parent=styles['ReportBody'],leftIndent=10,firstLineIndent=-8,spaceAfter=6))
styles.add(ParagraphStyle('TableBody',fontName='Arial',fontSize=8.1,leading=10.8,textColor=colors.HexColor('#192431'),wordWrap='CJK'))
styles.add(ParagraphStyle('TableHead',fontName='Arial-Bold',fontSize=8.1,leading=10.8,textColor=colors.white))
styles.add(ParagraphStyle('ReportCode',fontName='Consolas',fontSize=8,leading=11,spaceAfter=10,wordWrap='CJK'))
styles.add(ParagraphStyle('Meta',fontName='Arial',fontSize=8.5,leading=11,textColor=colors.HexColor('#536272'),spaceAfter=10))
esc=lambda s:html.escape(str(s)).replace('\n','<br/>')
story=[]
width=A4[0]-88
for n,section in enumerate(sections):
    if n:story.append(PageBreak())
    else:
        story.append(Paragraph('CEO SUITE and Work Wise | 22 November 2026',styles['Meta']))
        story.append(Paragraph(esc(report['title']),styles['ReportTitle']))
    story.append(Paragraph(esc(section['title']),styles['SectionTitle']))
    for b in section['blocks']:
        t=b['type']
        if t=='paragraph':story.append(Paragraph(esc(b['text']),styles['ReportBody']))
        elif t=='heading':story.append(Paragraph(esc(b['text']),styles['Subheading']))
        elif t=='code':story.append(Paragraph(esc(b['text']),styles['ReportCode']))
        elif t=='bullets':
            for item in b['items']:story.append(Paragraph('- '+esc(item),styles['ReportBullet']))
        elif t=='table':
            rows=[[Paragraph(esc(v),styles['TableHead']) for v in b['headers']]]+[[Paragraph(esc(v),styles['TableBody']) for v in row] for row in b['rows']]
            fractions=b.get('widths') or [1/len(b['headers'])]*len(b['headers'])
            tbl=Table(rows,colWidths=[width*f for f in fractions],repeatRows=1,hAlign='LEFT')
            tbl.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#243c55')),('GRID',(0,0),(-1,-1),0.5,colors.HexColor('#D9D9D9')),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F4F7FA')])]))
            story.extend([tbl,Spacer(1,11)])
def footer(canvas,doc):
    canvas.saveState();canvas.setFont('Arial',7.5);canvas.setFillColor(colors.HexColor('#536272'))
    canvas.drawString(44,25,'Internal source assessment | V1 patch | 22 November 2026')
    canvas.drawRightString(A4[0]-44,25,str(doc.page));canvas.restoreState()
pdf=OUT/(STEM+'.pdf')
doc=SimpleDocTemplate(str(pdf),pagesize=A4,rightMargin=44,leftMargin=44,topMargin=43,bottomMargin=43,title=report['title'],author='Codex',subject='Offline assessment of the current CEO SUITE and Work Wise V1 patch source')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(json.dumps({'pdf':str(pdf),'sections':len(sections),'markdown':str(OUT/(STEM+'.md'))}))
