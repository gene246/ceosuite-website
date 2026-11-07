# CEO SUITE and Work Wise

White content surfaces frame the original office photography. Near-black headers frame both brands, with plum and navy footers for CEO SUITE and Work Wise respectively. Footer directories use compact headings, aligned link columns and a separate legal row. CEO SUITE uses burgundy and Work Wise uses ink blue. Playfair Display sets headlines and Inter sets navigation, controls and body copy.

The homepage gallery keeps neighbouring images visible as selectable previews. The motion references are the Matcha demo's staged text and manual carousel controls, [21st's Squeeze Carousel](https://21st.dev/@yura/components/carousel-squeeze), and the [Interactive Hover Button](https://21st.dev/@dillionverma/components/interactive-hover-button). The implementation uses the site's static HTML, CSS and JavaScript.

Maintain gallery and banner markup in `scripts/brand_design.py`, shared styles in `shared/css/brand-design.css`, and interactions in `shared/js/brand-pages.js`. Preserve keyboard controls, reduced motion and project-root Live Server support.

The gallery photograph drifts slowly while in view and its pause setting follows the visitor between brands. A single light sweep on primary buttons draws on Matcha's specular highlight and [21st's Shiny Button](https://21st.dev/@scrollxui/components/shiny-button). Reserve hover effects for precise pointers, use short press feedback on touch, and reveal headings and cards once. With reduced motion enabled, show content immediately and keep the gallery manual.

On a direct arrival or browser refresh, three architectural frames open over the workspace photograph. Internal navigation, brand switches and history traversal skip the entrance. A click, keypress or scroll dismisses the entrance. The wide hero places copy over the photograph on desktop and underneath on phones. Every six seconds the gallery crossfades to another workspace with a local destination in its caption. Rotation waits while the gallery is offscreen, hovered, focused or paused. The opening draws on the Matcha demo and [Perspective Tunnel Hero](https://21st.dev/?preview=%2F%40daiwiikharihar%2Fcomponents%2Fperspective-tunnel-hero).
