/**
 * ceosuite/js/components.js  -  shared page chrome + tiny helpers
 * ===========================================================================
 * Every page has two empty placeholders:
 *
 *      <div id="site-header"></div>   ...page content...   <div id="site-footer"></div>
 *
 * This script fills them with the header, mobile menu, footer and the floating
 * WhatsApp button, so the navigation lives in ONE place (below) instead of
 * being copy-pasted into 25 HTML files.
 *
 * It also exposes a few helpers on `window.CEO` used by the page scripts in
 * js/pages/*.js  (escaping, query-string reader, location cards, FAQ lookup).
 *
 * Needs (loaded BEFORE this file):  data/site.js
 * ===========================================================================
 */
(function () {
  'use strict';
  var SITE = window.CEO_SITE;

  /* ---------- Helpers shared with page scripts ------------------------------ */

  /** Escape text before putting it into innerHTML (prevents broken markup / XSS). */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** Read ?name=value from the current URL. */
  function qs(name) { return new URLSearchParams(window.location.search).get(name); }

  /** All locations (from data/locations.js). */
  function locations() { return window.CEO_LOCATIONS || []; }

  /** Card used on the home page and the locations page. */
  function locationCard(loc) {
    return '<a class="location-card" href="location.html?slug=' + esc(loc.slug) + '">' +
      '<div class="location-card__img"><img src="' + esc(loc.cover) + '" alt="' + esc(loc.name) + '" loading="lazy">' +
      '<span class="location-card__tag">' + esc(loc.city) + '</span></div>' +
      '<div class="location-card__body"><h3>' + esc(loc.name) + '</h3><p>' + esc(loc.address) + '</p>' +
      '<span class="link-arrow">View Office</span></div></a>';
  }

  /** Build accordion HTML for FAQs whose question starts with one of `prefixes`. */
  function faqHtml(prefixes) {
    var all = window.CEO_FAQ_ALL || [];
    var items = prefixes ? prefixes.map(function (p) {
      return all.filter(function (f) { return f.q.toLowerCase().indexOf(p.toLowerCase()) === 0; })[0];
    }).filter(Boolean) : all;
    return items.map(function (f) {
      var answer = f.a.split(/\n\n/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      return '<div class="accordion"><button class="accordion__trigger" type="button">' + esc(f.q) + '</button>' +
        '<div class="accordion__panel"><div>' + answer + '</div></div></div>';
    }).join('');
  }

  /** Format ISO date (2022-02-21) → "21 Feb 2022". */
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00Z');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  /** <option> list of countries/cities for filter dropdowns. */
  function cityOptions(selected, allLabel) {
    var html = '<option value="">' + esc(allLabel || 'All locations') + '</option>';
    SITE.regions.forEach(function (r) {
      html += '<optgroup label="' + esc(r.country) + '">' + r.cities.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') + '</optgroup>';
    });
    return html;
  }

  /**
   * "Available in" block used on the service pages: a country dropdown that
   * filters the location cards. Fills `container` (an element).
   */
  function locationBrowser(container, defaultCountry) {
    var all = locations();
    var countries = SITE.regions.map(function (r) { return r.country; });
    container.innerHTML =
      '<div class="location-filter"><div class="section__head" style="margin:0"><h2>Available in</h2></div>' +
      '<label class="select-pill"><span class="sr-only">Country</span><select>' +
      countries.map(function (c) { return '<option' + (c === defaultCountry ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
      '</select></label></div><div class="location-grid"></div>';
    var select = container.querySelector('select'), grid = container.querySelector('.location-grid');
    function draw() {
      grid.innerHTML = all.filter(function (l) { return l.country === select.value; }).map(locationCard).join('');
    }
    select.addEventListener('change', draw); draw();
  }

  /** Testimonial cards (from data/home.js) into an element that sits inside a [data-slider]. */
  function testimonials(el) {
    el.innerHTML = window.CEO_HOME.testimonials.map(function (t) {
      return '<figure class="testimonial"><blockquote>' + esc(t.quote) + '</blockquote><figcaption class="testimonial__who"><div><strong>' + esc(t.name) + '</strong><span>' + esc(t.role) + '</span></div>' +
        (t.logo ? '<img src="' + esc(t.logo) + '" alt="" loading="lazy">' : '') + '</figcaption></figure>';
    }).join('');
  }

  window.CEO = { testimonials: testimonials, esc: esc, qs: qs, locations: locations, locationCard: locationCard, faqHtml: faqHtml, fmtDate: fmtDate, cityOptions: cityOptions, locationBrowser: locationBrowser };

  /* ---------- Header ---------------------------------------------------------- */

  var ICON_PHONE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.6 17.9L0 24l6.3-1.6A11.9 11.9 0 0 0 24 12a11.8 11.8 0 0 0-3.5-8.5zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm5.4-7.3c-.3-.15-1.7-.85-2-.95s-.5-.15-.7.15-.8.95-.95 1.15-.35.2-.65.05a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.65-2.05c-.2-.3 0-.45.13-.6l.45-.5c.15-.2.2-.3.3-.5s.05-.35 0-.5-.7-1.65-.95-2.25-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.25 3.1c.15.2 2.1 3.2 5.1 4.5a17 17 0 0 0 1.7.6 4 4 0 0 0 1.85.1 3 3 0 0 0 2-1.4 2.5 2.5 0 0 0 .17-1.4c-.07-.12-.27-.2-.57-.35z"/></svg>';

  function currentPage() { return (location.pathname.split('/').pop() || 'index.html'); }

  /** Mega menu: one column group per country → its cities (link to locations.html?city=...). */
  function megaMenu() {
    return SITE.regions.map(function (r) {
      return '<div><div class="mega__country">' + esc(r.country) + '</div>' + r.cities.map(function (c) {
        return '<div class="mega__city"><a href="locations.html?city=' + encodeURIComponent(c) + '">' + esc(c) + '</a></div>';
      }).join('') + '</div>';
    }).join('');
  }

  function headerHtml() {
    var svc = SITE.services.map(function (s) { return '<a href="' + s.href + '">' + esc(s.label) + '</a>'; }).join('');
    return '' +
      '<header class="site-header"><div class="container site-header__inner">' +
        '<a class="site-logo" href="index.html" aria-label="' + esc(SITE.name) + ' home"><img src="' + esc(SITE.logo) + '" alt="' + esc(SITE.name) + '"></a>' +
        '<button class="nav-toggle" type="button" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
        '<nav class="site-nav" aria-label="Main"><ul>' +
          '<li data-dropdown><a href="locations.html" data-dropdown-trigger class="chevron" aria-expanded="false">Locations</a><div class="dropdown dropdown--mega">' + megaMenu() + '</div></li>' +
          '<li data-dropdown><a href="office-services.html" data-dropdown-trigger class="chevron" aria-expanded="false">Office &amp; Services</a><div class="dropdown">' + svc + '</div></li>' +
          '<li><a href="https://www.ceosuite.com/compare-plans/">Compare plans</a></li>' +
          '<li data-dropdown><a href="about-us.html" data-dropdown-trigger class="chevron" aria-expanded="false">About Us</a><div class="dropdown">' +
            '<a href="about-us.html">About CEO SUITE</a><a href="our-brands.html">Our Brands</a><a href="frequently-asked-questions.html">FAQ</a><a href="careers.html">Careers</a>' +
            '<a href="partner-page.html">Partners</a><div class="dropdown__label">Resources</div><a href="blog.html">Blog</a><a href="news.html">News</a>' +
            '<div class="dropdown__label">Bookings</div><a href="book-a-meeting-room.html">Book a Meeting Room</a><a href="service-booking.html">Service Booking</a></div></li>' +
          '<li><a href="contact-us.html#enquiry">Enquire now</a></li>' +
          '<li><a href="#" class="btn btn--primary" data-contact="whatsapp" data-template="tourAny">Book a tour</a></li>' +
          '<li><a class="nav-phone" href="' + esc(SITE.phoneHref) + '">' + ICON_PHONE + esc(SITE.phone) + '</a></li>' +
        '</ul></nav>' +
      '</div></header>';
  }

  /* ---------- Footer ---------------------------------------------------------- */

  function footerHtml() {
    var cities = [];
    SITE.regions.forEach(function (r) { r.cities.forEach(function (c) { cities.push(c); }); });
    var cityLinks = cities.map(function (c) { return '<li><a href="locations.html?city=' + encodeURIComponent(c) + '">' + esc(c) + '</a></li>'; }).join('');
    var s = SITE.social;
    return '' +
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer__grid">' +
          '<div class="footer__logo footer__newsletter"><a href="index.html"><img src="' + esc(SITE.logo) + '" alt="' + esc(SITE.name) + '"></a>' +
            '<h4>Sign Up For Our Newsletter</h4>' +
            '<a class="btn btn--primary" href="#" data-contact="email" data-template="newsletter">Subscribe Now</a></div>' +
          '<div class="footer__col"><h4>CEO SUITE</h4><ul><li><a href="about-us.html">About Us</a></li><li><a href="frequently-asked-questions.html">FAQ</a></li><li><a href="careers.html">Careers</a></li><li><a href="blog.html">Blog</a></li></ul></div>' +
          '<div class="footer__col"><h4>Our Locations</h4><ul class="footer__cities">' + cityLinks + '</ul></div>' +
          '<div class="footer__col"><h4>Quick Links</h4><ul><li><a href="service-booking.html">Service Booking</a></li><li><a href="book-a-meeting-room.html">Book a Meeting Room</a></li><li><a href="news.html">News</a></li><li><a href="contact-us.html">Contact Us</a></li></ul></div>' +
        '</div>' +
        '<a class="back-to-top" href="#top">↑ Back to top</a>' +
        '<div class="footer__bottom">' +
          '<div class="footer__legal"><a href="terms-of-use.html">Terms Of Use</a><a href="privacy-policy.html">Privacy Policy</a>' +
            '<span style="padding-left:14px">© Copyright <span data-year></span> ' + esc(SITE.name) + ' All Rights Reserved.</span></div>' +
          '<div class="footer__social">' +
            '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook"><img src="img/uploads/2026/04/gg_facebook.svg" alt=""></a>' +
            '<a href="' + esc(s.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram"><img src="img/uploads/2026/04/mdi_instagram.svg" alt=""></a>' +
            '<a href="' + esc(s.linkedin) + '" target="_blank" rel="noopener" aria-label="LinkedIn"><img src="img/uploads/2026/04/Linkedin.svg" alt=""></a>' +
          '</div>' +
        '</div>' +
      '</div></footer>' +
      /* floating WhatsApp bubble - opens WhatsApp with the "general" template */
      '<a class="whatsapp-float" href="#" data-contact="whatsapp" data-template="general" aria-label="Chat on WhatsApp"><span class="whatsapp-float__icon">' + ICON_WA + '</span><span>Whatsapp</span></a>';
  }

  /* ---------- Mount ------------------------------------------------------------ */
  var h = document.getElementById('site-header'), f = document.getElementById('site-footer');
  if (h) { h.outerHTML = headerHtml(); }
  if (f) { f.outerHTML = footerHtml(); }
  document.body.id = document.body.id || 'top';

  // mark the current page's link
  var page = currentPage();
  Array.prototype.forEach.call(document.querySelectorAll('.site-nav a[href]'), function (a) {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });

  // header shadow after scrolling
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
