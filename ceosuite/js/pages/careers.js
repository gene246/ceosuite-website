/**
 * ceosuite/js/pages/careers.js  -  careers.html (job list) from data/careers.js
 * "Apply" opens email with the pre-written template "career" (data-var-job = job title).
 */
(function () {
  'use strict';
  var E = CEO.esc, jobs = window.CEO_CAREERS || [];

  /* the first paragraph of each job is the "Department • On-site" line */
  function meta(j) { var m = j.html.match(/<p>([^<]*•[^<]*)<\/p>/); return m ? m[1] : ''; }
  function summary(j) {
    var paras = j.html.replace(/<p>[^<]*•[^<]*<\/p>/, '').match(/<p>[^<]{60,}<\/p>/g) || [];
    return (paras[0] || '').replace(/<\/?p>/g, '').replace(/^Role Overview\s*/i, '').slice(0, 260);
  }

  document.getElementById('jobs').innerHTML = jobs.map(function (j) {
    return '<article class="job reveal"><h3>' + E(j.title) + '</h3>' +
      '<div class="job__meta"><span>Full-time</span><span>Regional</span><span>' + E(meta(j)) + '</span></div>' +
      '<p class="muted">' + E(summary(j)) + '…</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px">' +
        '<a class="btn btn--primary btn--sm" href="#" data-contact="email" data-template="career" data-var-job="' + E(j.title) + '">Apply</a>' +
        '<a class="btn btn--outline btn--sm" href="career.html?slug=' + E(j.slug) + '">View Details</a></div></article>';
  }).join('') || '<p class="muted">No open positions right now.</p>';

  UI.refresh(document); Contact.init();
})();
