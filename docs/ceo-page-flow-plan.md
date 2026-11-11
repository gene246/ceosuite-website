# CEO SUITE homepage and regional page flow

## Purpose
Implement the approved Home, Southeast Asia and East Asia layouts with natural scrolling, consistent chapter spacing, preserved content and all existing 3D tours.

## Existing System
Static HTML with shared CSS and JavaScript. Home has an equivalent home.html alias. regional.js builds office cards from CEO_LOCATIONS and office-globe-data.js. office-globe.js supplies the rotating, draggable globe with photo tooltips and map transitions. Existing modules own pricing, tours, testimonials, enquiry context and navigation.

## Constraints
- Only these three layouts and required shared adapters change; full site consolidation remains separate.
- Preserve all homepage copy, four pricing cards, testimonials, photos, counter values and links.
- Preserve 25 office entries, including two explicitly branded Work Wise offices, across 12 cities.
- Preserve the Centennial Tower, K11 and Lujiazui Matterport tours and office detail pages.
- Exactly two Locations menu destinations; no new global navbar, scroll snapping or duplicate enquiry forms.
- Maintain reduced motion, keyboard controls, mobile scrolling and brand colours.

## Implementation Plan
1. Commit existing navbar fix. Reorganise Home into workspace, locations, tour, proof and enquiry chapters, retaining existing widgets and content.
2. Replace the older regional globe with the shared interactive globe, scoped to the region. Build consistent country/city blocks and office previews from existing data.
3. Apply scoped layout styles, narrow section fades, responsive photo mosaics and compact CTAs.
4. Verify content and office preservation, tour selection, links, mobile overflow, globe interactions, existing cards and navigation. Inspect screenshots before completion.

## Progress
- [x] Existing navbar fix committed: 10b0af0.
- [x] Homepage layout and regional globe/directory implementation.
- [x] Desktop/mobile visual review and targeted regression checks.

## Validation
Verified on project-root Live Server at port 5500:
- `test-ceo-flow.py`: all three layouts at 1440, 390 and 320px; original homepage copy retained, 25 unique offices, images load, no horizontal overflow or page errors, regional city anchors and all three tour choices work.
- `test-home-hero.py`: viewport fit at 2560, 1920, 1440, 768, 390 and 320px, reduced motion and finder navigation.
- `test-globe-interactions.py`: CEO SUITE regional and Work Wise globe drag, touch scrolling, hover photos and map transitions.
- `test-glass-navbar.py`: both brands at 1440, 1024, 390 and 320px, real backdrop blur and light/dark section contrast.
- `npm run check`, `npm run build`, JavaScript syntax checks and `git diff --check` passed. Build output is `dist/`.
- Manual browser automation checked Home → Southeast Asia → East Asia → Back and office enquiry preselection for both brands. Desktop pricing/proof and mobile regional screenshots were reviewed.

The older `test-navigation.py` passes its brand/menu/booking journeys at five widths, filters and galleries, but its later header check still expects the former solid navbar background. It fails on that outdated assertion; the dedicated glass-navbar regression above passes. No external enquiries were sent, and external Matterport rendering remains dependent on the provider/network; local selectors and model URLs were verified.

## Surprises and Discoveries
The current regional page uses a separate, older static SVG globe. Reusing the shared globe preserves the newer drag, stars, photo tooltip and zoom interaction.
An old regional marketing block sat outside main and left a large empty gap. Its existing copy is retained in the final enquiry chapter under “More Than a Place to Work”. Legacy heading rules also overrode white headings on dark sections; scoped rules now resolve this. The tour change handler now ignores an empty selection instead of throwing.

## Decision Log
- Retain all homepage copy locally, regrouped into chapters, instead of moving or deleting it during this bounded layout change.
- Keep individual office pages intact and link regional tour actions to their existing players.
- Reuse existing card, testimonial and pricing modules rather than rebuilding them.

## Risks
Legacy CSS has numerous direct-child selectors. Scoped overrides must be checked against actual rendered layouts. Work Wise uses the shared globe; new region options must preserve default behaviour.
