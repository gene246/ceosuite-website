/**
 * ceosuite/js/pages/home.js  -  draws the data-driven parts of index.html
 * ---------------------------------------------------------------------------
 * Content comes from data/home.js (hero slides, service cards, tours,
 * testimonials) and data/locations.js (location cards). The static headings
 * and paragraphs are written directly in index.html.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var H = window.CEO_HOME, E = CEO.esc;
  var $ = function (id) { return document.getElementById(id); };

  /* 1. Hero background slideshow (ui.js cross-fades the children) */
  $('hero-slides').innerHTML = H.heroSlides.map(function (src, i) {
    return '<img src="' + E(src) + '" alt=""' + (i ? ' loading="lazy"' : '') + '>';
  }).join('');

  /* 2. Hero search: pick a location (+ optional service chip) → locations.html?city=..&service=.. */
  var select = $('hero-location'), service = '';
  select.innerHTML = CEO.cityOptions('', 'Select Your Location');
  $('hero-chips').innerHTML = CEO_SITE.services.map(function (s) {
    return '<button type="button" class="chip" data-service="' + E(s.key) + '">' + E(s.label) + '</button>';
  }).join('');
  $('hero-chips').addEventListener('click', function (e) {
    var chip = e.target.closest('.chip'); if (!chip) return;
    var already = chip.classList.contains('is-active');
    Array.prototype.forEach.call(this.children, function (c) { c.classList.remove('is-active'); });
    service = already ? '' : chip.getAttribute('data-service');
    if (!already) chip.classList.add('is-active');
  });
  $('hero-search').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = [];
    if (select.value) q.push('city=' + encodeURIComponent(select.value));
    if (service) q.push('service=' + encodeURIComponent(service));
    window.location.href = 'locations.html' + (q.length ? '?' + q.join('&') : '');
  });

  /* 3. Stats */
  $('stats').innerHTML = H.stats.map(function (s) { return '<div><strong>' + E(s.value) + '</strong><span>' + E(s.label) + '</span></div>'; }).join('');

  /* 4. Service cards */
  $('service-cards').innerHTML = H.serviceCards.map(function (c) {
    return '<a class="service-card reveal" href="' + E(c.href) + '"><img src="' + E(c.image) + '" alt="" loading="lazy">' +
      '<div class="service-card__body"><h3>' + E(c.title) + '</h3><p>' + E(c.price) + ' <span aria-hidden="true">→</span></p></div></a>';
  }).join('');

  /* 5. "Find an office near you": country dropdown filters the location cards */
  var all = CEO.locations();
  var countries = CEO_SITE.regions.map(function (r) { return r.country; });
  $('location-count').textContent = all.length + ' Prime Locations in Asia’s CBDs';
  var countrySelect = $('country-select');
  countrySelect.innerHTML = countries.map(function (c) { return '<option>' + E(c) + '</option>'; }).join('');
  countrySelect.value = 'Singapore';
  function drawLocations() {
    var list = all.filter(function (l) { return l.country === countrySelect.value; });
    $('location-grid').innerHTML = list.map(CEO.locationCard).join('') || '<p class="muted">No locations yet.</p>';
  }
  countrySelect.addEventListener('change', drawLocations);
  drawLocations();

  /* 6. Support split */
  var s = H.support;
  $('support').innerHTML =
    '<div class="split__media"><img src="' + E(s.image) + '" alt="" loading="lazy"></div>' +
    '<div class="split__text"><h2>' + E(s.title) + '</h2><p class="accent" style="font-weight:700">' + E(s.subtitle) + '</p>' +
    s.text.map(function (t) { return '<p class="muted">' + E(t) + '</p>'; }).join('') +
    '<a class="btn btn--outline" href="' + E(s.cta.href) + '">' + E(s.cta.label) + '</a></div>';

  /* 7. 3D tour (Matterport iframe, lazy) */
  var tourSelect = $('tour-select'), tourFrame = $('tour-frame');
  tourSelect.innerHTML = H.tours.map(function (t) { return '<option value="' + E(t.id) + '">' + E(t.label) + '</option>'; }).join('');
  function loadTour() { tourFrame.src = 'https://my.matterport.com/show/?m=' + tourSelect.value + '&play=1'; }
  tourSelect.addEventListener('change', loadTour);
  tourFrame.setAttribute('loading', 'lazy'); loadTour();

  /* 8. Clients + testimonials */
  $('client-logos').innerHTML = H.clientLogos.map(function (l) { return '<img src="' + E(l) + '" alt="" loading="lazy">'; }).join('');
  $('testimonials').innerHTML = H.testimonials.map(function (t) {
    return '<figure class="testimonial"><blockquote>' + E(t.quote) + '</blockquote><figcaption class="testimonial__who"><div><strong>' + E(t.name) + '</strong><span>' + E(t.role) + '</span></div>' +
      (t.logo ? '<img src="' + E(t.logo) + '" alt="" loading="lazy">' : '') + '</figcaption></figure>';
  }).join('');

  UI.refresh(document); Contact.init();
})();
