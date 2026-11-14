// Dropdown transitions inspired by LN's 21st navigation. Existing anchors and
// Jahed glass button layers remain the original interactive elements.
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/dropdown-navigation.css',import.meta.url).href;
document.head.append(sheet);
const desktop=matchMedia('(min-width:1024px)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let active=null,closeTimer;
const items=[];
function close() {
  clearTimeout(closeTimer);
  if(!active)return;
  active.item.classList.remove('dropdown-open');
  active.trigger.setAttribute('aria-expanded','false');
  active.panel.inert=true;
  active.pinned=false;
  active=null;
}
function open(entry) {
  if(!desktop.matches)return;
  clearTimeout(closeTimer);
  if(active===entry)return;
  const previous=active?.panel.getBoundingClientRect();
  close();active=entry;
  const {item,trigger,panel}=entry;
  panel.hidden=false;panel.inert=false;
  const box=item.getBoundingClientRect();
  const preferred=panel.classList.contains('regional-menu-options')?900:panel.classList.contains('about-links-panel')?420:300;
  const width=Math.min(innerWidth-48,preferred);
  const left=Math.max(16,Math.min(innerWidth-width-16,box.left+box.width/2-width/2));
  panel.style.width=width+'px';panel.style.left=(left-box.left)+'px';
  item.classList.add('dropdown-open');trigger.setAttribute('aria-expanded','true');
  if(!reduced.matches) {
    entry.animation?.cancel();
    entry.animation=panel.animate([
      {opacity:previous? .5:0,transform:`translate(${previous?previous.left-left:0}px,8px) scale(.97)`},
      {opacity:1,transform:'translate(0,0) scale(1)'}
    ],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
  }
}
function mount() {
 document.querySelectorAll('header.workspace-header .desktop-menu .nav-menu > li').forEach(item=>{
  if(item.dataset.dropdownMounted)return;
  const trigger=item.querySelector(':scope > a,:scope > button');
  const panel=item.querySelector(':scope > ul');
  if(!trigger||!panel)return;
  item.dataset.dropdownMounted='true';item.classList.add('animated-dropdown');panel.classList.add('animated-dropdown-panel');
  panel.hidden=false;panel.inert=true;panel.id||='animated-nav-'+items.length;
  trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');
  const entry={item,trigger,panel};items.push(entry);
  // Replace the regional menu's desktop property handlers, retaining mobile ones.
  item.onpointerenter=null;item.onpointerleave=null;item.onfocusout=null;item.onkeydown=null;
  trigger.onkeydown=null;
  if(trigger.tagName==='BUTTON')trigger.onclick=()=>{
    if(active===entry&&entry.pinned)close();
    else {open(entry);entry.pinned=true;}
  };
  item.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open(entry)});
  item.addEventListener('pointerleave',()=>{closeTimer=setTimeout(()=>{if(active===entry&&!entry.pinned&&!item.contains(document.activeElement))close()},180)});
  item.addEventListener('focusout',e=>{if(!item.contains(e.relatedTarget))close()});
  item.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();trigger.focus()}
   if(e.key==='ArrowDown'&&e.target===trigger){e.preventDefault();open(entry);Promise.resolve(entry.animation?.finished).catch(()=>{}).then(()=>{if(active===entry)panel.querySelector('a')?.focus()})}
  });
  panel.querySelectorAll('a').forEach((link,i)=>link.style.setProperty('--nav-order',Math.min(i,5)));
 });
}
document.addEventListener('pointerdown',e=>{if(active&&!active.item.contains(e.target))close()});
document.addEventListener('click',e=>{if(active&&e.target.closest('a[href]'))close()});
window.addEventListener('resize',close);window.addEventListener('brand:visit',()=>{close();mount()});
desktop.addEventListener('change',close);
mount();
