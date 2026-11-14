/*
MIT License — Copyright (c) 2026 dexter-st
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
// Uiverse.io / dexter-st, breezy-zebra-94. Optical CSS is isolated from legacy
// button skins. The existing anchor remains the sole interactive element.
export const referenceCSS = `
.btn-wrapper {
 --rad:32px;--color-wrapper-border:#fff;--color-btn-bg:#f00;--color-btn-text:#000;
 --color-btn-text-shadow:#fff;--color-btn-inset-shadow:#558;--color-layer-a:#fff;--color-layer-b:#00f;
 --color-overlay-text:#000;--color-overlay-glow:#fff;--color-overlay-shadow:#0004;--color-overlay-highlight:#fff5;
 position:relative;display:flex;align-items:center;justify-content:center;overflow:clip;overflow-clip-margin:4px;
 border:2px solid var(--color-wrapper-border);border-radius:var(--rad);font-family:Inter,sans-serif;font-size:1.5rem;font-weight:600;
 filter:saturate(.65) brightness(1.8);
}
.gradient-btn {position:relative;z-index:-1;padding:12px 36px;border:none;border-radius:var(--rad);font-family:inherit;font-size:inherit;font-weight:inherit;letter-spacing:.15rem;color:var(--color-btn-text);background-color:var(--color-btn-bg);background-size:200% 200%;box-shadow:inset 0 0 10px 9px var(--color-btn-inset-shadow);text-shadow:0 1px 3px var(--color-btn-text-shadow);cursor:pointer;mix-blend-mode:color-dodge;transition:color .3s ease,text-shadow .3s ease;white-space:nowrap}
.gradient-btn::after {content:"";position:absolute;pointer-events:none;left:0;top:0;width:100%;height:100%;border-radius:var(--rad);background-size:200% 200%;mix-blend-mode:difference;z-index:1}
.gradient-layer {position:absolute;pointer-events:none;left:-160px;width:500%;aspect-ratio:1;background:radial-gradient(ellipse at 65% 180%,var(--color-layer-a),var(--color-layer-b),var(--color-layer-a),var(--color-layer-b),var(--color-layer-a),var(--color-layer-b),var(--color-layer-a),var(--color-layer-b),var(--color-layer-a),var(--color-layer-b),var(--color-layer-a));mix-blend-mode:difference;animation:rotate 8s linear infinite}
.gradient-layer:last-child {mix-blend-mode:color-dodge}
@keyframes rotate {0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
.text-overlay {position:absolute;pointer-events:none;z-index:2;padding:12px 36px;border-radius:var(--rad);font-family:inherit;font-size:inherit;font-weight:inherit;letter-spacing:.15rem;color:var(--color-overlay-text);text-shadow:0 0 4px var(--color-overlay-glow);box-shadow:inset 0 -4px 4px 0 var(--color-overlay-shadow),inset 0 4px 4px 0 var(--color-overlay-highlight);mix-blend-mode:multiply;transition:transform .3s ease;animation:opacityPulse 5s ease infinite;white-space:nowrap}
.btn-wrapper:hover .text-overlay {transform:scale(1.1)}
.btn-wrapper:hover .gradient-btn,.btn-wrapper:active .gradient-btn {color:#0000;text-shadow:0 0 0 #0000}
.btn-wrapper:active .text-overlay {transform:scale(.95)}
.light {position:absolute;pointer-events:none;z-index:1;border-radius:50px;width:80%;height:1.9rem;aspect-ratio:1;background-color:#fff5;filter:blur(5px);animation:pulse 3s ease-in-out infinite}
@keyframes pulse {0%,100%{opacity:1}50%{opacity:.1}}
@keyframes opacityPulse {0%,100%{opacity:1}50%{opacity:.5}}
`;
export const brandColours = `
.btn-wrapper {--color-wrapper-border:#fff;--color-btn-bg:#fff;--color-btn-inset-shadow:#fff;--color-layer-a:#ffffff80;--color-layer-b:#772b3508;--color-btn-text:#32121a;--color-overlay-text:#32121a;--color-overlay-shadow:#772b3544}
`;
export function mountLiquidReference(anchor) {
 const label=anchor.textContent.trim();
 anchor.classList.add('liquid-reference-link');anchor.setAttribute('aria-label',anchor.getAttribute('aria-label')||label);
 const host=document.createElement('span');host.className='liquid-reference-host';host.setAttribute('aria-hidden','true');
 const shadow=host.attachShadow({mode:'open'}),style=document.createElement('style');
 style.textContent=referenceCSS+brandColours+`
 :host{display:block;pointer-events:none;border-radius:28px;overflow:hidden;background:transparent}
 .btn-wrapper{pointer-events:auto;font-size:14px;line-height:20px;filter:none;min-height:48px;border:1px solid #ffffffef;background:linear-gradient(145deg,#ffffff80,#ffffff26);box-shadow:inset 0 1px 1px #fff,inset 0 -1px 2px #772b3524}
 .gradient-layer{mix-blend-mode:soft-light;opacity:.28}
 .gradient-btn,.text-overlay{padding:13px 22px;letter-spacing:.025em}
 .gradient-btn{background:transparent;box-shadow:none;text-shadow:none;color:transparent}
 .text-overlay{animation:none;opacity:1;color:#582631;text-shadow:none;mix-blend-mode:normal;box-shadow:none}
 .light{height:22px;background:#fff3;filter:blur(4px)}
 .btn-wrapper{isolation:isolate;transition:background .25s ease,box-shadow .25s ease,border-color .25s ease}
 .btn-wrapper::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;border-radius:inherit;background:radial-gradient(ellipse at var(--button-light-x,30%) var(--button-light-y,20%),#fff 0%,#ffffff99 18%,#fff0 65%);opacity:.2;transition:opacity .25s ease}
 .btn-wrapper::after{content:"";position:absolute;inset:-80% -50%;pointer-events:none;z-index:1;background:linear-gradient(110deg,transparent 35%,#ffffffcc 48%,#772b3514 52%,transparent 65%);transform:translateX(-55%) rotate(-8deg);transition:transform .65s cubic-bezier(.2,.7,.2,1)}
 @media(hover:hover) and (pointer:fine){
 .btn-wrapper:hover{background:linear-gradient(145deg,#fffffff2,#f0dfe680);border-color:#fff;box-shadow:inset 0 2px 2px #fff,inset 0 -2px 4px #772b3533,0 5px 18px #772b3526}
 .btn-wrapper:hover::before{opacity:.8}
 .btn-wrapper:hover::after{transform:translateX(35%) rotate(-8deg)}
 .btn-wrapper:hover .gradient-layer{opacity:.65}
 }
 :host-context(:focus-visible) .btn-wrapper{border-color:#772b35;box-shadow:inset 0 1px 2px #fff,0 0 0 2px #772b3533}
 .btn-wrapper:hover .text-overlay,.btn-wrapper:active .text-overlay{transform:none}
 .btn-wrapper:active{box-shadow:inset 0 1px 4px #772b3533}
 :host([data-paused]) *{animation-play-state:paused!important}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.text-overlay{transform:none!important}}
 `;
 const wrapper=document.createElement('span');wrapper.className='btn-wrapper';
 const light=document.createElement('span');light.className='light';wrapper.append(light);
 const delays=[0,.15,.53,.45,1.6,1.6,1.6];
 [25,15.9,26.4,17.8,19.2,29.2,20.2].forEach((duration,i)=>{const layer=document.createElement('span');layer.className='gradient-layer';layer.style.animationDelay=delays[i]+'s';layer.style.animationDuration=duration+'s';wrapper.append(layer)});
 for(const className of ['gradient-btn','text-overlay']){const text=document.createElement('span');text.className=className;text.textContent=label;wrapper.append(text)}
 shadow.append(style,wrapper);anchor.replaceChildren(host);
 anchor.addEventListener('pointermove',event=>{
   if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const rect=anchor.getBoundingClientRect();
   host.style.setProperty('--button-light-x',((event.clientX-rect.left)/rect.width*100)+'%');
   host.style.setProperty('--button-light-y',((event.clientY-rect.top)/rect.height*100)+'%');
 });
 return host;
}
