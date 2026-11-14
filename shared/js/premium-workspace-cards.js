// Homepage treatment inspired by prebuiltui's Testimonial and Jahed's
// Spotlight Card on 21st.dev. Existing content and anchors remain authoritative.
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/premium-workspace-cards.css',import.meta.url);document.head.append(sheet);
const selector='html[data-site="ceosuite"] main :is(.ceo-premium-workspace a.group,.ceo-choose-perfect-meeting-plan .grid>div,.article-card)';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function mount(){
 document.querySelectorAll(selector).forEach(card=>{
  if(card.hasAttribute('data-premium-spotlight'))return;
  card.dataset.premiumSpotlight='';
  const light=document.createElement('span');light.className='premium-spotlight';light.setAttribute('aria-hidden','true');card.append(light);
  card.addEventListener('pointermove',event=>{
   if(event.pointerType!=='mouse'||reduced.matches)return;
   const rect=card.getBoundingClientRect();
   card.style.setProperty('--spotlight-x',(event.clientX-rect.left)+'px');
   card.style.setProperty('--spotlight-y',(event.clientY-rect.top)+'px');
  });
 });
}
mount();window.addEventListener('brand:visit',mount);window.addEventListener('articles:updated',mount);
