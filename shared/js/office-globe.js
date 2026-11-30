import {directory,countryGroups,stateUrl} from './location-directory.js';
import {mountPricingStars} from './pricing-stars.js';
import {sphereRenderer} from './atlas-sphere.js';
import {mountStateMap} from './atlas-state-map.js';
import {mapPopupPosition} from './map-popup-position.js';
import {projectAtlasPoint,atlasPinVisible,fitAtlasSweep,atlasSweepYaw} from './atlas-motion.js';

const rad=Math.PI/180;
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};

export function mountGlobe(after,brand,base,options={}) {
  const wise=brand==='workwise';
  const offices=directory.filter(o=>(!wise||o.href.includes('/workwise/'))&&(!options.cityNames||options.cityNames.includes(o.city)));
  const places=countryGroups(offices).flatMap(g=>g.states.map(state=>({...state,lat:state.offices[0].stateLat,lon:state.offices[0].stateLon,country:g.country,browseHref:wise?new URL('../../workwise/locations.html',import.meta.url).href:stateUrl(state.name,state.offices[0].market)})));
  const section=document.createElement('section');section.className='office-atlas';section.setAttribute('aria-label','Office Locations');
  section.innerHTML='<div class="atlas-top"><div class="atlas-copy"><h2></h2><div class="atlas-field-label">Choose A Country</div><details class="atlas-filter"><summary aria-label="Choose A Country"><span class="atlas-value">Country</span></summary><div class="atlas-choices"></div></details></div><div class="atlas-stage"><div class="atlas-map"><canvas aria-hidden="true"></canvas></div><div class="atlas-plan"></div><button class="atlas-back" type="button">← Back To Globe</button></div></div>';
  after.after(section);
  section.querySelector('h2').textContent=options.title||(wise?'Our Hong Kong Offices':'Our Offices Across Asia');
  const stage=section.querySelector('.atlas-stage'),map=section.querySelector('.atlas-map'),plan=section.querySelector('.atlas-plan'),filter=section.querySelector('.atlas-filter'),choices=section.querySelector('.atlas-choices'),back=section.querySelector('.atlas-back');
  const stars=el('canvas',stage,'','atlas-stars');stars.setAttribute('aria-hidden','true');stage.prepend(stars);
  const stopStars=mountPricingStars(stars),renderSphere=sphereRenderer(map.querySelector('canvas'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)'),events=new AbortController();
  let filterAnimation;
  function closeFilter(){
    if(!filter.open)return;
    filterAnimation?.cancel();
    if(motion.matches){filter.open=false;return;}
    filterAnimation=choices.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-10px)'}],{duration:180,easing:'ease-in',fill:'both'});
    filterAnimation.onfinish=()=>{filter.open=false;filterAnimation.cancel();};
  }
  filter.querySelector('summary').addEventListener('click',e=>{
    e.preventDefault();
    if(filter.open){closeFilter();return;}
    filterAnimation?.cancel();filter.open=true;
    if(!motion.matches)filterAnimation=choices.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
  },{signal:events.signal});
  // The opening and idle view is fitted to the pins (see fitHome); these are only fallbacks.
  let yaw=(wise?114:108)*rad,pitch=(wise?20:6)*rad,drag=null,suppressClick=false,inspected=null,frame=0,last=0,visible=false,carousel=0,sequence=0,removeMap,disposed=false;
  const pins=[],buttons=[];
  // Idle motion stays in the fitted view. Interactions return the globe to that view before resuming.
  let home={yaw,pitch,minYaw:yaw,maxYaw:yaw},idle=false,settle=null,swayClock=0,swaySpeed=1,interacted=false;
  let preview=null, touchPreview=null, pointerType='', cursor=-1, nextPreview=0;
  function clearPreview(){
    if(preview!==null)pins[preview].classList.remove('atlas-pin-preview');
    preview=null;
  }
  function cyclePreview(time){
    const bounds=mobile.matches?tooltipBounds():null;
    const canPreview=pin=>{
      if(pin.hidden)return false;
      if(!bounds)return true;
      const {top,bottom}=pin.getBoundingClientRect();
      return top>=bounds.top && bottom<=bounds.bottom;
    };
    if(preview!==null && (!canPreview(pins[preview]) || time>=nextPreview-650))clearPreview();
    if(time<nextPreview)return;
    for(let offset=1;offset<=pins.length;offset++){
      const i=(cursor+offset)%pins.length;
      if(!canPreview(pins[i]))continue;
      preview=cursor=i;
      nextPreview=time+3600;
      pins[i].classList.add('atlas-pin-preview');
      placeTooltip();
      break;
    }
  }
  const all=el('button',choices,'All States');all.type='button';all.onclick=overview;
  for(const group of countryGroups(offices)) {
    el('span',choices,group.country,'atlas-country-label');
    for(const state of group.states) {
      const i=places.findIndex(c=>c.name===state.name && c.country===group.country),button=el('button',choices,state.displayName||state.name);button.type='button';button.onclick=()=>explore(i);buttons[i]=button;
    }
  }
  for(const [i,state] of places.entries()) {
    const pin=el('button',map,'','atlas-pin');pin.type='button';pin.setAttribute('aria-label',(state.displayName||state.name)+' Offices');
    const tip=el('span',pin,'','atlas-tooltip'),photo=el('img',tip);photo.alt=state.offices[0].name+' Exterior';photo.src=state.offices[0].image;photo.loading='lazy';
    el('strong',tip,state.displayName||state.name);el('small',tip,state.offices.length+' '+(state.offices.length===1?'Office':'Offices'));el('b',tip,state.offices[0].name);
    pin.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(i);};pin.onpointerleave=e=>{if(e.pointerType==='mouse')inspect(null);};
    pin.onfocus=()=>{if(pin.matches(':focus-visible'))inspect(i);};
    pin.onblur=()=>{if(touchPreview!==i)inspect(null);};
    pin.onclick=e=>{
      if(suppressClick&&e.detail)return;
      if(e.detail && (e.pointerType||pointerType)==='touch' && touchPreview!==i){
        inspect(i,true);
        return;
      }
      explore(i);
    };
    pins.push(pin);
  }
  const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
  function fitHome() {
    const fitted=fitAtlasSweep(places,map.clientWidth,map.clientHeight);
    if(!fitted)return;
    home=fitted;
    if(!interacted){yaw=home.yaw;pitch=home.pitch;}
  }
  function tooltipBounds() {
    const {left,right,top,bottom}=section.getBoundingClientRect();
    const viewport=window.visualViewport;
    const viewTop=viewport?.offsetTop??0;
    return {
      left:Math.max(left,viewport?.offsetLeft??0)+8,
      right:Math.min(right,document.documentElement.clientWidth,(viewport?.offsetLeft??0)+(viewport?.width??innerWidth))-8,
      top:(mobile.matches?Math.max(top,viewTop):top)+8,
      bottom:(mobile.matches?Math.min(bottom,viewTop+(viewport?.height??innerHeight)):bottom)-8
    };
  }
  function placeTooltip() {
    const index=inspected??preview;
    if(index===null)return;
    const pin=pins[index],tip=pin.firstElementChild,point=pin.getBoundingClientRect(),bounds=tooltipBounds();
    const placement=mapPopupPosition({
      x:point.left+point.width/2,y:point.top+point.height/2,
      width:tip.offsetWidth,height:tip.offsetHeight,gap:18,
      bounds
    });
    // Keep the full callout readable when neither side of the phone pin has room.
    // When the visible slice of the section is shorter than the callout, fall back to the screen.
    const viewport=window.visualViewport,viewTop=(viewport?.offsetTop??0)+8,viewBottom=(viewport?.offsetTop??0)+(viewport?.height??innerHeight)-8;
    const fits=bounds.bottom-bounds.top>=tip.offsetHeight;
    const top=mobile.matches
      ? Math.max(fits?bounds.top:viewTop,Math.min(placement.top,(fits?bounds.bottom:viewBottom)-tip.offsetHeight))
      : placement.top;
    tip.dataset.side=placement.side;
    tip.style.setProperty('--popup-tip-x',placement.tipX+'px');
    tip.style.setProperty('--popup-tip-y',(placement.tipY+placement.top-top)+'px');
    pin.style.setProperty('--tip-offset',(placement.left-point.left-pin.clientLeft)+'px');
    pin.style.setProperty('--tip-top',(top-point.top-pin.clientTop)+'px');
  }
  function draw(keepPin=false) {
    if(disposed||!map.clientWidth)return;
    const size=map.clientWidth,height=map.clientHeight;
    const markerPositions=()=>places.map(place=>projectAtlasPoint(place.lon,place.lat,yaw,pitch));
    let positions=markerPositions();
    if(keepPin&&positions.length&&!positions.some(point=>atlasPinVisible(point,size,height))) {
      yaw=home.yaw;pitch=home.pitch;settle=null;swayClock=0;
      positions=markerPositions();
    }
    renderSphere(yaw,pitch);
    pins.forEach((pin,i)=>{
      const [u,v]=positions[i];pin.hidden=!atlasPinVisible(positions[i],size,height);pin.tabIndex=pin.hidden?-1:0;
      // Keep each marker anchored to its coordinates. Per-frame collision
      // displacement snapped neighbouring markers as the globe rotated.
      pin.style.left=u*100+'%';pin.style.top=v*size+'px';
    });
    map.dataset.yaw=yaw.toFixed(4);map.dataset.pitch=pitch.toFixed(4);placeTooltip();
  }
  function inspect(i,onTouch=false) {
    clearPreview();nextPreview=performance.now()+2500;
    clearInterval(carousel);carousel=0;
    if(section.dataset.phase||drag)i=null;
    if(touchPreview!==null)pins[touchPreview].classList.remove('atlas-touch-preview');
    touchPreview=onTouch?i:null;
    if(touchPreview!==null)pins[touchPreview].classList.add('atlas-touch-preview');
    inspected=i;pins.forEach((pin,j)=>pin.classList.toggle('inspected',i===j));
    if(i!==null) {
      const photos=[...new Map(places[i].offices.flatMap(o=>o.exteriorPhotos.map(src=>[src,{src,name:o.name}]))).values()],tip=pins[i].firstElementChild;
      let slide=0;
      function paint(){const photo=photos[slide];tip.querySelector('img').src=photo.src;tip.querySelector('img').alt=photo.name+' Exterior';tip.querySelector('b').textContent=photo.name;placeTooltip();}
      paint();
      if(photos.length>1&&!motion.matches)carousel=setInterval(()=>{if(document.hidden||!visible)return;slide=(slide+1)%photos.length;paint();},2400);
    }
    sync();
  }
  // Wait for the actual CSS zoom, including a reversal that starts mid-transition.
  async function zoomPhase(phase){
    section.dataset.phase=phase;
    getComputedStyle(map).transform;
    await Promise.allSettled(map.getAnimations().map(animation=>animation.finished));
  }

  function rotateTo(state,token){
    const startYaw=yaw,startPitch=pitch;
    const angle=state.lon*rad-startYaw;
    const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
    const tilt=state.lat*rad-startPitch;
    const duration=580+420*Math.min(1,Math.hypot(turn,tilt)/Math.PI);
    const start=performance.now();
    return new Promise(resolve=>{
      function move(now){
        if(disposed || token!==sequence){resolve();return;}
        const progress=motion.matches?1:Math.min(1,(now-start)/duration);
        const eased=progress*progress*(3-2*progress);
        yaw=startYaw+turn*eased;
        pitch=startPitch+tilt*eased;
        draw();
        if(progress<1)requestAnimationFrame(move);
        else resolve();
      }
      move(start);
    });
  }

  async function explore(i) {
    closeFilter();
    if(section.dataset.phase==='details' && buttons[i].getAttribute('aria-pressed')==='true')return;
    const state=places[i],token=++sequence;
    const current=()=>!disposed && token===sequence;
    const returning=Boolean(section.dataset.phase);
    section.querySelector('.atlas-value').textContent=state.displayName||state.name;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    all.setAttribute('aria-pressed','false');
    plan.setAttribute('aria-busy','true');
    plan.inert=true;
    const pullback=zoomPhase('turn');
    inspect(null);
    if(returning)await pullback;
    if(!current())return;
    removeMap?.();removeMap=null;plan.replaceChildren();
    await rotateTo(state,token);
    if(!current())return;
    try {
      // The detail uses the complete cached administrative extent and refits on resize.
      const [cleanup]=await Promise.all([mountStateMap(plan,state,current),zoomPhase('zoom')]);
      if(disposed||token!==sequence){cleanup?.();return;}
      removeMap=cleanup;section.dataset.phase='details';plan.inert=false;plan.removeAttribute('aria-busy');
      back.focus({preventScroll:true});
    } catch {
      if(disposed||token!==sequence)return;
      section.dataset.phase='details';plan.inert=false;plan.removeAttribute('aria-busy');plan.replaceChildren();
      el('p',plan,'The map could not be loaded.','atlas-map-status');
      const link=el('a',plan,'View '+(state.displayName||state.name)+' Offices');link.href=state.browseHref;
    }
  }
  function overview() {
    sequence++;removeMap?.();removeMap=null;plan.replaceChildren();plan.inert=true;plan.removeAttribute('aria-busy');delete section.dataset.phase;
    section.querySelector('.atlas-value').textContent='Country';all.setAttribute('aria-pressed','true');buttons.forEach(b=>b.setAttribute('aria-pressed','false'));closeFilter();
    inspect(null);draw();sync();
  }
  back.onclick=()=>{overview();filter.querySelector('summary').focus({preventScroll:true});};
  function active(){return !disposed&&!drag&&!section.dataset.phase&&visible&&!document.hidden&&!window.frameElement?.inert&&!motion.matches&&!filter.open&&inspected===null;}
  function tick(time){
    frame=0;
    if(!active()){idle=false;clearPreview();return;}
    // Glide every frame while re-aligning; the slow sweep is drawn at ~25 fps.
    if(settle||time-last>40){
      // Phones hold the pins still under an open callout, easing the sweep out and back in.
      const elapsed=Math.min(time-last,100),hold=mobile.matches&&preview!==null;
      swaySpeed=Math.max(0,Math.min(1,swaySpeed+(hold?-1:1)*elapsed/200));
      if(settle){
        const progress=Math.min(1,(time-settle.start)/settle.duration);
        const eased=progress<.5?4*progress**3:1-(-2*progress+2)**3/2;
        yaw=settle.yaw+wrap(home.yaw-settle.yaw)*eased;
        pitch=settle.pitch+(home.pitch-settle.pitch)*eased;
        if(progress>=1)settle=null;
      } else {
        swayClock+=elapsed*swaySpeed;
        yaw=atlasSweepYaw(home,swayClock);pitch=home.pitch;
      }
      draw(true);
      last=time;
      if(!settle)cyclePreview(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;
    if(!active()){idle=false;settle=null;clearPreview();return;}
    const now=performance.now();
    if(!idle){
      // Resume from wherever the interruption left the globe, back to the framed view.
      idle=true;swayClock=0;swaySpeed=1;clearPreview();
      const distance=Math.hypot(wrap(home.yaw-yaw),home.pitch-pitch);
      settle=distance>.001?{yaw,pitch,start:now,duration:600+900*Math.min(1,distance/(Math.PI/2))}:null;
      draw(true);
    }
    last=now;frame=requestAnimationFrame(tick);
  }
  map.addEventListener('pointerdown',e=>{
    if(section.dataset.phase||e.button!==0)return;
    pointerType=e.pointerType;
    suppressClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};sync();
  },{signal:events.signal});
  map.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<6)return;
    if(!drag.moved){drag.moved=true;interacted=true;map.setPointerCapture(e.pointerId);inspect(null);map.classList.add('is-dragging');}
    yaw=drag.yaw-dx/map.clientWidth*Math.PI*2;pitch=drag.pitch+dy/map.clientWidth*Math.PI*2;draw();
  },{signal:events.signal});
  function endDrag(e){if(!drag||e.pointerId!==drag.id)return;suppressClick=drag.moved;drag=null;map.classList.remove('is-dragging');if(map.hasPointerCapture(e.pointerId))map.releasePointerCapture(e.pointerId);sync();}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(type,endDrag,{signal:events.signal});
  document.addEventListener('pointerdown',e=>{
    if(!filter.contains(e.target))closeFilter();
    if(touchPreview!==null&&!e.target.closest('.atlas-pin'))inspect(null);
  },{signal:events.signal});
  section.addEventListener('keydown',e=>{if(e.key==='Escape'){closeFilter();if(section.dataset.phase)back.click();else inspect(null);}},{signal:events.signal});
  for(const [target,type] of [[motion,'change'],[document,'visibilitychange'],[window,'brand:visibility']])target.addEventListener(type,()=>{if(inspected!==null)inspect(inspected,touchPreview!==null);sync();},{signal:events.signal});
  filter.addEventListener('toggle',sync,{signal:events.signal});
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});viewport.observe(map);
  const resize=new ResizeObserver(()=>{fitHome();draw(idle&&!drag);});resize.observe(map);fitHome();overview();
  return ()=>{disposed=true;sequence++;filterAnimation?.cancel();events.abort();stopStars?.();removeMap?.();renderSphere.dispose?.();clearInterval(carousel);cancelAnimationFrame(frame);resize.disconnect();viewport.disconnect();section.remove();};
}

