/**
 * ceosuite/js/pages/faq.js  -  frequently-asked-questions.html
 * ---------------------------------------------------------------------------
 * Questions/answers live in data/faq-all.js. The GROUPS below decide which tab
 * each question belongs to (matched by the first words of the question).
 * Add a question to data/faq-all.js and list its first words here to show it.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var GROUPS = [
    { id: 'general', label: 'General', q: ['Why choose CEO SUITE?'] },
    { id: 'office', label: 'Service Office', q: ['What is a serviced office?', 'Why would I need a serviced office?', 'Are serviced offices better value'] },
    { id: 'cowork', label: 'Coworking', q: ['What is a coworking space', 'Do I need a coworking space', 'What are the differences between standard coworking'] },
    { id: 'virtual', label: 'Virtual Office', q: ['What is a virtual office?', 'Why would I need a virtual office?', 'Can I upgrade my virtual office'] },
    { id: 'events', label: 'Event Services', q: ['How can I book a venue?', 'Can I get access to the venue early', 'Does CEO SUITE rent out presentation', 'Do you provide technical assistance', 'Is wired/wireless internet', 'Are you able to provide staff', 'Can my event go beyond'] },
    { id: 'food', label: 'Food & Beverage', q: ['Does CEO SUITE provide catering', 'Can we bring in our own food'] },
  ];
  var root = document.getElementById('faq-root');
  root.innerHTML =
    '<div data-tabs><div class="tab-bar" role="tablist">' + GROUPS.map(function (g, i) {
      return '<button type="button" role="tab" data-tab="' + g.id + '"' + (i === 0 ? ' class="is-active"' : '') + '>' + g.label + '</button>';
    }).join('') + '</div>' + GROUPS.map(function (g) {
      return '<div data-panel="' + g.id + '" class="faq" data-accordion-single>' + CEO.faqHtml(g.q) + '</div>';
    }).join('') + '</div>';
  UI.refresh(root);
})();
