import {cities} from './office-globe-data.js';
import {mountArcCarousel} from './office-arc-carousel.js';
import {mountHomeSqueeze} from './home-office-squeeze.js';

const directory = new Map(cities.flatMap(city=>city.offices.map(office=>[office.name,office])));
const cleanups = new WeakMap();

export function mountHomeCarousel(source,base,offices) {
  const records = new Map(offices.map(office=>[office.slug,office]));
  const featured = ['centennial-tower','parnas-tower','k11-atelier-victoria-dockside','one-pacific-place'];
  const locale=document.documentElement.dataset.locale;
  const locations = new Map(cities.flatMap(city=>city.offices.map(office=>{
    const slug=new URL(office.href,base).pathname.split('/').at(-1).replace(/\.html$/,'');
    return [slug,{office,city:city.name}];
  })));
  const entries=featured.flatMap(slug=>{
    const location=locations.get(slug);
    if(!location)return [];
    const {office,city}=location;
    const copy=office.translations?.[locale];
    const cover=records.get(slug)?.cover;
    return [{name:copy?.name||office.name,city:copy?.city||city,office,
      src:new URL(cover||office.cover||office.image,base).href}];
  });
  if(!entries.length) return;
  if (document.documentElement.dataset.site==='ceosuite' && source.closest('main.ceo-home-flow')) mountHomeSqueeze(source,base,entries);
  else renderCarousel(source,base,entries);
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
    const servicePage = Boolean(source.closest('main')?.querySelector(':scope > .ceo-service-text-and-image,:scope > .ceo-office-banner-slider'));
    mountArcCarousel(source,base,entries,home,servicePage);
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
  let active=0,hoverTimer,scrollTimer;
  function activate(index,focusPanel=false,reveal=true) {
    active=(index+panels.length)%panels.length;
    // All cards remain readable; controls scroll the rail instead of hiding captions.
    panels.forEach((panel,i)=>{
      panel.hidden=false;
      panel.classList.toggle('expanded',i===active);
      const opener=panel.querySelector('button');
      opener.setAttribute('aria-pressed',String(i===active));
      // Captions and links remain available on every card, including on touch.
      const caption=panel.querySelector('.squeeze-caption');
      caption.inert=false;
      caption.removeAttribute('aria-hidden');
    });
    section.querySelector('.squeeze-count').textContent=String(active+1).padStart(2,'0')+' / '+String(panels.length).padStart(2,'0');
    section.querySelector('[role=status]').textContent=entries[active].name+', '+entries[active].city;
    const current=panels[active], bounds=track.getBoundingClientRect(), cardBounds=current.getBoundingClientRect();
    if(reveal && (cardBounds.left<bounds.left-1 || cardBounds.right>bounds.right+1)) {
      track.scrollTo({left:track.scrollLeft+cardBounds.left-bounds.left-(track.clientWidth-current.clientWidth)/2,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    if (focusPanel) current.querySelector('a')?.focus({preventScroll:true});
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
  // Native touch scrolling keeps momentum and vertical page gestures intact.
  track.addEventListener('scroll',()=>{
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{
      const bounds=track.getBoundingClientRect(),center=bounds.left+bounds.width/2;
      const nearest=panels.reduce((best,panel,index)=>{
        const rect=panel.getBoundingClientRect(),distance=Math.abs(rect.left+rect.width/2-center);
        return distance<best.distance?{index,distance}:best;
      },{index:active,distance:Infinity});
      activate(nearest.index,false,false);
    },120);
  },{passive:true});
  source.querySelector('.swiper')?.swiper?.destroy();
  cleanups.get(source)?.();
  source.replaceWith(section);
  activate(0);
  const resize=new ResizeObserver(()=>activate(active));
  resize.observe(track);
  const cleanup=()=>{
    resize.disconnect();
    clearTimeout(hoverTimer);clearTimeout(scrollTimer);
    window.removeEventListener('brand:visit',cleanup);
    cleanups.delete(section);
  };
  cleanups.set(section,cleanup);
  window.addEventListener('brand:visit',cleanup,{once:true});
}
