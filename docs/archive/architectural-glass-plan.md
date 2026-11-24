# CEO SUITE homepage: architectural glass

## Purpose and constraints

Refine the existing homepage into a coherent, restrained glass interface. Preserve every word, price, destination, photograph and 3D tour. Keep the existing globe and refresh intro unchanged. Keep the red brand logo and blue Work Wise access. No Git operations. Scope the visual changes to the CEO SUITE homepage and its home.html alias.

## Existing system

Static HTML pages are enhanced by shared/JS modules; brand-design.css and ceo-flow.css provide existing layout and motion. reference-glass.js adds the supplied glass button layers. The homepage's globe is inserted dynamically after the workspace cards; business support has its own later chapter. Navigation may retain styles across page changes, so new rules must depend on the homepage DOM, not only the current document URL.

## Implementation

1. Record source content and protected file hashes; inspect the rendered baseline.
2. Add a scoped visual stylesheet: photo-led hero, optical pricing cards, cohesive service, location, tour, company and testimonial sections. Retain existing motion and control behavior.
3. Inspect wide desktop, laptop, tablet and phone layouts. Verify content equality, globe/intro preservation, contrast, card heights, buttons and tour selection. Run static checks and build.

## Progress

- [x] Read the user's audit as reference and identify the existing architecture.
- [x] Record a content and protected-code baseline.
- [x] Implement the visual pass.
- [x] Complete browser verification, local asset/link checks and publish build.

## Validation strategy

Compare original text/link/image/tour inventories from docs/reports/architectural-glass/baseline.json. Hash-check unchanged globe, intro and existing shared styles. Use root Live Server to inspect real screenshots and exercise existing controls at multiple sizes and reduced motion. Ensure no horizontal overflow, preserved equal-height cards and no styling leakage into other pages.

## Decisions and risks

- Use existing HTML, photos and CSS capabilities; no new dependency or replacement content.
- Silver/white highlights replace broad red decorative treatments. Red remains the logo and essential existing map accents.
- Scope header/footer through a body :has(main.ceo-home-flow) selector, because seamless navigation retains document styles.
- Existing tests with old color assertions must be adjusted only to the new intended visual contract; functional assertions remain.
- Mobile and reduced-transparency fallbacks must remain readable without relying on backdrop blur.

## Surprises and outcome

- CSS custom-property image URLs resolve relative to the consuming stylesheet. Corrected the initial doubled /shared/ path and added an HTTP asset check for all four card backdrops.
- Swiper supplies slide margins already; adding a CSS gap clipped the fourth card. Removed the extra gap and added a desktop card-boundary assertion.
- Matterport presented an external security challenge during a desktop capture. All three tour sources, office links and selection controls were preserved and verified; full third-party playback is not claimed.
- Content inventories match exactly for both homepage entry files. The original globe module, main enhancement/intro module and existing shared styles retain their pre-change hashes.
- Passed test-architectural-glass.py at 2560, 1440, 1024, 768, 390 and 320 pixels, including actual mobile touch swipes, price rolls and isolation from other templates.
- Passed test-pricing-glass.py, test-home-globe.py, test-glass-intro.py and test-reference-glass.py. The visual glass check compares actual rendered blur, not only CSS values.
- npm run check found no broken local links/images. npm run build exports the new homepage stylesheet and markup to dist. No Git commands were run.


## Second pass: regional pages and shared glass components

The latest request expands the scope to both regional pages, shared office carousels, both testimonial sections and existing accordions. Preserve all content, globe and intro implementations, regional stacks and every tour. No Git commands.

- [x] Capture a fresh content/protected-code baseline in docs/reports/glass-refinement/baseline.json.
- [x] Inspect public 21st demos: expanding cards, liquid glass accordion and border beam panel. Source download requires authentication; implement the behaviours using existing dependencies.
- [x] Move the dark achievement strip immediately below the hero; alternate distinct section surfaces.
- [x] Refine pricing and regional glass; balance testimonials; adapt nonregional expanding cards and accordion surfaces.
- [x] Verify content preservation, responsive layouts and interaction regressions; run local asset checks and build.

Public references: https://docs.21st.dev/@vaib215/components/expanding-cards and https://preview.21st.dev/@gughigug/components/liquid-glass-accordion. Card-17 and glass-refraction-hero previews were unavailable; their requested restrained depth/reflection behaviour is interpreted rather than claimed as copied.

Keep shared behaviour enhancements separate from the protected globe and refresh renderer. Background layers are decorative, do not catch input, pause outside the viewport and respect reduced motion.

### Second-pass validation and outcome

- Dark achievements now directly follow the hero. Workspace cards, globe, featured offices, tours, company story, support services and testimonials alternate light/dark chapter surfaces.
- Both regional templates retain their original data and stack implementation. Shared optical styling adds transparent detail panels, photo-caption glass and restrained silver reflections; no globe/tour/intro code was changed.
- Homepage testimonials show three readable cards on desktop and one on narrow phones. About contains three distinct stories plus one exact duplicate in the recovered markup; the duplicate remains in source and is hidden in presentation. White logo mattes are removed by a rendering filter, without changing the original files.
- Standalone office galleries expand on hover/focus/click and stack vertically on phones. The regional country carousels are separate. All 25 office links and Work Wise's two links remain available.
- Glass accordion styling retains existing accessibility and smooth height transitions. Office Services uses tabbed disclosures; those retain their original selection behaviour with matching glass surfaces.
- Fixed a shared position rule discovered in screenshots that displaced regional photos. Added a centre-position regression check. Native disclosure tests now select the actual height animation rather than the new decorative border transition.
- Preserved-node history restoration now reattaches the background observer and responsive testimonial sizing.
- Passed test-glass-refinement.py, test-architectural-glass.py, test-pricing-glass.py, test-office-carousel.py, test-regional-stacks.py, test-home-globe.py, test-glass-intro.py and test-reference-glass.py. Targeted disclosure checks cover CEO SUITE FAQs, careers, building services and Work Wise FAQs/home, plus native details and mobile navigation at 1440/390px.
- Verified source content inventories and protected file/function hashes. Browser layouts cover 320-2560px, keyboard/touch interactions, reduced motion, stable testimonial height and offscreen animation suspension.
- npm run check passed with no broken local links/images; npm run build passed. Third-party tour embeds are preserved; tests verify selectors, sources and destination links rather than claiming remote Matterport playback. No Git commands were run.

### Client carousel revision

- Removed the homepage Business Support Services section from index/home; the dedicated services page retains the offering and now includes the previously omitted service details.
- Replaced client logo slider interiors on home and About with a seamless frosted ribbon in the original heading-row position. Hover/focus pauses it; reduced motion exposes a static horizontally scrollable list.
- Testimonials now use an independently implemented inverted perspective presentation inspired by Skiper49: central readable quote and two receding neighbours. All six homepage stories and all three distinct About stories remain available through arrows, keyboard and touch. No third-party component code or dependencies were added.
- Corrected legacy white hover text on glass testimonial arrows. They remain dark in hover/focus/pressed states.
- Added scripts/test-client-carousels.py for normal-motion interaction checks. Updated prior content assertions only for the expressly authorized home section removal, preserving all other source/hash checks.

### Ambient backgrounds

- Plain content chapters across both brands now alternate silver beams, broad aurora-like waves and masked architectural grids. Work Wise uses a restrained blue-grey tint; existing section colours are retained.
- Reuses the existing two-layer architectural backdrop and intersection observer rather than adding canvas/WebGL render loops. Only transforms animate, on 28-42 second cycles; offscreen and hidden-tab motion pauses. Mobile renders one layer and reduced-motion mode is static.
- Photo banners, homepage heroes, pricing star fields, globes, tours, modal overlays and enquiry forms are excluded. No cursor spotlight is introduced.
- scripts/test-ambient-backgrounds.py covers both homepages, About, Business Support, both regional pages and Work Wise Spaces at desktop/mobile widths, with original content/hash preservation checks.

### Refresh reveal correction

- Replaced the CSS-only visual approximation with the MIT-licensed renderer behind the user's 21st reference: zanwei/glass-icon-reveal. Source attribution and license sit alongside shared/js/liquid-logo-reveal.js.
- Uses the actual brand image, signed-distance logo edges, refracting rounded glass, spring-driven spreading and a bright neutral background. Retains final zoom, refresh/first-entry gating, skip, reduced motion and a no-WebGL fallback.
- Intro-only render loop is aborted and its WebGL context disposed when dismissed. Rendering resolution and spectral samples are capped for the short full-screen effect.
- The original preservation baseline remains intact; approved-intro-revision.json records this specifically authorized intro function/stylesheet revision for regression checks.
