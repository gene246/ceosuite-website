import {boundaries} from './atlas-boundaries.js';

const textureWidth = 4096, textureHeight = 2048;
let texture;
function landTexture() {
  if (texture) return texture;
  texture = document.createElement('canvas');
  texture.width = textureWidth; texture.height = textureHeight;
  const ctx = texture.getContext('2d');
  ctx.fillStyle = '#21485d'; ctx.fillRect(0, 0, textureWidth, textureHeight);
  ctx.fillStyle = '#668570'; ctx.strokeStyle = '#b5c7ab55'; ctx.lineWidth = 1;
  for (const ring of boundaries) {
    // Unwrap the date line before drawing. Repeat the polygon across the seam.
    const points = []; let previous = ring[0][0];
    for (const [longitude, latitude] of ring) {
      let lon = longitude;
      while (lon - previous > 180) lon -= 360;
      while (lon - previous < -180) lon += 360;
      points.push([lon, latitude]); previous = lon;
    }
    for (const shift of [-360, 0, 360]) {
      ctx.beginPath();
      points.forEach(([lon, lat], i) => {
        const x = (lon + shift + 180) / 360 * textureWidth, y = (90 - lat) / 180 * textureHeight;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#d7e1d64d'; ctx.lineWidth = 2.2; ctx.beginPath();
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = (lon + 180) / 360 * textureWidth; ctx.moveTo(x, 0); ctx.lineTo(x, textureHeight);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = (90 - lat) / 180 * textureHeight; ctx.moveTo(0, y); ctx.lineTo(textureWidth, y);
  }
  ctx.stroke();
  return texture;
}

function gpuRenderer(source,onStateChange) {
  const surface = document.createElement('canvas');
  const gl = surface.getContext('webgl', {alpha:true, antialias:false, depth:false, premultipliedAlpha:false, powerPreference:'low-power'});
  if (!gl) return null;
  let program, buffer, map, rotation, resolution, lost = false;
  const shaders = [];
  function shader(type, code) {
    const value = gl.createShader(type); shaders.push(value);
    gl.shaderSource(value, code); gl.compileShader(value);
    if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw new Error('Globe shader unavailable');
    return value;
  }
  function initialize() {
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 point; void main(){gl_Position=vec4(point,0.0,1.0);}'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform sampler2D land;
      uniform vec2 rotation;
      uniform float resolution;
      const float PI = 3.14159265359;
      void main() {
        vec2 p = (gl_FragCoord.xy / resolution - .5) / .47;
        float radius = dot(p,p);
        if (radius > 1.0) { gl_FragColor=vec4(0.0); return; }
        float depth = sqrt(1.0-radius);
        float vertical = p.y*cos(rotation.y)+depth*sin(rotation.y);
        float forward = depth*cos(rotation.y)-p.y*sin(rotation.y);
        float lon = atan(forward*sin(rotation.x)+p.x*cos(rotation.x),forward*cos(rotation.x)-p.x*sin(rotation.x));
        float lat = asin(clamp(vertical,-1.0,1.0));
        vec3 colour = texture2D(land,vec2((lon/PI+1.0)*.5,.5-lat/PI)).rgb;
        float light = max(0.0,dot(vec3(p,depth),normalize(vec3(-.4,.55,.8))));
        colour *= .54 + .6*light;
        colour += vec3(.11,.19,.22)*pow(1.0-depth,4.0)*.32;
        float edge = 1.0-smoothstep(1.0-3.0/resolution,1.0,radius);
        gl_FragColor=vec4(colour,edge);
      }
    `));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Globe program unavailable');
    gl.useProgram(program);
    buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const point=gl.getAttribLocation(program,'point'); gl.enableVertexAttribArray(point); gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,map);
    let upload=source;
    const limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if(source.width>limit) {
      upload=document.createElement('canvas');
      upload.width=limit;upload.height=limit/2;
      upload.getContext('2d').drawImage(source,0,0,upload.width,upload.height);
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,upload);
    if(gl.getError()!==gl.NO_ERROR)throw new Error('Globe texture unavailable');
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    rotation=gl.getUniformLocation(program,'rotation'); resolution=gl.getUniformLocation(program,'resolution');
    shaders.splice(0).forEach(value=>gl.deleteShader(value));
  }
  function dispose() {
    gl.deleteTexture(map); gl.deleteBuffer(buffer); gl.deleteProgram(program);
    shaders.splice(0).forEach(value=>gl.deleteShader(value));
  }
  try { initialize(); } catch { dispose(); return null; }
  surface.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;onStateChange();});
  surface.addEventListener('webglcontextrestored',()=>{try {initialize();lost=false;} catch {lost=true;}onStateChange();});
  return {
    surface,
    draw(yaw,pitch,size) {
      if (lost || gl.isContextLost()) return null;
      if (surface.width!==size||surface.height!==size) {surface.width=size;surface.height=size;gl.viewport(0,0,size,size);}
      gl.uniform2f(rotation,yaw,pitch); gl.uniform1f(resolution,size);
      gl.drawArrays(gl.TRIANGLES,0,6);
      return surface;
    },
    dispose
  };
}

// A software fallback retains the same projection when WebGL is unavailable.
// Bilinear sampling and edge coverage avoid the old nearest-neighbour stair steps.
function softwareRenderer(ctx, source) {
  const land=source.getContext('2d').getImageData(0,0,textureWidth,textureHeight).data;
  let size, output, samples;
  return (yaw,pitch,next)=>{
    if(size!==next) {
      size=next;output=ctx.createImageData(size,size);const values=[];
      for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
        const u=((x+.5)/size-.5)/.47,v=(.5-(y+.5)/size)/.47,r=u*u+v*v;
        if(r>1)continue;
        const depth=Math.sqrt(1-r),light=Math.max(0,(-u*.4+v*.55+depth*.8)/1.05);
        values.push(4*(y*size+x),u,v,depth,.54+.6*light,Math.min(1,(1-r)*size/3));
      }
      samples=new Float32Array(values);
    }
    const s=Math.sin(yaw),c=Math.cos(yaw),st=Math.sin(pitch),ct=Math.cos(pitch),pixels=output.data;
    for(let i=0;i<samples.length;i+=6) {
      const offset=samples[i],u=samples[i+1],v=samples[i+2],depth=samples[i+3],shade=samples[i+4];
      const vertical=v*ct+depth*st,forward=depth*ct-v*st;
      const lon=Math.atan2(forward*s+u*c,forward*c-u*s),lat=Math.asin(Math.max(-1,Math.min(1,vertical)));
      const tx=(lon/Math.PI+1)*.5*(textureWidth-1),ty=(.5-lat/Math.PI)*(textureHeight-1);
      const x=Math.floor(tx),y=Math.floor(ty),dx=tx-x,dy=ty-y,a=(y*textureWidth+x)*4;
      const b=(y*textureWidth+Math.min(x+1,textureWidth-1))*4,c1=(Math.min(y+1,textureHeight-1)*textureWidth+x)*4,d=c1+(x<textureWidth-1?4:0);
      for(let channel=0;channel<3;channel++) pixels[offset+channel]=((land[a+channel]*(1-dx)+land[b+channel]*dx)*(1-dy)+(land[c1+channel]*(1-dx)+land[d+channel]*dx)*dy)*shade;
      pixels[offset+3]=samples[i+5]*255;
    }
    ctx.putImageData(output,0,0);
  };
}

export function sphereRenderer(canvas) {
  let lastYaw=0,lastPitch=0,disposed=false;
  const ctx=canvas.getContext('2d'),source=landTexture();
  const gpu=gpuRenderer(source,()=>{if(!disposed)render(lastYaw,lastPitch);});
  if(gpu) {
    // Composite on the GPU. Copying a retina frame into 2D forces an expensive
    // readback; the original 2D canvas now contains only the pin leader lines.
    gpu.surface.className='atlas-earth-layer';gpu.surface.setAttribute('aria-hidden','true');
    gpu.surface.style.cssText='position:absolute;inset:0;width:100%;height:auto;aspect-ratio:1;pointer-events:none;z-index:0';
    canvas.style.zIndex='1';canvas.style.pointerEvents='none';canvas.after(gpu.surface);
  }
  let software;
  const render=(yaw,pitch)=>{
    lastYaw=yaw;lastPitch=pitch;
    const size=Math.max(100,Math.min(2048,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))));
    const image=gpu?.draw(yaw,pitch,size);
    // Both layers retain the exact same projection and device-pixel dimensions.
    const outputSize=image?size:Math.min(size,1000);
    if(canvas.width!==outputSize||canvas.height!==outputSize) {canvas.width=outputSize;canvas.height=outputSize;}
    if(gpu)gpu.surface.hidden=!image;
    if(image) {ctx.clearRect(0,0,outputSize,outputSize);canvas.dataset.renderer='webgl';}
    else {software ||= softwareRenderer(ctx,source);software(yaw,pitch,outputSize);canvas.dataset.renderer='software';}
  };
  render.dispose=()=>{disposed=true;gpu?.dispose();gpu?.surface.remove();};
  return render;
}
