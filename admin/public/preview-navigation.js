const previewRoot=document.currentScript.dataset.previewRoot;
const publicPath=/^\/(?:$|(?:ceosuite|workwise|[a-z]{2,3}(?:-[a-z]{2,4}){1,2})(?:\/|$))/;

function previewLink(event) {
  const anchor=event.target instanceof Element?event.target.closest('a[href]'):null;
  if(!anchor||anchor.hasAttribute('download')) return;
  const target=new URL(anchor.href,location.href);
  if(target.origin!==location.origin) return;
  if(publicPath.test(target.pathname)) {
    target.pathname=previewRoot+target.pathname;
    anchor.href=target.href;
  }
  // Let the browser load the next private page instead of the public SPA router.
  if(event.type==='click'&&target.pathname.startsWith(previewRoot+'/')) event.stopImmediatePropagation();
}

for(const type of ['pointerover','focusin','click']) window.addEventListener(type,previewLink,true);
