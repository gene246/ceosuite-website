const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const selector = '.swiper,.office-squeeze,.perspective-stories,.company-photo-orbit,[data-slider],[data-phone-carousel],.client-glass-ribbon';
const cooldown = 4000;
const transition = 1450;
const states = new WeakMap();
let held;

function stateFor(element) {
  if (!states.has(element)) states.set(element, {next: performance.now() + cooldown});
  return states.get(element);
}

function interrupt(event) {
  if (!event.isTrusted || (event.type === 'pointerover' && event.pointerType !== 'mouse')) return;
  const element = event.target.closest?.(selector) || event.target.closest?.('section')?.querySelector('.swiper');
  if (!element) return;
  stateFor(element).next = performance.now() + cooldown;
  if (event.type === 'pointerdown') held = element;
  if (element.matches('.client-glass-ribbon')) element.classList.add('motion-paused');
}

for (const type of ['pointerdown','pointerover','click','wheel','focusin','keydown']) {
  document.addEventListener(type, interrupt, {capture:true, passive:true});
}
function release() {
  if (held) stateFor(held).next = performance.now() + cooldown;
  held = null;
}
for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type, release);

function advance(element) {
  const swiper = element.swiper;
  if (swiper) {
    if (!swiper.enabled || swiper.animating || swiper.isLocked || swiper.slides.length < 2 || swiper.thumbs?.swiper === swiper || element.classList.contains('swiper-thumbs')) return;
    if (swiper.isEnd && !swiper.params.loop) swiper.slideTo(0, transition);
    else swiper.slideNext(transition);
    return;
  }
  const track = element.querySelector('.slider__track');
  if (track && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
    track.scrollTo({left:0, behavior:'smooth'});
    return;
  }
  element.querySelector('.squeeze-nav button:last-of-type,[data-carousel-next],[data-slider-next]')?.click();
}

setInterval(() => {
  if (document.hidden || window.frameElement?.inert || window.frameElement?.hasAttribute('data-cms-editing')) return;
  const now = performance.now();
  for (const element of document.querySelectorAll(selector)) {
    // Existing Swipers keep their own controls and slide state. Use one motion timer.
    if (element.swiper?.autoplay?.running) element.swiper.autoplay.stop();
    const state = stateFor(element);
    const rect = element.getBoundingClientRect();
    if (reduced.matches || !rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) {
      state.next = now + cooldown;
      continue;
    }
    // A preview can be edited on the same nodes the carousel moves between slides.
    if (held === element || now < state.next ||
      ((document.activeElement?.isContentEditable || (element.hasAttribute('data-phone-carousel') && document.activeElement?.matches(':focus-visible'))) && element.contains(document.activeElement))) continue;
    element.classList.remove('motion-paused');
    advance(element);
    state.next = now + cooldown;
  }
}, 350);
