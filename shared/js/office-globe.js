import {boundaries} from './atlas-boundaries.js';
import {cities,land} from './office-globe-data.js';
import {mountPricingStars} from './pricing-stars.js';

const rad = Math.PI/180;
function vector(lon,lat) {
  const c = Math.cos(lat*rad);
  return [c*Math.cos(lon*rad),Math.sin(lat*rad),c*Math.sin(lon*rad)];
}
const dots = land.map(([lon,lat])=>vector(lon,lat));
const parallels = [-60,-30,0,30,60].map(lat=>
  Array.from({length:91},(_,i)=>vector(i*4-180,lat)));
const meridians = Array.from({length:12},(_,i)=>
  Array.from({length:46},(_,j)=>vector(i*30,j*4-90)));
const graticule = [...parallels,...meridians];
// Keep subpixel shoreline vertices out of the rotating canvas pass.
const coastlines = boundaries.filter(ring=>ring.length>16).map(ring=>{
  let last;
  return ring.filter(([lon,lat],i)=>{
    if (last && i<ring.length-1 && Math.hypot(lon-last[0],lat-last[1])<.55) return false;
    last=[lon,lat];
    return true;
  }).map(([lon,lat])=>vector(lon,lat));
});

function cityMap(city,{rivers,towns,provinces}) {
  const k = 48*Math.cos(city.lat*rad);
  const project = ([lon,lat])=>[(lon-city.lon)*k,(city.lat-lat)*48];
  const path = (line,closed)=>'M'+line.map(point=>project(point).map(n=>n.toFixed(1)).join(',')).join('L')+(closed?'Z':'');
  const nearby = line=>line.some(([lon,lat])=>Math.abs(lon-city.lon)*k<760 && Math.abs(lat-city.lat)*48<240);
  const land = boundaries.filter(nearby).map(ring=>'<path d="'+path(ring,true)+'"/>').join('');
  const water = rivers.filter(nearby).map(line=>'<path d="'+path(line,false)+'"/>').join('');
  const districts = provinces.filter(nearby).map(line=>'<path d="'+path(line,false)+'"/>').join('');
  const grid = [];
  for (let lon=Math.ceil(city.lon-760/k);lon<=city.lon+760/k;lon+=1) {
    const [x]=project([lon,city.lat]);grid.push('M'+x.toFixed(1)+',-240v480');
  }
  for (let lat=Math.ceil(city.lat-5);lat<=city.lat+5;lat+=1) {
    const [,y]=project([city.lon,lat]);grid.push('M-760,'+y.toFixed(1)+'h1520');
  }
  const occupied=[[-24,-19,city.name.length*10+18,19]];
  const labels=[];
  for (const [name,lon,lat] of towns) {
    const [x,y]=project([lon,lat]);
    if (Math.abs(x)>700 || Math.abs(y)>205 || name===city.name) continue;
    const box=[x-5,y-13,x+name.length*6.2+10,y+6];
    if (occupied.some(([l,t,r,b])=>box[0]<r+12 && box[2]>l-12 && box[1]<b+8 && box[3]>t-8)) continue;
    occupied.push(box);
    labels.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><circle r="1.8"/><text x="6" y="3">'+name.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text></g>');
  }
  return `<svg viewBox="-400 -200 800 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Regional map around ${city.name}">
    <g class="atlas-land">${land}</g><path class="atlas-grid" d="${grid.join('')}"/>
    <g class="atlas-provinces">${districts}</g><g class="atlas-rivers">${water}</g><g class="atlas-towns">${labels.join('')}</g>
    <circle class="atlas-halo" r="11"/><circle r="4.5"/><text class="atlas-city" x="15" y="5">${city.name}</text></svg>`;
}

export function mountGlobe(after, brand, base, options = {}) {
  const wise = brand === 'workwise';
  const places = wise ? cities.filter(c=>c.name==='Hong Kong').map(c=>({...c,
    offices:c.offices.filter(o=>o.href.startsWith('../workwise/'))})) : cities.filter(c=>!options.cityNames || options.cityNames.includes(c.name));
  const section = document.createElement('section');
  section.className = 'office-atlas';
  section.setAttribute('aria-labelledby','atlas-heading');
  section.innerHTML = '<div class="atlas-top"><div class="atlas-copy"><h2 id="atlas-heading"></h2><div class="atlas-field-label" id="atlas-field-label"></div><details class="atlas-filter"><summary aria-labelledby="atlas-field-label atlas-value"><span id="atlas-value"></span></summary><div class="atlas-choices"></div></details><div class="atlas-preview"><h3></h3><p></p><button type="button">View More ↓</button></div></div><div class="atlas-stage"><div class="atlas-map"><canvas aria-hidden="true"></canvas></div></div></div><div class="atlas-list"><h3 tabindex="-1"></h3><div></div></div>';
  after.after(section);
  const map = section.querySelector('.atlas-map');
  const canvas = map.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const choices = section.querySelector('.atlas-choices');
  const preview = section.querySelector('.atlas-preview');
  const list = section.querySelector('.atlas-list');
  section.querySelector('h2').textContent = options.title || (wise ? 'Our Hong Kong offices' : 'Our offices across Asia');
  let angle = (wise ? 114 : 108)*rad;
  const filter = section.querySelector('.atlas-filter');
  section.querySelector('.atlas-field-label').textContent = wise ? 'Choose an office' : 'Choose a city';
  let inspected = null;
  let selected, selectedOffice, frame, last, visible = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = [], buttons = [];
  const allCities = wise ? null : document.createElement('button');
  const coordinates = places.map(c=>vector(c.lon,c.lat));
  function select(i,turn,officeIndex=-1) {
    const city = places[i];
    if (turn) angle = city.lon*rad;
    if (selected !== i || selectedOffice !== officeIndex) {
      selectedOffice = officeIndex;
      allCities?.setAttribute('aria-pressed','false');
      const offices = officeIndex<0 ? city.offices : [city.offices[officeIndex]];
      section.querySelector('#atlas-value').textContent = wise ? (officeIndex<0 ? 'All Hong Kong offices' : offices[0].name) : city.name;
      selected = i;
      preview.querySelector('h3').textContent = officeIndex<0 ? city.name : offices[0].name;
      preview.querySelector('p').textContent = officeIndex>=0 ? offices[0].address :
        offices[0].name + (offices.length>1 ? ' · +'+(offices.length-1)+' more' : '');
      list.querySelector('h3').textContent = city.name+' offices';
      const links = offices.map(office=>{
        const link = document.createElement('a');
        link.href = new URL(office.href,base);
        const title = document.createElement('strong');
        title.textContent = office.name+' ↗';
        const address = document.createElement('span');
        address.textContent = office.address;
        link.append(title,address);
        return link;
      });
      list.lastElementChild.replaceChildren(...links);
      if (options.cityTarget) {
        const browse = document.createElement('a');
        browse.className = 'atlas-city-link';
        browse.href = options.cityTarget(city.name);
        browse.textContent = 'View Offices in '+city.name+' ↓';
        list.lastElementChild.append(browse);
      }
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(wise ? j===officeIndex+1 : i===j)));
      pins.forEach((pin,j)=>pin.classList.toggle('selected',i===j));
    }
    draw();
  }
  const stage = map.parentElement;
  const stars = document.createElement('canvas');
  stars.className = 'atlas-stars';
  stars.setAttribute('aria-hidden','true');
  stage.prepend(stars);
  const stopStars = mountPricingStars(stars);
  let drag = null, suppressClick = false;
  const plan = document.createElement('div');
  plan.className = 'atlas-plan';
  const back = document.createElement('button');
  back.className = 'atlas-back';
  back.type = 'button';
  back.textContent = '← Back to Globe';
  stage.append(plan,back,list);
  let sequence = 0;
  async function explore(i,officeIndex=-1) {
    const city = places[i], token = ++sequence;
    select(i,false,officeIndex);
    section.dataset.phase = 'highlight';
    map.style.transformOrigin = pins[i].style.left+' '+pins[i].style.top;
    pins.forEach((pin,j)=>pin.classList.toggle('inspected',j===i));
    draw();
    sync();
    const detail = await import('./atlas-detail.js');
    if (!section.isConnected || token!==sequence) return;
    plan.innerHTML = cityMap(city,detail);
    for (const [delay,phase] of [[300,'zoom'],[620,'map'],[400,'details']]) {
      if (!motion.matches) await new Promise(resolve=>setTimeout(resolve,delay));
      if (!section.isConnected || token!==sequence) return;
      section.dataset.phase = phase;
    }
  }
  function overview() {
    sequence++;
    delete section.dataset.phase;
    if (allCities) {
      selected = undefined;
      section.querySelector('#atlas-value').textContent = 'All';
      allCities.setAttribute('aria-pressed','true');
      buttons.forEach(button=>button.setAttribute('aria-pressed','false'));
      pins.forEach(pin=>pin.classList.remove('selected'));
    }
    inspect(null);
    draw();
  }
  back.onclick = ()=>{
    overview();
    filter.open = false;
    filter.querySelector('summary').focus({preventScroll:true});
  };
  if (allCities) {
    allCities.type = 'button';
    allCities.textContent = 'All';
    allCities.onclick = back.onclick;
    choices.append(allCities);
  }
  places.forEach((city,i)=>{
    const options = wise ? ['All Hong Kong offices',...city.offices.map(o=>o.name)] : [city.name];
    options.forEach((name,j)=>{
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.onclick = ()=>{
        inspect(null);
        angle = city.lon*rad;
        explore(i,wise ? j-1 : -1);
        filter.open = false;
        filter.querySelector('summary').focus({preventScroll:true});
      };
      choices.append(button);
      buttons.push(button);
    });
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.tabIndex = -1; // The city buttons provide the same choices in a stable keyboard order.
    pin.setAttribute('aria-label',city.name+' office details');
    const label = document.createElement('span');
    label.className = 'atlas-tooltip';
    const heading = document.createElement('strong');
    heading.textContent = city.name;
    const count = document.createElement('small');
    count.textContent = city.offices.length+' '+(city.offices.length===1 ? 'office' : 'offices');
    const office = city.offices[0];
    const detail = document.createElement('b');
    detail.textContent = office.name;
    const address = document.createElement('small');
    const prefix = office.name+',';
    address.textContent = office.address.startsWith(prefix) ? office.address.slice(prefix.length).trim() : office.address;
    const photo = document.createElement('img');
    if (office.image) photo.src = new URL(office.image,base);
    photo.alt = office.name;
    photo.loading = 'lazy';
    photo.addEventListener('load',()=>{if(inspected===i) draw();});
    label.append(photo,heading,count,detail,address);
    pin.append(label);
    pin.className = 'atlas-pin';
    pin.onpointerenter = e=>{if(e.pointerType==='mouse') inspect(i);};
    pin.onpointerleave = e=>{if(e.pointerType==='mouse') inspect(null);};
    pin.onclick = ()=>{if (!suppressClick) explore(i);};
    pins.push(pin);
    map.append(pin);
  });
  preview.querySelector('button').onclick = ()=>{
    const heading = list.querySelector('h3');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  };
  const tilt = -25*rad, sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
  function draw() {
    const size = map.clientWidth;
    if (!size) return;
    const pixels = Math.min(2560,Math.round(size*Math.min(devicePixelRatio,2)));
    const height = Math.ceil(pixels/2);
    if (canvas.width!==pixels || canvas.height!==height) {canvas.width=pixels;canvas.height=height;}
    const s=Math.sin(angle), c=Math.cos(angle);
    function project([x,y,z]) {
      const forward=x*c+z*s;
      return [.5+.49*(z*c-x*s),.5-.49*(y*cosTilt-forward*sinTilt),forward*cosTilt+y*sinTilt];
    }
    if (ctx) {
      ctx.setTransform(pixels,0,0,pixels,0,0);
      ctx.clearRect(0,0,1,1);
      function strokeLines(lines,colour,width) {
        ctx.beginPath();
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        for (const line of lines) {
          let started=false;
          for (const point of line) {
            const [x,y,depth]=project(point);
            if (depth<0) {started=false;continue;}
            if (started) ctx.lineTo(x,y); else ctx.moveTo(x,y);
            started=true;
          }
        }
        ctx.stroke();
      }
      strokeLines(graticule,'rgba(255,255,255,.13)',.001);
      strokeLines(coastlines,'rgba(255,255,255,.84)',.001);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      for (const point of dots) {
        const [x,y,depth]=project(point);
        if (depth<=0) continue;
        const r=.0012+.0009*depth;
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
      }
      ctx.fill();
      if (section.dataset.phase && selected!==undefined) {
        const [x,y] = project(coordinates[selected]);
        const glow = ctx.createRadialGradient(x,y,0,x,y,.07);
        glow.addColorStop(0,'rgba(255,255,255,.65)');
        glow.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x-.07,y-.07,.14,.14);
      }
    }
    pins.forEach((pin,i)=>{
      const [x,y,z]=project(coordinates[i]);
      pin.hidden=z<=0 || y>.5;
      pin.style.left=(x*100)+'%';pin.style.top=(y*200)+'%';
      if (i===inspected) {
        const tip = pin.firstElementChild;
        const point = pin.getBoundingClientRect(), bounds = stage.getBoundingClientRect();
        const left = Math.max(bounds.left+8,Math.min(point.left+(point.width-tip.offsetWidth)/2,bounds.right-tip.offsetWidth-8));
        pin.style.setProperty('--tip-offset',(left-point.left-pin.clientLeft)+'px');
        const above = point.top-8-tip.offsetHeight;
        const top = above>=bounds.top+8 ? above : Math.min(point.bottom+8,bounds.bottom-8-tip.offsetHeight);
        pin.style.setProperty('--tip-top',(Math.max(bounds.top+8,top)-point.top-pin.clientTop)+'px');
      }
    });
  }
  function inspect(i) {
    if (section.dataset.phase || drag) return;
    inspected = i;
    pins.forEach((pin,j)=>pin.classList.toggle('inspected',i===j));
    if (i!==null) {
      if (wise) select(i,false);
      else {
        preview.querySelector('h3').textContent = places[i].name;
        draw();
      }
    }
    sync();
  }
  const active = ()=>!drag && !section.dataset.phase && visible && !document.hidden && !window.frameElement?.inert && !motion.matches && inspected===null;
  function tick(time) {
    frame=0;
    if (!active()) return;
    angle+=Math.min(time-last,100)*.000045;
    last=time;draw();frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (active()) {last=performance.now();frame=requestAnimationFrame(tick);}
  }
  const top=section.querySelector('.atlas-top');
  const events=new AbortController();
  map.addEventListener('pointerdown',e=>{
    if (section.dataset.phase || e.button!==0) return;
    suppressClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,moved:false};
    sync();
  },{signal:events.signal});
  map.addEventListener('pointermove',e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!drag.moved && Math.abs(dx)<7) return;
    if (!drag.moved && Math.abs(dy)>Math.abs(dx)) {drag=null;sync();return;}
    if (!drag.moved) {
      drag.moved=true;map.setPointerCapture(e.pointerId);
      inspected=null;pins.forEach(pin=>pin.classList.remove('inspected'));
      map.classList.add('is-dragging');
    }
    angle=drag.angle-dx/map.clientWidth*Math.PI*1.6;
    draw();
  },{signal:events.signal});
  function endDrag(e) {
    if (!drag || drag.id!==e.pointerId) return;
    suppressClick=drag.moved;
    drag=null;map.classList.remove('is-dragging');
    if (map.hasPointerCapture(e.pointerId)) map.releasePointerCapture(e.pointerId);
    sync();
  }
  window.addEventListener('pointerup',endDrag,{signal:events.signal});
  window.addEventListener('pointercancel',endDrag,{signal:events.signal});
  map.addEventListener('lostpointercapture',endDrag,{signal:events.signal});
  document.addEventListener('pointerdown',e=>{
    if (!filter.contains(e.target)) filter.open=false;
    if (inspected!==null && !e.target.closest('.atlas-pin')) inspect(null);
  },{signal:events.signal});
  section.addEventListener('keydown',e=>{
    if (e.key==='Escape') {
      if (filter.open) filter.querySelector('summary').focus();
      filter.open=false;
      if (section.dataset.phase) back.click();
      else inspect(null);
    }
  },{signal:events.signal});
  for (const [target,type] of [[motion,'change'],[document,'visibilitychange'],[window,'brand:visibility']])
    target.addEventListener(type,sync,{signal:events.signal});
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  viewport.observe(top);
  const resize=new ResizeObserver(draw);
  resize.observe(map);
  if (wise) select(0,false);
  else overview();
  return ()=>{events.abort();stopStars?.();cancelAnimationFrame(frame);resize.disconnect();viewport.disconnect();section.remove();};
}
