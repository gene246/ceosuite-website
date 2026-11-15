/* Dependency-free indigo light field. The CSS gradient remains the fallback. */
let dispose;
export function mountHeroShader() {
  dispose?.();
  const canvas=document.querySelector('.ww-hero-shader');
  if(!canvas)return;
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl)return;
  const vertex='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fragment=`precision mediump float;
uniform vec2 size;uniform float time;uniform vec2 pointer;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec2 p=vec2((uv.x-.5)*1.7,1.-uv.y);
 p.x+=(pointer.x-.5)*.035;
 float wave=sin(p.x*5.+time*.35)*.018+sin(p.x*9.-time*.23)*.012;
 float glow=exp(-pow(p.x*1.9,2.)-pow((p.y+.12+wave)*3.4,2.));
 float ribbon=sin(p.x*8.+p.y*5.+time*.3)*.5+.5;
 vec3 ink=mix(vec3(.161,.141,.416),vec3(.44,.43,.66),ribbon*.38);
 vec3 color=mix(vec3(1.),ink,glow*.76);
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 color+=(grain-.5)*.009*glow;
 gl_FragColor=vec4(color,1.);
}`;
  const shaders=[];
  function compile(type,source){const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;}
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){shaders.forEach(s=>gl.deleteShader(s));return;}
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));return;}
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const size=gl.getUniformLocation(program,'size'),time=gl.getUniformLocation(program,'time'),pointer=gl.getUniformLocation(program,'pointer');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),events=new AbortController(),opts={signal:events.signal};
  let frame=0,visible=true,lost=false,last=0,elapsed=0,x=.5;
  function draw(){if(lost)return;gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.width,canvas.height);gl.uniform1f(time,elapsed);gl.uniform2f(pointer,x,.5);gl.drawArrays(gl.TRIANGLES,0,6);canvas.dataset.ready='true';}
  function tick(now){frame=0;if(!canvas.isConnected){dispose?.();return;}if(now-last>=33){elapsed+=Math.min((now-last)/1000,.05);last=now;draw();}frame=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(frame);frame=0;last=performance.now();if(!lost&&visible&&!document.hidden&&!reduced.matches&&!document.documentElement.hasAttribute('data-wise-intro'))frame=requestAnimationFrame(tick);else draw();}
  function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,1.5);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));draw();}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});observer.observe(canvas);
  const sizes=new ResizeObserver(resize);sizes.observe(canvas);
  document.addEventListener('visibilitychange',sync,opts);window.addEventListener('workwise:intro-end',sync,opts);reduced.addEventListener('change',sync,opts);
  canvas.closest('section').addEventListener('pointermove',e=>{if(!reduced.matches&&e.pointerType==='mouse')x=e.clientX/innerWidth;},opts);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(frame);delete canvas.dataset.ready;},opts);
  canvas.addEventListener('webglcontextrestored',()=>mountHeroShader(),opts);
  dispose=()=>{events.abort();observer.disconnect();sizes.disconnect();cancelAnimationFrame(frame);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));};
  resize();sync();
}
