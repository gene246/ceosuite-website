/**
 * workwise/js/pages/space.js  -  renders ANY space page
 * ---------------------------------------------------------------------------
 * <main data-space="coworking">  →  reads WW_SPACES['coworking'] (data/spaces.js)
 * and builds: hero (photos, tagline, prices, buttons) → inclusions → "why
 * choose" cards → "how to get started" steps → call-to-action.
 *
 * Buttons:
 *   Book Now      → Workspace Booking on the enquiry page
 *   Book a Tour   → book-a-tour.html
 *   WhatsApp Now  → opens WhatsApp with the "space" template (data/contact-templates.js)
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var main = document.querySelector('[data-space]');
  var S = window.WW_SPACES[main.getAttribute('data-space')];
  var E = WW.esc;
  var WA = '<img src="img/theme/icons/whatsapp-white.svg" alt="">';
  var html = '';

  /* 1. Hero */
  html += '<section class="section"><div class="container space-hero">' +
    '<div><h1>' + E(S.title) + '</h1><p class="space-hero__tag">' + E(S.tagline) + '</p><p class="muted">' + E(S.description) + '</p>' +
    '<div class="price-box">' + S.prices.map(function (p) { return '<div><small>' + E(p.label) + '</small><strong>' + E(p.value) + '</strong></div>'; }).join('') + '</div>' +
    (S.priceNote ? '<p class="price-note">' + E(S.priceNote) + '</p>' : '') +
    '<div class="btn-row" style="margin-top:24px">' +
      '<a class="btn btn--mint" href="get-in-touch.html?type=booking&amp;space=' + encodeURIComponent(S.title) + '#workspace-booking">Book Now <img src="img/theme/wise/right-arrow.svg" alt=""></a>' +
      '<a class="btn btn--outline-navy" href="get-in-touch.html?type=tour#enquiry">Enquire Now</a>' +
      '<a class="btn btn--whatsapp" href="#" data-contact="whatsapp" data-template="space" data-var-space="' + E(S.title) + '">' + WA + 'WhatsApp Now</a></div></div>' +
    '<div class="space-hero__imgs">' + S.images.map(function (i) { return '<img src="' + E(i) + '" alt="' + E(S.title) + '">'; }).join('') + '</div></div></section>';

  /* 2. Inclusions */
  html += '<section class="section section--soft"><div class="container"><div class="section__head section__head--center"><h2>Inclusions</h2></div><div class="inclusions">' +
    S.inclusions.map(function (i) { return '<div class="inclusion"><img src="' + E(i.icon) + '" alt="">' + E(i.label) + '</div>'; }).join('') + '</div></div></section>';

  /* 3. Why choose */
  html += '<section class="section"><div class="container"><div class="section__head section__head--center"><h2>' + E(S.whyTitle) + '</h2></div><div class="reasons">' +
    S.reasons.map(function (r) { return '<div class="reason reveal"><img src="' + E(r.icon) + '" alt=""><h3>' + E(r.title) + '</h3><p>' + E(r.text) + '</p></div>'; }).join('') + '</div></div></section>';

  /* 4. How to get started */
  html += '<section class="section section--soft"><div class="container split"><div><h2 style="margin-bottom:28px">How to Get Started</h2><div class="steps">' +
    S.steps.map(function (s) { return '<div class="step"><div><h4>' + E(s.title) + '</h4><p>' + E(s.text) + '</p></div></div>'; }).join('') + '</div></div>' +
    '<div class="split__media"><img src="' + E(S.howImage) + '" alt="" loading="lazy"></div></div></section>';

  /* 5. CTA */
  html += '<section class="section"><div class="container"><div class="cta-band"><h2>Let’s get you set up</h2><p>Come see what Work Wise feels like.</p>' +
    '<div class="btn-row"><a class="btn btn--mint" href="get-in-touch.html?type=tour#enquiry">Book Now <img src="img/theme/wise/right-arrow.svg" alt=""></a>' +
    '<a class="btn btn--outline" href="get-in-touch.html">Get in Touch <img src="img/theme/wise/right-arrow-green.svg" alt=""></a></div></div></div></section>';

  main.innerHTML = html;
  document.title = S.title + ' | Work Wise';
  UI.refresh(main); Contact.init();
})();
