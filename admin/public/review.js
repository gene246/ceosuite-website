const frame=document.getElementById('review-frame');
const path=new URL(location.href).searchParams.get('page');
if(path) {
  const url=new URL(path,location.origin);
  if(url.origin===location.origin && /^\/(cms-preview|ceosuite|workwise|[a-z]{2,3}(?:-[a-z]{2,4}){1,2})\//.test(url.pathname)) {
    frame.src=url.href;frame.hidden=false;
    document.getElementById('review-message').textContent='Snapshot of the draft when Preview was selected. Select Preview again in the CMS to refresh. Previews expire after ten minutes.';
  }
}
for(const button of document.querySelectorAll('[data-width]')) button.onclick=()=>{
  frame.style.width=button.dataset.width+'px';
  for(const other of document.querySelectorAll('[data-width]')) other.setAttribute('aria-pressed',String(other===button));
};
