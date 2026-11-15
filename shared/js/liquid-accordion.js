// Nimbus UI Spillway material adapted to existing DOM disclosures and navigation.
// Content, links and expansion state remain owned by brand-pages.js / ui.js.
import {VERT, FRAG} from './liquid-accordion-shader.js';
const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('../css/liquid-accordion.css',import.meta.url);document.head.append(sheet);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), groups=new Map();
const selector='main [data-disclosure]:not(.js-compare-mobile),main .accordion';
function mount(root,items){
 root.classList.add('liquid-accordion');
 const faq=items.every(item=>item.querySelector('.faq-question'));
 root.classList.toggle('liquid-accordion-faq',faq);
 for(const item of items){
  const button=item.querySelector('.disclosure-button,button.faq-question,.accordion__trigger');
  if(button&&faq&&!button.querySelector('.accordion-drop')){
   const label=document.createElement('span');label.className='accordion-label';label.append(...button.childNodes);
   const icon=document.createElement('span');icon.className='accordion-drop';icon.setAttribute('aria-hidden','true');button.append(label,icon);
  }
 }
 const glass=document.createElement('span');glass.className='accordion-glass';glass.setAttribute('aria-hidden','true');
 const pool=document.createElement('span'),canvas=document.createElement('canvas');
 pool.className='accordion-pool';canvas.className='accordion-water';
 pool.setAttribute('aria-hidden','true');canvas.setAttribute('aria-hidden','true');root.append(glass,pool,canvas);
 let gl,program,buffer,shaders=[],uniforms={},frame=0,last=0,time=0,visible=false,target=null,current=null,mouse=[0,0,0],disposed=false,lastOpen=null;
 let hoverItem=null,lastPaint=0,glFailed=false;
 const canRender=()=>visible&&root.isConnected&&!document.hidden&&!window.frameElement?.inert&&!root.matches('.faq-tab-content:not(.active)')&&getComputedStyle(root).display!=='none'&&getComputedStyle(root).opacity!=='0';
 function releaseGL(){if(gl){gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));gl.clear(gl.COLOR_BUFFER_BIT);}gl=null;program=null;buffer=null;shaders=[];root.dataset.water='off';}
 let bodies=null,lead=0,lagUntil=0,moving=false,split=false,drops=[],ripples=[],openItem=items.find(e=>e.matches('.active,.is-open,[open]'))||null;
 const body=values=>({p:[...values],v:[0,0,0,0]});
 function initGL(){
 if(gl||glFailed||reduced.matches||matchMedia('(forced-colors: active)').matches)return;
 try {
  gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
  if(gl){
   program=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
    const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader unavailable');gl.attachShader(program,s);
   }
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program unavailable');
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   for(const name of ['uRes','uDpr','uTime','uCard','uBox','uBoxR','uSat','uRip','uMouse','uFront','uDark','uAmb'])uniforms[name]=gl.getUniformLocation(program,name);
  }
 }catch{releaseGL();glFailed=true;}
 if(!gl)glFailed=true;
 root.dataset.water=gl?'on':'off';
 }
 function measure(){
  const r=root.getBoundingClientRect(),open=items.find(e=>e.matches('.active,.is-open,[open]'))||hoverItem;
  if(open){lastOpen=open;const b=open.getBoundingClientRect();target=[b.left-r.left+b.width/2+14,b.top-r.top+b.height/2+14,b.width/2-2,b.height/2-1];
   pool.style.cssText=`left:${b.left-r.left}px;top:${b.top-r.top}px;width:${b.width}px;height:${b.height}px;opacity:1`;
  }else{const icon=lastOpen?.querySelector('.accordion-drop'),b=(icon||lastOpen?.querySelector('.faq-question,.postition-title,.button-collpase,.accordion__trigger'))?.getBoundingClientRect();target=b?[b.left-r.left+(icon?b.width/2:b.width)+14, b.top-r.top+b.height/2+14,0,0]:[14,14,0,0];pool.style.opacity='0';}
  current ||= [...target];bodies ||= [body(target),body(target)];
  const dpr=Math.min(devicePixelRatio,1.75),height=Math.ceil((r.height+28)/96)*96,w=Math.round((r.width+28)*dpr),h=Math.round(height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.width=r.width+28+'px';canvas.style.height=height+'px';}
 }
 function draw(now){
  frame=0;if(disposed||!canRender())return;
  // Keep transitions fluid; steady visible water needs only 30 GPU draws/second.
  const interval=moving||drops.length||ripples.length?1000/60:1000/30;
  if(now-lastPaint<interval){frame=requestAnimationFrame(draw);return;}lastPaint=now;
  const dt=Math.min((now-last)/1000||.016,1/30);last=now;time+=dt;
  let still=true;
  for(let i=0;i<2;i++){
   const B=bodies[i],head=i===lead;
   if(reduced.matches){B.p=[...target];B.v.fill(0);continue;}
   const f=!head&&now<lagUntil?.04:1;
   for(let j=0;j<4;j++){
    const k=j===3?(head?260:90):(head?210:60),c=j===3?(head?22:14):(head?25:13);
    B.v[j]+=(k*(target[j]-B.p[j])-c*B.v[j])*dt*f;
    B.p[j]+=B.v[j]*dt;if(j>1)B.p[j]=Math.max(0,B.p[j]);
    if(Math.abs(target[j]-B.p[j])>.3||Math.abs(B.v[j])>1.5)still=false;
   }
  }
  const head=bodies[lead],tail=bodies[1-lead],gap=Math.abs(head.p[1]-tail.p[1])-(head.p[3]+tail.p[3]);
  if(!reduced.matches&&!split&&moving&&gap>4&&openItem){
   split=true;const top=Math.min(head.p[1],tail.p[1])+(head.p[1]<tail.p[1]?head.p[3]:tail.p[3]);
   [.25,.55,.85].forEach((t,j)=>drops.push({x:head.p[0]+(j-1)*root.clientWidth*.09,y:top+gap*t,vx:(j-1)*26,vy:(head.v[1]+tail.v[1])*.4,r:9-j*1.5,k:70+j*35}));
  }
  drops=reduced.matches?[]:drops.filter(d=>{
   d.vx+=(25*(head.p[0]-d.x)-6*d.vx)*dt;d.vy+=(d.k*(head.p[1]-d.y)-9*d.vy)*dt;
   d.x+=d.vx*dt;d.y+=d.vy*dt;
   if(Math.abs(head.p[1]-d.y)<head.p[3]*.85||head.p[3]<6)d.r-=dt*30;
   return d.r>.6;
  });
  if(moving&&still&&!drops.length){moving=false;if(!reduced.matches&&openItem)ripples.push([target[0],target[1]-target[3]+22,0,split?1.1:.6]);}
  ripples=reduced.matches?[]:ripples.filter(r=>(r[2]+=dt)<2.4);
  current=head.p;
  const thin=Math.max(0,Math.min(1,gap/70));
  const shape=(B,k)=>{const w=B.p[2]*(1-k*thin),h=B.p[3];return {box:[B.p[0],B.p[1],w>1&&h>1?w:0,h],r:Math.max(0,Math.min(20+(Math.min(w,h)-20)*thin,w,h))};};
  const hs=shape(head,.22),ts=shape(tail,.5);
  if(gl){
   gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);
   gl.uniform2f(uniforms.uRes,root.clientWidth+28,parseFloat(canvas.style.height));gl.uniform1f(uniforms.uDpr,Math.min(devicePixelRatio,1.75));
   gl.uniform1f(uniforms.uTime,time);gl.uniform4f(uniforms.uCard,14,14,root.clientWidth,root.clientHeight);
   gl.uniform4fv(uniforms.uBox,new Float32Array([...hs.box,...ts.box]));gl.uniform1fv(uniforms.uBoxR,new Float32Array([hs.r,ts.r]));
   const sats=new Float32Array(16),rips=new Float32Array(24);
   drops.slice(0,4).forEach((d,i)=>sats.set([d.x,d.y,d.r,0],i*4));ripples.slice(-6).forEach((r,i)=>rips.set(r,i*4));
   gl.uniform4fv(uniforms.uSat,sats);gl.uniform4fv(uniforms.uRip,rips);
   gl.uniform3fv(uniforms.uMouse,mouse);gl.uniform3f(uniforms.uFront,current[1]+current[3],reduced.matches?0:Math.min(Math.abs(head.v[3])*.012,4.5),0);
   gl.uniform1f(uniforms.uDark,0);gl.uniform1f(uniforms.uAmb,reduced.matches?0:1);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  if(gl&&!reduced.matches&&(openItem||hoverItem||!still||moving||drops.length||ripples.length))frame=requestAnimationFrame(draw);
  else if(gl&&!openItem&&!hoverItem)gl.clear(gl.COLOR_BUFFER_BIT);
 }
 function start(){if(frame||disposed||!canRender())return;measure();if(!openItem&&!hoverItem&&!moving&&!ripples.length&&!drops.length)return;initGL();last=performance.now();frame=requestAnimationFrame(draw);}
 const resize=new ResizeObserver(()=>{if(canRender()){measure();start();}});resize.observe(root);items.forEach(item=>resize.observe(item));
 const intersection=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();else{cancelAnimationFrame(frame);frame=0;releaseGL();}});intersection.observe(root);
 const changes=new MutationObserver(()=>{
  if(!canRender()){cancelAnimationFrame(frame);frame=0;hoverItem=null;releaseGL();return;}
  const next=items.find(e=>e.matches('.active,.is-open,[open]'))||null;
  if(next!==openItem){const previous=openItem;openItem=next;measure();
   if(next&&!previous&&!hoverItem){const icon=next.querySelector('.accordion-drop'),r=root.getBoundingClientRect(),b=icon?.getBoundingClientRect();if(b)bodies=[body([b.left-r.left+b.width/2+14,b.top-r.top+b.height/2+14,0,0]),body([b.left-r.left+b.width/2+14,b.top-r.top+b.height/2+14,0,0])];}
   lead=Math.abs(target[1]-bodies[0].p[1])<=Math.abs(target[1]-bodies[1].p[1])?0:1;lagUntil=performance.now()+(previous&&next?120:0);moving=true;split=false;}
  start();
 });
 items.forEach(item=>changes.observe(item,{attributes:true,attributeFilter:['class','open']}));
 changes.observe(root,{attributes:true,attributeFilter:['class','hidden','style']});
 const move=e=>{
  if(e.pointerType==='touch')return;
  const next=items.find(item=>item.contains(e.target))||null;
  if(!openItem&&next!==hoverItem){hoverItem=next;measure();lagUntil=performance.now()+100;moving=true;split=false;}
  if(!reduced.matches){const r=root.getBoundingClientRect();mouse=[e.clientX-r.left+14,e.clientY-r.top+14,1];}
  start();
 };
 const down=e=>{if(reduced.matches)return;const r=root.getBoundingClientRect();ripples.push([e.clientX-r.left+14,e.clientY-r.top+14,0,.7]);start();};root.addEventListener('pointerdown',down);
 const leave=()=>{mouse[2]=0;hoverItem=null;measure();start();};root.addEventListener('pointermove',move);root.addEventListener('pointerleave',leave);
 const keys=e=>{const buttons=items.map(i=>i.querySelector('.disclosure-button,button.faq-question,.accordion__trigger')).filter(Boolean),index=buttons.indexOf(e.target);
  if(index<0||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;e.preventDefault();
  buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();};root.addEventListener('keydown',keys);
 const visibility=()=>{cancelAnimationFrame(frame);frame=0;start();};document.addEventListener('visibilitychange',visibility);window.addEventListener('brand:visibility',visibility);reduced.addEventListener('change',visibility);
 groups.set(root,()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();intersection.disconnect();changes.disconnect();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);root.removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('brand:visibility',visibility);reduced.removeEventListener('change',visibility);if(gl){gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));}glass.remove();pool.remove();canvas.remove();});
}
function scan(){
 for(const [root,dispose] of groups)if(!root.isConnected){dispose();groups.delete(root);}
 const parents=new Map();document.querySelectorAll(selector).forEach(item=>{
  if(item.closest('.liquid-accordion,.ceo-location-detail-available-services,.ceo-open-position'))return;
  const root=item.parentElement;const items=parents.get(root)||[];items.push(item);parents.set(root,items);
 });
 for(const [root,items] of parents)if(!groups.has(root))mount(root,items);
}
scan();window.addEventListener('brand:visit',()=>requestAnimationFrame(scan));
