// Circular photo composition inspired by Maxim Bortnikov's Circular Testimonials.
// https://21st.dev/@maxim.bort.devel/components/circular-testimonials
// Keep company copy static; only the three original photographs rotate.
let dispose = () => {};
function mount() {
  dispose();
  const orbit = document.querySelector('.company-photo-orbit');
  if (!orbit) return;
  const photos = [...orbit.querySelectorAll('img')];
  if (photos.length !== 3) return;
  orbit.setAttribute('role','region');
  orbit.setAttribute('aria-label','CEO SUITE office photographs');
  const controls = document.createElement('div');
  controls.className = 'orbit-controls';
  controls.innerHTML = '<button type="button" aria-label="Previous office photo">←</button><span class="orbit-counter" aria-hidden="true"></span><button type="button" aria-label="Next office photo">→</button><button type="button" class="orbit-pause" aria-label="Pause photo rotation">Pause</button>';
  orbit.append(controls);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, timer, visible = false, paused = false, hovered = false;
  function select(index) {
    current = (index+photos.length)%photos.length;
    photos.forEach((photo,i)=>{
      photo.dataset.position = ['front','right','left'][(i-current+3)%3];
      photo.setAttribute('aria-hidden',String(i!==current));
    });
    controls.querySelector('.orbit-counter').textContent = `${current+1} / ${photos.length}`;
  }
  function sync() {
    clearInterval(timer);
    if (visible && !paused && !hovered && !motion.matches && !document.hidden && orbit.isConnected && !window.frameElement?.inert)
      timer = setInterval(()=>select(current+1),5000);
    controls.lastElementChild.textContent = paused ? 'Play' : 'Pause';
    controls.lastElementChild.setAttribute('aria-label',`${paused?'Resume':'Pause'} photo rotation`);
    controls.lastElementChild.hidden = motion.matches;
  }
  controls.firstElementChild.onclick = ()=>{select(current-1);sync()};
  controls.children[2].onclick = ()=>{select(current+1);sync()};
  controls.lastElementChild.onclick = ()=>{paused=!paused;sync()};
  const enter = ()=>{hovered=true;sync()};
  const leave = ()=>{hovered=false;sync()};
  orbit.addEventListener('mouseenter',enter);
  orbit.addEventListener('mouseleave',leave);
  orbit.addEventListener('focusin',enter);
  const blur = e=>{if(!orbit.contains(e.relatedTarget)) leave()};
  orbit.addEventListener('focusout',blur);
  const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.15});
  observer.observe(orbit);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('brand:visibility',sync);
  motion.addEventListener('change',sync);
  select(0);
  sync();
  dispose = ()=>{
    clearInterval(timer);observer.disconnect();controls.remove();
    document.removeEventListener('visibilitychange',sync);
    window.removeEventListener('brand:visibility',sync);
    motion.removeEventListener('change',sync);
    orbit.removeEventListener('mouseenter',enter);orbit.removeEventListener('mouseleave',leave);
    orbit.removeEventListener('focusin',enter);orbit.removeEventListener('focusout',blur);
  };
}
mount();
window.addEventListener('brand:visit',mount);
