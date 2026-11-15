/* Letter-by-letter hover wave inspired by Kokonut UI's Wave Text preview:
   https://21st.dev/@kokonutd/components/wave-text
   Animate the original SVG artwork; no font substitution or React dependency. */
export async function mountLogoWave(link) {
  const image=link?.querySelector('img');
  if(!image)return;
  try {
    const response=await fetch(image.src);
    if(!response.ok)return;
    const source=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
    const svg=source.documentElement;
    if(svg.localName!=='svg'||!image.isConnected)return;
    svg.classList.add('ww-logo-wave');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    link.setAttribute('aria-label',image.alt);
    image.replaceWith(svg);
    const letters=[...svg.querySelectorAll('path')].map(path=>({path,box:path.getBBox()}))
      .filter(({box})=>box.y<55&&box.height>10)
      .sort((a,b)=>Math.floor(a.box.y/30)-Math.floor(b.box.y/30)||a.box.x-b.box.x);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let animations=[];
    function stop(){animations.forEach(animation=>animation.cancel());animations=[];}
    function wave(active=true){
      const starts=letters.map(({path})=>getComputedStyle(path).transform);
      stop();
      if(motion.matches)return;
      animations=letters.map(({path},index)=>path.animate([
        {transform:starts[index]},
        {transform:active?'translateY(-5px) scale(1.17)':'translateY(1px) scale(.99)',offset:.6},
        {transform:active?'translateY(-4px) scale(1.12)':'translateY(0) scale(1)'}
      ],{duration:400,delay:index*40,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'}));
    }
    link.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')wave();});
    link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))wave();});
    link.addEventListener('pointerleave',()=>wave(false));
    link.addEventListener('blur',()=>wave(false));
    motion.addEventListener('change',stop);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  }catch(_){/* Keep the original image when the optional enhancement cannot load. */}
}
