// Each star has its own depth. Nearby stars bend away from the pointer.
export function mountPricingStars(canvas) {
  if(document.documentElement.dataset.theme==='ivory'&&!canvas.closest('.office-atlas'))return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const section = canvas.parentElement;
  const hero = canvas.classList.contains('hero-stars');
  const atlas = canvas.closest('.office-atlas');
  const mapView = () => atlas && ['map','details'].includes(atlas.dataset.phase);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = Array.from({length:8}, (_,i)=>({alpha:.52+.48*i/7,delay:i*45,stars:[]}));
  const arrivalDuration = 1000;
  const arrivalEnd = arrivalDuration + layers.at(-1).delay;
  let arrival = reduced.matches ? arrivalEnd : 0;
  let width = 0, height = 0, frame = 0, previous = 0, time = 0;
  let pointer = null, visible = false;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    let seed = 31;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (const layer of layers) layer.stars.length = 0;
    const count = Math.min(hero || atlas ? 150 : 420, Math.ceil(width * height / (hero || atlas ? 9500 : 3000)));
    for (let i=0;i<count;i++) {
      const star = {x:random()*width, y:random()*height, depth:random(), phase:random()*Math.PI*2, dx:0, dy:0};
      star.entryX = Math.cos(star.phase)*Math.min(width*.22,160);
      star.entryY = (0.5+star.depth)*Math.min(height*.13,90);
      layers[Math.floor(star.depth*layers.length)].stars.push(star);
    }
    draw(0);
  }

  function draw(dt) {
    const ease = 1 - Math.exp(-dt/95);
    const scrollOffset = reduced.matches ? 0 : Math.max(-30,Math.min(30,-section.getBoundingClientRect().top*.035));
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fff';
    for (const layer of layers) {
      const progress = Math.min(1,Math.max(0,(arrival-layer.delay)/arrivalDuration));
      if (!progress) continue;
      const remaining = (1-progress)**3;
      ctx.globalAlpha = layer.alpha*(1-remaining);
      ctx.beginPath();
      for (const star of layer.stars) {
        const x = (star.x + time*(.0015+.002*star.depth)) % (width+20) - 10 + star.entryX*remaining + Math.sin(time/5100 + star.phase)*7*star.depth;
        const y = (star.y + time*(.0008+.0015*star.depth)) % (height+20) - 10 + star.entryY*remaining + Math.cos(time/6200 + star.phase)*8*star.depth;
        let dx = 0, dy = 0;
        if (pointer) {
          const vx = x-pointer.x, vy = y-pointer.y;
          const distance = Math.max(1, Math.hypot(vx,vy));
          const push = Math.max(0, 1-distance/185)**2 * (hero || atlas ? 16 : 40 + 60*star.depth);
          dx = vx/distance*push + (pointer.x/width-.5)*48*star.depth;
          dy = vy/distance*push + (pointer.y/height-.5)*30*star.depth;
        }
        star.dx += (dx-star.dx)*ease;
        dy += scrollOffset*star.depth;
        star.dy += (dy-star.dy)*ease;
        const radius = .55 + star.depth*1.05;
        ctx.moveTo(x+star.dx+radius,y+star.dy);
        ctx.arc(x+star.dx, y+star.dy, radius, 0, Math.PI*2);
      }
      ctx.fill();
    }
  }

  function tick(now) {
    if (reduced.matches || !visible || document.hidden || mapView()) return;
    const dt = Math.max(0,Math.min(now-previous,64));
    time += dt;
    arrival = Math.min(arrivalEnd,arrival+dt);
    previous = now;
    section.style.setProperty('--glass-drift', (Math.sin(time/8000)*12)+'%');
    draw(dt);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      pointer = null;
      time = 0;
      arrival = arrivalEnd;
      for (const layer of layers) {
        for (const star of layer.stars) star.dx = star.dy = 0;
      }
      draw(0);
    } else if (visible && !document.hidden && !mapView()) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function follow(event) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const rect = canvas.getBoundingClientRect();
    pointer = {x:event.clientX-rect.left, y:event.clientY-rect.top};
  }
  function reset() { pointer = null; }
  const sizing = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting && (arrival>0 || entry.intersectionRatio>=.1);
    if (!visible) reset();
    sync();
  },{threshold:[0,.1]});
  sizing.observe(canvas);
  const phaseObserver = atlas ? new MutationObserver(sync) : null;
  phaseObserver?.observe(atlas,{attributes:true,attributeFilter:['data-phase']});
  viewport.observe(section);
  section.addEventListener('pointermove',follow);
  section.addEventListener('pointerleave',reset);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return ()=>{
    cancelAnimationFrame(frame);
    sizing.disconnect();
    phaseObserver?.disconnect();
    viewport.disconnect();
    reduced.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    section.removeEventListener('pointermove',follow);
    section.removeEventListener('pointerleave',reset);
  };
}
