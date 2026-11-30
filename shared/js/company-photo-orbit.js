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
  controls.innerHTML = '<button type="button" aria-label="Previous office photo">←</button><span class="orbit-counter" aria-hidden="true"></span><button type="button" aria-label="Next office photo" data-carousel-next>→</button>';
  orbit.append(controls);
  let current = 0;
  function select(index) {
    current = (index+photos.length)%photos.length;
    photos.forEach((photo,i)=>{
      photo.dataset.position = ['front','right','left'][(i-current+3)%3];
      photo.setAttribute('aria-hidden',String(i!==current));
    });
    controls.querySelector('.orbit-counter').textContent = String(current+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  }
  controls.firstElementChild.onclick = ()=>select(current-1);
  controls.lastElementChild.onclick = ()=>select(current+1);
  select(0);
  dispose = ()=>controls.remove();
}
mount();
window.addEventListener('brand:visit',mount);
