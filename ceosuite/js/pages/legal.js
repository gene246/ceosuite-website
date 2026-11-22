/**
 * ceosuite/js/pages/legal.js  -  privacy-policy.html and terms-of-use.html
 * The text lives in data/legal.js (CEO_LEGAL.privacy / CEO_LEGAL.terms); edit it there.
 */
(function () {
  'use strict';
  var key = document.querySelector('[data-legal]').getAttribute('data-legal');
  document.getElementById('legal').innerHTML = SafeContent.html(window.CEO_LEGAL[key]) || '<p>Content coming soon.</p>';
})();
