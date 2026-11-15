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
  main.querySelectorAll('.ceo-blogs_list form [x-data]').forEach(control=>{
    const button=control.querySelector('button'), panel=control.querySelector('[x-show]');
    if(!button||!panel)return;
    const close=()=>{panel.style.display='none';button.setAttribute('aria-expanded','false');};
    close();
    button.addEventListener('click',()=>{
      const open=button.getAttribute('aria-expanded')!=='true';
      panel.style.display=open?'block':'none';
      button.setAttribute('aria-expanded',String(open));
    },options);
    document.addEventListener('click',e=>{if(!control.contains(e.target))close();},options);
    control.addEventListener('keydown',e=>{if(e.key==='Escape'){close();button.focus();}},options);
  });
  // Native details need to remain open until their closing slide finishes.
  main.querySelectorAll('.ww-faqs details').forEach(detail=>{
    const summary=detail.querySelector('summary');
    let desired=detail.open, slide;
    function settleDetail(){
      slide?.cancel();slide=null;
      detail.open=desired;
      detail.style.removeProperty('height');
      detail.style.removeProperty('overflow');
    }
    summary.addEventListener('click',event=>{
      event.preventDefault();
      const from=detail.getBoundingClientRect().height;
      desired=!desired;
      slide?.cancel();
      detail.open=true;
      detail.style.removeProperty('height');
      const to=desired?detail.getBoundingClientRect().height:summary.getBoundingClientRect().height+
        parseFloat(getComputedStyle(detail).borderBottomWidth);
      summary.setAttribute('aria-expanded',String(desired));
      if(reduced.matches){settleDetail();return;}
      detail.style.overflow='hidden';
      const animation=detail.animate([{height:from+'px'},{height:to+'px'}],{
        duration:420,easing:'cubic-bezier(.22,1,.36,1)'
      });
      slide=animation;animations.add(animation);
      animation.finished.then(()=>{if(slide===animation)settleDetail();}).catch(()=>{}).finally(()=>animations.delete(animation));
    },options);
    reduced.addEventListener('change',settleDetail,options);
    window.addEventListener('resize',settleDetail,options);
  });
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
