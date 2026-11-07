/**
 * ceosuite/js/pages/service.js  -  renders ANY service page
 * ---------------------------------------------------------------------------
 * <main data-service="co-working"></main>  →  reads CEO_SERVICES['co-working']
 * (data/services.js) and builds: hero → feature cards → plans / service blocks
 * → "ideal for" split → benefits → "available in" locations → FAQ → CTA.
 * Sections whose data is missing are skipped, so one renderer fits all pages.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var main = document.querySelector('[data-service]');
  var S = window.CEO_SERVICES[main.getAttribute('data-service')];
  var E = CEO.esc;
  var out = [];

  /* Contact button: pre-filled WhatsApp for this service (template "serviceGeneral") */
  function enquireBtn(label, cls) {
    return '<a class="btn ' + (cls || 'btn--primary') + '" href="#" data-contact="whatsapp" data-template="serviceGeneral" data-var-service="' + E(S.enquiry) + '">' + E(label || 'Enquire Now') + '</a>';
  }

  /* 1. Hero */
  out.push('<section class="page-hero"><img src="' + E(S.image) + '" alt=""><div class="container"><h1>' + E(S.title) + '</h1>' +
    '<p><strong>' + E(S.heading) + '</strong><br>' + E(S.intro) + '</p>' + enquireBtn('Learn More') + '</div></section>');

  /* 2. Feature cards */
  if (S.features) {
    out.push('<section class="section"><div class="container"><div class="feature-grid">' + S.features.map(function (f, i) {
      return '<div class="feature reveal"><img src="' + E(f.icon) + '" alt="">' +
        '<h3>' + E(f.title) + '</h3><p>' + E(f.text) + '</p>' +
        (f.cta ? '<a class="link-arrow" href="#" data-contact="whatsapp" data-template="serviceGeneral" data-var-service="' + E(S.enquiry) + '">' + E(f.cta) + '</a>' : '') + '</div>';
    }).join('') + '</div></div></section>');
  }

  /* 3a. Meeting plans (meeting rooms page) */
  if (S.plans) {
    out.push('<section class="section section--soft"><div class="container"><div class="section__head"><h2>' + E(S.plansTitle) + '</h2></div><div class="plans">' +
      S.plans.map(function (p) {
        return '<article class="plan reveal"><img src="' + E(p.image) + '" alt="" loading="lazy"><div class="plan__body"><h3>' + E(p.title) + '</h3>' +
          (p.price ? '<div class="plan__price">' + E(p.price) + '</div>' : '') + '<div class="muted">' + E(p.size) + '</div>' +
          '<ul>' + p.points.map(function (t) { return '<li>• ' + E(t) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn--primary btn--sm" href="' + E(S.bookLink || '#') + '">Book Now</a></div></article>';
      }).join('') + '</div></div></section>');
  }

  /* 3b. Service blocks (business support page): alternating image/text rows */
  if (S.blocks) {
    out.push('<section class="section section--soft"><div class="container"><div class="section__head"><h2>' + E(S.blocksTitle) + '</h2></div>' +
      S.blocks.map(function (b, i) {
        return '<div class="split ' + (i % 2 ? 'split--reverse' : '') + ' reveal" style="margin-bottom:56px"><div class="split__media"><img src="' + E(b.image) + '" alt="" loading="lazy"></div>' +
          '<div class="split__text"><h3>' + E(b.title) + '</h3><ul class="check-list" style="margin-top:16px">' + b.items.map(function (t) { return '<li>' + E(t) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn--outline btn--sm" href="#" data-contact="whatsapp" data-template="serviceGeneral" data-var-service="' + E(b.title) + '">Enquire Now</a></div></div>';
      }).join('') + '</div></section>');
  }

  /* 4. Ideal for */
  if (S.idealFor) {
    out.push('<section class="section"><div class="container"><div class="split reveal"><div class="split__media"><img src="' + E(S.idealFor.image) + '" alt="" loading="lazy"></div>' +
      '<div class="split__text"><h2>Ideal For</h2><ul class="check-list" style="margin-top:20px">' + S.idealFor.items.map(function (t) { return '<li>' + E(t) + '</li>'; }).join('') + '</ul></div></div></div></section>');
  }

  /* 5. Benefits */
  if (S.benefits) {
    out.push('<section class="section section--soft"><div class="container"><div class="section__head"><h2>Benefits</h2></div><div class="benefits">' +
      S.benefits.map(function (b) { return '<div class="benefit"><img src="' + E(b.icon) + '" alt="">' + E(b.label) + '</div>'; }).join('') + '</div></div></section>');
  }

  /* 6. Available in (filled below by CEO.locationBrowser) */
  out.push('<section class="section"><div class="container" id="available-in"></div></section>');

  /* 7. FAQ */
  if (S.faq) {
    out.push('<section class="section section--soft"><div class="container"><div class="section__head section__head--center"><h2>Frequently Asked Questions</h2>' +
      '<p>Get instant answers and take the next step toward setting up your office.</p></div><div class="faq" data-accordion-single>' + CEO.faqHtml(S.faq) + '</div></div></section>');
  }

  /* 8. CTA */
  out.push('<section class="section section--accent"><div class="container" style="text-align:center"><h2>Ready to get started?</h2>' +
    '<p style="margin:12px 0 28px;opacity:.9">Tell us what you need and our team will reply with availability and pricing.</p>' +
    '<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">' + enquireBtn('Chat on WhatsApp', 'btn--white') +
    '<a class="btn btn--outline" style="color:#fff;border-color:#fff" href="#" data-contact="email" data-template="serviceGeneral" data-var-service="' + E(S.enquiry) + '">Send an email</a></div></div></section>');

  main.innerHTML = out.join('');
  document.title = S.title + ' | CEO SUITE';
  CEO.locationBrowser(document.getElementById('available-in'), 'Singapore');
  UI.refresh(main); Contact.init();
})();
