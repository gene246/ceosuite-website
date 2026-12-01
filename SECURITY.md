# Security maintenance

Report suspected vulnerabilities privately to the repository maintainer through your existing project contact. Do not put credentials or personal data into a public issue. A dedicated public security mailbox has not been established by this codebase.

Only public contact destinations belong in generated browser configuration. Keep credentials out of browser code, screenshots, logs and documentation. `env.mjs` emits a fixed allow-list; the production build writes it directly into `dist`.

Keep CMS staff hashes, its session secret and the GitHub App private key in the admin service's secret configuration. Use a private GitHub repository for branches containing drafts. Review engineering releases through pull requests and require passing checks before Render activates a release. The direct CMS publishing workflow requires a deployment branch that accepts a fast-forward update from the GitHub App. If your policy requires a pull request for every update, use the GitHub review workflow for saved CMS drafts. Keep the CMS app outside branch-rule bypass lists. Keep automatic Render PR previews disabled for drafts. See [the CMS runbook](docs/cms.md).

The CSP allows inline styles for layout and animation. It blocks inline scripts and string evaluation. BrandView needs same-origin framing, and Maps and Matterport have explicit frame permissions.

Use the `headers` rules in [the public site Blueprint](render.yaml) for the Render Static Site that serves both brands. If the service was created manually, enter those rules on the service's **Headers** page. A successful site build alone does not apply Blueprint settings to a manually managed service. After applying the rules, use `curl -I` on `/en-sg/` and `/workwise/en-hk/` to verify the headers on both live HTTPS pages. [Render static-site headers](https://render.com/docs/static-site-headers)

Rich article, career and legal data is maintained by the project team and passes through `SafeContent.html`. A future CMS must preserve this boundary and validate URL schemes. Enquiry draft restoration excludes named contact/message fields and permits bounded workspace selections for up to 15 minutes. Expiry is checked when the form mounts; there is no guaranteed timed erasure or automatic redaction of arbitrary selection text. Preview chat clears on close. Contact buttons open external drafts and do not prove message delivery.

Use Node 22.23.5 or a later security patch within Node 22 and review the [third-party inventory](docs/third-party.md) when changing vendored files. CI runs syntax, link/asset, build, test and secret checks. Hosted branch protection must be configured separately; no local file can enforce it. Use change subjects that describe affected behavior and record validation in review descriptions. No history rewriting is required.


The browser bundles contain upstream Swiper 14.4.0, verified against npm integrity and an embedded payload hash. Run `npm run check:dependencies` and its `--dist` counterpart to reject affected version signatures or unreviewed vendor changes. Run `npm run check:advisories` for current OSV checks; do not substitute version-only checks for runtime regression testing.
