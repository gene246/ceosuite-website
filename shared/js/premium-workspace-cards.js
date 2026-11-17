// Pointer-following spotlight inspired by Jahed's 21st.dev Spotlight Card.
// Native cards keep their content, links, dimensions and disclosure behaviour.
const sheet=document.createElement('link');
sheet.rel='stylesheet';
sheet.href=new URL('../css/premium-workspace-cards.css',import.meta.url);
document.head.append(sheet);
const selector='main :is(.liquid-card,.service-glass-card,.article-card,.common-card,.brand-card,.ceo-why-ceo-suite-card,.ceo-choose-perfect-meeting-plan .grid>div,.position-list,.form-card,.regional-office-copy)';
const carousel='.swiper,.swiper-slide,[aria-roledescription="carousel"],.office-arc,.home-office-squeeze,.stagger-stories,.orbit-gallery,.country-stack';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function mount(){
 if(document.documentElement.dataset.site!=='ceosuite')return;
 document.querySelectorAll(selector).forEach(card=>{
  if(card.closest(carousel)||card.querySelector('.common-card')||card.parentElement.closest('[data-premium-spotlight]'))return;
  if(card.hasAttribute('data-premium-spotlight'))return;
  card.dataset.premiumSpotlight='';
  const light=document.createElement('span');
  light.className='premium-spotlight';
  light.setAttribute('aria-hidden','true');
  card.append(light);
 });
}
document.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||reduced.matches)return;
 const card=event.target.closest?.('[data-premium-spotlight]');
 if(!card)return;
 const rect=card.getBoundingClientRect();
 card.style.setProperty('--spotlight-x',(event.clientX-rect.left)+'px');
 card.style.setProperty('--spotlight-y',(event.clientY-rect.top)+'px');
});
document.addEventListener('focusin',event=>{
 const card=event.target.closest?.('[data-premium-spotlight]');
 if(card){card.style.removeProperty('--spotlight-x');card.style.removeProperty('--spotlight-y');}
});
let scheduled=false;
function schedule(){
 if(scheduled)return;
 scheduled=true;
 requestAnimationFrame(()=>{scheduled=false;mount();});
}
new MutationObserver(records=>{
 if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&!node.matches('.premium-spotlight,.ceo-button__label,.ceo-button__flow-arrow'))))schedule();
}).observe(document.body,{childList:true,subtree:true});
mount();
for(const event of ['brand:visit','articles:updated','cards:decorated','service:design-ready'])window.addEventListener(event,schedule);
