# CEO SUITE and Work Wise — ivory design draft

The approved November 2026 direction uses warm ivory #FFFCF7, cream #F6F1E9, charcoal #28231F, burgundy #772B35, stone #E9DFD2 and brass #BAA17B. Keep original brand marks and real office photography. Playfair Display remains the editorial headline face; Inter is used for navigation, body copy and controls.

`shared/css/ivory-theme.css` is the final theme layer on all public pages. Its opening custom properties own the palette. `scripts/brand_design.py` includes the theme when rebuilding imported pages. Existing layout and interaction modules remain in place; do not copy their behaviour into a second implementation.

Use frosted ivory for navigation and photographic captions. Use solid light surfaces for forms, service information and comparisons. Burgundy identifies primary actions, with quiet borders for secondary controls. The cropped geographic globe remains a warm charcoal chapter with natural blue/green earth colours. Avoid metallic text, orbiting borders, decorative beams across reading sections and glass on every card.

At narrow widths, homepage photography sits above the headline. Keep controls large enough for touch, preserve the office comparison's three desktop/two mobile columns, and retain country/state ordering. Prefer existing carousel transitions, modest hover movement and native scrolling. Honour reduced motion/transparency and keep opaque fallbacks.

References: [21st Liquid Glass Navbar](https://preview.21st.dev/@gughigug/components/liquid-glass-navbar) and [Interactive Hover Button](https://preview.21st.dev/@dillionverma/components/interactive-hover-button). Public descriptions informed the treatment; no gated component source was retrieved and no React dependency was added.
