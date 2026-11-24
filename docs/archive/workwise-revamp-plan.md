# Work Wise blue-and-white redesign

## Purpose
Give Work Wise a bright, approachable, value-conscious identity separate from CEO SUITE. Refresh the home page, navigation, footer and interior pages with interactive workspace discovery and responsive motion inspired by Gotcha Matcha Singapore.

## Existing System
Static HTML/CSS/JavaScript. Recovered Work Wise templates use shared `brand-design.css`, `brand-pages.js` and navigation, with booking and enquiries handled by existing form scripts. Content and rates live in `workwise/data/`. CEO SUITE shares infrastructure but must keep its visual identity.

## Constraints
Preserve routes, content, rates, enquiry integrations and booking behaviour. No new dependencies or production deployments. The user authorised a checkpoint commit/push before the next motion pass; 705aadb is pushed to origin/WorkWise-GPT. The user subsequently requested committing and pushing the validated navbar, hero, motion, focus and FAQ improvements together. Respect reduced motion, keyboard access and narrow screens. Work on `WorkWise-GPT`, based on current `origin/main` (c32b38f).

## Design decisions
- Palette: brand indigo #29246a, deep indigo #201c52, silver grey #f1f3f8, white #ffffff, ink #172b4d, muted #596171.
- Typography: three-family pool managed by `shared/css/typography.css`: Albert Sans headings, Inter body text, Arimo navigation and controls. CEO SUITE uses the same local pool with different role assignments.
- Layout: solid blue header with white navigation and tour CTA; compact interactive Kiln wordmark above a centered headline, indigo shader glow and wide photo/sticker collage; blue benefit strip; interactive workspace selector; location pair; clear questions and closing invitation.
- Motion: brief skippable inversion-circle entry, staged hero entrance, pointer-responsive photo collage, animated workspace changes, scroll-driven decorative rotation, interactive geometric footer and responsive controls.
- Distinction: solid colour and direct language replace the luxury glass/ivory treatment. Reuse existing product photographs and actual prices.

## Implementation Plan
1. Inspect and preserve current flows; create branch and sync main.
2. Build brand-specific chrome, home page and theme for all Work Wise routes.
3. Validate responsive layouts and interactive flows; fix regressions.

## Progress
- [x] Branch created, remote synced, architecture and reference reviewed.
- [x] Brand theme, navigation, home and motion implementation.
- [x] Responsive browser verification and existing journey checks.
- [x] Follow-up: fix space-card layout, remove inherited glass modules, adapt supplied Kiln wordmark and inversion-circle intro.
- [x] Validate refreshed layouts, intro lifecycle, wordmark pointer/keyboard behaviour and existing journeys.
- [x] Push the approved checkpoint (705aadb) before further edits.
- [x] Remove the footer pattern button; restore source link wipes, arrow shoot, staged reveals and letter entrance.
- [x] Keep the circular inversion exclusive to load/refresh per the user's correction; remove the scroll track, pinned scene and associated colour transition, restoring the ordinary closing section.
- [x] Validate visible animation timing, mobile/landscape and reduced-motion transitions. Tests cover 1440×900, 390×844, 320×740 and 844×390; the wordmark stays waiting while only the footer top is visible. Reduced-motion changes now cancel CSS reveal delays immediately.

- [x] Strengthen navbar contrast across desktop/mobile and reuse Kiln letter geometry in the homepage hero, with intro-aware entrance and pointer/keyboard responses.

- [x] Remove browser-native SVG focus rectangles from hero/footer letter hit areas. Keyboard focus highlights the glyph itself; navigation and form outlines remain intact. Regression checks exercise every letter and the footer on every route.

## Validation
- `npm run check`: passed, no broken local links or images.
- `npm run build`: passed; updated `dist/` generated locally.
- `node --check workwise/js/blue-white.js` and `git diff --check`: passed.
- `python scripts/test-workwise-redesign.py`: passed all 32 public routes at 1440, 768, 390 and 320px. Checked menu/FAQ keyboard controls, every workspace tab and its rate/link, product-to-booking navigation, booking review and HKD 312 day estimate, general enquiry review and location-to-tour prefill/review. No messages sent.
- Normal-motion checks passed for pointer tilt, workspace animation, visible interior titles and live switching to reduced motion. CEO SUITE retained ivory theme and did not load Work Wise styles.
- Visually inspected desktop/mobile home, workspace selector, service page, space directory and product listing. The follow-up adds brand guards to three shared scripts; CEO SUITE page sources are unchanged.
- `python scripts/test-workwise-motion.py`: passed entry, reload, circle clipping, resize, skip/escape, automatic completion, focus/scroll restoration, internal navigation and reduced-motion lifecycle. Wordmark pointer lens, keyboard stamping, pattern switch and back-to-top passed at 1440/390/320px. Both CEO SUITE carousel variants still navigate and retain glass; no browser errors.
- The responsive suite now checks four consistently arranged directory cards, blue prices and absence of glass module requests/DOM decorations across all Work Wise routes.

## Surprises and Discoveries
The previous site used a shared ivory layer for both brands. Several Work Wise URLs are intentional redirects. The homepage selector reads existing prices from brand data. Shared scripts copy legacy header classes during seamless navigation and inject optical lettering and glass surfaces; scoped Work Wise rules and a navigation-event reset now keep the new identity intact. The legacy `test-workwise.py` targets hidden booking fields and superseded tour links; the new suite exercises the current guided interface instead. A catalogue glass button overflowed narrow cards; the new responsive listing and plain button presentation fix this.

## Decision Log
Use a Work Wise-only stylesheet and script, retaining shared business behaviour. Avoid a framework migration and isolate visual changes from CEO SUITE.

Follow-up request: adapt the user's supplied 21st.dev React sources to the existing vanilla stack without adding React. Use Kiln's procedural glyph/weight and tile algorithms in the footer. Convert inversion-circle scroll progress to a timed entry/refresh sequence, with skip, reduced-motion and timeout cleanup. Gate purely decorative shared glass imports to CEO SUITE; retain shared form/disclosure functionality. Replace the flawed space-card layout with a consistent responsive grid.

## Risks
External booking services were not tested as completed purchases, and no enquiry was sent. Existing business content and published rates were preserved rather than verified against live commercial availability.

## Outcome
Delivered a new homepage, brand-specific navigation/footer, site-wide blue-and-white styling, interactive workspace selector, responsive photo motion, accessible disclosures and improved catalogue layouts. Eight optimized WebP derivatives total approximately 748 KB; no new dependencies. Build and targeted browser checks pass. The initial navigation, hero and FAQ pass was committed as `4e9dfa6` on `WorkWise-GPT`. Subsequent theme and responsive improvements are covered by the release audit below.

Follow-up complete: rebuilt the space cards with prices on white surfaces; adapted the supplied Kiln footer (procedural SVG letters, weight lens, stamp, changing graphic background) and inversion-circle loader (approximately 2.7 seconds, entry/refresh only, skip and reduced motion). Removed Work Wise glass imports, including transitive carousel imports, while preserving carousel caption sizing and original enquiry destinations.


## 2026-11-16 responsive release audit

The release includes the deeper indigo theme, centered shader hero, navbar logo wave, eased entry loader, hover dropdowns and sliding FAQs. Interior improvements cover blog controls and compact mobile headings, white mindset icons, location/enquiry card contrast, the centered calendar, and CTA/footer separation. CEO SUITE service photos and careers disclosures retain the ivory brand styling. Both brands now create paragraph-based enquiry drafts with bold WhatsApp values and optional rich email copying.

The final layout pass removed inherited Work Wise header divider marks and fixed a desktop selector overriding the compact mobile blog heading. `scripts/test-responsive-layout.py` scans every public HTML route at four widths and three scroll positions; diagnostic output is kept under `.playwright-mcp/`. Current enquiry journeys are validated by `scripts/test-enquiry-flow.py`, and Work Wise routes/interactions by `scripts/test-workwise-redesign.py`. Older `test-content-functionality.py` and `test-service-design.py` still encode superseded Continue-button and repeated-carousel assumptions; they are not used as release gates for the current UI. No enquiry was sent and no external booking was completed.

Final validation: all 167 public routes passed at 1440, 768, 390 and 320px (668 viewport checks, each sampled at the top, middle and bottom). No route-load or horizontal-overflow failures remained. Work Wise journey checks, current CEO SUITE enquiry journeys, contact-template tests, local link/image checks, JavaScript syntax checks and the production build passed. The user authorised committing and pushing all changes to `WorkWise-GPT`; production `main` was not changed.
