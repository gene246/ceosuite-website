# Content distribution and functionality

## Purpose
Implement country → state → office discovery, freely draggable coloured globes with exterior-photo previews and office pins, a shorter enquiry flow, separate professional email/WhatsApp templates, and an aligned office comparison (three desktop columns, two mobile columns).

## Existing System
Static HTML is enhanced by shared/js/brand-pages.js and navigation.js. Office data lives in ceosuite/data/locations.js and shared/js/office-globe-data.js. Existing city pages and office showcase URLs remain usable. shared/js/enquiry-flow.js reads the existing forms; shared/js/contact.js fills per-brand templates. The globe uses local Natural Earth geometry and canvas/SVG.

## Constraints
Work only locally. Do not run Git commands or deploy. Preserve unrelated edits, backgrounds, booking restrictions, office content and existing links. No messages are sent during validation. Use existing cities/municipalities as the website's state choices. Singapore comes first, followed by alphabetical countries, states and offices. Manual-input labels use readable title case.

## Implementation Plan
1. Establish common country/state ordering and office metadata; connect navbar and state listings. Validate all destination URLs and ordering.
2. Update globe rotation, exterior carousels, fitted state maps and building pins. Verify desktop/mobile, drag directions, hover and navigation.
3. Simplify enquiry steps; add a half-hour clock and channel-specific templates. Exercise every purpose, retained answers and generated messages without sending.
4. Replace plan cards with responsive office comparison columns. Check selectors and row alignment at desktop/mobile sizes.
5. Run project checks/build and targeted browser regressions; review local changes without Git.

## Progress
- [x] Common directory and navigation
- [x] Globe and state maps
- [x] Enquiry flow and templates
- [x] Office comparison
- [x] Validation and review

## Validation
Completed 2026-11-13. `npm run check`, JavaScript syntax checks and `npm run build` pass. `scripts/test-content-functionality.py` passes all nine enquiry purposes at 1440, 390 and 320 pixels (27 flows), channel-specific message generation without sending, comparison selectors/column alignment, free globe dragging, all 12 state maps and 25 office links, and half-hour clock limits/Back retention. `scripts/test-city-listings.py` passes all 12 existing state listing routes at desktop and mobile sizes. Additional browser checks pass for autoplay exterior previews, mobile navbar routing, required manual fields, nearby mobile pins, offline vector-map fallback and the Work Wise state-listing link. Screenshots are saved in docs/reports/content-functionality/.

## Surprises and Discoveries
The current globe clips its lower hemisphere and restricts dragging to longitude. State detail currently shows a broad regional map with one city marker, rather than building pins. The comparison page currently compares service plans rather than offices.

## Decision Log
- Reuse existing city pages as state destinations to preserve bookmarks and office showcase content.
- Keep booking availability constraints as disabled choices; remove selection error messages and auto-advance single choices.
- Use readable Title Case for visible labels, interpreting the requested Pascal case as initial capitals with spaces.

## Risks
Office coordinates were checked against existing map/directions links, and exterior assets were visually inspected. Administrative outlines are cached locally; street-map tiles require internet, with a local coloured vector fallback. The site's existing city/municipality taxonomy remains the state taxonomy. Asset provenance is recorded in shared/data/office-photo-sources.json. No deployment or live message delivery was performed.

## Outcome
Country → state → office navigation now works across the directory and maps; enquiry flows auto-advance choices and use separate channel/purpose templates; office comparison uses aligned three-column desktop/two-column mobile layouts. Existing backgrounds and office showcase routes are preserved. Local production output is refreshed in dist/. No Git commands were run.
