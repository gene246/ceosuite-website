/* Vanilla adaptation of the user-supplied Kiln Wordmark Footer by @kedhareswer.
   Geometry and weight lens live in kiln-geometry.js; links remain owned by Work Wise. */
import {layoutWord,glyphPath,lensWeights,approach,TILES,leanTile,nextTile} from './kiln-geometry.js';

export function mountWordmark(footer) {
  if (!footer || footer.dataset.kilnReady) return;
  footer.dataset.kilnReady = '';
  footer.classList.add('ww-kiln');
  const wrap = footer.querySelector('.ww-wrap');
  const top = document.createElement('div');
  top.className = 'ww-kiln-top';
  top.innerHTML = '<h2>Good work.<br>Great company.</h2><div class="ww-kiln-controls"><button type="button" class="ww-remix" aria-label="Change footer pattern">Mix it up <span aria-hidden="true">↻</span></button><button type="button" class="ww-to-top" aria-label="Back to top">↑</button></div>';
  wrap.prepend(top);
  const NS = 'http://www.w3.org/2000/svg';
  function svg(tag,attrs,parent) {
    const element = document.createElementNS(NS,tag);
    Object.entries(attrs).forEach(([key,value])=>element.setAttribute(key,value));
    parent?.append(element); return element;
  }
  const tile = svg('svg',{class:'ww-kiln-tile',preserveAspectRatio:'none','aria-hidden':'true'},footer);
  const disc = svg('ellipse',{},tile), slab = svg('rect',{y:0,height:1000},tile);
  const layout = layoutWord('work wise',10);
  const word = svg('svg',{class:'ww-kiln-word',viewBox:`0 ${layout.top-8} ${layout.width} ${layout.bottom-layout.top+16}`,role:'group','aria-label':'Interactive Work Wise wordmark'});
  const paths = [], groups = [];
  layout.letters.forEach((letter,index)=>{
    const group = svg('g',{class:'ww-kiln-letter',style:`--letter-delay:${index*55}ms`},word);
    const path = svg('path',{d:glyphPath(letter.ch,.85,letter.x)},group);
    if (letter.ch !== ' ') {
      // A full glyph cell makes hollow letters easy to tap, hover and focus.
      const hit = svg('rect',{x:letter.x,y:layout.top,width:letter.w,height:layout.bottom-layout.top,fill:'transparent','pointer-events':'all'});
      group.insertBefore(hit,path);
      group.setAttribute('role','button');group.setAttribute('tabindex','0');
      group.setAttribute('aria-label',`Animate letter ${letter.ch.toUpperCase()}`);
      group.addEventListener('click',()=>stamp(index));
      group.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();stamp(index);}});
    }
    paths.push(path);groups.push(group);
  });
  wrap.querySelector('.ww-footer-bottom').before(word);
  const hint = document.createElement('p'); hint.className='ww-wordmark-hint';hint.textContent='A little nudge goes a long way. Try the letters.';
  word.before(hint);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const centres = layout.letters.map(letter=>letter.x+letter.w/2);
  let weights = centres.map(()=>.85), targets=[...weights];
  let composition=0, current={...TILES[0]}, target={...TILES[0]}, lean=[0,0];
  let width=1,height=1,visible=false,frame=0,last=0;
  const stamps = new Set();
  function paint() {
    tile.setAttribute('viewBox',`0 0 ${width} ${height}`);
    disc.setAttribute('cx',current.cx*width);disc.setAttribute('cy',current.cy*height);
    disc.setAttribute('rx',current.r*width);disc.setAttribute('ry',current.r*width);
    slab.setAttribute('x',current.sx*width);slab.setAttribute('width',current.sw*width);slab.setAttribute('height',height);
    layout.letters.forEach((letter,index)=>paths[index].setAttribute('d',glyphPath(letter.ch,weights[index],letter.x)));
  }
  function tick(now) {
    frame=0;
    if (!visible || document.hidden || window.frameElement?.inert) return;
    const dt=last ? (now-last)/1000 : 1/60;last=now;
    const goal=leanTile(target,...lean);let busy=false;
    for(const key of ['cx','cy','r','sx','sw']) {
      const value=motion.matches ? goal[key] : approach(current[key],goal[key],.075,dt);
      current[key]=Math.abs(value-goal[key])<.0001 ? goal[key] : value;
      busy ||= current[key]!==goal[key];
    }
    weights=weights.map((weight,index)=>{
      const value=motion.matches ? targets[index] : approach(weight,targets[index],.16,dt);
      const next=Math.abs(value-targets[index])<.001 ? targets[index] : value;
      busy ||= next!==targets[index];return next;
    });
    paint();if(busy)frame=requestAnimationFrame(tick);
  }
  function kick(){if(!frame&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(tick);}}
  function reset(){lean=[0,0];targets=centres.map(()=>.85);kick();}
  function turn(){composition=nextTile(composition);target={...TILES[composition]};footer.dataset.pattern=String(composition);kick();}
  function stamp(index){
    if(motion.matches)return;
    weights[index]=Math.min(1.6,weights[index]+.55);kick();
    const animation=paths[index].animate([{transform:'none'},{transform:'scale(1.05,.8)',offset:.25},{transform:'scale(.98,1.05)',offset:.6},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.7,.3,1)'});
    stamps.add(animation);animation.finished.catch(()=>{}).finally(()=>stamps.delete(animation));
  }
  const resize=new ResizeObserver(entries=>{const rect=entries[0].contentRect;width=rect.width;height=rect.height;paint();});
  resize.observe(footer);
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible){footer.classList.add('ww-kiln-shown');kick();}
    else {cancelAnimationFrame(frame);frame=0;reset();}
  },{threshold:0});
  observer.observe(footer);
  footer.addEventListener('pointermove',event=>{
    if(motion.matches||event.pointerType==='touch')return;
    const rect=footer.getBoundingClientRect();lean=[(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1];kick();
  });
  footer.addEventListener('pointerleave',reset);
  word.addEventListener('pointermove',event=>{
    if(motion.matches||event.pointerType==='touch')return;
    const rect=word.getBoundingClientRect();targets=lensWeights(centres,(event.clientX-rect.left)/rect.width*layout.width,.85,.55,150);kick();
  });
  word.addEventListener('pointerleave',()=>{targets=centres.map(()=>.85);kick();});
  footer.addEventListener('click',event=>{if(!event.target.closest('a,button,.ww-kiln-word')&&!getSelection()?.toString())turn();});
  footer.querySelector('.ww-remix').addEventListener('click',turn);
  footer.querySelector('.ww-to-top').addEventListener('click',()=>{
    document.querySelector('.ww-logo')?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
  });
  motion.addEventListener('change',()=>{stamps.forEach(animation=>animation.cancel());reset();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;reset();}else kick();});
  window.addEventListener('brand:visibility',()=>{cancelAnimationFrame(frame);frame=0;reset();});
  paint();
}
