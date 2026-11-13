# Warm ivory design draft

## Purpose
Restyle both brands with the approved ivory/cream, charcoal, burgundy and brass palette. Preserve all content, routes, enquiry logic and office discovery. Use restrained frosted navigation and photographic overlays, quiet reading surfaces and useful motion.

## Existing System
Static recovered HTML uses brand-design.css, ceo-flow.css and architectural-glass.css. Shared JavaScript enhances the original DOM and navigation.js retains the document during supported internal navigation. Both brands have independently editable data/contact-templates.js files. The existing carousel, globe and form modules remain the behaviour owners.

## Constraints
Work and push only on GPT-Design-Draft (the existing user-created branch). No deployment. Preserve content, links, forms, map behaviour, templates and redirects. No new framework. Keep keyboard, touch, reduced motion and opaque fallbacks. Reuse locally hosted fonts and photos.

## Implementation Plan
1. Capture content and behaviour baseline; publish the clean starting branch.
2. Add a shared semantic theme and apply it to all page families and the import template.
3. Inspect desktop/mobile views, correct layout and contrast, verify navigation and enquiry flows.
4. Build, review the scoped diff, document editing and push the completed draft branch.

## Progress
- [x] Baseline branch inspected and pushed
- [x] Shared visual system and page treatments
- [x] Responsive and behaviour validation
- [x] Documentation, review and production build
- [x] Final diff and GPT-Design-Draft branch scope verified

## Validation
- 177 source text/link inventories preserved. All 168 styled HTML diffs only add the theme attribute and stylesheet. Behaviour/data is unchanged except the intentional navigation extension; enquiry templates, data and widget implementations remain intact.
- 169 public routes (including a redirect) at 320, 768 and 1440 pixels: 507 checks passed. Five service variants initially overflowed because padding displaced their full-width arc stage; moving the inset to the heading resolved all 15 failing viewports.
- All 27 enquiry-purpose/viewport journeys and 12 state maps/25 office links passed. Clock interval/bounds, Back retention, email/WhatsApp template interpolation and desktop/mobile comparison columns passed. Handoffs were intercepted; no enquiries were delivered.
- Real partial, legacy-office and cross-brand journeys, Back/Forward and touch menus/gallery controls passed. Additional enquiry widths: 390, 1024 and 1920. Normal-motion desktop/mobile screenshots reviewed, including original image loading and cropped/grid globe.
- Local links/images, JavaScript syntax, Python compilation, Git whitespace check and production build passed. 21st CLI review passed with informational palette-literal findings only.
- External tour playback was not certified. Frame-blocking hosts retain the existing full-page fallback.

## Surprises and Discoveries
Several historical CSS passes overlap. The new theme is a deliberately separate final stylesheet so styling can be maintained without rewriting recovered markup or widget behaviour. 21st CLI search requires sign-in; public previews provide inspiration only. The visual audit found inherited WebKit text-fill colours on service buttons and a mobile Work Wise caption overlapping its heading; the theme now resolves both. The existing router refreshed CEO SUITE enquiries and legacy pages. Contact now uses its existing brand:visit initializer; other registered legacy routes reuse the existing isolated brand-view window so their document-ready widgets remain intact without refreshing the outer page.

## Decision Log
- Use the user-created GPT-Design-Draft; its starting tree is clean at 6f10509.
- Use the same palette across both brands while keeping their logos, copy and routing.
- Adapt existing components rather than introducing React for isolated effects.
- References: https://preview.21st.dev/@gughigug/components/liquid-glass-navbar and https://preview.21st.dev/@dillionverma/components/interactive-hover-button. Independently authored CSS; no component source retrieved.

## Risks
Recovered templates have many local styles; representative screenshots and route-wide checks are required. External tours and map tiles can depend on network access.

## Outcome
The approved palette and restrained glass treatments are applied across both brands. Local build and functional/responsive validation are complete. The validated draft is ready for publication on GPT-Design-Draft; no deployment was performed.
