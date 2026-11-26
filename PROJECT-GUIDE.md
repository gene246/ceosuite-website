# CEO SUITE and Work Wise project guide

One Render Static Site serves both brands and their locale routes. An optional Render Web Service hosts the staff editor. It commits content and photos to GitHub for review, and the public site rebuilds from merged content. See [README.md](README.md) for the quick start.

- [Set up the staff editor](#set-up-the-staff-editor)
- [Preview and edit the website](#preview)
- [Deploy the public site](#deploy-to-render)
- [Recover the reference site](#recovery-commands)

## Set up the staff editor

You need administrator access to the private GitHub repository and permission to deploy the editor. Repository members with read access can see draft branches. Use `main` as the publishing branch, matching the existing Render Static Site. Get the Git-backed CMS code onto that branch through a reviewed pull request before connecting the editor. If the former CMS holds published content or drafts you need, export them before switching. [CMS content and cutover details](docs/cms.md#verification-and-cutover)

To test before merging the CMS to `main`, follow [Test the editor on development](#test-the-editor-on-development).

### 1. Create and install the GitHub App

1. In GitHub, open **Settings → Developer settings → GitHub Apps → New GitHub App** for the account or organization that owns the repository. Give the app a unique name, such as `CEO SUITE Content Editor`, and use the owner's GitHub profile or organization URL as the **Homepage URL**. Leave the OAuth and setup URL fields blank and clear **Webhook → Active**.
2. Under **Repository permissions**, set **Contents** and **Pull requests** to **Read and write**. Leave other permissions at their defaults, including the required **Metadata** read access. Choose **Only on this account** and create the app.
3. Copy the numeric **App ID** from the app settings. Under **Credentials → Key pairs**, select **New key** to download its PEM private key. Keep the entire file, including the `BEGIN` and `END` lines, for Render.
4. From the app settings, open **Install App**, choose the repository owner, then **Only select repositories** and select the website repository. After installing, open **Configure** for the installation. The final number in the URL ending in `/settings/installations/<number>` is the **Installation ID**. Keep it separate from the App ID.

[GitHub App registration](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) · [Generate a private key](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps) · [Install your app](https://docs.github.com/en/apps/using-github-apps/installing-your-own-github-app)

### 2. Protect `main`

1. Open the repository's **Settings → Branches**. Edit the existing rule for `main`, or choose **Add classic branch protection rule** and enter `main` as the branch name pattern. For a private repository, GitHub requires a plan that supports branch protection, such as Pro for a personal repository or Team for an organization.
2. Enable **Require a pull request before merging** and **Require approvals**. Choose at least **1** and enable **Dismiss stale pull request approvals when new commits are pushed**. Assign a reviewer with repository write access who can check another staff member's edit. Staff can use the editor with their CMS login alone.
3. Enable **Require status checks to pass before merging** and select the `validate` job from **Validate static website**. If the check is missing from the list, use a test pull request to get a successful run first. GitHub lists checks that have succeeded in the repository within the past seven days.
4. Enable **Do not allow bypassing the above settings** and leave force pushes and deletions disabled. Keep the editor app out of any bypass list. Apply this rule to `main` and allow the app to write `cms-review/ceosuite` and `cms-review/workwise`.

[Managing a branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule) · [Required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)

If `validate` fails at the secret scan, check its GitHub Actions log. The workflow references Gitleaks `v2`, which uses Node 20. Gitleaks recommends `v3` for current GitHub-hosted runners. For an organization-owned repository, store the license as a GitHub Actions secret named `GITLEAKS_LICENSE` and pass it to the scan step. [Gitleaks Action setup](https://github.com/gitleaks/gitleaks-action#migrating-from-v2-to-v3)

### 3. Generate the staff password hashes

From the project root, in a regular terminal, run:

```sh
npm ci --prefix admin
npm --prefix admin run hash-password
```

The command hides the password as you type and prints a salted bcrypt cost-12 hash. Use a unique password of at least 14 characters and at most 72 UTF-8 bytes. Run it once per account, then replace the example emails and hashes in `cms-staff.json`.

```json
[
  {
    "email": "developer@example.test",
    "auditId": "dev",
    "role": "super",
    "passwordHash": "paste-the-developer-hash",
    "brands": ["ceosuite", "workwise"]
  },
  {
    "email": "seo@example.test",
    "auditId": "seo",
    "role": "seo",
    "passwordHash": "paste-the-seo-hash",
    "brands": ["ceosuite", "workwise"]
  },
  {
    "email": "viewer@example.test",
    "auditId": "viewer",
    "role": "viewer",
    "passwordHash": "paste-the-viewer-hash",
    "brands": ["ceosuite", "workwise"]
  }
]
```

Super and SEO can edit and request review. Viewer can inspect saved and published content, changes, previews and history. The `brands` list controls which brands an account can access. Use a unique, non-personal `auditId` made of lowercase letters, numbers and hyphens. It appears in Git commit history. Keep both the JSON and PEM outside Git.

### 4. Create the Render service and add the two files

1. In the Render dashboard, select **New → Blueprint**, connect the private repository and choose `main`. Set **Blueprint Path** to `render.cms.yaml`. The plan should show one `ceosuite-cms` Web Service on the paid Standard plan. Keep it at one instance because sessions and unsaved uploads live in memory. The existing public Static Site has its own Blueprint, `render.yaml`.
2. Fill in the values below when prompted. For `CMS_ORIGIN`, enter the editor's HTTPS origin without `/admin/` or a trailing slash. After creation, confirm it matches the URL shown on the CMS service page and correct it under **Environment** if needed.

   | Render variable | Value |
   | --- | --- |
   | `CMS_ORIGIN` | Editor origin, for example `https://ceosuite-cms.onrender.com` |
   | `CMS_GITHUB_REPOSITORY` | Private repository in `owner/repository` format |
   | `CMS_GITHUB_APP_ID` | Numeric App ID |
   | `CMS_GITHUB_INSTALLATION_ID` | Numeric Installation ID |

3. Choose **Deploy Blueprint**. Open the **CMS Web Service → Environment → Secret Files**. Choose **Add file** for each entry and paste the complete contents.

   | File name in Render | Contents |
   | --- | --- |
   | `cms-staff.json` | The staff JSON array with the generated hashes |
   | `cms-github-app.pem` | The complete GitHub App private key, including its header, footer and line breaks |

4. Save and deploy. The Blueprint already points to `/etc/secrets/cms-staff.json` and `/etc/secrets/cms-github-app.pem`, generates `CMS_SESSION_SECRET`, and sets `CMS_GITHUB_BASE_BRANCH` to `main`. An initial start can fail before both files are present. Add the files and redeploy the CMS service.

[Render Blueprint setup](https://render.com/docs/infrastructure-as-code#2-connect-and-deploy-your-blueprint) · [Render Secret Files](https://render.com/docs/configure-environment-variables#secret-files) · [Render pricing](https://render.com/pricing)

### 5. Verify the setup

1. Open `/healthz` on the editor's URL and check for `ok`. Open `/admin/` and sign in with your email and original password. Check that you see only the brands listed for your account.
2. Change a field and click **Preview** before saving. Confirm the edit appears in the private preview. Close it, click **Review changes**, check the before and after values, then confirm **Push draft**. Select **Request GitHub review** and verify the PR targets `main` and runs `validate`. Keep public PR previews disabled.
3. After approval and passing checks, merge the PR and verify the deployed page and locale. Keep `cms-review/*` branches so the editor can show individual saved drafts, especially when squash merging. Use a staging repository for a dry run with throwaway content.

To rotate a password, generate a new hash and replace it in `cms-staff.json`. To revoke access, remove the account. Redeploy the editor to apply either change. A restart signs staff out and discards unsaved photo uploads.

### Test the editor on development

Set up the GitHub App and staff accounts in steps 1 and 3. In Render, create a separate service through **New → Web Service**, select the repository, and set **Branch** to `development`. The production Blueprint `render.cms.yaml` targets `main`. [Render Web Service setup](https://render.com/docs/web-services#deploy-your-own-code)

| Setting | Test value |
| --- | --- |
| Runtime | Node |
| Root Directory | Repository root (leave blank) |
| Build Command | `npm ci --prefix admin --omit=dev` |
| Start Command | `npm --prefix admin start` |
| Health Check Path | `/healthz` |
| Instances | `1` |
| `NODE_VERSION` | `22.23.5` |
| `NODE_ENV` | `production` |
| `CMS_GITHUB_BASE_BRANCH` | `development` |

Add the four environment variables and two Secret Files from step 4. Set `CMS_ORIGIN` to the test service URL, `CMS_STAFF_FILE` to `/etc/secrets/cms-staff.json`, and `CMS_GITHUB_KEY_FILE` to `/etc/secrets/cms-github-app.pem`. Generate a private value for `CMS_SESSION_SECRET` by running `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.

Sign in at `/admin/`, preview an edit, then confirm the draft push. Check that the review PR targets `development`. Test changes can stay on the review branch while you verify the editor. The two `cms-review/*` branches are shared across base branches, so use one editor environment at a time against this repository.

### Deploy on another host

For the public site, set your actual domain in the root `.env`, run `npm run build`, and publish `dist/`. Attach the public and editor domains to their respective services and update DNS through your provider. Configure directory indexes and carry over the headers and redirects in `render.yaml` to the new host. `SITE_URL` sets the origin used by the sitemap and robots.txt.

```dotenv
SITE_URL=https://www.example.com
```

For the editor, run `npm ci --prefix admin` followed by `npm --prefix admin start`. Start from `admin/.env.example` and keep the real values in the ignored `admin/.env` file or the host's private environment settings. Set `NODE_ENV=production`, `CMS_ORIGIN` to the editor's public HTTPS origin, and the paths to the private staff JSON and App PEM files. Keep the GitHub settings and a random `CMS_SESSION_SECRET`. The process listens on `PORT` and defaults to `0.0.0.0` in production. Set `CMS_HOST` to bind a different address.

```dotenv
NODE_ENV=production
CMS_ORIGIN=https://staff.example.com
CMS_STAFF_FILE=/srv/secret/cms-staff.json
CMS_GITHUB_KEY_FILE=/srv/secret/cms-github-app.pem
```

If your host terminates HTTPS before forwarding requests, set `CMS_TRUST_PROXY` to the trusted proxy address or subnet. For example, use `loopback` for a proxy on the same machine, or `1` for exactly one trusted proxy when the app cannot be reached directly. The proxy must replace incoming `X-Forwarded-*` headers. Run one CMS instance and check `/healthz` and `/admin/` on the custom domain. [Express proxy configuration](https://expressjs.com/en/guide/behind-proxies/)

## Preview

Run `npm run dev` and open [the website on port 8080](http://localhost:8080/). This server resolves locale routes directly from current source files. For VS Code **Go Live** or another plain file server, run `npm run routes:local` first; it generates the physical locale directories in the workspace, so the unchanged source-root configuration can serve `/en-sg/`, nested pages and Work Wise locales. Repeat that command after editing a page's HTML or route catalog. Shared CSS, JavaScript and translation files are still served directly from source. `npm run build` only generates the deployable `dist/` output for Render; local static previews are refreshed separately with `npm run routes:local`. Generated locale pages are ignored by Git; edit the original files under `ceosuite/` and `workwise/`, not generated copies. The country and language controls preserve the current page and its query/hash. Public enquiry settings still use `.env` and the editable brand-specific `document-template/` text files. The [reference chooser](http://localhost:8080/mirror/) is available when the local archive has been downloaded. Git includes the recovery manifest and scripts. To recreate missing reference files in a fresh clone, run `npm run recover` and `npm run localize:mirror`.

| Source | Local reference |
| --- | --- |
| Singapore staging | `/mirror/prelive.ceosuite.com/en-sg/` |
| Work Wise Hong Kong staging | `/mirror/prelive.ceosuite.com/workwise/en-hk/` |
| Existing production | `/mirror/www.ceosuite.com/` |

The archive keeps staging and production separate. Work Wise retains its `/workwise/` directory and separate WordPress assets. In the local reference, brand-root links open the supplied English locales; the source Work Wise root currently redirects to Chinese Hong Kong. The dev server binds to localhost, blocks hidden/configuration files and POST requests, and applies `form-action 'none'; connect-src 'self'` to reference pages. This prevents form submission and cross-origin fetch/XHR from those pages; external embeds can still use their own services.

## Editing the rebuild

Edit the brand HTML pages directly. The local search, directory filters, article lists and Work Wise booking steps live in `shared/js/brand-pages.js`. Enquiry buttons open email or WhatsApp using the public destinations configured in the local `.env`. The circular WhatsApp shortcut opens the separate direct chat at +65 8083 7723. See `.env.example` for the form settings. The booking flow collects preferences for an enquiry. Availability, payment and delivery require a backend or an operator.

The final design theme is in `shared/css/ivory-theme.css`; edit its opening custom properties for palette changes. The existing layout foundation is in `shared/css/brand-design.css`. Shared layout changes live in `scripts/brand_design.py`. The fonts and their licenses are in `shared/fonts/`. The enquiry defaults are drawn from the [CEO SUITE Singapore contact directory](https://prelive.ceosuite.com/en-sg/contact-us/) and the [Work Wise Hong Kong enquiry page](https://prelive.ceosuite.com/workwise/en-hk/get-in-touch/).

Internal navigation keeps the outer document alive. Compatible pages, including enquiries, replace the main content. Registered legacy pages reuse `shared/js/brand-view.js` to initialize their existing widgets in a same-origin view. History and direct links remain available; hosts that prohibit framing retain the existing full-page fallback.

With the dev server on port 8080 and Playwright Chromium installed, run `python scripts/test-content-functionality.py` to check all enquiry purposes, country/state ordering, responsive office comparison, and state-to-office map navigation. Set `TEST_BASE_URL` for another server. Email and WhatsApp handoffs are intercepted without delivery.

The shared location directory is `shared/js/location-directory.js`; the existing city routes serve as state listings. The Southeast Asia and East Asia landing pages are retired. Globe exterior photos and coordinates are in `shared/js/office-globe-data.js`. `shared/js/atlas-sphere.js` renders the cropped globe at device-pixel resolution using WebGL, with a bilinear software fallback. Cached administrative outlines live in `shared/data/atlas-geography.json` (OpenStreetMap, ODbL). State maps use the existing local Leaflet library and standard OpenStreetMap tiles; a local vector fallback remains available when tiles cannot load. `scripts/refresh-atlas-geography.py` refreshes missing cached boundaries. Exterior photo provenance is recorded in `shared/data/office-photo-sources.json` and `scripts/import-office-exteriors.py`.

Edit the separate `*-email.txt` and `*-whatsapp.txt` files in [CEO SUITE's document-template folder](ceosuite/document-template/README.md) or [Work Wise's document-template folder](workwise/document-template/README.md) to change enquiry wording. Each email file includes its subject; optional sentences and paragraph breaks are editable in the same file. `data/contact-templates.js` only maps purpose keys to filenames. `shared/js/contact.js` fetches fresh text on page load, fills fields, and builds the handoff URLs. Run `node --test scripts/contact-templates.test.mjs` to validate rendering, retained details, channel lengths, and loading failures. The guided flow omits contact/notes screens, requests company only for partnerships, advances single choices immediately, and provides a keyboard/touch clock in 30-minute increments.

To repeat the offline import, run `python scripts/import-design.py` with Python 3.9+ and `lxml` installed. This overwrites the imported HTML pages and both generated page indexes. Run `npm run harden:html` afterwards to restore external scripts, safe destinations and compatibility attributes. Make reusable template changes in the importer and the brand `partials/` folders before regenerating. The original hand-built pages replaced during import were backed up in `docs/reports/rebuild/original-pages/`. Normal editing, preview and build require only Node.

With the dev server running on port 8080, `python scripts/compare-design.py` uses Python Playwright and Chromium to compare every imported route at 390px and 1440px. The paired layout measurements, changed link destinations and local anchor checks are in `docs/reports/rebuild/`. Pass `rebuild` to rerun against the saved reference measurements.

CEO SUITE entrance timing lives in `shared/js/page-arrival.js`. It sequences the visible navbar, headings and existing actions after the intro, partial visits and legacy-view reveals. It never blocks navigation, settles on user input, honours reduced motion and leaves Work Wise unchanged. The motion reference is [Aurex Finance](https://ottermind.ai/explore/website/aurex-finance); its visual design and media are not copied.

Section spacing and curved colour handoffs are shared across both brands through `shared/css/section-flow.css` and `shared/js/section-flow.js`. Handoffs sit inside existing section padding, leaving controls, anchors and reading order intact. They are decorative, ignore pointer input and respect reduced motion. The reference is [3D Portfolio](https://ottermind.ai/explore/website/3d-jack-portfolio-hero).

## Typography

Use at most three readable text font families per brand. `shared/css/typography.css` owns the approved pool and heading/body/UI roles; do not add page-specific font families or restore legacy decorative faces.

| Brand | Headings | Body | Navigation and controls |
| --- | --- | --- | --- |
| CEO SUITE | Inter | Arimo | Albert Sans |
| Work Wise | Albert Sans | Inter | Arimo |

Fonts are self-hosted. Logo artwork is preserved; system glyph fallbacks remain available for names and non-Latin content. Run `python scripts/test-typography.py` with the local server on port 8080 to check computed fonts and responsive bounds across representative templates.

For live audits, set `TEST_BASE_URL` to the deployed site origin. Both typography and responsive-layout checks accept `TEST_WIDTHS` as comma-separated viewport widths. Set `TEST_FONTS=1` with `scripts/test-responsive-layout.py` to verify font downloads and the approved font pool across every public route. External embeds are excluded; no enquiries are sent.

## Design validation

With the local server running, `python scripts/test-design-draft.py` audits public routes at 320, 768 and 1440 pixels and checks partial navigation/history. Results are saved under the ignored `docs/reports/design-draft/` folder. Run `python scripts/test-content-functionality.py` for enquiry, comparison and map regressions. No messages are delivered. Run `python scripts/test-page-arrival.py` for entrance sequencing, interruption, page history, office views and reduced-motion checks.

`python scripts/test-home-globe.py` checks country navigation and readable card actions at five viewport widths. `python scripts/test-globe-interactions.py` checks high-density rendering, limited texture sizes, the software fallback, projection consistency, cropping and free-axis dragging. `python scripts/test-ceo-flow.py` checks the retained homepage content, image loading and tour controls. Its content snapshot reflects the homepage before the second design pass, excluding the retired regional links.

## Recovery commands

1. `npm run recover`: refresh the three entry pages, reuse existing downloads, and discover missing resources.
2. `npm run recover -- --refresh-staging`: refresh the supplied staging locales. `--refresh` refreshes all previously captured in-scope pages; `--retry-404` retries historical 404s.
3. `npm run localize:mirror`: reapply link rewriting without network requests, using raw source responses where available.
4. `npm run check:mirror`: check saved files and local references; report remote source dependencies separately.

The crawler uses built-in Node APIs with three concurrent GET requests by default. Options: `--concurrency=2` (maximum four), `--max-downloads=2500`. Exit code 2 means the cap was reached; deferred URLs are recorded. Failed refreshes preserve cached files. Newly fetched text responses are saved before rewriting in `docs/reports/recovery/source/` (ignored by Git). Original manifest/failure snapshots are retained in `docs/reports/recovery/*-before.json`.

Scope is English Singapore and Work Wise English Hong Kong on prelive, plus linked public production pages. Previously captured other-language pages are retained. Other staging locales remain source links. Cart, checkout, account, administration, and mutation URLs are excluded. Uncaptured destinations remain absolute source URLs rather than broken localhost paths. A completed crawl does not imply that every upstream resource exists.

## Validation and export

For the Work Wise redesign, run `python scripts/test-workwise-redesign.py` with the development server on port 8080 (or set `WORKWISE_BASE_URL`). It checks all Work Wise routes at 320, 390, 768 and 1440 pixels, keyboard navigation, workspace selection, guided booking and enquiry reviews, tour prefill, motion preferences and brand isolation. It does not send messages. The brand-specific implementation is in `workwise/css/blue-white.css` and `workwise/js/blue-white.js`; prices remain in `workwise/data/spaces.js`.

`python scripts/test-workwise-motion.py` checks the Work Wise entry/refresh circle animation, skip and reduced-motion cleanup, interactive Kiln footer wordmark, and the unchanged CEO SUITE carousel behaviour. The user-supplied 21st.dev animations are adapted to vanilla JavaScript in `workwise/js/entry.js`, `motion.js`, `wordmark.js` and `kiln-geometry.js`. The circular inversion appears only on initial load or refresh, never while scrolling; the hero and footer share the interactive Kiln wordmark renderer. Hero letters enter after the intro; footer letters reveal when they enter view, with link wipes and an animated back-to-top arrow. The solid blue navbar uses white navigation and an inverted tour CTA. Work Wise bypasses shared glass rendering; CEO SUITE retains it.

With Live Server running on port 5500, `python scripts/compare-design.py live` tests every public page at 320, 390, 768, 1024 and 1440 pixels. Run `python scripts/check-live-links.py` to check local HTTP destinations, including responsive images, fonts, stylesheet dependencies and page fragments. These checks use Python Playwright, Chromium and lxml.

- `npm run test:recovery`: parser, URL scope, query handling, and cross-brand rewriting regression tests.
- `npm run build:mirror`: export the recovered frontend to `dist-reference/`, with a source chooser. Serve at a host root and retain its `/mirror/` namespace. No `.env`, scraper, raw responses, or rebuild files are copied. Rewritten HTML also carries the reference form/connect CSP so that policy survives a plain static export.
- `npm run check` validates local references. `npm run build` packages both editable sites and their shared assets into `dist/`. Serve this folder at the host root.

## Deploy to Render

Create one **Static Site** for this repository, or use **New → Blueprint** to load
the root `render.yaml`. Both brands are published together.

| Render setting | Value |
| --- | --- |
| Branch | `main` |
| Root Directory | Leave blank (repository root) |
| Build Command | `npm run build` |
| Publish Directory | `dist` |

No start command or dependency installation is needed. The build creates
`dist/index.html`, `dist/ceosuite/`, `dist/workwise/` and `dist/shared/`.
Do not publish the repository root or `dist-reference`: these are not the production rebuild.
Do not add a catch-all `/* → /index.html` rewrite: the site has real HTML pages.

The root URL opens `/en-sg/`; Work Wise's root redirects to `/workwise/zh-hk/`, as on the official site. The build generates real HTML directories for every configured locale and captured page, including `/en-sg/location-listing/?ceo_loc=singapore`. Do not keep the old reverse redirects from `/en-sg/` to `/ceosuite/` or `/workwise/en-hk/` to `/workwise/`: replace existing Render redirect settings with the current `render.yaml`, rather than appending the new rules.

Region names, flags, available languages, phones, WhatsApp links and QR channels are editable in `shared/data/localization/regions.json`. Locale text catalogs in the same folder contain corresponding official copy and source-page URLs; `interface.json` contains translations for the custom interface. See `docs/localization.md` for coverage, source gaps and refresh instructions. Regional bubble destinations use this configuration; enquiry message destinations continue to use the configured public enquiry settings.

For a custom hostname such as `prelive.your-domain.com`, add it under the same
service's **Settings → Custom Domains**, then apply the DNS records Render supplies.
Both brands use that hostname; there is no second Work Wise service to create.
Changing the client's existing production DNS is a separate deployment decision.

Public contact defaults come from `.env.example`. Optional Render environment
variables `CEOSUITE_WHATSAPP_NUMBER`, `CEOSUITE_CONTACT_EMAIL`,
`WORKWISE_WHATSAPP_NUMBER`, and `WORKWISE_CONTACT_EMAIL` override them at build time.
Rebuild after changing them. These four values are public browser configuration;
secrets and the local `.env` file are not published.

Submit source changes in a pull request to `main`. Render builds `dist/` from the merged commit. After deployment, open a representative locale on each brand, such as `/zh-sg/` and `/workwise/en-hk/`, then refresh a nested page and check the locale controls. Run `npm run validate` before opening the pull request.

The Office & Services family uses `shared/js/service-design.js` and `shared/css/service-design.css` for its centred photographic heroes, warm chapter backgrounds and motion controls. Existing page copy and galleries supply the content. Hero motion pauses offscreen, in hidden views, or on request; reduced motion disables it. The composition reference is [TrustFlow](https://ottermind.ai/explore/website/trustflow). The service carousel repeats complete office sequences when fewer than nine entries are available, while counters retain the distinct office total. Run `python scripts/test-service-design.py` for responsive layouts, loop ordering, filters, motion and enquiry navigation.

Photo captions share the light frosted material in `shared/css/photo-glass.css`. `shared/js/photo-glass.js` moves a decorative reflection layer in response to scroll and pointer movement; arc carousels supply their position directly. Text and links do not move with the reflection. Every office card keeps its destination visible, including the older rails, which now use native horizontal scrolling on narrow screens. Reduced motion, reduced transparency and forced colours have explicit fallbacks. Run `python scripts/test-photo-glass.py` to check link visibility, reflection movement, both brands and office navigation.

## Limits and reports

Scraping recovers browser-delivered HTML, CSS, JavaScript, fonts, and media. It cannot recover original WordPress PHP, theme/plugin source, the database, or CMS access. Compiled browser bundles remain compiled. Booking availability, form delivery, newsletter signup, accounts/payments, server-backed search/filtering, and chatbot services need their own implementation or authorized backend access. Third-party tours, videos, maps, and other embeds may still need internet access. Do not submit customer data through the reference copy.

`mirror/_manifest.json` maps source URLs to files. `_failures.json` retains historical unresolved attempts, including malformed URLs from the previous scraper. `docs/reports/recovery/latest.json` records the latest crawl; `integrity.json` records local and remote dependencies. Raw source responses are retained separately to make rewriting repeatable.


## Security and release checks

Run `npm run validate` before opening a pull request. It checks syntax, local references and bundled dependencies, builds `dist/`, and runs the website tests. Source and build ownership, vendor provenance and security constraints are indexed in [docs/README.md](docs/README.md) and [SECURITY.md](SECURITY.md). The build never regenerates source-preview locale files or source contact configuration.
