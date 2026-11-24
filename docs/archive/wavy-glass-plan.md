# Wavy glass refinement
## Purpose
Refine hero presentation on both brands, make backgrounds visibly fluid, and consistently style all content accordions. Reveal photos completely after 15% of viewport travel from entry.
## Existing system
Static pages enhanced by brand-pages.js and architectural-glass.js; shared CSS renders surfaces. Existing disclosure controllers own accessibility and animation. Hero templates include photo banners, split layouts and generated interior heroes.
## Constraints
Preserve text, links, images, globe, tours, refresh animation and existing navigation glass motion. No Git. No scroll locking. Respect reduced motion and transparency.
## Milestones
- [x] Inspect templates and references; identify late photo reveal and accordion mounting gap.
- [x] Refine shared hero surfaces and atmosphere, fix disclosure coverage and reveal timing.
- [x] Validate both brands at desktop/mobile, content/protected assets and interactive accordions.
## Decisions and risks
Use neutral silver waves with dark readable foregrounds and original red logo. Keep original hero layout families rather than moving their content. Decorative layers cannot intercept interaction. Full-width photos remain unframed. Shared styles require representative and inventory tests.

## Validation results
- Nine representative routes at 1440px and 390px: hero coverage, overflow, FAQ surface and early photo reveal pass.
- 59 routes / 173 disclosure instances pass the recovered control inventory. Focused normal-motion FAQ, careers and service toggles pass on desktop and touch, including reversal.
- Local link/image check passes. Protected globe, liquid logo renderer and original brand-design stylesheet hashes unchanged.
- Visual review: meeting hero desktop/mobile and FAQ photographic hero; no source content changed.
- Broad hero inventory: all 169 pages pass at 1440px and 390px, including regional heroes and legacy redirects.
## Reference boundary
21st.dev liquid-glass-accordion registry requires authentication (403). Implemented a CSS liquid-pool adaptation from its public description, not its inaccessible WebGL source. References: https://21st.dev/r/gughigug/liquid-glass-accordion and https://dribbble.com/search/glass .
