// One decorative surface for existing cards, including cards added by navigation.
const selectors = [
  '[data-workspace-panel]:not(.concept-table)', '.regional-cards article',
  '.squeeze-panel', '.stagger-ready figure', '.ceo-vision-mission .common-card',
  '.ceo-vision-mission .grid > div', '.wise-available-locations-card .grid > a',
  '.post-card', '.location-card', '.service-card', '.solution-card',
  '.ceo-choose-perfect-meeting-plan .grid > div', '.ceo-service-enquiry-list .grid > div',
  '.ceo-location-detail-available-services .container-sm > .grid > div',
  '.ceo-available-services .container-sm > .grid > div', '.ceo-why-ceo-suite-card',
  '.ceo-two-columns-card-with-image .grid > div', '.js-location-results > div',
  '.ceo-premium-workspace a.group', '.work-card', '.wise-service-spaces-card-v3 .group > div',
  '.wise-content-card-with-icon .grid > div', '.wise-two-card-content .grid > div',
  '.wise-icon-card-with-blue .grid > div', '.grid > .rounded-xl', '.grid > article'
].join(',');
let queued = 0;
function decorate() {
  queued = 0;
  const cards = [...document.querySelectorAll('main :is('+selectors+')')];
  let changed=false;
  for (const card of cards) {
    if (card.classList.contains('liquid-card') || card.matches('img,canvas,table,button') ||
        card.closest('form,dialog') || card.parentElement.closest('.liquid-card') ||
        cards.some(other=>other!==card && other.contains(card))) continue;
    card.classList.add('liquid-card');
    if (getComputedStyle(card).position === 'static') card.classList.add('liquid-card-position');
    changed=true;
    // The ivory material is owned by photo-glass; the legacy surface is hidden.
    if(document.documentElement.dataset.theme==='ivory')continue;
    const surface = document.createElement('span');
    surface.className = 'liquid-card-surface';
    surface.setAttribute('aria-hidden','true');
    card.append(surface);
  }
  if(changed)window.dispatchEvent(new Event('cards:decorated'));
}
function schedule() { if (!queued) queued = requestAnimationFrame(decorate); }
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
window.addEventListener('brand:visit',schedule);
decorate();
