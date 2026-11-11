import {cities} from './office-globe-data.js';
import {mountArcCarousel} from './office-arc-carousel.js';

const directory = new Map(cities.flatMap(city=>city.offices.map(office=>[office.name,office])));
const cleanups = new WeakMap();

export function mountHomeCarousel(source,base,offices) {
  const records = new Map(offices.map(office=>[office.name,office]));
  const featured = new Set(['Centennial Tower','Parnas Tower','K11 Atelier Victoria Dockside','One Pacific Place']);
  const entries = cities.flatMap(city=>city.offices.filter(office=>featured.has(office.name)).map(office=>({
    name:office.name, city:city.name, office,
    src:new URL(office.cover || records.get(office.name).cover,base).href
  })));
  renderCarousel(source,base,entries);
}

export function mountOfficeCarousel(source,base) {
  const slides = [...source.querySelectorAll('.swiper-slide')].sort((a,b)=>
    Number(a.dataset.swiperSlideIndex || 0)-Number(b.dataset.swiperSlideIndex || 0));
  const places = new Map();
  for (const card of source.querySelectorAll('a[data-directory-row]')) {
    const name=card.querySelector('h6')?.textContent.trim();
    const photo=card.querySelector('img');
    if (name && photo) places.set(name,{
      name,city:'Hong Kong',src:photo.getAttribute('src'),office:{href:card.href},
      address:card.querySelector('[data-directory-copy] .text-body-small')?.textContent.trim()
    });
  }
  for (const slide of slides) {
    const photo = slide.querySelector('img');
    const name = slide.querySelector('.text-body-medium')?.textContent.trim();
    if (photo && name && !places.has(name)) places.set(name,{
      name, city:slide.querySelector('.text-label')?.textContent.trim(),
      src:photo.getAttribute('src'), office:directory.get(name)
    });
  }
  if (!places.size) return;
  renderCarousel(source,base,[...places.values()]);
}

function renderCarousel(source,base,entries) {
  const home = source.closest('.ceo-location-near-you');
  if(document.documentElement.dataset.site==='ceosuite' && !source.closest('.ceo-home-flow')) {
    mountArcCarousel(source,base,entries,home);
    return;
  }
  const section = document.createElement('section');
  section.id = 'office-locations';
  section.className = 'office-squeeze office-expanding';
  section.setAttribute('aria-labelledby','office-carousel-title');
  section.setAttribute('aria-roledescription','carousel');
  section.innerHTML = `<header class="squeeze-heading"><h2 id="office-carousel-title"></h2>
    <div class="squeeze-nav"><span class="squeeze-count" aria-hidden="true"></span>
    <button type="button" aria-label="Previous office">←</button><button type="button" aria-label="Next office">→</button></div>
    </header><div class="squeeze-track"></div><span class="sr-only" role="status"></span>`;
  if (home) {
    const title=home.querySelector('h5');
    title.id='home-offices-title';
    section.setAttribute('aria-labelledby',title.id);
    if (home.closest('.ceo-home-flow')) section.querySelector('h2').textContent='Featured Offices';
    else section.querySelector('h2').replaceWith(title.parentElement);
    section.querySelector('.squeeze-nav').hidden=entries.length===1;
  } else section.querySelector('h2').textContent=source.querySelector('h4,h5').textContent.trim();
  const intro=source.querySelector('h4 + div > p');
  if (intro) section.querySelector('.squeeze-heading').after(intro.cloneNode(true));
  const track=section.querySelector('.squeeze-track');
  const panels=entries.map((place,index)=>{
    const panel=document.createElement('div');
    panel.className='squeeze-panel';
    const image=new Image();
    image.alt='';image.loading='lazy';image.src=place.src;
    const opener=document.createElement('button');
    opener.type='button';opener.className='squeeze-strip';
    opener.setAttribute('aria-label','Show '+place.name+', '+place.city);
    opener.title=place.name;
    const label=document.createElement('span');
    label.textContent=place.address || home ? place.name : place.city;
    opener.append(label);
    const caption=document.createElement('div');
    caption.className='squeeze-caption';
    const city=document.createElement('span');
    city.textContent=place.city;
    const title=document.createElement('h3');
    title.textContent=place.name;
    caption.append(city,title);
    if (place.address) {
      const address=document.createElement('p');
      address.textContent=place.address;
      caption.append(address);
    }
    if (place.office) {
      const link=document.createElement('a');
      link.href=new URL(place.office.href,base);
      link.textContent='View Office ↗';
      link.setAttribute('aria-label','View office at '+place.name);
      caption.append(link);
    }
    caption.id='office-caption-'+index;
    opener.setAttribute('aria-controls',caption.id);
    opener.onclick=()=>activate(index,true);
    panel.onpointerenter=event=>{
      if(event.pointerType!=='mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      clearTimeout(hoverTimer);
      hoverTimer=setTimeout(()=>activate(index),120);
    };
    panel.onpointerleave=()=>clearTimeout(hoverTimer);
    opener.onfocus=()=>activate(index);
    panel.append(image,opener,caption);
    track.append(panel);
    return panel;
  });
  let active=0,hoverTimer;
  function activate(index,focusPanel=false) {
    active=(index+panels.length)%panels.length;
    const size=section.clientWidth<680 ? 3 : 5;
    const start=Math.min(Math.floor(active/size)*size,Math.max(0,panels.length-size));
    panels.forEach((panel,i)=>{
      panel.hidden=i<start || i>=start+size;
      panel.classList.toggle('expanded',i===active);
      const opener=panel.querySelector('button');
      opener.setAttribute('aria-expanded',String(i===active));
      // Keep the active trigger focusable; it occupies the photo above the link.
      const caption=panel.querySelector('.squeeze-caption');
      caption.inert=i!==active;
      caption.setAttribute('aria-hidden',String(i!==active));
    });
    section.querySelector('.squeeze-count').textContent=String(active+1).padStart(2,'0')+' / '+panels.length;
    section.querySelector('[role=status]').textContent=entries[active].name+', '+entries[active].city;
    if (focusPanel) panels[active].querySelector('a')?.focus({preventScroll:true});
  }
  const [prev,next]=section.querySelectorAll('.squeeze-nav button');
  prev.onclick=()=>activate(active-1);
  next.onclick=()=>activate(active+1);
  section.onkeydown=e=>{
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const index=e.key==='Home'?0:e.key==='End'?panels.length-1:active+(e.key==='ArrowRight'?1:-1);
    activate(index,track.contains(document.activeElement));
  };
  let touch;
  track.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null;};
  track.ontouchend=e=>{
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if (Math.abs(dx)>50 && Math.abs(dx)>2*Math.abs(dy)) {
      if(e.cancelable) e.preventDefault();
      activate(active+(dx<0?1:-1));
    }
  };
  source.querySelector('.swiper')?.swiper?.destroy();
  cleanups.get(source)?.();
  source.replaceWith(section);
  activate(0);
  const resize=new ResizeObserver(()=>activate(active));
  resize.observe(track);
  const cleanup=()=>{
    resize.disconnect();
    clearTimeout(hoverTimer);
    window.removeEventListener('brand:visit',cleanup);
    cleanups.delete(section);
  };
  cleanups.set(section,cleanup);
  window.addEventListener('brand:visit',cleanup,{once:true});
}
