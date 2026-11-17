// Keep map callouts attached to their marker, including at viewport edges.
export function mapPopupPosition({x,y,width,height,bounds,gap=24}) {
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,Math.max(min,max)));
  const w=Math.min(width,bounds.right-bounds.left);
  const spaces={top:y-gap-bounds.top,bottom:bounds.bottom-y-gap,left:x-gap-bounds.left,right:bounds.right-x-gap};
  const sides=['top','bottom','right','left'];
  const fits=sides.filter(side=>spaces[side]>=(side==='top'||side==='bottom'?height:w));
  const side=fits[0]|| (spaces.top>spaces.bottom?'top':'bottom');
  const h=Math.min(height,Math.max(80,side==='top'||side==='bottom'?spaces[side]:bounds.bottom-bounds.top));
  let left=clamp(x-w/2,bounds.left,bounds.right-w),top=clamp(y-h/2,bounds.top,bounds.bottom-h);
  if(side==='top')top=y-gap-h;
  if(side==='bottom')top=y+gap;
  if(side==='left')left=x-gap-w;
  if(side==='right')left=x+gap;
  return {side,left,top,width:w,height:h,tipX:x-left,tipY:y-top};
}
