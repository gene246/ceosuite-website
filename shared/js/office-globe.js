import {boundaries} from './atlas-boundaries.js';
import {cities,land} from './office-globe-data.js';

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

export function mountGlobe(after, brand, base) {
  const wise = brand === 'workwise';
  const places = wise ? cities.filter(c=>c.name==='Hong Kong').map(c=>({...c,
    offices:c.offices.filter(o=>o.href.startsWith('../workwise/'))})) : cities;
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
  section.querySelector('h2').textContent = wise ? 'Our Hong Kong offices' : 'Our offices across Asia';
  let angle = (wise ? 114 : 108)*rad;
  const filter = section.querySelector('.atlas-filter');
  section.querySelector('.atlas-field-label').textContent = wise ? 'Choose an office' : 'Choose a city';
  let inspected = null;
  let selected, selectedOffice, frame, last, visible = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = [], buttons = [];
  const coordinates = places.map(c=>vector(c.lon,c.lat));
  function select(i,turn,officeIndex=-1) {
    const city = places[i];
    if (turn) angle = city.lon*rad;
    if (selected !== i || selectedOffice !== officeIndex) {
      selectedOffice = officeIndex;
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
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(wise ? j===officeIndex+1 : i===j)));
      pins.forEach((pin,j)=>pin.classList.toggle('selected',i===j));
    }
    draw();
  }
  const stage = map.parentElement;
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
    // Project geographic boundaries onto a local plane centred on the city.
    const k = 36*Math.cos(city.lat*rad);
    const paths = boundaries.filter(ring=>ring.some(([x,y])=>Math.abs(x-city.lon)<24 && Math.abs(y-city.lat)<12))
      .map(ring=>'<path d="M'+ring.map(([x,y])=>((x-city.lon)*k).toFixed(1)+','+((city.lat-y)*36).toFixed(1)).join('L')+'Z"/>').join('');
    plan.innerHTML = `<svg viewBox="-400 -200 800 400" role="img" aria-label="Map centred on ${city.name}">${paths}<circle r="5"/><text x="12" y="5">${city.name}</text></svg>`;
    for (const [delay,phase] of [[300,'zoom'],[620,'map'],[400,'details']]) {
      if (!motion.matches) await new Promise(resolve=>setTimeout(resolve,delay));
      if (!section.isConnected || token!==sequence) return;
      section.dataset.phase = phase;
    }
  }
  back.onclick = ()=>{
    sequence++;
    delete section.dataset.phase;
    inspect(null);
    filter.querySelector('summary').focus({preventScroll:true});
  };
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
    label.textContent = city.name;
    const detail = document.createElement('small');
    detail.textContent = city.offices[0].name + (city.offices.length>1 ? ' · +'+(city.offices.length-1)+' more' : '');
    const address = document.createElement('small');
    address.textContent = city.offices[0].address;
    label.append(detail,address);
    pin.append(label);
    pin.className = 'atlas-pin';
    pin.onpointerenter = e=>{if(e.pointerType==='mouse') inspect(i);};
    pin.onpointerleave = e=>{if(e.pointerType==='mouse') inspect(null);};
    pin.onclick = ()=>explore(i);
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
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,.10)';
      ctx.lineWidth = .0014;
      for (const line of graticule) {
        let started=false;
        for (const point of line) {
          const [x,y,depth]=project(point);
          if (depth<0) {started=false;continue;}
          if (started) ctx.lineTo(x,y); else ctx.moveTo(x,y);
          started=true;
        }
      }
      ctx.stroke();
      ctx.fillStyle = '#ccc';
      ctx.beginPath();
      for (const point of dots) {
        const [x,y,depth]=project(point);
        if (depth<=0) continue;
        const r=.0018+.0012*depth;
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
      if (i===inspected) {
        pin.style.setProperty('--tip-offset',Math.max(6-x*size,Math.min(-94,size-x*size-196))+'px');
        pin.classList.toggle('tip-below',y*size<125);
      }
      pin.style.left=(x*100)+'%';pin.style.top=(y*200)+'%';
    });
  }
  function inspect(i) {
    if (section.dataset.phase) return;
    inspected = i;
    pins.forEach((pin,j)=>pin.classList.toggle('inspected',i===j));
    if (i!==null) select(i,false);
    sync();
  }
  const active = ()=>!section.dataset.phase && visible && !document.hidden && !window.frameElement?.inert && !motion.matches && inspected===null;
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
  select(0,false);
  return ()=>{events.abort();cancelAnimationFrame(frame);resize.disconnect();viewport.disconnect();section.remove();};
}
