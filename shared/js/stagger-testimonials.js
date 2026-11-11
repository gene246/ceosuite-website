export function mountTestimonials(section) {
  if (section.querySelector('.stagger-controls')) return;
  const track = section.querySelector('.stagger-track');
  const cards = [...track.children];
  if (cards.length < 2) return;
  const controls = document.createElement('div');
  controls.className = 'stagger-controls';
  controls.innerHTML = '<button type="button" aria-label="Previous testimonial"><span class="flow-arrow" aria-hidden="true">←</span></button><span role="status"></span><button type="button" aria-label="Next testimonial"><span class="flow-arrow" aria-hidden="true">→</span></button>';
  section.append(controls);
  section.classList.add('stagger-ready');
  section.tabIndex = 0;
  let current = 0;
  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card,i)=>{
      let offset = (i-current+cards.length)%cards.length;
      if (offset>cards.length/2) offset-=cards.length;
      card.style.setProperty('--offset',offset);
      card.dataset.tier = offset===0?'front':Math.abs(offset)%2?'low':'high';
      card.setAttribute('aria-hidden',String(offset!==0));
    });
    controls.querySelector('[role="status"]').textContent = (current+1)+' / '+cards.length;
  }
  controls.firstElementChild.onclick = ()=>select(current-1);
  controls.lastElementChild.onclick = ()=>select(current+1);
  section.onkeydown = event=>{
    if (event.key!=='ArrowRight' && event.key!=='ArrowLeft') return;
    event.preventDefault();
    select(current+(event.key==='ArrowRight'?1:-1));
  };
  let start,swiped=false;
  track.onpointerdown = event=>{
    swiped=false;
    if(event.isPrimary && event.pointerType==='touch') start={x:event.clientX,y:event.clientY};
  };
  track.onpointercancel = ()=>{start=null};
  track.onpointerup = event=>{
    if (!start || !event.isPrimary) return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    start=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>1.5*Math.abs(dy)){swiped=true;select(current+(dx<0?1:-1));}
  };
  track.onclick = event=>{
    const i=cards.indexOf(event.target.closest('figure'));
    if (!swiped && i>=0 && i!==current) select(i);
    swiped=false;
  };
  select(0);
}
