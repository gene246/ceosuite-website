/**
 * workwise/js/pages/location.js  -  location.html?slug=nan-fung-tower
 * ---------------------------------------------------------------------------
 * One template for every Work Wise location. The slug picks a record from
 * data/locations.js; this script draws: hero → perks → office solutions →
 * location details (address, hours, how to get there) → call-to-action.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var E = WW.esc, slug = document.documentElement.dataset.cmsOffice || WW.qs('slug');
  var L = (window.WW_LOCATIONS || []).filter(function (l) { return l.slug === slug; })[0];
  var main = document.getElementById('main');

  if (!L) {
    main.innerHTML = '<section class="section"><div class="container"><h1>Location not found</h1><p style="margin:14px 0 24px" class="muted">We could not find that location.</p><a class="btn btn--navy" href="locations.html">See all locations</a></div></section>';
    return;
  }
  if(L.translations) L={...L,...L.translations[document.documentElement.dataset.cmsEdition||document.documentElement.lang]};

  var html = '';
  /* Hero */
  html += '<section class="section"><div class="container loc-hero"><div><div class="loc-hero__city">' + E(L.city) + '</div><h1>' + E(L.name) + '</h1>' +
    '<p style="font-size:20px;margin:10px 0">' + E(L.address) + '</p>' +
    (L.status ? '<p class="accent" style="font-weight:700;color:var(--mint-dark)">' + E(L.status) + '</p>' : '') +
    (L.description ? '<p class="muted" style="margin-top:14px">' + E(L.description) + '</p>' : '') +
    '<div class="contact-mini"><span>' + E(L.phone) + '</span><span>' + E(L.email) + '</span></div>' +
    '<div class="btn-row" style="margin-top:24px"><a class="btn btn--mint" href="get-in-touch.html?type=tour&amp;location=' + encodeURIComponent(L.name) + '">Enquire Now <img src="img/theme/wise/right-arrow.svg" alt=""></a>' +
    '<a class="btn btn--whatsapp" href="#" data-contact="whatsapp" data-template="location" data-var-location="' + E(L.name) + '"><img src="img/theme/icons/whatsapp-white.svg" alt="">WhatsApp</a></div></div>' +
    '<img src="' + E(L.heroImage) + '" alt="' + E(L.name) + '"></div></section>';

  /* Perks */
  html += '<section class="section section--soft"><div class="container"><div class="section__head section__head--center"><h2>Perks that Matter</h2></div><div class="perks-grid">' +
    L.perks.map(function (p) { return '<div class="perk-item">' + (p.icon ? '<img src="' + E(p.icon) + '" alt="">' : '') + E(p.label) + '</div>'; }).join('') + '</div></div></section>';

  /* Office solutions */
  html += '<section class="section"><div class="container"><div class="section__head section__head--center"><h2>Office Solutions</h2></div><div class="solutions">' +
    L.solutions.map(function (s) {
      return '<article class="solution reveal"><img src="' + E(s.image) + '" alt="" loading="lazy"><div><h3>' + E(s.title) + '</h3><p>' + E(s.text) + '</p>' +
        (s.cta ? '<a class="btn btn--outline-navy btn--sm" href="get-in-touch.html?type=tour&amp;location=' + encodeURIComponent(L.name) + '">Enquire Now</a>' : '') + '</div></article>';
    }).join('') + '</div></div></section>';

  /* Location details */
  html += '<section class="section section--soft"><div class="container"><div class="section__head"><h2>Location</h2></div>' +
    '<div class="info-bar"><span><img src="img/theme/location/location-white.svg" alt="">' + E(L.locationLine) + '</span><span><img src="img/theme/location/time-white.svg" alt="">' + E(L.hours) + '</span></div>' +
    '<h3 style="margin:28px 0 12px">Accessibility</h3><ul class="check-list">' + L.access.map(function (a) { return '<li>' + E(a) + '</li>'; }).join('') + '</ul>' +
    (L.map ? '<iframe src="' + E(L.map) + '" width="600" height="375" style="border:0;width:100%;border-radius:12px" loading="lazy" title="Map of ' + E(L.name) + '"></iframe>' : '') +
    '</div></section>';

  /* CTA */
  html += '<section class="section"><div class="container"><div class="cta-band"><h2>Let’s get you set up</h2><p>Come see what Work Wise feels like.</p>' +
    '<div class="btn-row"><a class="btn btn--mint" href="get-in-touch.html?type=tour&amp;location=' + encodeURIComponent(L.name) + '">Book Now <img src="img/theme/wise/right-arrow.svg" alt=""></a>' +
    '<a class="btn btn--outline" href="get-in-touch.html">Get in Touch <img src="img/theme/wise/right-arrow-green.svg" alt=""></a></div></div></div></section>';

  main.innerHTML = html;
  document.title = L.name + ' | Work Wise';
  UI.refresh(main); Contact.init();
})();
