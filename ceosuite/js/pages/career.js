/**
 * ceosuite/js/pages/career.js  -  career.html?slug=...  (one job, from data/careers.js)
 */
(function () {
  'use strict';
  var E = CEO.esc, slug = CEO.qs('slug');
  var job = (window.CEO_CAREERS || []).filter(function (j) { return j.slug === slug; })[0];
  var el = document.getElementById('job');

  if (!job) {
    el.innerHTML = '<h1>Position not found</h1><p><a class="accent" href="careers.html">See all open positions</a></p>';
    return;
  }
  document.title = job.title + ' | Careers | CEO SUITE';
  el.innerHTML =
    '<a class="link-arrow" style="margin-bottom:18px" href="careers.html">All positions</a>' +
    '<h1 style="font-size:clamp(28px,4vw,42px);margin-bottom:24px">' + E(job.title) + '</h1>' +
    '<div class="prose">' + SafeContent.html(job.html) + '</div>' +
    '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:32px">' +
      '<a class="btn btn--primary" href="#" data-contact="email" data-template="career" data-var-job="' + E(job.title) + '">Apply by email</a>' +
      '<a class="btn btn--whatsapp" href="#" data-contact="whatsapp" data-template="career" data-var-job="' + E(job.title) + '">Apply via WhatsApp</a></div>';
  Contact.init();
})();
