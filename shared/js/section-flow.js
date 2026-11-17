/* Rounded colour handoffs without overlapping content or clipping controls. */
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/section-flow.css',import.meta.url).href;
document.head.append(sheet);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let observer;
const animations=new Set();
function settle(){for(const animation of animations)animation.cancel();animations.clear();}
function mount(){
  observer?.disconnect();settle();
  if(document.documentElement.dataset.theme!=='ivory')return;
  observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      if(reduced.matches||window.frameElement?.inert)continue;
      const animation=entry.target.animate([{opacity:.45,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:200,easing:'ease-out'});
      animations.add(animation);animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation));
    }
  },{threshold:.2});
  const sections=[...document.querySelectorAll('main > section,main > div')].filter(el=>{
    const style=getComputedStyle(el);
    return el.offsetHeight>80&&!['fixed','absolute','sticky'].includes(style.position)&&!el.matches('[hidden],[role=dialog],[class*="popup"]');
  });
  let previous;
  for(const section of sections){
    section.querySelector(':scope > .section-seam')?.remove();
    const style=getComputedStyle(section),colour=style.backgroundColor;
    const solid=colour!=='rgba(0, 0, 0, 0)'&&colour!=='transparent';
    // The statistics backdrop must meet the hero directly. A flat seam here
    // covers the ambient background and creates a mismatched horizontal strip.
    const heroStats=section.matches('.concept-hero + .ceo-trust-by-counter');
    if(!heroStats&&previous&&solid&&previous!==colour&&parseFloat(style.paddingTop)>=32&&style.backgroundImage==='none'){
      if(style.position==='static')section.classList.add('section-flow-surface');
      const seam=document.createElement('span');seam.className='section-seam';seam.setAttribute('aria-hidden','true');
      seam.style.setProperty('--seam-from',previous);seam.style.setProperty('--seam-to',colour);
      section.append(seam);observer.observe(seam);
    }
    previous=solid?colour:null;
  }
}
sheet.addEventListener('load',mount);
window.addEventListener('service:design-ready',()=>requestAnimationFrame(mount));
window.addEventListener('brand:visit',()=>requestAnimationFrame(mount));
window.addEventListener('brand:visibility',()=>{if(!window.frameElement?.inert)requestAnimationFrame(mount);else settle();});
window.addEventListener('pagehide',settle);
reduced.addEventListener('change',settle);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
