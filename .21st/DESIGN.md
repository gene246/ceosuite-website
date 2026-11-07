# CEO SUITE and Work Wise

White surfaces frame original office photography. CEO SUITE uses burgundy and Work Wise uses ink blue. Playfair Display sets headlines and Inter sets navigation, controls and body copy.

The homepage gallery keeps neighbouring images visible as selectable previews. The motion references are the Matcha demo's staged text and manual carousel controls, [21st's Squeeze Carousel](https://21st.dev/@yura/components/carousel-squeeze), and the [Interactive Hover Button](https://21st.dev/@dillionverma/components/interactive-hover-button). The implementation uses the site's static HTML, CSS and JavaScript.

Maintain gallery and banner markup in `scripts/brand_design.py`, shared styles in `shared/css/brand-design.css`, and interactions in `shared/js/brand-pages.js`. Preserve keyboard controls, reduced motion and project-root Live Server support.

The gallery photograph drifts slowly while in view and its pause setting follows the visitor between brands. A single light sweep on primary buttons draws on Matcha's specular highlight and [21st's Shiny Button](https://21st.dev/@scrollxui/components/shiny-button). Reserve hover effects for precise pointers, use short press feedback on touch, and reveal headings and cards once. With reduced motion enabled, show content immediately and keep the gallery manual.
