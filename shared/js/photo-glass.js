/* Photo overlays share one material. Reflections move independently of content,
   with carousel geometry supplied directly to avoid per-frame layout reads. */
import './office-caption-sizing.js';
const sheet = document.createElement('link');
sheet.rel = 'stylesheet'; sheet.href = new URL('../css/photo-glass.css', import.meta.url);
document.head.append(sheet);
const selector = '.liquid-card:not(.squeeze-panel):not(.stagger-ready figure),.service-glass-card,.workspace-card-details,.arc-caption,.squeeze-caption,.country-photo-caption,.concept-gallery,.atlas-tooltip,.atlas-building-popup,.service-hero-media .swiper-slide > .relative > .absolute:last-child > div';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const records = new Map();
const visible = new Set();
let frame = 0;
const clamp = value => Math.max(-1, Math.min(1, value));
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
  }
  schedule();
});

function enhance(surface) {
  if (records.has(surface)) {
    const record = records.get(surface);
    if (record.light.parentElement !== surface) surface.append(record.light);
    return record;
  }
  surface.classList.add('photo-glass');
  const light = document.createElement('span');
  light.className = 'photo-glass-light'; light.setAttribute('aria-hidden', 'true');
  surface.append(light);
  const record = {light, pointerX:0, pointerY:0};
  records.set(surface, record); observer.observe(surface);
  return record;
}

export function reflectPhotoGlass(surface, x, y = 0) {
  const {light} = enhance(surface);
  if (reduced.matches) { light.style.transform = 'none'; return; }
  light.style.transform = `translate3d(${clamp(x) * 27}%,${clamp(y) * 18}%,0) rotate(${clamp(x) * 13}deg)`;
}

function paint() {
  frame = 0;
  if (document.hidden || window.frameElement?.inert) return;
  for (const surface of visible) {
    // Arc cards receive their horizontal reflection in the carousel's draw loop.
    if (surface.closest('.arc-card')) continue;
    const rect = surface.getBoundingClientRect(), record = records.get(surface);
    if (!record || !rect.width || !rect.height) continue;
    reflectPhotoGlass(surface, (rect.left + rect.width / 2) / innerWidth * 2 - 1 + record.pointerX,
      (rect.top + rect.height / 2) / innerHeight * 2 - 1 + record.pointerY);
  }
}
function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
function mount(node = document) {
  if (node.nodeType === 1 && node.matches(selector)) enhance(node);
  node.querySelectorAll?.(selector).forEach(enhance);
  for (const [surface] of records) if (!surface.isConnected) {
    observer.unobserve(surface); visible.delete(surface); records.delete(surface);
  }
  schedule();
}
const mutations = new MutationObserver(changes => {
  for (const change of changes) {
    const surface = change.target.nodeType === 1 && change.target.closest(selector);
    if (surface?.isConnected) enhance(surface);
    for (const node of change.addedNodes) {
      if (node.nodeType === 1 && !node.matches('.photo-glass-light')) mount(node);
    }
  }
  // A route can remove surfaces without adding any new ones.
  for (const [surface] of records) if (!surface.isConnected) {
    observer.unobserve(surface); visible.delete(surface); records.delete(surface);
  }
});
mutations.observe(document.body, {childList:true, subtree:true});
// The card registry decorates existing nodes after route modules mount.
window.addEventListener('cards:decorated', () => mount());
document.addEventListener('scroll', schedule, {capture:true, passive:true});
window.addEventListener('resize', schedule, {passive:true});
window.addEventListener('brand:visit', () => mount());
window.addEventListener('brand:visibility', schedule);
document.addEventListener('visibilitychange', schedule);
document.addEventListener('pointermove', event => {
  if (!fine.matches || reduced.matches || event.pointerType !== 'mouse') return;
  const card = event.target.closest('.liquid-card,.service-glass-card,.workspace-card-details,.squeeze-panel,.country-photo,.concept-gallery,.atlas-tooltip,.atlas-building-popup');
  for (const surface of visible) {
    const record = records.get(surface);
    if (!record || surface.closest('.arc-card')) continue;
    if (card && card.contains(surface)) {
      const rect = card.getBoundingClientRect();
      record.pointerX = ((event.clientX - rect.left) / rect.width - .5) * .7;
      record.pointerY = ((event.clientY - rect.top) / rect.height - .5) * .5;
    } else record.pointerX = record.pointerY = 0;
  }
  schedule();
}, {passive:true});
reduced.addEventListener('change', () => {
  for (const {light} of records.values()) light.style.transform = 'none';
  schedule();
});
mount();
