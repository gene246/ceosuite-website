// Vanilla-DOM adaptation of yura's supplied 21st.dev carousel-squeeze.
// Homepage only: four weighted columns plus a repeating tail slat.
const {reflectPhotoGlass} = document.documentElement.dataset.site === 'ceosuite'
  ? await import('./photo-glass.js') : {reflectPhotoGlass:()=>{}};
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/home-office-squeeze.css',import.meta.url);document.head.append(sheet);
export function mountHomeSqueeze(source,base,entries){
 const section=document.createElement('section');section.className='home-office-squeeze office-squeeze';section.id='office-locations';
 section.setAttribute('aria-label','Featured Offices');section.setAttribute('aria-roledescription','carousel');
 section.innerHTML='<header class="squeeze-heading"><h2>Featured Offices</h2><div class="squeeze-nav"><span class="squeeze-count" aria-hidden="true"></span><button type="button" aria-label="Previous office">←</button><button type="button" aria-label="Next office">→</button></div></header><div class="home-squeeze-window"><div class="home-squeeze-strip"></div></div><span class="sr-only" role="status"></span>';
 const track=section.querySelector('.home-squeeze-strip'),viewport=track.parentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const wrap=n=>(n+entries.length)%entries.length;
 const deckSize=entries.length===1?1:entries.length+1;
 let cards=[],index=0,column=0,hover=-1,timer=0,raf=0,busy=false,queued=0,disposed=false;
 function card(slide){
  const place=entries[slide],panel=document.createElement('div');panel.className='squeeze-panel';panel.dataset.slide=slide;
  const img=new Image();img.src=place.src;img.alt='';img.loading='lazy';img.draggable=false;
  const opener=document.createElement('button');opener.type='button';opener.className='squeeze-strip';opener.setAttribute('aria-label','Show '+place.name+', '+place.city);
  const caption=document.createElement('div');caption.className='squeeze-caption';
  const city=document.createElement('span');city.textContent=place.city;
  const title=document.createElement('h3');title.textContent=place.name;
  const link=document.createElement('a');link.href=new URL(place.office.href,base);link.textContent='View Office ↗';link.setAttribute('aria-label','View office at '+place.name);
  caption.append(city,title,link);panel.append(img,opener,caption);
  opener.onclick=()=>{const position=cards.indexOf(panel);if(position>0)step(position);else link.focus({preventScroll:true});};
  panel.onpointerenter=e=>{if(e.pointerType==='mouse'&&!busy){hover=cards.indexOf(panel);layout();}};
  panel.onpointerleave=()=>{hover=-1;layout();};
  return panel;
 }
 function layout(){
  if(disposed)return;
  const w=viewport.clientWidth,phone=matchMedia('(max-width: 700px)').matches,h=Math.min(320,Math.max(260,w*.27));
  const gap=phone?w*.015:w<600?8:12,slat=phone?w*.018:8;
  const hero=deckSize===1?w:phone?w*.76:Math.min(h*16/9,w*.78);
  const room=Math.max(0,w-hero-(phone?(deckSize-1)*gap:8+3*gap)-slat);
  section.style.setProperty('--sq-height',h+'px');section.style.setProperty('--sq-image',hero+'px');
  const shares=[-.06,.61,.3,.15],stretched=[0,.71,.4,.25],squeezed=[-.12,.59,.28,.13],mobileShares=[0,.57,.29,.14];
  const mobileTotal=mobileShares.slice(0,entries.length).reduce((a,b)=>a+b,0)||1;
  cards.forEach((panel,i)=>{
   const col=i+column,share=phone?mobileShares[col]/mobileTotal:hover<0?shares[col]:hover===i?stretched[col]:squeezed[col];
   const width=col<0||col>=entries.length?slat:(col===0?hero:0)+room*share;
   panel.style.width=Math.max(slat,width)+'px';panel.style.marginLeft=i===0?'0px':(phone||col<4?gap:8)+'px';
   panel.classList.toggle('expanded',col===0);
   const opener=panel.querySelector('.squeeze-strip'),caption=panel.querySelector('.squeeze-caption');
   opener.setAttribute('aria-pressed',String(col===0));opener.tabIndex=col>=0&&col<entries.length?0:-1;
   opener.disabled=col<0||col>=entries.length;
   caption.inert=col!==0;caption.setAttribute('aria-hidden',String(col!==0));
   reflectPhotoGlass(caption,(col-1)/3);
  });
  track.style.transform=`translateX(${column*(slat+gap)}px)`;
 }
 function announce(){section.querySelector('.squeeze-count').textContent=String(index+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');section.querySelector('[role=status]').textContent=entries[index].name+', '+entries[index].city;}
 function settle(){
  if(disposed)return;
  track.classList.add('is-still');
  const removed=column<0?cards.splice(0,-column):cards.splice(deckSize);
  removed.forEach(panel=>panel.remove());column=0;hover=-1;layout();
  raf=requestAnimationFrame(()=>{track.classList.remove('is-still');busy=false;if(queued){const by=queued;queued=0;step(by);}});
 }
 function step(by){
  if(entries.length<2||!by)return;
  if(busy){queued+=by;return;}
  by=Math.sign(by)*Math.min(Math.abs(by),entries.length);
  busy=true;hover=-1;index=wrap(index+by);announce();
  if(by>0){for(let n=0;n<by;n++){const panel=card(wrap(Number(cards.at(-1).dataset.slide)+1));cards.push(panel);track.append(panel);}layout();track.getBoundingClientRect();column=-by;layout();}
  else{
   track.classList.add('is-still');for(let n=0;n<-by;n++){const panel=card(wrap(Number(cards[0].dataset.slide)-1));cards.unshift(panel);track.prepend(panel);}
   column=by;layout();track.getBoundingClientRect();track.classList.remove('is-still');column=0;layout();
  }
  timer=setTimeout(settle,reduced.matches?0:1020);
 }
 for(let n=0;n<deckSize;n++){const panel=card(wrap(n));cards.push(panel);track.append(panel);}
 section.querySelector('.squeeze-nav').hidden=entries.length===1;
 const [prev,next]=section.querySelectorAll('.squeeze-nav button');prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 section.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();step(e.key==='Home'?-index:e.key==='End'?entries.length-1-index:e.key==='ArrowRight'?1:-1);};
 let startX=0,startY=0;viewport.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
 viewport.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);},{passive:true});
 source.querySelector('.swiper')?.swiper?.destroy();source.replaceWith(section);layout();announce();
 const resize=new ResizeObserver(layout);resize.observe(viewport);
 const cleanup=()=>{disposed=true;clearTimeout(timer);cancelAnimationFrame(raf);resize.disconnect();};window.addEventListener('brand:visit',cleanup,{once:true});
}
