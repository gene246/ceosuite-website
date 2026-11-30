/* Stagger the original wordmark paths using Kokonut UI's Wave Text motion. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const primary = 'header :is(.logo > a,.site-logo,.ww-logo)';
const sources = new Map();
const ns = 'http://www.w3.org/2000/svg';

async function artwork(url) {
  const response = await fetch(url);
  if (!response.ok) return;
  const source = new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
  if (source.localName !== 'svg') return;
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',source.getAttribute('viewBox') || '0 0 '+source.getAttribute('width')+' '+source.getAttribute('height'));
  for (const outline of source.querySelectorAll('path')) {
    const path = document.createElementNS(ns,'path');
    for (const name of ['d','fill','fill-rule','clip-rule']) {
      if (outline.hasAttribute(name)) path.setAttribute(name,outline.getAttribute(name));
    }
    const transform = outline.getAttribute('transform');
    if (transform && /^translate\([-\d. ,]+\)$/.test(transform)) path.setAttribute('transform',transform);
    const glyph = document.createElementNS(ns,'g');
    glyph.append(path);
    svg.append(glyph);
  }
  return svg.childElementCount ? svg : null;
}

export async function mountLogoWave(link) {
  const image = [...link.querySelectorAll('img')].find(img=>new URL(img.src).pathname.endsWith('.svg'));
  if (!image || link.classList.contains('brand-wave-ready')) return;
  if (!sources.has(image.src)) sources.set(image.src,artwork(image.src).catch(()=>null));
  const source = await sources.get(image.src);
  if (!source || !link.isConnected || link.classList.contains('brand-wave-ready')) return;
  const svg = source.cloneNode(true);
  svg.classList.add('brand-logo-wave');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  if (!link.hasAttribute('aria-label') && image.alt) link.setAttribute('aria-label',image.alt);
  image.classList.add('brand-wave-image');
  link.append(svg);
  link.classList.add('brand-wave-ready');
  const wise = new URL(image.src).pathname.includes('Work-Wise-Blue');
  const letters = [...svg.children].map(path=>({path,box:path.getBBox()}))
    .filter(({box})=>wise ? box.y<55 && box.height>10 : box.y<190 && box.height>=25)
    .sort((a,b)=>(wise ? Math.floor(a.box.y/30)-Math.floor(b.box.y/30) : 0)||a.box.x-b.box.x);
  // Lift the CEO SUITE wordmark without narrowing the gaps between letters.
  const lift = document.documentElement.dataset.site==='ceosuite' && link.matches(primary)
    ? 'translateY(-7%)' : 'translateY(-4px) scale(1.2)';
  let animations = [], navigating = false, replaying = false;
  function wave(mode) {
    const starts = letters.map(({path})=>getComputedStyle(path).transform);
    animations.forEach(animation=>animation.cancel());
    if (reduced.matches) return;
    animations = letters.map(({path},index)=>path.animate([
      {transform:starts[index]},
      {transform:mode==='out'?'none':lift,offset:.54},
      {transform:mode==='hover'?lift:'none'}
    ],{id:'brand-logo-wave',duration:mode==='out'?200:340,delay:index*30,
      easing:'cubic-bezier(.23,.79,.35,1.2)',fill:'both'}));
  }
  link.addEventListener('pointerenter',event=>{if (!navigating && event.pointerType!=='touch') wave('hover');});
  link.addEventListener('pointerleave',()=>{if (!navigating) wave('out');});
  link.addEventListener('focus',()=>{if (!navigating && link.matches(':focus-visible')) wave('hover');});
  link.addEventListener('blur',()=>{if (!navigating) wave('out');});
  link.addEventListener('click',event=>{
    if (replaying || event.defaultPrevented || reduced.matches || event.button ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (link.target && link.target!=='_self')) return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    wave('press');
    setTimeout(()=>{
      navigating = false;
      if (!link.isConnected) return;
      replaying = true;
      link.click();
      replaying = false;
    },300);
  });
  reduced.addEventListener('change',()=>animations.forEach(animation=>animation.cancel()));
}

export function mountNavbarWaves(sisterLink) {
  document.querySelectorAll(primary).forEach(mountLogoWave);
  mountLogoWave(sisterLink);
}
