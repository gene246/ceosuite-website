/* Start the existing entrance at body parse, without waiting for theme setup. */
(()=>{
const root=document.documentElement,site=root.dataset.site;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const scriptUrl=document.currentScript.src;
const base=new URL('../../'+site+'/',scriptUrl);
  function openWorkspaceIntro() {
    if (site === 'workwise') return; // Work Wise owns its circle-inversion entrance.
    if (window !== window.top || reducedMotion.matches || root.dataset.page === '404') return;
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation?.type === 'back_forward' || navigation?.type === 'prerender') return;
    if (navigation?.type !== 'reload' && document.referrer) {
      const from = new URL(document.referrer);
      const internal = from.origin === location.origin && (/^\/(?:workwise\/)?[a-z]{2,3}(?:-[a-z]{2,4}){1,2}\//i.test(from.pathname) || ['ceosuite','workwise'].some(brand => from.pathname.startsWith(new URL('../'+brand+'/',base).pathname)));
      if (internal) return;
    }
    const intro = document.createElement('div');
    intro.className = 'workspace-intro glass-intro';
    const scene = document.createElement('div');
    scene.className = 'glass-intro-scene';
    scene.setAttribute('aria-hidden','true');
    scene.innerHTML = '<div class="glass-intro-grid"></div><div class="glass-intro-pane pane-left"></div><div class="glass-intro-pane pane-right"></div><div class="glass-intro-drop"></div><div class="glass-intro-ripple"></div><div class="glass-intro-brand"><div class="glass-intro-wordmark"></div><p>Exceptional Spaces. Endless Possibilities.</p></div>';
    const logo = {src:new URL('../site-assets/prelive.ceosuite.com/wp-content/uploads/2026/10/Group-11.svg',scriptUrl).href};
    const wordmark = scene.querySelector('.glass-intro-wordmark');
    let mark;
    if (logo) {
      mark = new Image();mark.alt = '';mark.src = logo.src;
      wordmark.append(mark);
      mark.onerror = ()=>{wordmark.textContent=site==='workwise'?'Work Wise':'CEO SUITE'};
    } else wordmark.textContent=site==='workwise'?'Work Wise':'CEO SUITE';
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Skip Intro';
    intro.append(scene,skip);
    intro.classList.add('intro-ready');
    document.body.prepend(intro);
    const events = new AbortController();
    function dismiss() {
      clearTimeout(deadline);
      events.abort();
      intro.remove();
      window.dispatchEvent(new Event('workspace:intro-end'));
    }
    let deadline = setTimeout(dismiss,3300);
    const entranceStarted=performance.now();
    const shaderEvents = new AbortController();
    events.signal.addEventListener('abort',()=>shaderEvents.abort(),{once:true});
    const shaderDeadline=setTimeout(()=>shaderEvents.abort(),200);
    // Decode first so the logo is fully present before the final zoom begins.
    Promise.race([mark?.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,800))]).then(async ()=>{
      if (!intro.isConnected) return;
      if(mark?.complete && mark.naturalWidth) {
        try {
          const {createLogoReveal}=await import(new URL('liquid-logo-reveal.js',scriptUrl));
          if(shaderEvents.signal.aborted)return;
          const ready=await createLogoReveal(scene,mark.src,shaderEvents.signal);
          if(ready&&performance.now()-entranceStarted<200)intro.classList.add('shader-intro');
          else shaderEvents.abort();
        } catch (_) { /* The existing CSS reveal is the no-WebGL fallback. */ }
      }
      clearTimeout(shaderDeadline);
      if(!intro.isConnected)return;
      if(intro.classList.contains('shader-intro')){
        clearTimeout(deadline);
        deadline=setTimeout(dismiss,3500);
      }
    });
    const options = {capture:true,passive:true,signal:events.signal};
    for (const type of ['wheel','pagehide','brand:visit']) {
      window.addEventListener(type,dismiss,options);
    }
    window.addEventListener('pointerdown',event=>{ if (event.target !== skip) dismiss(); },options);
    window.addEventListener('keydown',event=>{
      if (event.target !== skip || !['Enter',' '].includes(event.key)) dismiss();
    },options);
    skip.addEventListener('click',dismiss,options);
    reducedMotion.addEventListener('change',dismiss,options);
  }

  openWorkspaceIntro();

})();
