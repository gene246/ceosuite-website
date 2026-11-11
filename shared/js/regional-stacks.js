// Country office presentations, adapted from the supplied Ruixen CardStack geometry.
export function mountRegionalStacks(directory) {
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const disposers=[];
  [...directory.querySelectorAll('.regional-country')].forEach((section,sectionIndex)=>{
    const articles=[...section.querySelectorAll('article[data-office-name]')];
    const cities=articles.map(card=>card.closest('.regional-city').id);
    const cityGroups=[...section.querySelectorAll('.regional-city')];
    const layout=document.createElement('div');layout.className='country-presentation';
    const visual=document.createElement('div');visual.className='country-visual';
    const stage=document.createElement('div');stage.className='country-stack';
    stage.tabIndex=0;stage.setAttribute('role','region');stage.setAttribute('aria-label',section.querySelector('h2').textContent+' office photographs');
    const info=document.createElement('div');info.className='regional-cards country-details';
    section.classList.add('country-presented');
    if(articles.length===1) section.classList.add('country-solitary');
    if(sectionIndex%2) section.classList.add('country-reverse');
    visual.append(stage);layout.append(visual,info);section.append(layout);
    const panels=articles.map((card,i)=>{
      const panel=document.createElement('div');panel.className='country-photo';panel.dataset.index=i;
      const old=card.querySelector('.regional-card-photo');
      const image=old.querySelector('img');image.draggable=false;panel.append(image);old.remove();
      const caption=document.createElement('div');caption.className='country-photo-caption';
      const name=document.createElement('p');name.textContent=card.dataset.officeName;caption.append(name);
      const view=card.querySelector('.flow-button');view.setAttribute('data-flow-glass','');view.classList.add('country-view');caption.append(view);
      panel.append(caption);stage.append(panel);info.append(card);
      if(card.classList.contains('regional-wise')) {
        const a=document.createElement('a');a.href='../workwise/';a.className='flow-wise-link';a.textContent='Explore Work Wise ↗';card.querySelector('.regional-card-actions').append(a);
      }
      return panel;
    });
    cityGroups.forEach(group=>{
      const anchor=document.createElement('span');anchor.id=group.id;anchor.className='regional-city-anchor';section.prepend(anchor);group.remove();
    });
    let active=0,timer,visible=false,paused=false,inside=false,start=null,dragged=false;
    const controls=document.createElement('div');controls.className='country-stack-controls';
    controls.innerHTML='<button type="button" aria-label="Previous office">←</button><span role="status"></span><button type="button" aria-label="Next office">→</button><button type="button" class="country-pause">Pause</button>';
    const dots=document.createElement('div');dots.className='country-stack-dots';
    const dotButtons=articles.map((card,i)=>{
      const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Show '+card.dataset.officeName);button.onclick=()=>{select(i);sync()};dots.append(button);return button;
    });
    if(articles.length>1) visual.append(controls,dots);
    function select(index) {
      active=(index+articles.length)%articles.length;
      const width=stage.clientWidth;
      panels.forEach((panel,i)=>{
        let off=i-active;
        const alt=off>0?off-articles.length:off+articles.length;
        if(Math.abs(alt)<Math.abs(off)) off=alt;
        const abs=Math.abs(off),selected=i===active;
        panel.style.zIndex=String(100-abs);
        panel.style.transform=articles.length===1?'':`translateX(${off*Math.min(110,width*.2)}px) translateY(${selected?-12:abs*10}px) translateZ(${-abs*80}px) rotateZ(${off*12}deg) rotateX(${selected?0:12}deg) scale(${selected?1:.94})`;
        panel.style.opacity=abs>1?'0':selected?'1':'.65';
        panel.style.pointerEvents=abs>1?'none':'';
        panel.dataset.active=String(selected);
        panel.querySelector('a').tabIndex=selected?0:-1;
        panel.setAttribute('aria-hidden',String(!selected));
        articles[i].dataset.active=String(selected);articles[i].inert=!selected;
        dotButtons[i].setAttribute('aria-pressed',String(selected));
      });
      controls.querySelector('[role="status"]').textContent=`${active+1} / ${articles.length}`;
    }
    function sync() {
      clearInterval(timer);
      if(articles.length>1&&visible&&!paused&&!inside&&!motion.matches&&!document.hidden&&!window.frameElement?.inert) timer=setInterval(()=>select(active+1),5000);
      controls.lastElementChild.textContent=paused?'Play':'Pause';controls.lastElementChild.hidden=motion.matches;
      if(motion.matches&&articles.length===1) panels[0].style.transform='';
    }
    controls.firstElementChild.onclick=()=>{select(active-1);sync()};
    controls.children[2].onclick=()=>{select(active+1);sync()};
    controls.lastElementChild.onclick=()=>{paused=!paused;sync()};
    layout.onmouseenter=()=>{inside=true;sync()};layout.onmouseleave=()=>{inside=false;sync();if(articles.length===1) panels[0].style.transform=''};
    layout.onfocusin=()=>{inside=true;sync()};layout.onfocusout=e=>{if(!layout.contains(e.relatedTarget)){inside=false;sync()}};
    stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));sync()}};
    stage.onpointerdown=e=>{if(e.isPrimary&&!e.target.closest('a,button')){start={x:e.clientX,y:e.clientY};dragged=false}};
    stage.onpointercancel=()=>{start=null};
    stage.onpointerup=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4){dragged=true;select(active+(dx<0?1:-1));sync()}};
    stage.onclick=e=>{if(dragged){e.preventDefault();dragged=false;return}const panel=e.target.closest('.country-photo');if(panel&&Number(panel.dataset.index)!==active){e.preventDefault();select(Number(panel.dataset.index));sync()}};
    if(articles.length===1) stage.onpointerleave=()=>{panels[0].style.transform=''};
    if(articles.length===1) stage.onpointermove=e=>{
      if(e.pointerType!=='mouse'||motion.matches)return;
      const rect=stage.getBoundingClientRect();
      panels[0].style.transform=`rotateX(${(0.5-(e.clientY-rect.top)/rect.height)*8}deg) rotateY(${((e.clientX-rect.left)/rect.width-.5)*12}deg)`;
    };
    function revealHash(hash=location.hash) {
      if(typeof hash!=='string') hash=location.hash;
      let id;try{id=decodeURIComponent(hash.slice(1))}catch{return}
      const index=articles.findIndex((a,i)=>a.id===id||cities[i]===id);
      if(index>=0){paused=true;select(index);sync();section.scrollIntoView({behavior:'instant',block:'start'})}
    }
    const followLink=e=>{
      const a=e.target.closest('a[href]');if(!a)return;
      const url=new URL(a.href,location.href);
      if(url.pathname===location.pathname&&url.hash) revealHash(url.hash);
    };
    document.addEventListener('click',followLink,true);
    window.addEventListener('popstate',revealHash);
    const resize=new ResizeObserver(()=>select(active));resize.observe(stage);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.15});observer.observe(stage);
    window.addEventListener('hashchange',revealHash);document.addEventListener('visibilitychange',sync);window.addEventListener('brand:visibility',sync);motion.addEventListener('change',sync);
    select(0);revealHash();
    disposers.push(()=>{clearInterval(timer);document.removeEventListener('click',followLink,true);window.removeEventListener('popstate',revealHash);resize.disconnect();observer.disconnect();window.removeEventListener('hashchange',revealHash);document.removeEventListener('visibilitychange',sync);window.removeEventListener('brand:visibility',sync);motion.removeEventListener('change',sync)});
  });
  return ()=>disposers.forEach(dispose=>dispose());
}
