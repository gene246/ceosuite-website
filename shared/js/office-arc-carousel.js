import {cities} from './office-globe-data.js';
import {countryGroups} from './location-directory.js';
const {reflectPhotoGlass} = document.documentElement.dataset.site === 'ceosuite'
  ? await import('./photo-glass.js') : {reflectPhotoGlass:()=>{}};
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/office-arc-carousel.css',import.meta.url);
// Mount only once the geometry and clipping rules are available.
await new Promise(resolve=>{sheet.onload=resolve;sheet.onerror=resolve;document.head.append(sheet);});
export function mountArcCarousel(source,base,initial,home,dense=false) {
 const section=document.createElement('section');section.className=dense?'office-arc office-arc-dense':'office-arc';section.setAttribute('aria-roledescription','carousel');section.setAttribute('aria-label','Office locations');
 const heading=source.querySelector('h4,h5')?.textContent.trim();
 section.innerHTML='<div class="arc-heading"><h2></h2><div class="arc-controls"><button type="button" aria-label="Previous office">←</button><span class="arc-count"></span><button type="button" aria-label="Next office">→</button></div></div><div class="arc-stage" tabindex="0" aria-label="Office photos. Drag horizontally or use arrow keys."></div><span class="sr-only" role="status"></span>';
 section.querySelector('h2').textContent=home?'':heading||'Find an Office Location';
 const stage=section.querySelector('.arc-stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let entries=initial,panels=[],position=0,target=0,velocity=0,frame=0,last=0,drag=null,resumeAt=performance.now()+4500,inView=false,disposed=false,moved=false;
 const counter=section.querySelector('.arc-count'),status=section.querySelector('[role=status]');let announced=-1;
 function geometry(){
  const width=stage.clientWidth;
  if(dense) return {step:Math.min(340,width*.72),cardWidth:Math.min(360,width*.78)};
  return {step:width*(width<700?.63:.26),cardWidth:width*(width<700?.76:.29)};
 }
 function fitViewport(){
  stage.style.width=document.documentElement.clientWidth+'px';
  stage.style.marginLeft=-section.getBoundingClientRect().left+'px';
  draw();
 }
 function draw(){
  const n=panels.length;if(!n){counter.textContent='00 / 00';return;}
  const {step,cardWidth}=geometry();
  const active=((Math.round(position)%n)+n)%n;
  panels.forEach((card,i)=>{
   let d=((i-position+n*20+n/2)%n+n)%n-n/2;if(n===1)d=0;
   // Fade to zero before the modulo seam, then reposition while invisible.
   // Position drives opacity directly so dragging and reversing stay in sync.
   const edge=Math.min(n/2,dense?3.8:2.65);
   const fadeEnd=Math.max(.5,edge-.06),fadeStart=Math.max(.25,fadeEnd-.65);
   const progress=Math.max(0,Math.min(1,(fadeEnd-Math.abs(d))/(fadeEnd-fadeStart)));
   const opacity=n===1?1:progress*progress*(3-2*progress);
   const visible=opacity>.001;
   // Keep photos and type at native scale; translate the arc on device pixels.
   const pixel=value=>Math.round(value*devicePixelRatio)/devicePixelRatio;
   const width=pixel(cardWidth),x=pixel(d*step-width/2),y=pixel(Math.min(160,d*d*(dense?5:30)));
   card.style.width=width+'px';card.style.transform=dense?`translateX(${x}px) translateZ(${-Math.abs(d)*100}px) rotateY(${-d*40}deg)`:`translate(${x}px,${y}px)`;
   card.style.zIndex=String(10-Math.round(Math.abs(d)*2));card.style.opacity=String(opacity);card.style.visibility=visible?'visible':'hidden';card.style.pointerEvents=opacity>.15?'':'none';
   card.classList.toggle('arc-active',i===active);
   const onScreen=opacity>.15&&Math.abs(d*step)<(stage.clientWidth+cardWidth)/2;
   card.querySelector('a').tabIndex=onScreen?0:-1;
   if(visible)reflectPhotoGlass(card.querySelector('.arc-caption'),d/3);
   card.querySelector('button').tabIndex=(dense?i===active:visible)?0:-1;
   card.querySelector('button').setAttribute('aria-pressed',String(i===active));
  });
  counter.textContent=String(active%entries.length+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');
 }
 function wake(){if(!frame&&!disposed)frame=requestAnimationFrame(tick)}
 function tick(now){frame=0;if(disposed)return;const dt=Math.min((now-(last||now))/1000,.04);last=now;
  if(!drag){
   if(reduced.matches){position=target;velocity=0}
   else {if(inView&&now>=resumeAt&&!window.frameElement?.inert&&!document.hidden&&panels.length>1){
     if(matchMedia('(max-width: 700px)').matches){target=Math.round(target)+1;resumeAt=now+4500}
     else target+=dt*.045;
    }
    const force=(target-position)*85-velocity*18;velocity+=force*dt;position+=velocity*dt;}
  }
  draw();if(inView&&!document.hidden&&!reduced.matches)wake();
 }
 function select(i,announce=true){if(entries.length<2)return;target=i;if(reduced.matches)position=i;wake();draw();if(announce){const j=((Math.round(i)%entries.length)+entries.length)%entries.length;if(j!==announced){status.textContent=entries[j].name+', '+entries[j].city;announced=j}}}
 function render(list){entries=list;position=target=velocity=0;panels=[];stage.replaceChildren();
  // Repeat whole sequences: the last office always leads back to the first.
  const visibleList=list;
  visibleList.forEach((place,i)=>{const card=document.createElement('article');card.className='arc-card';
   const image=new Image();image.src=place.src;image.alt='';image.loading='lazy';image.draggable=false;
   const button=document.createElement('button');button.type='button';button.className='arc-select';button.setAttribute('aria-label','Show '+place.name);button.onclick=()=>{if(!moved)select(position+((i-position+panels.length*20+panels.length/2)%panels.length+panels.length)%panels.length-panels.length/2)};
   const caption=document.createElement('div');caption.className='arc-caption';const city=document.createElement('span');city.textContent=place.city;const title=document.createElement('h3');title.textContent=place.name;
   const a=document.createElement('a');a.href=new URL(place.office?.href||'#',base);a.textContent='View Office ↗';a.setAttribute('aria-label','View office at '+place.name);a.setAttribute('data-ceo-button','');
   caption.append(city,title,a);card.append(image,button,caption);stage.append(card);panels.push(card);
  });
  section.querySelectorAll('.arc-controls button').forEach(b=>b.disabled=list.length<2);draw();wake();
 }
 const [prev,next]=section.querySelectorAll('.arc-controls button');prev.onclick=()=>select(Math.round(target)-1);next.onclick=()=>select(Math.round(target)+1);
 for(const type of ['pointerenter','pointerdown','pointerup','pointercancel','focusin','keydown','wheel','click']) section.addEventListener(type,()=>{resumeAt=performance.now()+4500},{passive:true});
 stage.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();select(e.key==='Home'?0:e.key==='End'?entries.length-1:Math.round(target)+(e.key==='ArrowRight'?1:-1))};
 stage.onpointerdown=e=>{if(e.button!==0||e.target.closest('a'))return;moved=false;drag={x:e.clientX,y:e.clientY,start:position,lastX:e.clientX,lastTime:performance.now(),speed:0,id:e.pointerId};velocity=0};
 stage.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;return}if(!moved&&Math.abs(dx)>8){moved=true;stage.setPointerCapture(e.pointerId)}if(!moved)return;
  const {step}=geometry(),now=performance.now();drag.speed=-(e.clientX-drag.lastX)/step/Math.max(.008,(now-drag.lastTime)/1000);drag.lastX=e.clientX;drag.lastTime=now;position=target=drag.start-dx/step;draw();};
 function release(e){if(!drag)return;const speed=drag.speed;drag=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);if(moved){velocity=Math.max(-5,Math.min(5,speed));select(Math.round(position+velocity*.15));}wake()}
 stage.onpointerup=release;stage.onpointercancel=e=>{drag=null;select(Math.round(position));};
 stage.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
 stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)&&!e.shiftKey)return;e.preventDefault();target+=(e.deltaX||e.deltaY)/400;wake()},{passive:false});
 const picker=home?.querySelector('.custom-dropdown');
 if(picker){
  const options=picker.querySelector('ul');
  if(options){
   options.replaceChildren();
   const all=document.createElement('li');all.dataset.value='all';all.textContent='All Locations';options.append(all);
   for(const group of countryGroups()){
    const label=document.createElement('li');label.className='office-country-label';label.textContent=group.country;label.setAttribute('role','presentation');options.append(label);
    for(const state of group.states){const li=document.createElement('li');li.dataset.value=state.name;li.className='office-state-option';li.textContent=state.displayName||state.name;options.append(li);}
   }
  }
  picker.querySelector('.selected-text').textContent='All Locations';
  picker.addEventListener('click',e=>{const option=e.target.closest('li[data-value]');if(!option)return;e.preventDefault();e.stopImmediatePropagation();const key=option.dataset.value;
   picker.querySelector('.selected-text').textContent=option.textContent;picker.querySelector('input').value=key;picker.classList.remove('active');
   const list=key==='all'?initial:cities.filter(c=>c.name===key).flatMap(c=>c.offices.map(o=>({name:o.name,city:c.name,office:o,src:new URL(o.cover||o.image,base).href})));
   render(list);
  },true);
 }
 if(dense&&source.parentElement?.matches('main')){section.classList.add('service-chapter');section.dataset.chapterTone='stone'}
 source.querySelector('.swiper')?.swiper?.destroy();source.replaceWith(section);render(initial);
 if(dense)window.dispatchEvent(new Event('service:design-ready'));
 const observer=new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(inView){last=0;resumeAt=performance.now()+4500;wake()}});observer.observe(section);
 const resize=new ResizeObserver(fitViewport);resize.observe(document.documentElement);resize.observe(section);fitViewport();
 function visibility(){last=0;if(!document.hidden)wake()}
 document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',visibility);
 function cleanup(){if(section.isConnected)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',visibility);window.removeEventListener('brand:visit',cleanup)}
 window.addEventListener('brand:visit',cleanup);
}
