/* Decorative section edges only: never intercept input or cover forms/cards. */
let dispose;
export function mountAmbient(){
  dispose?.();
  if(document.documentElement.dataset.site!=='workwise')return;
  const main=document.querySelector('main');
  if(!main)return;
  const selector='.ww-section,.ww-final,.ww-directory,.ww-editorial-header,.ww-location-hero,.wise-common-banner,.workwise-inclusions,.wise-content-card-with-icon,.wise-text-image-card-small,.wise-text-image-card-v2,.wise-text-image-card,.wise-ready-to-work,.concept-contact-banner,.office-squeeze';
  const variants=['waves','arcs','facets'],sections=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController();
  function sync(){for(const [section,visible] of sections)section.toggleAttribute('data-ww-ambient-running',visible&&!reduced.matches&&!document.hidden);}
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)sections.set(entry.target,entry.isIntersecting);sync();});
  function discover(){
    for(const section of sections.keys())if(!main.contains(section)){observer.unobserve(section);sections.delete(section);section.removeAttribute('data-ww-ambient-running');}
    for(const section of main.querySelectorAll(selector)){
      if(sections.has(section)||section.parentElement.closest('[data-ww-ambient]'))continue;
      section.dataset.wwAmbient ||= variants[sections.size%variants.length];
      const rgb=getComputedStyle(section).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if(rgb&&rgb.length>=3&&(rgb.length<4||rgb[3]>.5)&&rgb.slice(0,3).reduce((a,b)=>a+b,0)<330)section.dataset.wwAmbientTone='dark';
      if(!section.querySelector(':scope > .ww-ambient-layer')){
        const layer=document.createElement('div');layer.className='ww-ambient-layer';layer.setAttribute('aria-hidden','true');section.append(layer);
      }
      sections.set(section,false);observer.observe(section);
    }
  }
  discover();
  // Shared page enhancements can replace a top-level section after mounting.
  const changes=new MutationObserver(discover);changes.observe(main,{childList:true});
  reduced.addEventListener('change',sync,{signal:events.signal});
  document.addEventListener('visibilitychange',sync,{signal:events.signal});
  dispose=()=>{events.abort();observer.disconnect();changes.disconnect();for(const section of sections.keys())section.removeAttribute('data-ww-ambient-running');};
}
