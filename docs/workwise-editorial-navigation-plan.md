# Work Wise editorial pages and navigation

## Purpose
Give the four Good to know destinations consistent, minimal blue-and-white headers, remove blog categories, and retain the browser document during internal navigation on both brands.

## Existing System
Static recovered HTML uses shared/js/brand-pages.js for enhancement, shared/js/navigation.js for partial visits, and brand-view.js for isolated legacy widgets. Work Wise applies its own chrome in js/blue-white.js. Article controls currently include inline form.submit calls that bypass submit listeners.

## Constraints
Preserve article content, enquiry forms, widgets, URLs, keyboard interaction, history, and reduced motion. No new dependencies. Keep the compatibility view for pages whose plugins need document initialization. The user subsequently requested desktop/mobile verification followed by a push to main.

## Implementation Plan
1. Create consistent Work Wise editorial headers and simplify its article filters; inspect desktop/mobile rendering.
2. Extend partial visits to article listings with explicit data loading and repeatable initialization. Preserve shared chrome and history.
3. Test filtering, internal links, Back/Forward, compatibility views, both brands, and narrow layouts; run repository checks.

## Progress
- [x] Editorial headers and filters
- [x] Partial listing navigation
- [x] Browser validation and checks

## Validation
- `python scripts/test-editorial-navigation.py`: passed at 390px and 1440px; filtered article history, four editorial destinations, FAQ controls, compatibility views, CEO SUITE blog/news and cross-brand visits.
- `npm run check`: no broken local links or images.
- `node --test scripts/localization.test.mjs`: all five tests passed.
- Node syntax checks for all five changed JavaScript files and `git diff --check`: passed.
- `npm run routes:local`: regenerated 2,792 source-preview locale pages after removing the Categories markup.
- Visual review of desktop/mobile Blogs and desktop Why Work Wise; all four headers checked for single H1, image loading and no horizontal overflow at both widths.
- Release audit: 167 source routes at 1440, 768, 390 and 320 pixels. One initial carousel overflow was fixed; the four affected templates were rechecked at all four widths with zero remaining issues. A deliberately delayed carousel stylesheet also passed at all four widths.
- All 19 contact-template, time-zone and localization unit tests passed. Enquiry journeys passed at desktop and phone sizes; localized menus, language changes, comparison controls and translated forms passed browser checks.
- The Work Wise enquiry regression verifies time selection, visitor/office time conversion, booking end-time limits, review actions, header alignment and the WhatsApp icon. Handoffs are intercepted; no messages are sent.

## Surprises and Discoveries
The project already supports persistent-document navigation. The legacy filter's inline form.submit bypasses that path.

Regional navigation rewrites links to public locale paths, which the original router did not recognize. Sharing route identity with the router fixes the full-document reloads on both brands. Destination base URLs must also be respected for nested regional pages.

The standalone Work Wise homepage did not load the router. It now uses the shared compatibility view so its own tab/animation initialization is retained when navigating away and back. The office arc carousel now waits for its stylesheet before mounting to prevent a transient tablet overflow.

## Decision Log
Reuse the existing router and compatibility views rather than migrate the static site to a framework. Fetch HTML for partial visits; JSON is unnecessary for this architecture.

## Risks
Legacy widgets retain isolated initialization. Unavailable destinations retain the existing normal-navigation fallback. Layout checks cover every source route; visual and interaction checks cover representative pages and locales, not every locale/widget combination. External email/WhatsApp applications and live hosting are outside these local checks.

## Outcome
Delivered consistent editorial headers across Blogs, FAQs, Why Work Wise and Partner with us; removed blog categories and kept functional search/sorting. Extended partial article navigation and regional route handling for both brands. Work Wise now uses the shared time selector, a clean WhatsApp icon, a smaller right-aligned tour action and a simplified enquiry review. Removed the footer instruction. The release audit also tightened mobile FAQ topics and heading spacing.
