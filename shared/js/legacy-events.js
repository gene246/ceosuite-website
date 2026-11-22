/* Progressive enhancements replacing recovered inline handlers. Works after partial visits. */
document.addEventListener('change',event=>{
  if(event.target.matches('[data-submit-on-change]'))event.target.form?.requestSubmit();
});
document.addEventListener('click',event=>{
  const positions=event.target.closest('.open-position-btn');
  if(positions){
    const list=document.querySelector('.ceo-open-position');
    if(list){event.preventDefault();window.scrollTo({top:Math.max(0,list.getBoundingClientRect().top+scrollY-90),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
    return;
  }
  const link=event.target.closest('[data-career-back]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  try{
    const from=new URL(document.referrer);
    if(history.length>1&&from.origin===location.origin&&from.href!==location.href){event.preventDefault();history.back();}
  }catch{/* A direct visit uses the normal careers link. */}
});
