// Presentation only; expansion remains owned by the existing controllers.
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/liquid-accordion.css',import.meta.url);document.head.append(sheet);
const mounted=new WeakSet();
function scan(){
 const groups=new Map();
 document.querySelectorAll('main [data-disclosure]:not(.js-compare-mobile),main .accordion').forEach(item=>{
  const root=item.parentElement,items=groups.get(root)||[];items.push(item);groups.set(root,items);
 });
 for(const [root,items] of groups){
  root.classList.add('plain-accordion');items.forEach(item=>item.classList.add('plain-disclosure'));
  if(mounted.has(root))continue;mounted.add(root);
  root.addEventListener('keydown',event=>{
   const buttons=[...root.querySelectorAll('.disclosure-button,button.faq-question,.accordion__trigger')],index=buttons.indexOf(event.target);
   if(index<0||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
   event.preventDefault();
   buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  });
 }
}
scan();window.addEventListener('brand:visit',()=>requestAnimationFrame(scan));
