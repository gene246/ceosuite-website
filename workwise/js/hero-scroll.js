/* Work Wise home only. Native scrolling stays in control in both directions. */
let dispose;
export function mountHeroScroll() {
  dispose?.();
  const stage=document.querySelector('.ww-home .ww-hero-scroll');
  const hero=stage?.querySelector('.ww-hero-branded');
  if(!hero)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController(),options={signal:events.signal};
  let frame=0,visible=true;
  function paint(){
    frame=0;
    if(!hero.isConnected){dispose?.();return;}
    if(reduced.matches){hero.style.removeProperty('transform');hero.style.removeProperty('border-radius');return;}
    const header=document.querySelector('.ww-header')?.getBoundingClientRect().height||0;
    stage.style.setProperty('--hero-header',`${header}px`);
    // A tall translated hero must scroll fully into view before it can stick.
    const stickyTop=Math.min(header,innerHeight-hero.offsetHeight);
    stage.style.setProperty('--hero-top',`${stickyTop}px`);
    const distance=Math.max(1,stage.offsetHeight-hero.offsetHeight);
    const progress=Math.min(1,Math.max(0,(stickyTop-stage.getBoundingClientRect().top)/distance));
    const small=innerWidth<=850;
    hero.style.transform=`perspective(1600px) scale(${1-progress*(small?.035:.08)}) rotateX(${progress*(small?2:5)}deg) rotateZ(${-progress*(small?.7:2)}deg)`;
    hero.style.borderRadius=`${progress*(small?16:28)}px`;
  }
  function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint);}
  function syncWaves(){stage.toggleAttribute('data-waves-running',visible&&!document.hidden&&!reduced.matches);}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncWaves();if(visible)schedule();});observer.observe(stage);
  const sizes=new ResizeObserver(schedule);sizes.observe(hero);
  const header=document.querySelector('.ww-header');if(header)sizes.observe(header);
  window.addEventListener('scroll',schedule,{...options,passive:true});
  window.addEventListener('resize',schedule,options);
  document.addEventListener('visibilitychange',()=>{syncWaves();schedule();},options);
  reduced.addEventListener('change',()=>{syncWaves();paint();schedule();},options);
  dispose=()=>{events.abort();observer.disconnect();sizes.disconnect();cancelAnimationFrame(frame);stage.removeAttribute('data-waves-running');};
  paint();
}
