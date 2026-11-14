// johuniq's supplied Liquid Metal Button, adapted to native links.
// Paper Shaders 0.0.82 is vendored with its Apache-2.0 LICENSE and NOTICE.
import {ShaderMount} from './vendor/paper-shaders/shader-mount.js';
import {liquidMetalFragmentShader} from './vendor/paper-shaders/shaders/liquid-metal.js';
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/liquid-metal-button.css',import.meta.url);document.head.append(sheet);
const motion=matchMedia('(prefers-reduced-motion: reduce)'), states=new Map();
function stop(state){state.shader?.dispose();state.shader=null;state.surface.replaceChildren();}
function speed(state){state.shader?.setSpeed(motion.matches||document.hidden||window.frameElement?.inert?0:state.burst?2.4:state.hover?1:.6);}
const visibility=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const state=states.get(entry.target);if(!state)continue;
  if(!entry.isIntersecting){stop(state);continue;}
  if(!state.shader)try{
   state.shader=new ShaderMount(state.surface,liquidMetalFragmentShader,{
    u_repetition:4,u_softness:.5,u_shiftRed:.3,u_shiftBlue:.3,u_distortion:0,u_contour:0,u_angle:45,u_scale:8,u_shape:1,u_offsetX:.1,u_offsetY:-.1,
    u_colorBack:[1,1,1,1],u_colorTint:[.47,.17,.21,.12],u_isImage:false,
    u_originX:.5,u_originY:.5,u_worldWidth:0,u_worldHeight:0,u_fit:0,u_rotation:0,
   },undefined,0,0,1.5,180000);speed(state);
  }catch{state.surface.replaceChildren();}
 }
});
function prune(){for(const [el,state] of states)if(!el.isConnected){stop(state);clearTimeout(state.timer);visibility.unobserve(el);states.delete(el);}}
function sync(){prune();for(const state of states.values())speed(state);}
// Filters replace cards without a page visit; release their GPU resources too.
new MutationObserver(records=>{if(records.some(r=>r.removedNodes.length))prune();}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('visibilitychange',sync);window.addEventListener('brand:visibility',sync);window.addEventListener('brand:visit',sync);motion.addEventListener('change',sync);
export function mountLiquidMetal(el){
 if(el.classList.contains('liquid-metal-link'))return;
 const text=el.textContent.trim()||el.getAttribute('aria-label');
 el.classList.remove('glass-button-wrap','liquid-reference-link');el.classList.add('liquid-metal-link');
 const surface=document.createElement('span');surface.className='metal-shader';surface.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.className='metal-label';label.textContent=text;
 el.replaceChildren(surface,label);
 const state={surface,shader:null,hover:false,burst:false,timer:0};states.set(el,state);visibility.observe(el);
 for(const type of ['pointerenter','focus'])el.addEventListener(type,()=>{state.hover=true;speed(state);});
 for(const type of ['pointerleave','blur'])el.addEventListener(type,()=>{state.hover=false;speed(state);});
 el.addEventListener('click',event=>{
  if(motion.matches)return;
  state.burst=true;speed(state);clearTimeout(state.timer);state.timer=setTimeout(()=>{state.burst=false;speed(state);},300);
  const rect=el.getBoundingClientRect(),ripple=document.createElement('span');ripple.className='metal-ripple';ripple.setAttribute('aria-hidden','true');
  ripple.style.left=(event.detail?event.clientX-rect.left:rect.width/2)+'px';ripple.style.top=(event.detail?event.clientY-rect.top:rect.height/2)+'px';el.append(ripple);
  ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
 });
}
