/* Timed adaptation of the user-supplied InversionCircleScrollAnimation by
   @ajith66310, 21st.dev. Retains its rise / expansion geometry and mirrored
   text clipping; initial entry uses elapsed time instead of a 300vh scroll. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = performance.getEntriesByType('navigation')[0];
  let internal = false;
  try {
    const from = new URL(document.referrer);
    internal = from.origin === location.origin && from.pathname.includes('/workwise/');
  } catch (_) { /* direct visit */ }
  if (reduced.matches || navigation?.type === 'back_forward' ||
      (internal && navigation?.type !== 'reload')) return;
  const screen = document.createElement('div');
  screen.className = 'ww-intro';
  screen.setAttribute('role','dialog');
  screen.setAttribute('aria-modal','true');
  screen.setAttribute('aria-label','Welcome to Work Wise');
  screen.innerHTML = '<div class="ww-intro-ball" aria-hidden="true"></div>' +
    '<div class="ww-intro-layer"><p class="ww-intro-brand">work wise</p><p>A little space.<br>A lot of possibility.</p></div>' +
    '<div class="ww-intro-layer ww-intro-inverse" aria-hidden="true"><p class="ww-intro-brand">work wise</p><p>A little space.<br>A lot of possibility.</p></div>' +
    '<button type="button" class="ww-intro-skip">Skip intro <span aria-hidden="true">↗</span></button>';
  document.body.prepend(screen);
  root.dataset.wiseIntro = '';
  const oldOverflow = root.style.overflow;
  root.style.overflow = 'hidden';
  const events = new AbortController();
  const inert = new Map();
  let frame = 0, started = performance.now(), ended = false;
  let width = innerWidth, height = innerHeight;
  const ball = screen.querySelector('.ww-intro-ball');
  const inverse = screen.querySelector('.ww-intro-inverse');
  const skip = screen.querySelector('button');
  function isolate() {
    if (ended) return;
    for (const node of document.body.children) {
      if (node === screen || node.matches('script,style,link')) continue;
      inert.set(node,node.inert); node.inert = true;
    }
  }
  function finish() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame); clearTimeout(deadline); events.abort();
    const hadFocus = screen.contains(document.activeElement);
    inert.forEach((value,node) => { node.inert = value; });
    screen.remove(); delete root.dataset.wiseIntro;
    root.style.overflow = oldOverflow;
    if (hadFocus) document.querySelector('.ww-skip,.ww-logo,a[href]')?.focus({preventScroll:true});
    window.dispatchEvent(new Event('workwise:intro-end'));
  }
  const deadline = setTimeout(finish,3400);
  const clamp = value => Math.min(1,Math.max(0,value));
  function paint(now) {
    if (ended) return;
    const elapsed = now - started;
    const p1 = clamp(elapsed / 950), p2 = clamp((elapsed - 1000) / 900);
    const eased = p1 < .5 ? 8 * p1 ** 4 : 1 - (-2 * p1 + 2) ** 4 / 2;
    const size = Math.min(380,width * .62);
    const offset = (1-eased) * (height/2 + size/2);
    const diameter = size + p2*p2 * (Math.max(width,height)*2.8-size);
    const radius = diameter/2, y = height/2+offset;
    ball.style.width = ball.style.height = diameter+'px';
    ball.style.transform = `translate(-50%, calc(-50% + ${offset}px))`;
    inverse.style.clipPath = `circle(${radius}px at ${width/2}px ${y}px)`;
    screen.classList.toggle('ww-intro-covered',p2 > .5);
    if (elapsed > 2000) screen.style.transform = `translateY(${-clamp((elapsed-2000)/450)*100}%)`;
    if (elapsed >= 2450) { finish(); return; }
    frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
  const options = {signal:events.signal};
  skip.addEventListener('click',finish,options);
  document.addEventListener('DOMContentLoaded',isolate,{...options,once:true});
  if (document.readyState !== 'loading') isolate();
  window.addEventListener('resize',()=>{width=innerWidth;height=innerHeight;},options);
  window.addEventListener('keydown',event=>{
    if (event.key === 'Escape') finish();
    if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
  },options);
  window.addEventListener('wheel',finish,{...options,passive:true});
  window.addEventListener('touchmove',finish,{...options,passive:true});
  window.addEventListener('pagehide',finish,options);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();},options);
  reduced.addEventListener('change',finish,options);
})();
