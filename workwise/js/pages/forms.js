/**
 * workwise/js/pages/forms.js  -  fills dropdowns on the Work Wise enquiry forms
 * ---------------------------------------------------------------------------
 *   <select data-fill="locations">  every Work Wise location (data/locations.js)
 *   <select data-fill="spaces">     the four space types      (data/spaces.js)
 *
 * Pre-selection from the URL:  ?location=Nan%20Fung%20Tower   ?space=Coworking
 * ---------------------------------------------------------------------------
 */
(function fillEnquiryFields() {
  'use strict';
  var E = WW.esc;
  Array.prototype.forEach.call(document.querySelectorAll('select[data-fill]'), function (sel) {
    var kind = sel.getAttribute('data-fill'), placeholder = sel.getAttribute('data-placeholder') || 'Please select', html = '<option value="">' + E(placeholder) + '</option>';
    if (kind === 'locations') {
      var wanted = WW.qs('location');
      html += (window.WW_LOCATIONS || []).map(function (l) { return '<option' + (l.name === wanted || l.slug === wanted ? ' selected' : '') + '>' + E(l.name) + '</option>'; }).join('');
    } else if (kind === 'spaces') {
      var want = WW.qs('space');
      html += Object.keys(window.WW_SPACES).map(function (k) { var t = window.WW_SPACES[k].title; return '<option' + (t === want ? ' selected' : '') + '>' + E(t) + '</option>'; }).join('');
    }
    sel.innerHTML = html;
  });
  var interest = document.querySelector('select[name="interest"]:not([data-fill])');
  var space = WW.qs('space');
  if (interest && space) {
    var aliases = {'private-offices':'Private Office', 'coworking':'Coworking Space', 'meeting-room':'Executive Meeting Room'};
    var key = space.toLowerCase().replace(/\s+/g,'-');
    var label = Object.hasOwn(aliases,key) ? aliases[key] : space.replace(/-/g,' ');
    var option = Array.from(interest.options).find(function (o) { return o.value.toLowerCase() === label.toLowerCase(); });
    if (option) interest.value = option.value;
  }
  window.fillEnquiryFields = fillEnquiryFields;
})();
