import {boundaries} from './atlas-boundaries.js';

let texture;
function landTexture() {
  if(texture)return texture;
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=720;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#123e60';ctx.fillRect(0,0,1440,720);ctx.fillStyle='#276747';
  for(const ring of boundaries){ctx.beginPath();ring.forEach(([lon,lat],i)=>{const x=(lon+180)*4,y=(90-lat)*4;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();ctx.fill();}
  // Geographic grid rotates with the earth, rather than sitting over the screen.
  ctx.strokeStyle='rgba(191,211,211,.32)';ctx.lineWidth=1.4;ctx.beginPath();
  for(let lon=-180;lon<=180;lon+=30){const x=(lon+180)*4;ctx.moveTo(x,0);ctx.lineTo(x,720);}
  for(let lat=-60;lat<=60;lat+=30){const y=(90-lat)*4;ctx.moveTo(0,y);ctx.lineTo(1440,y);}
  ctx.stroke();
  texture=ctx.getImageData(0,0,1440,720).data;return texture;
}

// Inverse orthographic projection: every visible pixel samples the correct side
// of the globe, including coastlines crossing the horizon or the date line.
export function sphereRenderer(canvas) {
  const ctx=canvas.getContext('2d'),land=landTexture();let size,output,samples;
  return (yaw,pitch)=>{
    const next=Math.max(100,Math.min(400,Math.round(canvas.clientWidth)));
    if(size!==next) {
      size=next;canvas.width=size;canvas.height=size;output=ctx.createImageData(size,size);samples=[];
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const u=(x/size-.5)/.47,v=(.5-y/size)/.47,r=u*u+v*v;if(r>1)continue;
        const depth=Math.sqrt(1-r);samples.push([4*(y*size+x),u,v,depth,.52+.48*Math.max(0,depth*.85-u*.3+v*.25)]);
      }
    }
    const s=Math.sin(yaw),c=Math.cos(yaw),st=Math.sin(pitch),ct=Math.cos(pitch),pixels=output.data;
    for(const [offset,u,v,depth,shade] of samples) {
      const vertical=v*ct+depth*st,forward=depth*ct-v*st;
      const lon=Math.atan2(forward*s+u*c,forward*c-u*s),lat=Math.asin(Math.max(-1,Math.min(1,vertical)));
      const tx=Math.min(1439,Math.max(0,Math.floor((lon/Math.PI+1)*720))),ty=Math.min(719,Math.max(0,Math.floor((.5-lat/Math.PI)*720))),index=(ty*1440+tx)*4;
      pixels[offset]=land[index]*shade;pixels[offset+1]=land[index+1]*shade;pixels[offset+2]=land[index+2]*shade;pixels[offset+3]=255;
    }
    ctx.putImageData(output,0,0);
  };
}
