export function openOnComputer(start) {
  const touch = matchMedia('(any-pointer: coarse)');
  const precise = matchMedia('(any-pointer: fine)');
  const notice = document.getElementById('desktop-notice');
  let started = false;

  function update() {
    // Use the display size so browser zoom and narrow desktop windows still work.
    const {width,height} = window.screen;
    const supported = Math.max(width,height) >= 800 && Math.min(width,height) >= 480 &&
      (!touch.matches || precise.matches);
    const previous = document.body.dataset.access;
    document.body.dataset.access = supported ? 'ready' : 'blocked';
    notice.hidden = supported;
    if(!supported && previous==='ready') {
      document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close('cancel'));
      notice.focus({preventScroll:true});
    }
    if(supported && !started) {
      started = true;
      start();
    }
  }

  window.addEventListener('resize',update);
  touch.addEventListener('change',update);
  precise.addEventListener('change',update);
  update();
}
