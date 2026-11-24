# Rebuild from the recovered brand sites

## Project-root Live Server verification

The central CEO SUITE and Work Wise enquiry pages now progressively enhance their source forms with `shared/js/enquiry-flow.js` and `shared/css/enquiry-flow.css`. Users choose a purpose, answer only the current question, review their answers, then open WhatsApp or email. The original forms remain hidden fallback/schema sources; automated UI checks should use `scripts/test-enquiry-flow.py` rather than targeting those hidden forms. No enquiry is sent to a server and no booking is confirmed by the website.

The root opens CEO SUITE. Its About Us menu leads to Our Company → Our Brands. The Work Wise card opens the Work Wise section, whose footer links back to CEO SUITE. Both links use the current tab.

Compatible routes fetch their main content and keep the current document. The starting page's initialized controls are retained for browser Back. The two cross-brand links keep the top-level document open. Each destination theme runs in a same-origin iframe so its menus, sliders and forms initialize normally. The address bar follows the visible page, and refreshing or sharing the URL opens its standalone HTML. Static hosting must allow same-origin framing for this enhancement. Ordinary links provide the fallback.

Validate the original menu path, brand switching and history with `scripts/test-navigation.py`. Run `scripts/compare-design.py live` to check all 166 pages at 320, 390, 768, 1024 and 1440 pixels. The HTTP audit includes the root entry point and saves its results in `docs/reports/rebuild/live-server-links.json`.

The interactive checks covered brand switching, mobile menus, office search and the Work Wise booking enquiry. Live-reload WebSocket connections were also verified in landscape and widescreen layouts. The local raw reference downloads and private configuration are excluded from the initial Git snapshot.

## Wireframe redesign and full comparison

The white-theme update keeps the two brand accents and local office photographs. The current CEO SUITE Home and regional layouts are maintained in their static HTML, `shared/css/ceo-flow.css` and `shared/js/regional.js`. The recovery generator is historical and must not overwrite these authored layouts. The shared CSS and interactions also serve the interior pages. Design references and motion decisions live in `.21st/DESIGN.md`. The navigation test exercises the gallery controls and the location section links in addition to the cross-brand journey.

Use the two concept boards in `docs/wireframes/` to restyle the English sites. Keep the source copy, regional inventory, legacy routes and local enquiry behaviour. Preserve subsequent authored changes when refreshing recovered templates.

- [x] Identify the 159 source-to-rebuild routes and render the reference at 390 and 1440 pixels.
- [x] Adapt the home, directory, detail, solutions and enquiry layouts for each brand.
- [x] Compare all rebuilt pages at both widths, check link destinations, fix regressions and package the result.

### Wireframe verification

All 159 paired routes rendered at 390 × 844 and 1440 × 900. The final rebuild had zero navigation errors, page-level horizontal overflow, uncaught browser errors or local HTTP errors in those runs. All 11,461 local anchor occurrences resolved, including fragment targets. The seven additional legacy and error templates opened at both widths. The comparison uses the recovered English staging pages as its baseline.

The paired measurements are in `docs/reports/rebuild/layout-comparison.json`. The per-page destination differences are in `docs/reports/rebuild/link-comparison.json`. The interior contact sheets in the same directory cover the location lists, location details, solutions and enquiry pages for both brands. Desktop and mobile checks included the region finder, mobile menus, photo controls, solution selection, office section navigation and Work Wise booking handoff. Hosted map imagery and external destinations require network access. The checks did not send enquiries or make bookings.

## Purpose and existing system
The existing plain HTML rebuild has working enquiry templates and simplified page layouts. The Singapore and Hong Kong captures contain the original responsive templates, theme styles, motion, media and localized content. The normal brand URLs and static build must expose the restored layouts.

## Constraints and decisions
Use the two English staging sites as the design sources. Keep browser-delivered assets local. Integrate the existing contact engine for enquiries that otherwise require WordPress or WooCommerce. Preserve deep links, source snapshots and the separate reference export.

## Milestones and progress
- [x] Inventory page families, existing enquiry forms, route parameters and recovery files.
- [x] Import editable HTML and theme assets into the existing brand directories and connect local routes.
- [x] Adapt search, location browsing, article listings and enquiry flows for static hosting.
- [x] Check desktop/mobile layouts against the captures and test built output independently.

## Risks and validation
Some source routes redirect to other locales. Source AJAX, payment and form endpoints require replacements in a static site. Check representative interior pages as well as homepages, verify every local generated dependency, and exercise both brands' menus and forms.

## Results

The importer produced 130 CEO SUITE pages and 29 Work Wise pages. The office directory combines 25 recovered cards. The original English listing points to two career descriptions outside the capture, so those links still open the source. The production site and other captured locales remain available in the reference archive.

The CEO SUITE homepage combines the Singapore edition's workspace pricing and three Matterport models with the public site's company profile, workspace use cases and business support categories. The corresponding building pages also carry their own tour. Building phone numbers and directions come from the public site's individual “How to Reach” sections. The blog links to the public archive for articles outside the local collection. These additions originated in `scripts/brand_design.py`; current homepage layouts retain them in their authored HTML.

Work Wise’s local booking enquiry supports multiple dates, hourly time ranges and weekly or monthly estimates using the Hong Kong booking page’s published rate calculation. Live availability, purchases and review submissions use the original Work Wise pages. Only the workspace type can be preselected on the original booking page. The tour and contact forms also link to their hosted counterparts. Run `python -B scripts/test-workwise.py` with Live Server at the project root on port 5500 to exercise the Work Wise routes at desktop and mobile widths.

Checked homepage heading placement and representative interior banners at 390px and 1440px, both mobile menus, site search, office filtering and comparison, article search and pagination, legacy office links and a three-step Work Wise enquiry. The Work Wise tour banner matches at both widths. Its adapted mobile enquiry form is taller than the source form.

The local reference scan covered 44,273 HTML and stylesheet references. The independent static-host browser check found a dynamically loaded missing map icon. That original SVG is now included with the theme assets and all 22 rendered map markers loaded in the directory retest. Maps and third-party embeds can require internet access. Enquiries use the published Singapore and Hong Kong sales contacts by default.
