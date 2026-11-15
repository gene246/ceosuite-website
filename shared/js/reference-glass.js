import {mountLiquidReference} from './liquid-reference-button.js';
import {mountLiquidMetal} from './liquid-metal-button.js';
import {moveNavGlass} from './nav-glass-flow.js';
// Existing navigation uses its original glass treatment; photo links use Uiverse.
const sheet = document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/reference-glass.css',import.meta.url).href;
document.head.append(sheet);
const navSelector='header.workspace-header :is(.nav-menu,.primary-menu > .menu) > li > :is(a,button)';
const selector=`${navSelector},.ceo-service-enquiry-list a,.service-hero-explore,.ceo-choose-perfect-meeting-plan a,.office-tour-controls>a,[data-brand-glass],[data-flow-glass],.flow-next .flow-button,.home-office-squeeze .squeeze-nav button,.oc-names a,.ceo-location-detail-available-services .grid a[href],.ceo-location-detail-available-services .grid button.book-a-tour-button,.workspace-learn,.stagger-controls button,.orbit-controls button,.country-stack-controls button,.faq-question > .disclosure-button,button.faq-question,.squeeze-caption a`;
const opticalButtons=new Set();
const buttonVisibility=new IntersectionObserver(entries=>{
  for(const entry of entries){entry.target.toggleAttribute('data-optics-visible',entry.isIntersecting);entry.target.querySelector('.liquid-reference-host')?.toggleAttribute('data-paused',!entry.isIntersecting||document.hidden)}
});
function syncButtonMotion() {
  document.documentElement.toggleAttribute('data-optics-paused',document.hidden||Boolean(window.frameElement?.inert));
  for(const el of opticalButtons) {
    if(!el.isConnected){buttonVisibility.unobserve(el);opticalButtons.delete(el);continue}
    el.querySelector('.liquid-reference-host')?.toggleAttribute('data-paused',document.hidden||Boolean(window.frameElement?.inert)||!el.hasAttribute('data-optics-visible'));
  }
}
document.addEventListener('visibilitychange',syncButtonMotion);
window.addEventListener('brand:visibility',syncButtonMotion);
window.addEventListener('brand:visit',syncButtonMotion);
syncButtonMotion();
function enhance(el) {
  // Directory controls stay lightweight and readable beside the map.
  if(el.closest('.ceo-location-list')) return;
  if (/^View Office\b/i.test(el.textContent.trim()) && !el.matches('.squeeze-strip')) {mountLiquidMetal(el);return;}
  // Photo hit areas belong to carousel geometry, not the CTA button skin.
  if(el.matches('.brand-menu-toggle,.squeeze-strip,.disclosure-button,.faq-question,.accordion__trigger,.listing-photo-controls button') || el.classList.contains('liquid-reference-link')) return;
  if(!el.matches('.workspace-learn,[data-brand-glass],.ceo-service-enquiry-list a,.ceo-choose-perfect-meeting-plan a,.service-hero-explore') && el.closest('.liquid-card,.service-glass-card,.workspace-card-details,.arc-caption,.squeeze-caption,.country-photo-caption')) {
    el.classList.remove('glass-button-wrap');
    mountLiquidReference(el);opticalButtons.add(el);buttonVisibility.observe(el);return;
  }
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
    if(selected)requestAnimationFrame(()=>moveNavGlass(el));
  });
}
function mountCardButtons() {
  document.querySelectorAll('main :is(.liquid-card,.service-glass-card,.workspace-card-details,.arc-caption,.squeeze-caption,.country-photo-caption) :is(a[href],button)').forEach(el=>{
    // Preserve whole-card links, imagery, disclosure content and icon-only controls.
    if(el.matches('.squeeze-strip') || el.querySelector('img,h1,h2,h3,h4,h5,h6,input') || !el.textContent.trim()) return;
    enhance(el);
  });
}
window.addEventListener('cards:decorated',mountCardButtons);
function officeLinks(root) {
  const links=[...(root.matches?.('a,button')?[root]:[]),...root.querySelectorAll('a,button')];
  links.filter(el=>/^View Office\b/i.test(el.textContent.trim())&&!el.matches('.squeeze-strip')&&!el.closest('.ceo-location-list')).forEach(mountLiquidMetal);
}
function mount() {document.querySelectorAll(selector).forEach(enhance);mountCardButtons();officeLinks(document);current()}
const observer=new MutationObserver(records=>{
  if(records.some(record=>record.removedNodes.length))syncButtonMotion();
  for(const record of records) for(const node of record.addedNodes) {
    if(node.nodeType!==1||node.matches('.glass-button,.glass-button-shadow,.glass-button-text')) continue;
    officeLinks(node);
    if(node.matches(selector)) enhance(node);
    node.querySelectorAll(selector).forEach(enhance);
  }
});
observer.observe(document.body,{childList:true,subtree:true});
mount();window.addEventListener('brand:visit',mount);window.addEventListener('popstate',current);

import './dropdown-navigation.js';
