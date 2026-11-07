/**
 * shared/js/ui.js  -  small, dependency-free UI behaviours used by BOTH sites
 * ===========================================================================
 * Everything is switched on by `data-*` attributes in the HTML, so there is
 * nothing to call manually. Each section below is independent - delete what
 * you do not need.
 *
 *   data-nav-toggle      mobile menu button      (toggles body.nav-open)
 *   data-dropdown        header dropdown         (click on touch, hover via CSS)
 *   .accordion           FAQ accordions          (button.accordion__trigger)
 *   data-tabs            tab groups              (data-tab / data-panel pairs)
 *   data-slider          horizontal scroll rows  (data-slider-prev / -next)
 *   data-fade            auto-playing hero fade  (children = slides)
 *   .reveal              fade-up on scroll
 *   data-year            writes the current year (footer copyright)
 * ===========================================================================
 */
(function () {
  'use strict';
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile navigation ------------------------------------------------ */
  function initNav() {
    $$('[data-nav-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = document.body.classList.toggle('nav-open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    // close the mobile menu after choosing a link
    $$('.site-nav a[href]').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
  }

  /* ---- Header dropdowns (touch + keyboard; hover handled in CSS) --------- */
  function initDropdowns() {
    var dropdowns = $$('[data-dropdown]');
    dropdowns.forEach(function (dd) {
      var trigger = dd.querySelector('[data-dropdown-trigger]');
      if (!trigger) return;
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var wasOpen = dd.classList.contains('is-open');
        dropdowns.forEach(function (o) { o.classList.remove('is-open'); });
        if (!wasOpen) dd.classList.add('is-open');
        trigger.setAttribute('aria-expanded', String(!wasOpen));
      });
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dropdown]')) dropdowns.forEach(function (o) { o.classList.remove('is-open'); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dropdowns.forEach(function (o) { o.classList.remove('is-open'); });
    });
  }

  /* ---- Accordions -------------------------------------------------------- */
  // Markup:  <div class="accordion"><button class="accordion__trigger">Q</button>
  //          <div class="accordion__panel"><div>A</div></div></div>
  // Add data-accordion-single on a wrapper to keep only one item open.
  function initAccordions(root) {
    $$('.accordion', root).forEach(function (item) {
      if (item.__wired) return; item.__wired = true;
      var trigger = item.querySelector('.accordion__trigger');
      if (!trigger) return;
      trigger.setAttribute('aria-expanded', item.classList.contains('is-open') ? 'true' : 'false');
      trigger.addEventListener('click', function () {
        var group = item.closest('[data-accordion-single]');
        if (group && !item.classList.contains('is-open')) {
          $$('.accordion.is-open', group).forEach(function (o) { o.classList.remove('is-open'); o.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false'); });
        }
        var open = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ---- Tabs --------------------------------------------------------------- */
  // <div data-tabs><button data-tab="a">A</button> ... <div data-panel="a">…</div></div>
  function initTabs(root) {
    $$('[data-tabs]', root).forEach(function (group) {
      if (group.__wired) return; group.__wired = true;
      var tabs = $$('[data-tab]', group), panels = $$('[data-panel]', group);
      function show(name) {
        tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-tab')); }); });
      var first = group.querySelector('[data-tab].is-active') || tabs[0];
      if (first) show(first.getAttribute('data-tab'));
    });
  }

  /* ---- Horizontal sliders (CSS scroll-snap + prev/next buttons) ---------- */
  // <div data-slider><div class="slider__track">…items…</div>
  //   <button data-slider-prev>‹</button><button data-slider-next>›</button></div>
  function initSliders(root) {
    $$('[data-slider]', root).forEach(function (slider) {
      if (slider.__wired) return; slider.__wired = true;
      var track = slider.querySelector('.slider__track');
      if (!track) return;
      function step(dir) {
        var item = track.firstElementChild;
        var w = item ? item.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
        track.scrollBy({ left: dir * w, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      var prev = slider.querySelector('[data-slider-prev]'), next = slider.querySelector('[data-slider-next]');
      if (prev) prev.addEventListener('click', function () { step(-1); });
      if (next) next.addEventListener('click', function () { step(1); });
    });
  }

  /* ---- Auto-playing cross-fade (hero backgrounds) ------------------------ */
  // <div data-fade="5000"><img class="is-active"><img>…</div>   (5000 = ms per slide)
  function initFade() {
    $$('[data-fade]').forEach(function (box) {
      var slides = Array.prototype.slice.call(box.children);
      if (slides.length < 2 || reduceMotion) return;
      var i = 0, ms = Number(box.getAttribute('data-fade')) || 5000;
      slides[0].classList.add('is-active');
      setInterval(function () {
        slides[i].classList.remove('is-active');
        i = (i + 1) % slides.length;
        slides[i].classList.add('is-active');
      }, ms);
    });
  }

  /* ---- Reveal on scroll --------------------------------------------------- */
  function initReveal(root) {
    var items = $$('.reveal:not(.is-visible)', root);
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) { items.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Misc ---------------------------------------------------------------- */
  function initYear() { $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); }); }

  function init(root) {
    initAccordions(root); initTabs(root); initSliders(root); initReveal(root);
  }
  function initOnce() { initNav(); initDropdowns(); initFade(); initYear(); init(document); }

  // Pages that render content with JavaScript call `UI.refresh(container)` afterwards
  // so accordions / tabs / sliders inside the new HTML start working.
  window.UI = { refresh: function (root) { init(root || document); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOnce);
  else initOnce();
})();
