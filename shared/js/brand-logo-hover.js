// Logo-only diffusion inspired by the intro's liquid-glass reveal.
// Filtering SourceGraphic (without a plate, flood or outline) keeps the effect
// transparent over the live navbar and avoids a rectangular glass boundary.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const active=new Map();
const ns='http://www.w3.org/2000/svg';
let serial=0;
const ease=t=>t*t*(3-2*t);
function stopAll(){for(const stop of active.values())stop();}
function reveal(event){
 if(document.documentElement.dataset.site!=='ceosuite'||reduced.matches)return;
 if(event.type==='pointerover'&&event.pointerType!=='mouse')return;
 const link=event.target.closest('header .logo > a,header .site-logo');
 if(!link||link.contains(event.relatedTarget))return;
 const logo=link.querySelector('img:not(.transparent-logo)');
 if(!logo||active.has(logo))return;
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('width','0');svg.setAttribute('height','0');
 svg.style.cssText='position:absolute;pointer-events:none;overflow:visible';
 const filter=document.createElementNS(ns,'filter');
 const id='brand-logo-diffuse-'+(++serial);
 for(const [key,value] of Object.entries({id,x:'-60%',y:'-150%',width:'220%',height:'400%','color-interpolation-filters':'sRGB'}))filter.setAttribute(key,value);
 const noise=document.createElementNS(ns,'feTurbulence');
 for(const [key,value] of Object.entries({type:'fractalNoise',baseFrequency:'.018 .045',numOctaves:'2',seed:'8',result:'noise'}))noise.setAttribute(key,value);
 const distort=document.createElementNS(ns,'feDisplacementMap');
 for(const [key,value] of Object.entries({in:'SourceGraphic',in2:'noise',scale:'0',xChannelSelector:'R',yChannelSelector:'G'}))distort.setAttribute(key,value);
 const blur=document.createElementNS(ns,'feGaussianBlur');blur.setAttribute('stdDeviation','0');
 filter.append(noise,distort,blur);svg.append(filter);document.body.append(svg);
 const saved=['filter','opacity','transform','transform-origin'].map(key=>[key,logo.style.getPropertyValue(key),logo.style.getPropertyPriority(key)]);
 logo.style.filter=`url("#${id}")`;logo.style.transformOrigin='50% 50%';
 let frame=0;
 const stop=()=>{
  cancelAnimationFrame(frame);svg.remove();
  for(const [key,value,priority] of saved)if(value)logo.style.setProperty(key,value,priority);else logo.style.removeProperty(key);
  active.delete(logo);
 };
 active.set(logo,stop);
 const start=performance.now();
 function tick(now){
  const t=now-start;
  if(t>=1400||!logo.isConnected){stop();return;}
  // 360 ms disperse, 180 ms pause, 860 ms gently refocus. Never loops on hover.
  const amount=t<360?ease(t/360):t<540?1:1-ease((t-540)/860);
  distort.setAttribute('scale',String(amount*24));blur.setAttribute('stdDeviation',String(amount*4.5));
  logo.style.opacity=String(1-amount*.82);logo.style.transform=`scale(${1+amount*.045})`;
  frame=requestAnimationFrame(tick);
 }
 tick(start);
}
document.addEventListener('pointerover',reveal);
document.addEventListener('focusin',reveal);
window.addEventListener('brand:visit',stopAll);
window.addEventListener('pagehide',stopAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});
reduced.addEventListener('change',()=>{if(reduced.matches)stopAll();});
