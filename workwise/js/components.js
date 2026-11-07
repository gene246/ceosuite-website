/**
 * workwise/js/components.js  -  shared page chrome + tiny helpers
 * ===========================================================================
 * Every page has two empty placeholders:
 *
 *      <div id="site-header"></div>   ...page content...   <div id="site-footer"></div>
 *
 * This script fills them with the header, mobile menu, footer and floating
 * WhatsApp button, so the navigation lives in ONE place (below) instead of
 * being copied into every HTML file. It also exposes helpers on `window.WW`
 * that the page scripts in js/pages/*.js use.
 *
 * Needs (loaded BEFORE this file):  data/site.js, data/locations.js
 * ===========================================================================
 */
(function () {
  'use strict';
  var SITE = window.WW_SITE;
  var ARROW = '<img src="img/theme/wise/right-arrow.svg" alt="" aria-hidden="true">';

  /* ---------- Helpers shared with page scripts ------------------------------ */

  /** Escape text before putting it into innerHTML. */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /** Read ?name=value from the URL. */
  function qs(name) { return new URLSearchParams(window.location.search).get(name); }
  /** "2026-06-02" → "2 Jun 2026". */
  function fmtDate(iso) {
    if (!iso) return '';
    return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  /** Accordion HTML for a list of {q, a} (from data/faqs.js). */
  function faqHtml(items) {
    return items.map(function (f) {
      return '<div class="accordion" data-search="' + esc((f.q + ' ' + f.a).toLowerCase()) + '"><button class="accordion__trigger" type="button">' + esc(f.q) + '</button>' +
        '<div class="accordion__panel"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('');
  }
  /** Card for a location (locations.html). */
  function locationCard(l) {
    return '<a class="loc-card" href="location.html?slug=' + esc(l.slug) + '"><img src="' + esc(l.cardImage) + '" alt="' + esc(l.name) + '" loading="lazy">' +
      '<div class="loc-card__body"><h3>' + esc(l.name) + '</h3><p>' + esc(l.address) + '</p><span class="more">Learn More</span></div></a>';
  }
  window.WW = { esc: esc, qs: qs, fmtDate: fmtDate, faqHtml: faqHtml, locationCard: locationCard, ARROW: ARROW };

  /* ---------- Header ---------------------------------------------------------- */
  function locationLinks() {
    return (window.WW_LOCATIONS || []).map(function (l) { return '<a href="location.html?slug=' + esc(l.slug) + '">' + esc(l.name) + '</a>'; }).join('');
  }

  function headerHtml() {
    return '' +
      '<header class="site-header"><div class="container site-header__inner">' +
        '<a class="site-logo" href="index.html" aria-label="Work Wise home"><img src="' + esc(SITE.logoWhite) + '" alt="Work Wise by CEO SUITE"></a>' +
        '<button class="nav-toggle" type="button" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
        '<nav class="site-nav" aria-label="Main"><ul>' +
          '<li data-dropdown><a href="why-choose-us.html" data-dropdown-trigger class="chevron" aria-expanded="false">About Us</a><div class="dropdown">' +
            '<a href="why-choose-us.html">Why Choose Us</a><a href="blogs.html">Blogs</a><a href="faqs.html">FAQs</a></div></li>' +
          '<li data-dropdown><a href="spaces.html" data-dropdown-trigger class="chevron" aria-expanded="false">Spaces</a><div class="dropdown">' +
            '<a href="spaces.html">All Spaces</a><a href="coworking.html">Coworking</a><a href="virtual-office.html">Virtual Office</a><a href="private-offices.html">Private Offices</a><a href="meeting-room.html">Meeting Room</a></div></li>' +
          '<li data-dropdown><a href="locations.html" data-dropdown-trigger class="chevron" aria-expanded="false">Locations</a><div class="dropdown">' + locationLinks() + '</div></li>' +
          '<li><a href="property-owner.html">Partnerships</a></li>' +
          '<li><a href="get-in-touch.html">Contact Us</a></li>' +
          '<li><span class="nav-lang">EN</span></li>' +
          '<li><a class="btn btn--mint" href="book-a-tour.html">Book a Tour ' + ARROW.replace('right-arrow.svg', 'right-arrow.svg') + '</a></li>' +
        '</ul></nav>' +
      '</div></header>';
  }

  /* ---------- Footer ---------------------------------------------------------- */
  var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.6 17.9L0 24l6.3-1.6A11.9 11.9 0 0 0 24 12a11.8 11.8 0 0 0-3.5-8.5zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm5.4-7.3c-.3-.15-1.7-.85-2-.95s-.5-.15-.7.15-.8.95-.95 1.15-.35.2-.65.05a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.65-2.05c-.2-.3 0-.45.13-.6l.45-.5c.15-.2.2-.3.3-.5s.05-.35 0-.5-.7-1.65-.95-2.25-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.25 3.1c.15.2 2.1 3.2 5.1 4.5a17 17 0 0 0 1.7.6 4 4 0 0 0 1.85.1 3 3 0 0 0 2-1.4 2.5 2.5 0 0 0 .17-1.4c-.07-.12-.27-.2-.57-.35z"/></svg>';

  function footerHtml() {
    var s = SITE.social;
    return '' +
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer__grid">' +
          '<div class="footer__brand footer__logo"><a href="index.html"><img src="' + esc(SITE.logoWhite) + '" alt="Work Wise by CEO SUITE"></a><p>' + esc(SITE.tagline) + '</p></div>' +
          '<div class="footer__col"><h4>About Us</h4><ul><li><a href="why-choose-us.html">Why Choose Us</a></li><li><a href="blogs.html">Blogs</a></li><li><a href="faqs.html">FAQs</a></li></ul></div>' +
          '<div class="footer__col"><h4>Spaces</h4><ul><li><a href="spaces.html">All Spaces</a></li><li><a href="coworking.html">Coworking</a></li><li><a href="private-offices.html">Private Offices</a></li><li><a href="meeting-room.html">Meeting Rooms</a></li><li><a href="virtual-office.html">Virtual Office</a></li></ul></div>' +
          '<div class="footer__col"><h4>Locations</h4><ul><li><a href="locations.html">All Locations</a></li>' +
            (window.WW_LOCATIONS || []).map(function (l) { return '<li><a href="location.html?slug=' + esc(l.slug) + '">' + esc(l.name) + '</a></li>'; }).join('') + '</ul></div>' +
          '<div class="footer__col"><h4>Contact</h4><ul><li><a href="property-owner.html">Business Partnerships</a></li><li><a href="get-in-touch.html">Get In Touch</a></li><li><a href="book-a-tour.html">Book a Tour</a></li><li><a href="' + esc(SITE.parentSite) + '">CEO Suite Website</a></li></ul></div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<div class="footer__legal"><a href="privacy-policy.html">Privacy Policy</a><a href="terms-of-use.html">Terms Of Use</a><span>© <span data-year></span> Work Wise by CEO SUITE</span></div>' +
          '<div class="footer__social">' +
            '<a href="' + esc(s.linkedin) + '" target="_blank" rel="noopener" aria-label="LinkedIn"><img src="img/uploads/sites/2/2026/06/Icon-1.svg" alt=""></a>' +
            '<a href="' + esc(s.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram"><img src="img/uploads/sites/2/2026/06/Icon.svg" alt=""></a>' +
            '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook"><img src="img/uploads/sites/2/2026/06/flowbite_facebook-solid.svg" alt=""></a>' +
            '<a href="#" data-contact="whatsapp" data-template="general" aria-label="WhatsApp"><img src="img/uploads/sites/2/2026/06/ic_baseline-whatsapp.svg" alt=""></a>' +
          '</div>' +
        '</div>' +
      '</div></footer>' +
      '<a class="workspace-whatsapp" href="https://wa.me/6580837723" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">' + ICON_WA + '</a>';
  }

  /* ---------- Mount ------------------------------------------------------------ */
  var h = document.getElementById('site-header'), f = document.getElementById('site-footer');
  if (h) h.outerHTML = headerHtml();
  if (f) f.outerHTML = footerHtml();

  var page = location.pathname.split('/').pop() || 'index.html';
  Array.prototype.forEach.call(document.querySelectorAll('.site-nav a[href]'), function (a) {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });
})();
