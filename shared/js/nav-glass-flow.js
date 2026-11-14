// Move a single, text-free copy of the existing glass surface between tabs.
// The real links retain their hover styling, focus state and navigation.
let previous=null,cleanup=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let observed=null;
const sizeObserver=new ResizeObserver(()=>{if(observed?.isConnected)moveNavGlass(observed);});
export function moveNavGlass(target){
 if(!target||!target.closest('.desktop-menu')||target.closest('.mobile-menu'))return;
 if(observed!==target){sizeObserver.disconnect();observed=target;sizeObserver.observe(target);}
 if(!target.getClientRects().length)return;
 const menu=target.closest('.desktop-menu'),bounds=menu.getBoundingClientRect();
 let x=0,y=0,node=target;
 while(node&&node!==menu){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent;}
 const rect=node===menu?{left:bounds.left+x,top:bounds.top+y,width:target.offsetWidth,height:target.offsetHeight}:target.getBoundingClientRect();
 const key=target.textContent.trim();
 // During a route swap the mobile menu briefly has its unstyled full width.
 // Only the visible desktop navigation owns the travelling selection bubble.
 if(!target.closest('.desktop-menu')||target.closest('.mobile-menu')||rect.width>400||rect.width===0)return;
 const from=previous;previous={key,rect};
 if(!from||from.key===key)return;
 cleanup?.();
 if(reduced.matches||rect.width===0)return;
 const lens=document.createElement('div');lens.className='nav-travelling-glass glass-button-wrap';lens.setAttribute('aria-hidden','true');lens.setAttribute('data-glass-current','');
 lens.innerHTML='<span class="glass-button"><span class="glass-button-text"></span></span><span class="glass-button-shadow"></span>';
 lens.style.cssText=`position:absolute;pointer-events:none;z-index:3;left:${from.rect.left-bounds.left}px;top:${from.rect.top-bounds.top}px;width:${from.rect.width}px;height:${from.rect.height}px;--foreground:#28231f;--background:#fffcf7;--glass-padding:0px`;
 menu.append(lens);target.classList.add('nav-glass-arriving');
 const animation=lens.animate([
  {left:(from.rect.left-bounds.left)+'px',top:(from.rect.top-bounds.top)+'px',width:from.rect.width+'px',height:from.rect.height+'px'},
  {left:(rect.left-bounds.left)+'px',top:(rect.top-bounds.top)+'px',width:rect.width+'px',height:rect.height+'px'}
 ],{duration:620,easing:'cubic-bezier(.22,.85,.25,1)',fill:'forwards'});
 const done=()=>{animation.cancel();lens.remove();target.classList.remove('nav-glass-arriving');cleanup=null;};cleanup=done;
 animation.onfinish=done;
}
reduced.addEventListener('change',()=>cleanup?.());
window.addEventListener('resize',()=>{cleanup?.();previous=null;},{passive:true});
