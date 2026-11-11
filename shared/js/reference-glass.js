// Apply the client's supplied Jahed glass-button layers to existing hit targets.
const sheet = document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/reference-glass.css',import.meta.url).href;
document.head.append(sheet);
const navSelector='header.workspace-header :is(.nav-menu,.primary-menu > .menu) > li > :is(a,button)';
const selector=`${navSelector},[data-flow-glass],.ceo-location-detail-available-services .grid a[href],.ceo-location-detail-available-services .grid button.book-a-tour-button,.workspace-learn,.stagger-controls button,.orbit-controls button,.country-stack-controls button,.faq-question > .disclosure-button,button.faq-question,.squeeze-caption a`;
function enhance(el) {
  if(el.classList.contains('glass-button-wrap')) return;
  const style=getComputedStyle(el);
  el.style.setProperty('--glass-padding',style.padding);
  const surface=document.createElement('span');surface.className='glass-button';
  const label=document.createElement('span');label.className='glass-button-text';
  label.append(...el.childNodes);surface.append(label);
  const shadow=document.createElement('span');shadow.className='glass-button-shadow';shadow.setAttribute('aria-hidden','true');
  el.append(surface,shadow);el.classList.add('glass-button-wrap');
}
function current() {
  const normalize=url=>new URL(url,location.href).pathname.replace(/(?:index|home)\.html$/,'').replace(/\/$/,'');
  const path=normalize(location.href);
  document.querySelectorAll(navSelector).forEach(el=>{
    const links=[...(el.matches('a')?[el]:[]),...el.parentElement.querySelectorAll('a[href]')];
    let selected=links.some(a=>a.getAttribute('href')&&!a.getAttribute('href').startsWith('#')&&normalize(a.href)===path);
    // Office detail routes belong to the Locations tab rather than a removed city submenu.
    if(/\/location\//.test(path)&&el.textContent.trim()==='Locations') selected=true;
    el.toggleAttribute('data-glass-current',selected);
  });
}
function mount() {document.querySelectorAll(selector).forEach(enhance);current()}
const observer=new MutationObserver(records=>{
  for(const record of records) for(const node of record.addedNodes) {
    if(node.nodeType!==1||node.matches('.glass-button,.glass-button-shadow,.glass-button-text')) continue;
    if(node.matches(selector)) enhance(node);
    node.querySelectorAll(selector).forEach(enhance);
  }
});
observer.observe(document.body,{childList:true,subtree:true});
mount();window.addEventListener('brand:visit',mount);window.addEventListener('popstate',current);

import './dropdown-navigation.js';
