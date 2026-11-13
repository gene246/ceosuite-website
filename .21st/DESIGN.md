# CEO SUITE and Work Wise — ivory design draft

The November 2026 second pass uses warm ivory #FFFCF7, cream #F6F1E9, charcoal #28231F, burgundy #772B35, stone #E9DFD2 and brass #BAA17B. Keep original brand marks and real office photography. Inter leads the photographic homepage heroes, navigation, body copy and controls; Playfair Display remains the supporting editorial headline face.

`shared/css/ivory-theme.css` is the final theme layer on all public pages. Its opening custom properties own the palette. `scripts/brand_design.py` includes the theme when rebuilding imported pages. Existing layout and interaction modules remain in place; do not copy their behaviour into a second implementation.

Use a floating translucent navigation surface, visible light-catching rims and shaded photographic captions. Stone, burgundy and charcoal sections give the site depth without changing its content order. Workspace cards have inset photography, warm translucent surfaces and solid burgundy actions. Forms and comparisons retain controlled light reading surfaces. The cropped geographic globe uses a device-pixel WebGL renderer with natural blue/green colours, a rotating grid and a bilinear software fallback. Avoid metallic text, orbiting borders, star particles and decorative beams across reading sections.

At narrow widths, homepage photography fills the hero behind a controlled dark gradient. Give headlines, actions, photo previews and captions separate space. Keep controls large enough for touch, preserve the office comparison's three desktop/two mobile columns, and retain country/state ordering. The regional landing pages are retired; navigation goes directly to existing state listings. Prefer existing carousel transitions, modest hover movement and native scrolling. Honour reduced motion/transparency and keep opaque fallbacks.

References: [21st Liquid Glass Navbar](https://preview.21st.dev/@gughigug/components/liquid-glass-navbar) and [Interactive Hover Button](https://preview.21st.dev/@dillionverma/components/interactive-hover-button). Public descriptions informed the treatment; no gated component source was retrieved and no React dependency was added.
