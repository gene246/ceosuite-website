const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/career-dialog.css',import.meta.url);document.head.append(sheet);
function mount(){document.querySelectorAll('.career-form').forEach(modal=>{
 if(modal.dataset.motionReady)return;modal.dataset.motionReady='true';
 const card=modal.firstElementChild,close=modal.querySelector('.close-button');
 modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Apply for a position');close?.setAttribute('aria-label','Close application');
 modal.querySelectorAll('[data-template="career"]').forEach(a=>a.textContent='Apply By Email');
 let shown=!modal.classList.contains('hidden'),closing=false,opener;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animate(open){
  modal.getAnimations().forEach(a=>a.cancel());card.getAnimations().forEach(a=>a.cancel());
  const options={duration:reduced()?0:open?300:220,easing:open?'cubic-bezier(.2,.7,.2,1)':'ease-in',fill:'both'};
  modal.animate([{backgroundColor:open?'rgba(0,0,0,0)':'rgba(0,0,0,.65)'},{backgroundColor:open?'rgba(0,0,0,.65)':'rgba(0,0,0,0)'}],options);
  return card.animate([{scale:open?'.9':'1',opacity:open?0:1},{scale:open?'1':'.9',opacity:open?1:0}],options);
 }
 new MutationObserver(()=>{const now=!modal.classList.contains('hidden');if(now&&!shown&&!closing){opener=document.activeElement;animate(true);close?.focus({preventScroll:true});}shown=now;}).observe(modal,{attributes:true,attributeFilter:['class']});
 function dismiss(){if(closing||!shown)return;closing=true;animate(false).onfinish=()=>{modal.classList.add('hidden');shown=false;closing=false;opener?.focus({preventScroll:true});};}
 modal.addEventListener('click',e=>{if(e.target.closest('.close-button')||e.target===modal){e.preventDefault();e.stopImmediatePropagation();dismiss();}},true);
 modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss();}if(e.key==='Tab'){const links=[...modal.querySelectorAll('button,a[href]')];const first=links[0],last=links.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
});}
mount();window.addEventListener('brand:visit',mount);
