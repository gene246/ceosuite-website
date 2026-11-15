/* Work Wise content reveals and decorative ribbon motion.
   The circular inversion is exclusively owned by entry.js on load/refresh. */
let dispose;
export function mountMotion() {
  dispose?.();
  const main=document.querySelector('main');
  if(!main)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController(), options={signal:events.signal};
  let frame=0;
  const ribbon=main.querySelector('.ww-ribbon-track');
  const animations=new Set();
  // Keep content present and readable without JavaScript. Animate only when
  // its own block enters view, including cards below the first screenful.
  const selector='.ww-section-heading,.ww-good-intro,.ww-benefits > div,.ww-location-meta,.ww-community-copy,.ww-faq-intro,.ww-directory-heading,.ww-directory-card';
  const reveal=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      reveal.unobserve(entry.target);
      if(reduced.matches)return;
      const nodes=entry.target.matches('.ww-directory-card')?[entry.target]:[...entry.target.children];
      nodes.forEach((node,index)=>{
        const animation=node.animate([
          {opacity:0,transform:'translateY(40px)'},
          {opacity:1,transform:'translateY(0)'}
        ],{duration:850,delay:index*100,easing:'cubic-bezier(.16,.9,.18,1)',fill:'backwards'});
        animations.add(animation);
        animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));
      });
    });
  },{threshold:.15});
  main.querySelectorAll(selector).forEach(node=>reveal.observe(node));
  function paint(){
    frame=0;
    if(reduced.matches||document.hidden)return;
    if(ribbon){
      const rect=ribbon.parentElement.getBoundingClientRect();
      if(rect.bottom>0&&rect.top<innerHeight)ribbon.style.setProperty('--ribbon-shift',Math.max(-50,Math.min(50,(innerHeight/2-rect.top)*.12))+'px');
    }
  }
  function queue(){if(!frame&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(paint);}
  function settle(){
    if(reduced.matches){
      animations.forEach(animation=>animation.cancel());
      cancelAnimationFrame(frame);frame=0;
      ribbon?.style.removeProperty('--ribbon-shift');
    }else queue();
  }
  window.addEventListener('scroll',queue,{...options,passive:true});
  window.addEventListener('resize',queue,options);
  window.addEventListener('brand:visibility',settle,options);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}else queue();
  },options);
  main.addEventListener('focusin',event=>{
    animations.forEach(animation=>{if(animation.effect.target.contains(event.target))animation.finish();});
  },options);
  reduced.addEventListener('change',settle,options);
  settle();queue();
  dispose=()=>{
    events.abort();cancelAnimationFrame(frame);
    reveal.disconnect();
    animations.forEach(animation=>animation.cancel());
  };
}
