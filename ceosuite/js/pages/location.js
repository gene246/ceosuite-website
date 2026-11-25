/**
 * ceosuite/js/pages/location.js  -  location.html?slug=centennial-tower
 * ---------------------------------------------------------------------------
 * One template page for ALL centres. The slug in the URL picks a record from
 * data/locations.js and this script draws it:
 *   header → gallery → description + building info → highlights → prices
 *   → location details + map → "book a tour" form → nearby centres
 *
 * Contact buttons use these templates (data/contact-templates.js):
 *   tour (Book a Tour)    service (price cards)    tourRequest (form)
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var E = CEO.esc;
  var slug = document.documentElement.dataset.cmsOffice || CEO.qs('slug');
  var loc = CEO.locations().filter(function (l) { return l.slug === slug; })[0];
  var main = document.getElementById('main');

  if (!loc) {
    main.innerHTML = '<section class="section"><div class="container"><h1>Location not found</h1>' +
      '<p class="muted" style="margin:12px 0 24px">We could not find that business center.</p><a class="btn btn--primary" href="locations.html">See all locations</a></div></section>';
    return;
  }
  if(loc.translations) loc={...loc,...loc.translations[document.documentElement.dataset.cmsEdition||document.documentElement.lang]};

  var ICON_PIN = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
  var ICON_PHONE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
  var ICON_MAIL = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.6 7H19.4L12 12.2zM4 9.1V17h16V9.1l-8 5.6-8-5.6z"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.4l4 2.3-.8 1.3L11 13V7h2z"/></svg>';

  /* ---- 1. Header ---- */
  var html = '<section class="loc-top"><div class="container">' +
    '<div class="loc-badge">' + ICON_PIN.replace('<svg', '<svg width="18" height="18"') + E(loc.badge) + '</div>' +
    '<h1>' + E(loc.headline || loc.name) + '</h1>' +
    '<div class="loc-meta">' +
      '<span>' + ICON_PIN + E(loc.address) + '</span>' +
      (loc.phone ? '<span>' + ICON_PHONE + '<a href="tel:' + E(loc.phone.replace(/[^+\d]/g, '')) + '">' + E(loc.phone) + '</a></span>' : '') +
      (loc.email ? '<span>' + ICON_MAIL + E(loc.email) + '</span>' : '') +
    '</div>' +
    '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
      '<a class="btn btn--primary" href="contact-us.html?type=tour&amp;location=' + encodeURIComponent(loc.slug) + '#enquiry">Enquire Now</a>' +
      '<a class="btn btn--outline" href="#" data-contact="email" data-template="tour" data-var-location="' + E(loc.name) + '">Email us</a>' +
    '</div></div></section>';

  /* ---- 2. Gallery ---- */
  var pics = loc.gallery.length ? loc.gallery : [loc.cover];
  html += '<section><div class="container"><div class="gallery gallery--' + Math.min(pics.length, 3) + '">' +
    pics.slice(0, 5).map(function (p) { return '<img src="' + E(p) + '" alt="' + E(loc.name) + '" loading="lazy">'; }).join('') + '</div></div></section>';

  /* ---- 3. Description + building information ---- */
  html += '<section class="section"><div class="container loc-layout"><div class="prose">' +
    loc.description.map(function (p) { return '<p>' + E(p) + '</p>'; }).join('') + '</div>' +
    (loc.buildingInfo.length ? '<aside class="info-card"><h3>Building Information</h3><ul>' + loc.buildingInfo.map(function (b) { return '<li>' + E(b) + '</li>'; }).join('') + '</ul></aside>' : '') +
    '</div></section>';

  /* ---- 4. Workplace highlights ---- */
  if (loc.highlights.length) {
    html += '<section class="section section--soft"><div class="container"><div class="section__head"><h2>Workplace Highlights</h2></div><div class="highlights">' +
      loc.highlights.map(function (h) { return '<div class="highlight">' + (h.icon ? '<img src="' + E(h.icon) + '" alt="">' : '') + E(h.label) + '</div>'; }).join('') + '</div></div></section>';
  }

  /* ---- 5. Prices / available services ---- */
  html += '<section class="section"><div class="container"><div class="section__head"><h2>Available Services</h2>' +
    '<p>Starting prices vary depending on package, location and/or ongoing promotion. Contact us to find out more.</p></div><div class="price-grid">' +
    loc.prices.map(function (p) {
      var parts = p.price.replace(/^From\s*/i, '').split('/');
      return '<div class="price-card"><h3>' + E(p.service) + '</h3><div class="muted">Starting from</div><strong>' + E(parts[0].trim()) + (parts[1] ? ' <small class="muted">/ ' + E(parts[1].replace(/^\s*per\s*/i, '').trim()) + '</small>' : '') + '</strong>' +
        '<a class="btn btn--outline btn--sm" href="#" data-contact="whatsapp" data-template="service" data-var-service="' + E(p.service) + '" data-var-location="' + E(loc.name) + '">Enquire</a></div>';
    }).join('') +
    '<div class="price-card"><h3>Event Spaces</h3><p class="muted">Flexible, fully equipped venue for workshops and social events.</p>' +
      '<a class="btn btn--outline btn--sm" href="#" data-contact="whatsapp" data-template="service" data-var-service="Event Spaces" data-var-location="' + E(loc.name) + '">Contact us</a></div>' +
    '</div></div></section>';

  /* ---- 6. Location details + map ---- */
  html += '<section class="section section--soft"><div class="container loc-layout"><div><h2 style="margin-bottom:16px">Location Details</h2>' +
    '<div class="loc-meta" style="flex-direction:column;gap:12px"><span>' + ICON_PIN + E(loc.detailAddress || loc.address) + '</span>' +
    (loc.hours ? '<span>' + ICON_CLOCK + E(loc.hours) + '</span>' : '') + '</div></div>' +
    (loc.map ? '<div class="map"><iframe src="' + E(loc.map) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of ' + E(loc.name) + '"></iframe></div>' : '') +
    '</div></section>';

  /* ---- 7. Book a tour form (WhatsApp / email, pre-filled) ---- */
  html += '<section class="section"><div class="container" style="max-width:820px"><div class="section__head section__head--center"><h2>Book a Tour</h2>' +
    '<p>The best way to experience CEO SUITE is to visit us in person. Fill in the form and choose how to send it - your message is pre-written for you.</p></div>' +
    '<form class="form-card" data-contact-form data-template="tourRequest" data-var-location="' + E(loc.name) + '"><div class="form-grid">' +
      '<label class="field"><span>Full name <em>*</em></span><input name="name" required autocomplete="name"></label>' +
      '<label class="field"><span>Company name</span><input name="company" autocomplete="organization"></label>' +
      '<label class="field"><span>Email <em>*</em></span><input name="email" type="email" required autocomplete="email"></label>' +
      '<label class="field"><span>Phone number</span><input name="phone" type="tel" autocomplete="tel"></label>' +
      '<label class="field"><span>Preferred date</span><input name="date" type="date"></label>' +
      '<label class="field"><span>Preferred time</span><input name="time" type="time"></label>' +
      '<label class="field full"><span>Remarks</span><textarea name="remark"></textarea></label>' +
    '</div><div class="form-actions"><button class="btn btn--whatsapp" type="button" data-channel="whatsapp">Send via WhatsApp</button>' +
    '<button class="btn btn--outline" type="button" data-channel="email">Send via Email</button></div>' +
    '<p class="form-hint">Your WhatsApp / email app opens with this message already written - just press send.</p></form></div></section>';

  /* ---- 8. Other centres in the same city ---- */
  var others = CEO.locations().filter(function (l) { return l.city === loc.city && l.slug !== loc.slug; });
  if (others.length) {
    html += '<section class="section section--soft"><div class="container"><div class="section__head"><h2>More in ' + E(loc.city) + '</h2></div><div class="location-grid">' +
      others.map(CEO.locationCard).join('') + '</div></div></section>';
  }

  main.innerHTML = html;
  document.title = loc.name + ' | CEO SUITE';
  UI.refresh(main); Contact.init();
})();
