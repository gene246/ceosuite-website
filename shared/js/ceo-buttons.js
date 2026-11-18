// Solid, native CEO SUITE actions. No canvas, shadow DOM or optical overlays.
import './dropdown-navigation.js';

const sheet = document.createElement('link');
sheet.rel = 'stylesheet';
sheet.href = new URL('../css/ceo-buttons.css', import.meta.url).href;
document.head.append(sheet);

const selector = [
  '[data-ceo-button]', '.service-tab-content a.bg-red', '.ceo-service-enquiry-list a', '.service-hero-explore',
  '.ceo-choose-perfect-meeting-plan a', '.office-tour-controls>a', '.flow-button',
  '.squeeze-nav button', '.oc-names a', '.workspace-learn', '.sister-brand', '.concept-actions>a:first-child',
  '.stagger-controls button', '.orbit-controls button', '.country-stack-controls button',
  '.squeeze-caption a', '.atlas-back',
  '.ceo-location-detail-available-services .grid a[href]',
  '.ceo-location-detail-available-services button.book-a-tour-button',
  '.enquiry-flow .ef-button', '.enquiry-flow .ef-text-button',
  '.form-card button[data-channel]', '.ceo-chat .chat-action', '.atlas-popup-action', '.ceo-leaflet-popup-button'
].join(',');
const carouselControls = '.squeeze-nav button,.stagger-controls button,.orbit-controls button,.country-stack-controls button,.arc-controls button,.swiper-button-prev,.swiper-button-next,.office-tabs-mobile-prev,.office-tabs-mobile-next,.listing-photo-controls button,.chat-photo-controls button';
const cards = 'main :is(.liquid-card,.service-glass-card,.workspace-card-details,.arc-caption,.squeeze-caption,.country-photo-caption) :is(a[href],button)';
const excluded = '.brand-menu-toggle,.squeeze-strip,.disclosure-button,.faq-question,.accordion__trigger,.enquiry-flow button';

// Lock the fill to the entry point, so moving inside the button never chases
// the pointer. Keyboard focus uses the centre; touch keeps native press feedback.
document.addEventListener('pointerover',event=>{
  if (event.pointerType !== 'mouse' || document.documentElement.dataset.site !== 'ceosuite') return;
  const button=event.target.closest?.('.ceo-button[data-ceo-button="primary"]');
  if (!button || button.contains(event.relatedTarget) || button.matches(':disabled,[aria-disabled="true"]')) return;
  const rect=button.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  button.style.setProperty('--button-x',Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100))+'%');
  button.style.setProperty('--button-y',Math.max(0,Math.min(100,(event.clientY-rect.top)/rect.height*100))+'%');
});
document.addEventListener('focusin',event=>{
  const button=event.target.closest?.('.ceo-button[data-ceo-button="primary"]');
  if (button?.matches(':focus-visible')) {
    button.style.removeProperty('--button-x');
    button.style.removeProperty('--button-y');
  }
});

function enhance(el) {
  if (!el.matches('a,button,.workspace-learn')) return;
  if (el.closest('header.workspace-header,.plan-comparison') || el.closest('.ceo-location-list') && !el.matches(carouselControls + ',.ceo-leaflet-popup-button') || el.matches(excluded)) return;
  if (el.querySelector('h1,h2,h3,h4,h5,h6,input,select') || !el.textContent.trim() && !el.getAttribute('aria-label') && !el.matches(carouselControls)) return;
  // Whole photographic cards remain links, not button-shaped containers.
  if (el.querySelector('img') && !el.matches(selector + ',' + carouselControls)) return;
  if (!el.classList.contains('ceo-button')) {
    const text = el.textContent.trim();
    const icon = el.matches(carouselControls) || /^[←→↗↙↑↓+−–×‹›]$/.test(text) || !text;
    const secondary = /^(View Office|Learn More|Explore Work Wise|Back|Previous|Edit|Cancel|Open Tour)/i.test(text) || el.matches('.flow-wise-link,.sister-brand,.atlas-back,.faq-tab,.ef-button:not(.ef-primary),.chat-choices button');
    el.classList.add('ceo-button');
    el.dataset.ceoButton = icon ? 'icon' : secondary ? 'secondary' : 'primary';
    if(el.matches('.ef-review .ef-text-button')) el.dataset.ceoButton='primary';
    if (el.matches('.faq-tab,.brand-pagination button') && !icon) el.dataset.ceoButton = 'tab';
    if (icon && (/←|‹/.test(text) || /previous/i.test(el.getAttribute('aria-label') || '') || el.matches('[class*="prev"]'))) el.classList.add('ceo-button--previous');
  }
  // Some controls update their text on pagination/pause. Rewrap without replacing
  // the native action or its listeners, href, accessible name or disabled state.
  if (el.querySelector(':scope > .ceo-button__label')) return;
  const label = document.createElement('span');
  label.className = 'ceo-button__label';
  label.append(...el.childNodes);
  const last = label.lastChild;
  if (last?.nodeType === Node.TEXT_NODE) {
    const match = last.textContent.match(/^(.*?)([→↗↓])\s*$/s);
    if (match && match[1].trim()) {
      last.textContent = match[1];
      const arrow = document.createElement('span');
      arrow.textContent = match[2];
      arrow.setAttribute('aria-hidden', 'true');
      label.append(arrow);
    }
  }
  label.querySelectorAll('span').forEach(span => {
    if (/^[←→↗↓]$/.test(span.textContent.trim())) span.classList.add('ceo-button__arrow');
  });
  if (el.matches('a') && el.dataset.ceoButton === 'primary' && !label.querySelector('img,svg,.ceo-button__arrow')) {
    const arrow = document.createElement('span');
    arrow.className = 'ceo-button__arrow';
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden', 'true');
    label.append(arrow);
  }
  el.append(label);
  if (el.matches(carouselControls)) {
    el.classList.add('ceo-carousel-control');
    const previous = el.classList.contains('ceo-button--previous');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', previous ? 'Previous slide' : 'Next slide');
    label.replaceChildren(document.createTextNode(previous ? '←' : '→'));
  } else if (el.dataset.ceoButton !== 'icon' && label.querySelector('.ceo-button__arrow,img[src*="arrow"],svg.lucide-arrow-right')) {
    // Adapt xubohuah's Flow Button without React or extra dependencies.
    label.querySelectorAll('.ceo-button__arrow,img[src*="arrow"],svg.lucide-arrow-right').forEach(arrow=>arrow.remove());
    el.classList.add('ceo-button--flow');
    for (const side of ['in','out']) {
      const arrow = document.createElement('span');
      arrow.className = 'ceo-button__flow-arrow ceo-button__flow-arrow--' + side;
      arrow.setAttribute('aria-hidden','true');
      arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
      el.append(arrow);
    }
  }
}

function mount() {
  scheduled = false;
  if (document.documentElement.dataset.site !== 'ceosuite') return;
  document.querySelectorAll(selector + ',' + cards + ',' + carouselControls).forEach(enhance);
  document.querySelectorAll('main a').forEach(el => {
    if (/^View Office\b/i.test(el.textContent.trim())) enhance(el);
  });
}
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(mount);
}
new MutationObserver(records => {
  if (records.some(record => [...record.addedNodes].some(node =>
    node.nodeType === 1 && !node.matches('.ceo-button__label,.ceo-button__arrow,.ceo-button__flow-arrow') ||
    node.nodeType === 3 && record.target.classList?.contains('ceo-button')
  ))) schedule();
}).observe(document.body, { childList:true, subtree:true });
window.addEventListener('service:design-ready', schedule);
window.addEventListener('cards:decorated', schedule);
window.addEventListener('brand:visit', schedule);
mount();
