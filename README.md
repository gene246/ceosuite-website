# CEO SUITE and Work Wise

One static website serves CEO SUITE at its official locale paths (such as `/en-sg/` and `/zh-hk/`) and Work Wise under `/workwise/en-hk/`, `/workwise/zh-hk/`, and its other published locale paths. The project root opens `/en-sg/`. Legacy `/ceosuite/*.html` and `/workwise/*.html` links remain available. CEO SUITE uses warm ivory and burgundy with selective frosted glass. Work Wise has a separate bright blue-and-white identity, Albert Sans typography, playful photography and interactive workspace discovery. The brands retain shared booking and enquiry infrastructure. The older concept boards remain in `docs/wireframes/`.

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

Commit and push the intended source changes before deploying from GitHub. `dist/`
is ignored because Render builds it. Validate locally with `npm run build`,
`node --test scripts/deploy.test.mjs` and `npm run check`.

The Office & Services family uses `shared/js/service-design.js` and `shared/css/service-design.css` for its centred photographic heroes, warm chapter backgrounds and motion controls. Existing page copy and galleries supply the content. Hero motion pauses offscreen, in hidden views, or on request; reduced motion disables it. The composition reference is [TrustFlow](https://ottermind.ai/explore/website/trustflow). The service carousel repeats complete office sequences when fewer than nine entries are available, while counters retain the distinct office total. Run `python scripts/test-service-design.py` for responsive layouts, loop ordering, filters, motion and enquiry navigation.

Photo captions share the light frosted material in `shared/css/photo-glass.css`. `shared/js/photo-glass.js` moves a decorative reflection layer in response to scroll and pointer movement; arc carousels supply their position directly. Text and links do not move with the reflection. Every office card keeps its destination visible, including the older rails, which now use native horizontal scrolling on narrow screens. Reduced motion, reduced transparency and forced colours have explicit fallbacks. Run `python scripts/test-photo-glass.py` to check link visibility, reflection movement, both brands and office navigation.

## Limits and reports

Scraping recovers browser-delivered HTML, CSS, JavaScript, fonts, and media. It cannot recover original WordPress PHP, theme/plugin source, the database, or CMS access. Compiled browser bundles remain compiled. Booking availability, form delivery, newsletter signup, accounts/payments, server-backed search/filtering, and chatbot services need their own implementation or authorized backend access. Third-party tours, videos, maps, and other embeds may still need internet access. Do not submit customer data through the reference copy.

`mirror/_manifest.json` maps source URLs to files. `_failures.json` retains historical unresolved attempts, including malformed URLs from the previous scraper. `docs/reports/recovery/latest.json` records the latest crawl; `integrity.json` records local and remote dependencies. Raw source responses are retained separately to make rewriting repeatable.


## Security and release checks

Use Node 22 with current security updates. Run `npm run check:syntax`, `npm run check`, `npm run build`, then `npm test`. Source and build ownership, vendor provenance and security constraints are indexed in [docs/README.md](docs/README.md) and [SECURITY.md](SECURITY.md). The build never regenerates source-preview locale files or source contact configuration.
