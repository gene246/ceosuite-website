/* CEO SUITE page arrivals. Animate existing content; never delay navigation or
   persist hidden styles. Inspired by the Aurex reference's staged ease-out. */
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.16,1,.3,1)';
const running = new Set();
let pending = true, frame = 0;

function visible() {
  return !document.hidden && !window.frameElement?.inert &&
    !document.querySelector('main')?.closest('[inert]');
}
function settle() {
  cancelAnimationFrame(frame);
  frame = 0;
  for (const animation of running) animation.cancel();
  running.clear();
}
function interrupt() { pending = false; settle(); }
function play(element, delay, kind) {
  if (element.contains(document.activeElement)) return;
  element.dataset.pageArrival = kind;
  // Avoid combining the imported theme's reveal with this entrance.
  for (const animation of element.getAnimations()) {
    if (['hero-focus','hero-support','section-title','workspace-reveal','workspace-card'].includes(animation.id)) animation.cancel();
  }
  const animation = element.animate([
    {opacity:0, translate:kind === 'nav' ? '0 -14px' : '0 28px', scale:kind === 'action' ? '.96' : '1'},
    {opacity:1, translate:'0 0', scale:'1'}
  ], {id:'ceo-page-arrival', duration:kind === 'nav' ? 700 : 900, delay, easing, fill:'backwards'});
  running.add(animation);
  animation.finished.then(()=>running.delete(animation),()=>running.delete(animation));
}
function arrive() {
  frame = 0;
  if (!pending || !visible() || document.querySelector('.workspace-intro')) return;
  pending = false;
  if (reduced.matches || !Element.prototype.animate) return;
  const header = document.querySelector('header.workspace-header,header.site-header');
  const inView = element => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > (header?.offsetHeight || 0) && rect.top < innerHeight;
  };
  const nav = [...document.querySelectorAll('header .desktop-menu .logo,header .desktop-menu .nav-menu>li,header .tab-menu>*,header.site-header .site-logo,header.site-header .site-nav')]
    .filter(element=>element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
  nav.slice(0,9).forEach((element,i)=>play(element,i*40,'nav'));
  const candidates = [...document.querySelectorAll('main .enquiry-flow,main h1,main h2,main h3,main h4,main h5,main h6,main p,main .concept-kicker,main .concept-deck,main .concept-actions>a,main .concept-gallery,main .building-nav,main .location-tabs,main .oc-slot,main [data-directory-row]')]
    .filter(element=>inView(element) && !element.closest('[hidden],[inert],.swiper-slide:not(.swiper-slide-active),.atlas-tooltip,.atlas-building-popup,dialog'));
  const targets = candidates.filter(element=>!candidates.some(parent=>parent!==element && parent.contains(element)));
  targets.slice(0,12).forEach((element,i)=>play(element,140+i*65,element.matches('a,button,.concept-gallery,.oc-slot,[data-directory-row]')?'action':'content'));
  root.dataset.pageArrivalCount = String(Number(root.dataset.pageArrivalCount || 0)+1);
}
function schedule() {
  settle();
  pending = true;
  // Let route-specific widgets mount and history restore its scroll position.
  frame = requestAnimationFrame(()=>{ frame = requestAnimationFrame(arrive); });
}
window.addEventListener('brand:visit',schedule);
window.addEventListener('brand:visibility',()=>{ if (visible()) schedule(); else interrupt(); });
window.addEventListener('workspace:intro-end',schedule);
window.addEventListener('pageshow',event=>{ if (event.persisted) schedule(); });
window.addEventListener('pagehide',interrupt);
window.addEventListener('resize',interrupt);
for (const type of ['pointerdown','keydown','wheel','touchmove']) window.addEventListener(type,interrupt,{passive:true});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) settle(); else if (pending) schedule(); });
reduced.addEventListener('change',interrupt);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',schedule,{once:true});
else schedule();
