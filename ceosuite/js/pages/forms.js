/**
 * ceosuite/js/pages/forms.js  -  fills dropdowns on the enquiry / booking pages
 * ---------------------------------------------------------------------------
 * Put  data-fill="..."  on a <select> and this script writes its options:
 *
 *   data-fill="cities"     every city (grouped by country)          value = city name
 *   data-fill="locations"  every business center                     value = center name
 *   data-fill="services"   the five services                         value = service label
 *
 * A dropdown is pre-selected from the URL when the page is opened with
 *   ?location=<slug>   (centers)     ?city=<name>     ?service=<label>
 * which is how the "Book a room" buttons on location pages deep-link here.
 * Also builds the office list on contact-us.html (#offices) if present.
 * ---------------------------------------------------------------------------
 */
(function fillEnquiryFields() {
  'use strict';
  var E = CEO.esc, locs = CEO.locations();

  Array.prototype.forEach.call(document.querySelectorAll('select[data-fill]'), function (sel) {
    var kind = sel.getAttribute('data-fill'), html = '', wanted = '';
    if (kind === 'cities') {
      wanted = CEO.qs('city') || '';
      html = CEO.cityOptions(wanted, sel.getAttribute('data-placeholder') || 'Select a location');
    } else if (kind === 'locations') {
      // The Seoul meeting-room catalogue also includes Hyundai I-Park.
      var centers = locs.some(function (l) { return l.slug === 'hyundai-i-park-tower'; }) ? locs :
        locs.concat({slug:'hyundai-i-park-tower', name:'Hyundai I-Park Tower', city:'Seoul', country:'Korea'});
      var slug = CEO.qs('location'); var hit = centers.filter(function (l) { return l.slug === slug; })[0];
      html = '<option value="">' + E(sel.getAttribute('data-placeholder') || 'Select a business center') + '</option>' +
        CEO_SITE.regions.map(function (r) {
          var group = centers.filter(function (l) { return l.country === r.country; });
          return group.length ? '<optgroup label="' + E(r.country) + '">' + group.map(function (l) {
            return '<option value="' + E(l.name) + '"' + (hit && hit.slug === l.slug ? ' selected' : '') + '>' + E(l.name) + ' – ' + E(l.city) + '</option>';
          }).join('') + '</optgroup>' : '';
        }).join('');
    } else if (kind === 'services') {
      wanted = CEO.qs('service') || '';
      html = '<option value="">' + E(sel.getAttribute('data-placeholder') || 'Select a service') + '</option>' +
        CEO_SITE.services.map(function (s) { return '<option' + (s.label === wanted || s.key === wanted ? ' selected' : '') + '>' + E(s.label) + '</option>'; }).join('');
    }
    sel.innerHTML = html;
  });

  /* contact-us.html: list every center's phone + email, grouped by city */
  var offices = document.getElementById('offices');
  if (offices) {
    var cities = {};
    locs.forEach(function (l) { (cities[l.city + ', ' + l.country] = cities[l.city + ', ' + l.country] || []).push(l); });
    offices.innerHTML = Object.keys(cities).map(function (key) {
      return '<div class="contact-office"><h3>' + E(key) + '</h3>' + cities[key].map(function (l) {
        return '<p><strong>' + E(l.name) + '</strong> ' + (l.phone ? '· <a href="tel:' + E(l.phone.replace(/[^+\d]/g, '')) + '">' + E(l.phone) + '</a>' : '') + '</p>';
      }).join('') + (cities[key][0].email ? '<p>' + E(cities[key][0].email) + '</p>' : '') + '</div>';
    }).join('');
  }
  window.fillEnquiryFields = fillEnquiryFields;
})();
