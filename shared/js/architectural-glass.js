// Shared optical surfaces. Globe canvases, the page intro and form controls are
// deliberately outside these selectors; their existing behaviour is unchanged.
const stylesheet = new URL('../css/architectural-glass.css',import.meta.url).href;
if (![...document.styleSheets].some(sheet=>sheet.href===stylesheet)) {
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.href=stylesheet;document.head.append(sheet);
}
// Remove the baked white matte from recovered client marks at render time.
// Original image files and saturated brand colours stay intact.
if(!document.getElementById('architectural-logo-ink')) {
  const definitions=document.createElementNS('http://www.w3.org/2000/svg','svg');
  definitions.setAttribute('aria-hidden','true');definitions.setAttribute('width','0');definitions.setAttribute('height','0');
  definitions.style.position='absolute';
  definitions.innerHTML='<defs><filter id="architectural-logo-ink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 -2 -2 6 0"/></filter></defs>';
  document.body.append(definitions);
}
const sceneSelector = [
  '.ceo-home-flow > .ceo-premium-workspace', '.ceo-home-flow > .company-services',
  '.ceo-home-flow > .ceo-trust-by-counter', '.ceo-home-flow > .flow-next',
  '.regional-hero', '.regional-country', '.glass-stories',
  '.ceo-office-banner-with-tabs'
].join(',');
const cardSelector = '.ceo-premium-workspace a.group,.country-photo,.country-details,.glass-stories figure';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
// Keep the scoped sheet available when seamless navigation switches brands.
{
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.href=new URL('../css/section-ambience.css',import.meta.url).href;
  document.head.append(sheet);
}
const inView=new Set();
// Decorative chapter backgrounds belong to full-width sections, not centred
// reading/form containers. Recheck geometry when responsive layouts change.
const surfaceSections=new Set();
function syncSurfaceBounds() {
  const main=document.querySelector('main');
  if(!main)return;
  const bounds=main.getBoundingClientRect();
  for(const section of surfaceSections) {
    if(!section.isConnected){surfaceSize?.unobserve(section);surfaceSections.delete(section);continue;}
    const rect=section.getBoundingClientRect();
    const contained=rect.width>0&&(rect.left>bounds.left+3||rect.right<bounds.right-3);
    section.toggleAttribute('data-ambient-contained',contained);
  }
}
const surfaceSize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(syncSurfaceBounds);
window.addEventListener('resize',syncSurfaceBounds,{passive:true});
const visible=new IntersectionObserver(entries=>{
  for (const entry of entries) {
    entry.target.toggleAttribute('data-glass-in-view',entry.isIntersecting);
    if(entry.isIntersecting) inView.add(entry.target);else inView.delete(entry.target);
  }
},{rootMargin:'60px'});
let scheduled=0;
function mount() {
  scheduled=0;
  mountClientLogos();
  document.querySelectorAll('.ceo-location-detail-available-services .container-sm > .grid > div').forEach(card=>card.classList.add('service-glass-card'));
  // Decorate the existing opening composition, without moving its content.
  const main=document.querySelector('main');
  if(main)surfaceSize?.observe(main);
  const heading=main?.querySelector('h1');
  const hero=main?.querySelector(':scope > .concept-hero,:scope > .ceo-office-banner-slider,:scope > .ceo-banner-slider,:scope > .regional-hero,:scope > .wise-common-banner,:scope > .interior-hero') || heading?.closest('.interior-hero,.concept-hero,.regional-hero,.ceo-service-text-and-image,.wise-common-banner,.concept-contact-banner,.ceo-location-banner,.ceo-office-banner-slider,.workwise-space-detail-banner-slider,.workwise-location-detail-banner-slider') || main?.firstElementChild;
  if(hero && !hero.matches('.office-atlas') && (hero.querySelector('h1,h2,.display2,.heading3') || hero.matches('.concept-hero'))) hero.setAttribute('data-fluid-hero','');
  const candidates=new Set(document.querySelectorAll(sceneSelector+',main > section,main > div'));
  const ceo=document.documentElement.dataset.site==='ceosuite';
  let ambientIndex=0;
  candidates.forEach(section=>{
    // Photo heroes, particles, maps, tours, overlays and input flows keep their
    // own rendering. Only decorate substantive, plain content chapters.
    const protectedScene=section.matches('.concept-hero,.ceo-premium-workspace,.office-atlas,.office-tour,.regional-city-nav,.ceo-client,[class*="banner"],[class*="popup"],[class*="enquiry"],[class*="contact"],.service-tab-content') ||
      section.querySelector('canvas,iframe,form,[role="dialog"]') ||
      section.closest('.office-atlas,.workspace-intro');
    const style=getComputedStyle(section);
    const eligible=!protectedScene && !style.backgroundImage.includes('url(') &&
      !['fixed','absolute'].includes(style.position) && section.children.length>0;
    if(eligible && !ceo) {
      section.dataset.ambient=section.dataset.ambient || ['beams','waves','grid'][ambientIndex%3];
      const rgb=style.color.match(/[\d.]+/g)?.slice(0,3).map(Number)||[32,32,32];
      section.dataset.ambientTone=rgb.reduce((a,b)=>a+b,0)/3>165?'dark':'light';
      ambientIndex++;
    }
    if(ceo) {
      // One layer per content chapter, never inside a card, dropdown or sticky bar.
      if(section.parentElement!==main || section.hidden || section.matches('script,style,[role="dialog"],.ef-source,.regional-city-nav') ||
         ['fixed','absolute','sticky'].includes(style.position) || section.offsetHeight<100)return;
      let surface=section,colour=style.backgroundColor;
      while(surface && (colour==='transparent'||colour==='rgba(0, 0, 0, 0)')) {
        surface=surface.parentElement;colour=surface?getComputedStyle(surface).backgroundColor:'rgb(246,241,233)';
      }
      const rgb=colour.match(/[\d.]+/g)?.slice(0,3).map(Number)||[246,241,233];
      section.dataset.ambientTone=(rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)<110?'dark':'light';
      const signature=section.className+' '+(section.getAttribute('block-name')||'');
      const quiet=/enquiry|contact|faq|compare|listing|blog|news|post|article/.test(signature);
      section.dataset.ambient=quiet?'linen':
        /hero|banner/.test(signature)?'refraction':
        /atlas|tour/.test(signature)?'contour':
        /client|trust|counter/.test(signature)?'glints':
        /text-and-image|flow-next|vision|mission/.test(signature)?'waves':
        ['refraction','waves','contour'][ambientIndex++%3];
      section.toggleAttribute('data-ambient-quiet',quiet);
    } else if(document.documentElement.dataset.theme==='ivory'||(!eligible && !section.matches(sceneSelector)))return;
    // Navigation can restore the original, already decorated main element.
    if(!surfaceSections.has(section)){surfaceSections.add(section);surfaceSize?.observe(section);}
    visible.observe(section);
    if(section.querySelector(':scope > .architectural-backdrop')) return;
    section.classList.add('architectural-scene');
    const backdrop=document.createElement('span');
    backdrop.className='architectural-backdrop';backdrop.setAttribute('aria-hidden','true');
    backdrop.innerHTML='<i></i><i></i>';
    section.append(backdrop);
  });
  syncSurfaceBounds();
  document.querySelectorAll(cardSelector).forEach(card=>{
    if(card.classList.contains('architectural-card')) return;
    card.classList.add('architectural-card');
    if(document.documentElement.dataset.theme==='ivory')return;
    const reflection=document.createElement('span');
    reflection.className='architectural-reflection';reflection.setAttribute('aria-hidden','true');
    card.append(reflection);
  });
  document.querySelectorAll('main [data-disclosure]:not(.js-compare-mobile),main .faq-content:has(.faq-question),main .position-list:has(.postition-title),main .available-service-button-collpase,main .accordion:has(.accordion__trigger),main details:not(.atlas-filter)').forEach(item=>{
    if(item.closest('.office-atlas,form,.workspace-picker')) return;
    item.classList.add('glass-disclosure');
  });
}
function schedule(){if(!scheduled) scheduled=requestAnimationFrame(mount)}
new MutationObserver(records=>{
  if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1 &&
      !node.matches('.architectural-backdrop,.architectural-reflection,.liquid-card-surface,.workspace-motion-word')))) schedule();
  for(const record of records) for(const node of record.removedNodes) {
    if(node.nodeType!==1) continue;
    if(node.matches('.architectural-scene')) {visible.unobserve(node);inView.delete(node)}
    node.querySelectorAll('.architectural-scene').forEach(section=>{visible.unobserve(section);inView.delete(section)});
  }
}).observe(document.body,{childList:true,subtree:true});
// A broad reflected band follows the surface, not a spotlight around the cursor.
let pointerFrame=0, target, position;
document.addEventListener('pointermove',event=>{
  if(document.documentElement.dataset.theme==='ivory'||motion.matches || event.pointerType!=='mouse') return;
  const card=event.target.closest(cardSelector);
  if(!card) return;
  target=card;position=event.clientX;
  if(pointerFrame) return;
  pointerFrame=requestAnimationFrame(()=>{
    pointerFrame=0;
    if(!target?.isConnected) return;
    const bounds=target.getBoundingClientRect();
    target.style.setProperty('--glass-reflection-x',Math.max(-25,Math.min(25,((position-bounds.left)/bounds.width-.5)*50))+'%');
  });
},{passive:true});
let scrollFrame=0;
window.addEventListener('scroll',()=>{
  if(motion.matches || scrollFrame || !inView.size) return;
  scrollFrame=requestAnimationFrame(()=>{
    scrollFrame=0;
    for(const section of inView) {
      const box=section.getBoundingClientRect();
      const depth=Math.max(-12,Math.min(12,(innerHeight/2-box.top-box.height/2)*.025));
      section.style.setProperty('--glass-depth',depth.toFixed(1)+'px');
    }
  });
},{passive:true});
document.addEventListener('visibilitychange',()=>{
  document.documentElement.toggleAttribute('data-ambient-paused',document.hidden);
});
window.addEventListener('brand:visit',schedule);
mount();

// Keep each strip in its original heading row; replace only its internal track.
function mountClientLogos() {
  document.querySelectorAll('.ceo-client .swiper').forEach(slider=>{
    if(slider.dataset.glassLogos) return;
    slider.dataset.glassLogos='true';
    const unique=new Map();
    slider.querySelectorAll('img').forEach(img=>{if(!unique.has(img.src)) unique.set(img.src,img.cloneNode(true))});
    slider.swiper?.destroy(true,true);
    const ribbon=document.createElement('div');ribbon.className='client-glass-ribbon';
    ribbon.setAttribute('role','group');ribbon.setAttribute('aria-label','Our clients');
    ribbon.tabIndex=0;
    const track=document.createElement('div');track.className='client-logo-track';
    for(let copy=0;copy<3;copy++) {
      const group=document.createElement('div');group.className='client-logo-group';
      if(copy) group.setAttribute('aria-hidden','true');
      for(const image of unique.values()) {const cell=document.createElement('span');cell.className='client-logo-cell';const logo=image.cloneNode(true); const mark=logo.src.match(/Frame-10000150(4[6-9]|50|51)/)?.[1]; logo.alt=logo.alt || ({46:'Nike',47:'HP',48:'X',49:'Standard Chartered',50:'Google',51:'Coca-Cola'}[mark] || 'Client logo'); cell.append(logo);group.append(cell)}
      track.append(group);
    }
    ribbon.append(track);slider.replaceWith(ribbon);
  });
}

// Broad surface parallax: no cursor-centred glow, no interaction on touch devices.
let ambientFrame=0, ambientTarget=null, ambientX=0, ambientY=0;
document.addEventListener('pointermove',event=>{
  if(motion.matches || event.pointerType!=='mouse')return;
  const scene=event.target.closest('[data-ambient]');
  if(!scene)return;
  ambientTarget=scene;
  const box=scene.getBoundingClientRect();
  ambientX=((event.clientX-box.left)/box.width-.5)*24;
  ambientY=((event.clientY-box.top)/box.height-.5)*16;
  if(ambientFrame)return;
  ambientFrame=requestAnimationFrame(()=>{
    ambientFrame=0;
    if(!ambientTarget?.isConnected)return;
    ambientTarget.style.setProperty('--ambient-x',ambientX.toFixed(2)+'px');
    ambientTarget.style.setProperty('--ambient-y',ambientY.toFixed(2)+'px');
  });
},{passive:true});
