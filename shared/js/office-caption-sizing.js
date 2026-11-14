// Equalize each office-photo group using its tallest actual caption. Names are
// never truncated; widths and font changes can increase the shared row height.
const groups=new Map();
const selector='.office-arc,.office-squeeze:not(.home-office-squeeze),.country-details';
let frame=0;
function measure(){
 frame=0;
 for(const [group,observer] of groups){
  if(!group.isConnected){observer.disconnect();groups.delete(group);continue;}
  const captions=[...group.querySelectorAll('.arc-caption,.squeeze-caption,.country-photo-caption')];
  captions.forEach(el=>{el.classList.add('uniform-office-caption');el.style.removeProperty('--office-caption-height');});
  const height=Math.ceil(Math.max(0,...captions.map(el=>el.offsetHeight)));
  if(height)captions.forEach(el=>el.style.setProperty('--office-caption-height',height+'px'));
 }
}
function schedule(){if(!frame)frame=requestAnimationFrame(measure);}
function mount(){
 document.querySelectorAll(selector).forEach(group=>{
  if(groups.has(group))return;
  let widths='';
  const observer=new ResizeObserver(()=>{
   const next=[...group.querySelectorAll('.arc-caption,.squeeze-caption,.country-photo-caption')].map(el=>el.clientWidth).join(',');
   if(next!==widths){widths=next;schedule();}
  });
  observer.observe(group);group.querySelectorAll('.arc-caption,.squeeze-caption,.country-photo-caption').forEach(el=>observer.observe(el));
  groups.set(group,observer);
 });schedule();
}
window.addEventListener('cards:decorated',mount);window.addEventListener('brand:visit',mount);
window.addEventListener('resize',schedule,{passive:true});document.fonts.ready.then(schedule);
document.addEventListener('load',e=>{if(e.target.tagName==='LINK')schedule();},true);
mount();
