/**
 * ceosuite/js/pages/locations.js  -  locations.html (the "all locations" list)
 * ---------------------------------------------------------------------------
 * URL parameters (all optional) let other pages deep-link into a filter:
 *     locations.html?city=Singapore
 *     locations.html?city=Hong%20Kong&service=virtual-offices
 * Data: data/locations.js. Each location's `prices[].service` text decides
 * which service chips it matches (see SERVICE_MATCH below).
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var E = CEO.esc;
  var all = CEO.locations();

  /* service chip key → regex tested against the location's price labels */
  var SERVICE_MATCH = {
    'private-offices': /private/i,
    'virtual-offices': /virtual/i,
    'coworking': /cowork|day pass|dedicated/i,
    'meetings': /meeting/i,
    'business-support': /./, // every centre offers business support
  };

  var state = { city: CEO.qs('city') || '', service: CEO.qs('service') || '' };
  if (!Object.hasOwn(SERVICE_MATCH,state.service)) state.service = '';
  var citySel = document.getElementById('f-city');
  var chips = document.getElementById('f-service');
  var grid = document.getElementById('grid');
  var count = document.getElementById('count');

  citySel.innerHTML = CEO.cityOptions(state.city, 'All locations');
  chips.innerHTML = '<button type="button" class="chip" data-service="">All services</button>' + CEO_SITE.services.map(function (s) {
    return '<button type="button" class="chip" data-service="' + E(s.key) + '">' + E(s.label) + '</button>';
  }).join('');

  function matches(loc) {
    if (state.city && loc.city !== state.city) return false;
    if (state.service) {
      var re = SERVICE_MATCH[state.service];
      if (state.service === 'business-support') return true;
      return loc.prices.some(function (p) { return re.test(p.service); });
    }
    return true;
  }

  function draw() {
    var list = all.filter(matches);
    count.textContent = 'Showing ' + list.length + ' location' + (list.length === 1 ? '' : 's');
    grid.innerHTML = list.length ? list.map(CEO.locationCard).join('') :
      '<p class="muted">No locations match these filters. <a class="accent" href="contact-us.html">Contact us</a> and we will help you find the right office.</p>';
    Array.prototype.forEach.call(chips.children, function (c) { c.classList.toggle('is-active', c.getAttribute('data-service') === state.service); });
  }

  citySel.addEventListener('change', function () { state.city = citySel.value; draw(); });
  chips.addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    var service = c.getAttribute('data-service');
    state.service = Object.hasOwn(SERVICE_MATCH,service) ? service : ''; draw();
  });
  draw();
})();
