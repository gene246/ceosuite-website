// One decorative surface for existing cards, including cards added by navigation.
const selectors = [
  '[data-workspace-panel]:not(.concept-table)', '.regional-cards article',
  '.squeeze-panel', '.stagger-ready figure', '.ceo-vision-mission .common-card',
  '.ceo-vision-mission .grid > div', '.wise-available-locations-card .grid > a',
  '.post-card', '.location-card', '.service-card', '.solution-card'
].join(',');
let queued = 0;
function decorate() {
  queued = 0;
  const cards = [...document.querySelectorAll('main :is('+selectors+')')];
  for (const card of cards) {
    if (card.querySelector(':scope > .liquid-card-surface') || card.matches('img,canvas,table') ||
        card.closest('form,dialog') || card.parentElement.closest('.liquid-card') ||
        cards.some(other=>other!==card && other.contains(card))) continue;
    card.classList.add('liquid-card');
    if (getComputedStyle(card).position === 'static') card.classList.add('liquid-card-position');
    const surface = document.createElement('span');
    surface.className = 'liquid-card-surface';
    surface.setAttribute('aria-hidden','true');
    card.append(surface);
  }
}
function schedule() { if (!queued) queued = requestAnimationFrame(decorate); }
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
window.addEventListener('brand:visit',schedule);
decorate();
