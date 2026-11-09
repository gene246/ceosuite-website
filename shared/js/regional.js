import {cities, land} from './office-globe-data.js';

const regions = {
  'southeast-asia': [
    ['Singapore','Singapore'], ['Malaysia','Kuala Lumpur'], ['Indonesia','Jakarta'],
    ['Philippines','Manila'], ['Thailand','Bangkok'], ['Vietnam','Hanoi','Ho Chi Minh City']
  ],
  'east-asia': [
    ['Hong Kong (SAR, China)','Hong Kong'], ['South Korea','Seoul'], ['China','Beijing','Shanghai','Hangzhou']
  ]
};
const tours = {
  'Centennial Tower':'e3bMGyTM2Qo',
  'K11 Atelier Victoria Dockside':'c6FjXuJ8DSp',
  'Lujiazui Finance Plaza':'HbrPBka8Spz'
};
const groups = regions[document.documentElement.dataset.region];
const byName = new Map(window.CEO_LOCATIONS.map(o=>[o.name,o]));
const regionalCities = groups.flatMap(([, ...names])=>names.map(name=>cities.find(city=>city.name===name)));
const directory = document.querySelector('#regional-directory');
const preview = document.querySelector('#office-preview');
const stage = document.querySelector('#hemisphere');
const id = name=>'office-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
function element(tag, text, parent) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function link(parent,text,href) {
  const a = element('a',text,parent);
  a.href = href;
  return a;
}
function photo(parent,src,alt) {
  const img = element('img','',parent);
  img.loading = 'lazy';
  img.alt = alt;
  img.src = src;
}
function details(office) {
  return byName.get(office.name) || office;
}

for (const [country,...names] of groups) {
  const section = element('section','',directory);
  element('h2',country,section);
  for (const name of names) {
    const city = regionalCities.find(c=>c.name===name);
    const group = element('div','',section);
    if (name!==country) element('h3',name,group);
    const cards = element('div','',group);
    cards.className = 'regional-cards';
    for (const office of city.offices) {
      const data = details(office);
      const card = element('article','',cards);
      card.id = id(office.name);
      card.tabIndex = -1;
      photo(card,data.cover,office.name);
      const copy = element('div','',card);
      element('h4',office.name,copy);
      element('p',office.address,copy);
      if (data.phone) link(copy,data.phone,'tel:'+data.phone.replace(/[^+0-9]/g,''));
      link(copy,'View Office →',office.href);
      if (tours[office.name]) {
        const tour = element('details','',copy);
        element('summary','Take a 3D Tour',tour);
        tour.ontoggle = ()=>{
          if (!tour.open || tour.querySelector('iframe')) return;
          const frame = element('iframe','',tour);
          frame.title = office.name+' 3D walkthrough';
          frame.allowFullscreen = true;
          frame.src = 'https://my.matterport.com/show/?m='+tours[office.name];
          link(tour,'Open Full Tour ↗',frame.src);
        };
      }
    }
  }
}

// Orthographic projection, tilted south so the regional cities sit above the horizon.
const rad = Math.PI/180;
const centerLon = regionalCities.reduce((sum,c)=>sum+c.lon,0)/regionalCities.length;
const tilt = (document.documentElement.dataset.region==='east-asia'? 1 : -23)*rad;
function project(lon,lat) {
  const a = lat*rad, b = (lon-centerLon)*rad;
  const horizontal = Math.cos(a)*Math.cos(b);
  return {
    x:300+284*Math.cos(a)*Math.sin(b),
    y:298-284*(Math.sin(a)*Math.cos(tilt)-horizontal*Math.sin(tilt)),
    visible:Math.sin(a)*Math.sin(tilt)+horizontal*Math.cos(tilt)>0
  };
}
const dots = land.map(([lon,lat])=>project(lon,lat)).filter(p=>p.visible && p.y<299)
  .map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2"/>`).join('');
stage.innerHTML = `<svg viewBox="0 0 600 300" aria-hidden="true"><defs><radialGradient id="ocean" cx=".38" cy=".28" r=".8"><stop stop-color="#555555"/><stop offset="1" stop-color="#282828"/></radialGradient><clipPath id="rim"><circle cx="300" cy="298" r="284"/></clipPath></defs><circle cx="300" cy="298" r="284" fill="url(#ocean)"/><g clip-path="url(#rim)"><g class="regional-land" fill="#a8a8a8">${dots}</g></g></svg>`;
const surface = stage.querySelector('.regional-land');
const pins = [];
let selected, activeOffice;
const callouts = [];
function drawCallouts() {
  const matrix = stage.querySelector('svg').getScreenCTM();
  if (!matrix) return;
  const origin = callouts.find(item=>item.pin===selected)?.pos;
  for (const {pin,pos,line} of callouts) {
    const rect = pin.getBoundingClientRect();
    const nearEdge = rect.left < stage.getBoundingClientRect().left + stage.clientWidth/2 ? rect.right : rect.left;
    const end = new DOMPoint(nearEdge,rect.top+rect.height/2).matrixTransform(matrix.inverse());
    const x = origin ? origin.x+(pos.x-origin.x)*1.7 : pos.x;
    const y = origin ? origin.y+(pos.y-origin.y)*1.7 : pos.y;
    line.setAttribute('d',`M ${end.x} ${end.y} L ${x} ${y}`);
    line.style.opacity = origin && selected!==pin ? '0' : '.55';
  }
}
function showOffice(city,office) {
  activeOffice = office;
  preview.replaceChildren();
  preview.hidden = false;
  const data = details(office);
  const gallery = element('div','',preview);
  gallery.className = 'regional-photos';
  photo(gallery,data.cover,office.name);
  if (data.gallery?.length) photo(gallery,data.gallery[0],office.name+' interior');
  const copy = element('div','',preview);
  element('small',city.name,copy);
  element('h2',office.name,copy);
  element('p',data.headline || data.description?.[0] || office.address,copy);
  if (city.offices.length>1) {
    const label = element('label','Choose an Office',copy);
    const select = element('select','',label);
    city.offices.forEach(o=>element('option',o.name,select));
    select.value = office.name;
    select.onchange = ()=>{
      showOffice(city,city.offices[select.selectedIndex]);
      preview.querySelector('select').focus({preventScroll:true});
    };
  }
  link(copy,'View Office Details ↓','#'+id(office.name));
  const close = element('button','×',preview);
  close.className = 'regional-close';
  close.setAttribute('aria-label','Close office preview');
  close.onclick = ()=>{
    preview.hidden = true;
    surface.style.transform = '';
    pins.forEach(p=>p.setAttribute('aria-expanded','false'));
    selected.focus({preventScroll:true});
    selected = null;
    surface.querySelector('[data-selected]')?.setAttribute('r',4);
    drawCallouts();
  };
}
// Route labels toward their nearest side and order each column north to south.
const westToEast = [...regionalCities].sort((a,b)=>a.lon-b.lon);
const split = Math.ceil(westToEast.length/2);
const columns = [westToEast.slice(0,split),westToEast.slice(split)];
columns.forEach(column=>column.sort((a,b)=>b.lat-a.lat));
regionalCities.forEach(city=>{
  const pos = project(city.lon,city.lat);
  const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
  circle.setAttribute('cx',pos.x);
  circle.setAttribute('cy',pos.y);
  circle.setAttribute('r',4);
  circle.setAttribute('fill','#e9e9e9');
  surface.append(circle);
  const pin = element('button',city.name,stage);
  pin.className = 'regional-pin';
  const west = columns[0].includes(city);
  const column = columns[west ? 0 : 1];
  pin.style.setProperty('--side',west?'2%':'auto');
  pin.style.setProperty('--end',west?'auto':'2%');
  pin.style.top = (12+column.indexOf(city)*62/(column.length-1))+'%';
  pin.setAttribute('aria-controls','office-preview');
  pin.setAttribute('aria-expanded','false');
  pins.push(pin);
  const line = document.createElementNS(circle.namespaceURI,'path');
  line.setAttribute('stroke','#adadad');
  line.setAttribute('fill','none');
  line.setAttribute('pointer-events','none');
  stage.querySelector('svg').append(line);
  callouts.push({pin,pos,line});
  const activate = ()=>{
    if (selected===pin) {
      const target = document.getElementById(id(activeOffice.name));
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      return;
    }
    selected = pin;
    pins.forEach(p=>p.setAttribute('aria-expanded',String(p===pin)));
    surface.style.transformOrigin = pos.x+'px '+pos.y+'px';
    surface.style.transform = 'scale(1.7)';
    surface.querySelectorAll('[data-selected]').forEach(dot=>{dot.removeAttribute('data-selected');dot.setAttribute('r',4)});
    circle.dataset.selected = '';
    circle.setAttribute('r',6);
    drawCallouts();
    showOffice(city,city.offices[0]);
  };
  pin.onclick = activate;
  circle.style.cursor = 'pointer';
  circle.onclick = activate;
});
new ResizeObserver(drawCallouts).observe(stage);
drawCallouts();
const firstTour = directory.querySelector('details');
const tourLink = link(document.querySelector('.regional-intro'),'Take a 3D Tour ↗','#'+firstTour.closest('article').id);
tourLink.addEventListener('click',()=>{firstTour.open = true});
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
