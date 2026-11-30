import {openOnComputer} from './workspace-access.js';

openOnComputer(()=>{
  const frame=document.getElementById('review-frame');
  const path=new URL(location.href).searchParams.get('page');
  if(path) {
    const url=new URL(path,location.origin);
    if(url.origin===location.origin && /^\/(cms-preview|ceosuite|workwise|[a-z]{2,3}(?:-[a-z]{2,4}){1,2})\//.test(url.pathname)) {
      frame.src=url.href;
      frame.hidden=false;
      document.getElementById('review-message').textContent='This preview expires after ten minutes. Open it again from the CMS to refresh it.';
    }
  }
  const sizes=document.querySelectorAll('[data-width]');
  for(const button of sizes) button.onclick=()=>{
    frame.style.width=button.dataset.width+'px';
    for(const other of sizes) other.setAttribute('aria-pressed',String(other===button));
  };
});
