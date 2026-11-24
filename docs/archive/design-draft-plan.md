# Design draft, second pass

## Purpose
Address the user's rejection of the pale first draft: sharper globe, richer palette, clearly visible liquid glass, composed photographic heroes, clearer navigation, refined cards and dependable contrast. Remove the Southeast Asia and East Asia pages and entry points. Preserve all other content, office routes, enquiry templates and interactions.

## Existing System
The final shared layer is shared/css/ivory-theme.css. The existing DOM and widgets remain the foundation. The previous atlas-sphere.js capped its CPU canvas at 400 pixels, causing visible scaling artefacts. office-globe.js owns state pins, hit targets and map transitions. dropdown-navigation.js owns desktop menu placement; brand-pages.js builds country groups. Legacy page navigation uses the existing brand-view shell.

## Constraints
Only GPT-Design-Draft. Preserve state-first discovery, cropped globe, rotating geographic grid, free-axis dragging, form and comparison flows, local assets and editable contact templates. No new dependencies or deployment. Respect reduced motion and transparency; provide a non-WebGL renderer.

## Implementation Plan
1. Replace the undersized globe renderer and preserve pin alignment; test high-DPI rendering, fallback, dragging and state maps.
2. Rework the existing theme, hero, cards and navigation with a deeper palette and readable glass; visually inspect desktop, tablet, phone and open menu states.
3. Remove the two regional pages, links and their exclusive code; verify remaining state/office routes and local references.
4. Run targeted flows, responsive audit, final build and branch-only publication.

## Progress
- [x] Inspect rendering and conflicting visual layers
- [x] Globe and visual implementation
- [x] Regional page removal and reference checks
- [x] Responsive, interaction and contrast validation
- [x] Final review and build

## Validation
Passed 501 route/viewport checks across 167 public routes, plus partial/legacy/brand navigation and history. Passed 27 enquiry journeys, desktop/mobile office comparison, all 12 state maps and 25 office links, and clock dragging/retention. Passed country menu mouse/keyboard/touch checks at five widths, homepage content/image/tour checks, retina and limited-texture GPU rendering, software fallback, context loss/recovery and projection agreement. Screenshots reviewed at 320, 390, 768, 1024 and 1440px, including opaque reduced-transparency surfaces. npm run check, syntax checks and npm run build pass. Built files match source; retired routes and exclusive modules are absent, and .env is excluded. Touch dragging, state selection and office popups pass for both brands using a consistent CDP input session. 21st review reports informational hardcoded-colour notices in the theme; no automatic fixes were applied.

## Surprises and Discoveries
The globe used a 400-pixel software rasterizer with nearest-neighbour texture sampling. Navigation dropdowns force every panel to 280px, squeezing the country list into a narrow column. The first theme largely suppressed the supplied glass layers, and its pale hero wash removed photographic contrast.

## Decision Log
Use a native WebGL texture renderer with linear sampling and device-pixel resolution, retaining a software fallback. Composite the earth and pin leader canvas as separate layers; a GPU-to-2D frame copy proved expensive under retina testing and was removed. Adapt the existing glass controls with restrained highlights and depth; reserve strong translucent treatment for navigation, image captions and actions. Use burgundy, stone and charcoal section surfaces rather than near-white throughout. Do not add a new UI framework. 21st CLI search still requires authentication; public previews and existing local components remain the reference.

## Risks
Renderer tests preserve projection and pin alignment, including all 12 states visible in the opening crop. External tours and tiles remain third-party services: Matterport displayed a human-verification page during automated inspection. Local tests establish navigation and embeds, not third-party service availability.

## Outcome
Second design pass complete and validated locally. Implementation and verification are complete. This revision is confined to GPT-Design-Draft; publication is recorded in that branch history. No deployment requested.
