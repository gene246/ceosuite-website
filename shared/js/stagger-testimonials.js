const mountedStories=new WeakMap();

export function mountTestimonials(section) {
  if(mountedStories.has(section)) {mountedStories.get(section)();return;}
  if (section.querySelector('.stagger-controls')) return;
  const track = section.querySelector('.stagger-track');
  // The recovered About page repeats one identical quote. Present each unique
  // story once while retaining the original source nodes and every distinct story.
  const signatures=new Set();
  const cards=[...track.querySelectorAll(':scope > figure')].filter(card=>{
    const signature=card.textContent.replace(/\s+/g,' ').trim();
    if(signatures.has(signature)) {
      card.hidden=true;card.inert=true;card.dataset.duplicateStory='true';
      card.setAttribute('aria-hidden','true');return false;
    }
    signatures.add(signature);return true;
  });
  if (!cards.length) return;
  const controls = document.createElement('div');
  controls.className = 'stagger-controls';
  controls.innerHTML = '<button type="button" aria-label="Previous testimonial"><span class="flow-arrow" aria-hidden="true">←</span></button><span role="status"></span><button type="button" aria-label="Next testimonial" data-carousel-next><span class="flow-arrow" aria-hidden="true">→</span></button>';
  section.append(controls);
  section.classList.add('stagger-ready','glass-stories','perspective-stories');
  section.setAttribute('aria-roledescription','carousel');
  section.tabIndex = 0;
  let current = 0, columns = 0;
  function select(index) {
    current = (index + cards.length) % cards.length;
    columns = Math.min(cards.length, section.clientWidth < 700 ? 1 : section.clientWidth < 1100 ? 2 : 3);
    track.style.setProperty('--story-columns',columns);
    cards.forEach((card,i)=>{
      const offset = (i-current+cards.length)%cards.length;
      const side = offset===0 ? 0 : offset===1 ? 1 : offset===cards.length-1 ? -1 : 2;
      const visible = Math.abs(side)<=1;
      card.dataset.side=String(side);
      card.onclick=()=>{if(side===-1 || side===1) select(current+side)};
      card.style.gridColumn = 1;
      card.dataset.visible = String(visible);
      card.removeAttribute('data-tier');
      card.setAttribute('aria-hidden',String(offset!==0));
      card.inert = !visible;
    });
    controls.hidden = cards.length < 2;
    controls.querySelector('[role="status"]').textContent = String(current+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
  }
  controls.firstElementChild.onclick = ()=>select(current-1);
  controls.lastElementChild.onclick = ()=>select(current+1);
  section.onkeydown = event=>{
    if (event.key!=='ArrowRight' && event.key!=='ArrowLeft') return;
    event.preventDefault();
    select(current+(event.key==='ArrowRight'?1:-1));
  };
  let start;
  track.onpointerdown = event=>{
    if(event.isPrimary && event.pointerType==='touch') start={x:event.clientX,y:event.clientY};
  };
  track.onpointercancel = ()=>{start=null};
  track.onpointerup = event=>{
    if (!start || !event.isPrimary) return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    start=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>1.5*Math.abs(dy)) select(current+(dx<0?1:-1));
  };
  const resize = new ResizeObserver(()=>{
    const next=Math.min(cards.length,section.clientWidth<700?1:section.clientWidth<1100?2:3);
    if(next!==columns) select(current);
  });
  const suspend=()=>{
    if(section.isConnected) return;
    resize.disconnect();
    window.removeEventListener('brand:visit',suspend);
  };
  const resume=()=>{
    resize.observe(section);
    window.addEventListener('brand:visit',suspend);
    select(current);
  };
  mountedStories.set(section,resume);
  resume();
}
