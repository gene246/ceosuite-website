// Displace the rendered lettering so kerning, wrapping and selectable text stay intact.
const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
let lens, displacement, heading, hero, frame, strength = 0;
let x = 0, y = 0;

function createFilter() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(80,80);
  for (let row=0;row<80;row++) {
    for (let col=0;col<80;col++) {
      const dx=(col-39.5)/40, dy=(row-39.5)/40;
      const falloff=Math.max(0,1-Math.hypot(dx,dy)) ** 2;
      const offset=4*(row*80+col);
      pixels.data.set([128-600*dx*falloff,128-600*dy*falloff,128,255],offset);
    }
  }
  ctx.putImageData(pixels,0,0);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  svg.innerHTML='<defs><filter id="workspace-type-lens" x="-15%" y="-25%" width="130%" height="150%" color-interpolation-filters="sRGB"><feFlood flood-color="#808080" result="neutral"/><feImage result="lens"/><feMerge result="field"><feMergeNode in="neutral"/><feMergeNode in="lens"/></feMerge><feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs>';
  lens=svg.querySelector('feImage');
  lens.setAttribute('href',canvas.toDataURL());
  displacement=svg.querySelector('feDisplacementMap');
  document.body.append(svg);
}

function clear() {
  cancelAnimationFrame(frame);
  frame=0;
  strength=0;
  heading?.classList.remove('has-type-lens');
  hero?.classList.remove('has-type-light');
  heading=hero=null;
}

function paint() {
  frame=0;
  if (!heading?.isConnected) return clear();
  const rect=heading.getBoundingClientRect();
  const size=Math.min(230,Math.max(84,rect.height*1.75));
  lens.setAttribute('x',x-rect.left-size/2);
  lens.setAttribute('y',y-rect.top-size/2);
  lens.setAttribute('width',size);
  lens.setAttribute('height',size);
  strength+=(1-strength)*.24;
  displacement.setAttribute('scale',strength*size*.18);
  if (hero) {
    const bounds=hero.getBoundingClientRect();
    hero.style.setProperty('--light-x',(x-bounds.left)+'px');
    hero.style.setProperty('--light-y',(y-bounds.top)+'px');
  }
  if (strength<.99) frame=requestAnimationFrame(paint);
}

document.addEventListener('pointermove',event=>{
  const next=enabled.matches && event.pointerType==='mouse' &&
    event.target.closest('main [data-focus-title]');
  if (!next) { if (heading) clear(); return; }
  if (next!==heading) {
    clear();
    if (!lens) createFilter();
    heading=next;
    heading.classList.add('has-type-lens');
    hero=heading.closest('.concept-hero');
    hero?.classList.add('has-type-light');
  }
  x=event.clientX; y=event.clientY;
  if (!frame) frame=requestAnimationFrame(paint);
},{passive:true});
enabled.addEventListener('change',clear);
document.addEventListener('pointerleave',clear);
window.addEventListener('scroll',clear,{passive:true});
window.addEventListener('brand:visit',clear);
