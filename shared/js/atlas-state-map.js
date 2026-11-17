import {boundaries} from './atlas-boundaries.js';
import {stateUrl} from './location-directory.js';
import {loadBasemap} from './atlas-basemap.js';

let geography;
const loadGeography=()=>geography ||= fetch(new URL('../data/atlas-geography.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error('Map data unavailable');return r.json();}).catch(e=>{geography=null;throw e;});
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};

export async function mountStateMap(host,state,isCurrent=()=>true) {
  const [geodata,L]=await Promise.all([loadGeography(),loadBasemap().catch(()=>null)]);
  const data=geodata[state.name];
  if(!host.isConnected||!isCurrent())return ()=>{};
  host.replaceChildren();delete host.dataset.tilesReady;
  let basemap;
  if(L) {
    const tiles=el('div',host,'','atlas-tiles');
    basemap=L.map(tiles,{zoomControl:false,attributionControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,zoomSnap:0,zoomAnimation:false,fadeAnimation:false});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).on('load',()=>{if([...tiles.querySelectorAll('img.leaflet-tile')].some(img=>img.naturalWidth))host.dataset.tilesReady='true';}).addTo(basemap);
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-label',state.name+' Office Map');svg.setAttribute('role','img');host.append(svg);
  const layer=el('div',host,'','atlas-building-pins');
  const popup=el('div',host,'','atlas-building-popup');popup.hidden=true;popup.setAttribute('role','region');popup.setAttribute('aria-label','Office Details');
  const attribution=el('a',host,'© OpenStreetMap Contributors','atlas-attribution');attribution.href='https://www.openstreetmap.org/copyright';attribution.target='_blank';attribution.rel='noopener';
  const browse=el('a',host,'View All '+state.name+' Offices ↗','atlas-state-link');browse.href=state.browseHref||stateUrl(state.name);
  let current=null,lastShown=null,closeTimer,popupMotion;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pins=state.offices.map((office,i)=>{
    const pin=el('button',layer,String(i+1),'atlas-building-pin');pin.type='button';pin.setAttribute('aria-label',office.name);pin.setAttribute('aria-expanded','false');
    pin.onpointerenter=e=>{if(e.pointerType==='mouse')show(i);};pin.onpointerleave=queueClose;
    pin.onfocus=()=>show(i);pin.onclick=()=>show(i);return pin;
  });
  function close(){
    if(current===null)return;
    current=null;pins.forEach(p=>p.setAttribute('aria-expanded','false'));
    popupMotion?.cancel();
    if(reducedMotion.matches){popup.hidden=true;return;}
    popupMotion=popup.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(6px) scale(.98)'}],{duration:150,easing:'ease-in',fill:'both'});
    popupMotion.onfinish=()=>{popup.hidden=true;popupMotion.cancel();};
  }
  function queueClose(){clearTimeout(closeTimer);closeTimer=setTimeout(()=>{if(!popup.matches(':hover')&&!popup.contains(document.activeElement)&&!pins.some(p=>p.matches(':hover')||p===document.activeElement))close();},220);}
  popup.onpointerenter=()=>{
    clearTimeout(closeTimer);
    // Keep the card open if the pointer reaches it during its closing transition.
    if(current===null&&!popup.hidden){popupMotion?.cancel();current=lastShown;pins[current]?.setAttribute('aria-expanded','true');}
  };popup.onpointerleave=queueClose;
  popup.addEventListener('focusout',queueClose);
  const onKey=e=>{if(e.key==='Escape'&&!popup.hidden){e.stopPropagation();const active=current;close();pins[active]?.focus();close();}};
  host.addEventListener('keydown',onKey);
  function position() {
    if(current===null)return;
    const pin=pins[current],x=parseFloat(pin.style.left),y=parseFloat(pin.style.top),w=popup.offsetWidth,h=popup.offsetHeight;
    const clamp=([left,top])=>[Math.max(10,Math.min(left,host.clientWidth-w-10)),Math.max(55,Math.min(top,host.clientHeight-h-44))];
    const candidates=[[x+26,y-h/2],[x-w-26,y-h/2],[x-w/2,y-h-26],[x-w/2,y+26],[10,55],[host.clientWidth-w-10,55]].map(clamp);
    const overlaps=([left,top])=>pins.filter(p=>{const px=parseFloat(p.style.left),py=parseFloat(p.style.top);return px>left-20&&px<left+w+20&&py>top-20&&py<top+h+20;}).length;
    candidates.sort((a,b)=>overlaps(a)-overlaps(b));
    popup.style.left=candidates[0][0]+'px';popup.style.top=candidates[0][1]+'px';
  }
  function show(i) {
    clearTimeout(closeTimer);
    if(current===i&&!popup.hidden)return;
    popupMotion?.cancel();current=i;lastShown=i;const office=state.offices[i];popup.replaceChildren();
    const closeButton=el('button',popup,'×','atlas-popup-close');closeButton.type='button';closeButton.setAttribute('aria-label','Close Office Details');closeButton.onclick=()=>{close();};
    const photo=el('a',popup);photo.href=office.href;
    const img=el('img',photo);img.src=office.image;img.alt=office.name+' Exterior';
    el('strong',popup,office.name);el('p',popup,office.address);
    if(office.photoCredit&&office.photoCredit!=='CEO SUITE'){const credit=el('a',popup,'Photo: '+office.photoCredit,'atlas-photo-credit');credit.href=office.photoSource;credit.target='_blank';credit.rel='noopener';}
    const link=el('a',popup,'View More ↗');link.href=office.href;
    popup.hidden=false;pins.forEach((pin,j)=>pin.setAttribute('aria-expanded',String(i===j)));position();
    const pin=pins[i];
    popup.style.transformOrigin=`${parseFloat(pin.style.left)-parseFloat(popup.style.left)}px ${parseFloat(pin.style.top)-parseFloat(popup.style.top)}px`;
    if(!reducedMotion.matches)popupMotion=popup.animate([
      {opacity:0,transform:'translateY(10px) scale(.96)'},
      {opacity:1,transform:'translateY(0) scale(1)'}
    ],{duration:280,easing:'cubic-bezier(.22,.61,.36,1)'});
  }
  function draw() {
    const width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;
    const fallback=[Math.min(...state.offices.map(o=>o.lat))-.03,Math.max(...state.offices.map(o=>o.lat))+.03,Math.min(...state.offices.map(o=>o.lon))-.03,Math.max(...state.offices.map(o=>o.lon))+.03];
    const [south,north,west,east]=data?.bounds||fallback;
    const cy=(south+north)/2,cx=(west+east)/2,cos=Math.cos(cy*Math.PI/180);
    const scale=Math.min((width-72)/((east-west)*cos),(height-130)/(north-south));
    if(basemap){basemap.invalidateSize({pan:false});basemap.fitBounds([[south,west],[north,east]],{paddingTopLeft:[36,70],paddingBottomRight:[36,55],animate:false});}
    const project=([lon,lat])=>{
      if(basemap){const point=basemap.latLngToContainerPoint([lat,lon]);return [point.x,point.y];}
      return [width/2+(lon-cx)*cos*scale,height/2+10+(cy-lat)*scale];
    };
    const path=ring=>'M'+ring.map(p=>project(p).map(n=>n.toFixed(2)).join(',')).join('L')+'Z';
    const land=boundaries.map(ring=>'<path d="'+path(ring)+'"/>').join('');
    const polygons=data?.geometry.type==='MultiPolygon'?data.geometry.coordinates:data?.geometry?[data.geometry.coordinates]:[];
    const outline=polygons.map(p=>'<path d="'+p.map(path).join('')+'"/>').join('');
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const placed=[],lines=[];
    pins.forEach((pin,i)=>{
      const [x,y]=project([state.offices[i].lon,state.offices[i].lat]);let px=x,py=y;
      for(let step=0;placed.some(([a,b])=>Math.hypot(px-a,py-b)<37)&&step<300;step++) {
        const angle=step*.65,radius=22+step*.45;px=Math.max(24,Math.min(width-24,x+Math.cos(angle)*radius));py=Math.max(70,Math.min(height-50,y+Math.sin(angle)*radius));
      }
      placed.push([px,py]);pin.style.left=px+'px';pin.style.top=py+'px';
      pin.dataset.lon=state.offices[i].lon;pin.dataset.lat=state.offices[i].lat;
      if(Math.hypot(px-x,py-y)>2)lines.push(`<path d="M${x},${y}L${px},${py}"/><circle cx="${x}" cy="${y}" r="2"/>`);
    });
    svg.innerHTML='<g class="atlas-land">'+land+'</g><g class="atlas-state-halo">'+outline+'</g><g class="atlas-state-outline">'+outline+'</g><g class="atlas-leaders">'+lines.join('')+'</g>';
    position();
  }
  const observer=new ResizeObserver(draw);observer.observe(host);draw();
  return ()=>{observer.disconnect();basemap?.remove();popupMotion?.cancel();clearTimeout(closeTimer);host.removeEventListener('keydown',onKey);};
}
