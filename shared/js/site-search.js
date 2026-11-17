// Shared, brand-scoped search over the static page catalogue.
const root=document.documentElement;
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/site-search.css',import.meta.url);document.head.append(sheet);
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>';
const panel=document.createElement('section');panel.className='site-search';panel.id='site-search';panel.setAttribute('aria-label','Site search');panel.inert=true;
panel.innerHTML=`<div class="site-search-inner"><div class="site-search-heading"><h2>Search</h2><button type="button" class="site-search-close" aria-label="Close search">×</button></div><form role="search"><label class="site-search-label" for="site-search-query">What are you looking for?</label><div class="site-search-field"><input id="site-search-query" name="query" type="search" placeholder="What are you looking for?" autocomplete="off"><button type="submit" aria-label="Search">${icon}</button></div></form><div class="site-search-results" aria-live="polite"></div></div>`;
document.body.append(panel);
const input=panel.querySelector('input'),results=panel.querySelector('.site-search-results');
let opened=false,opener=null,term='',pageNumber=1;
const translated=text=>window.SiteLocale?.translate?.(text)||text;
function searchLabel(page){
 const labels={'serviced-office.html':'Private Offices','private-office.html':'Private Offices','virtual-offices.html':'Virtual Offices','co-working.html':'Coworking','coworking.html':'Coworking','conference-facilities.html':'Meetings & Events','meeting-room.html':'Meeting Room','contact-us.html':'Contact Us','get-in-touch.html':'Get In Touch','careers.html':'Careers','partner-page.html':'Partners','frequently-asked-questions.html':'FAQ','faqs.html':'FAQ','news.html':'News','blog.html':'Blog'};
 const short=page.title.replace(/\s*(?:\||-)\s*(?:CEO\s*SUITE|Work\s*Wise).*$/i,'').trim();
 const title=translated(page.title);
 return title!==page.title?title:translated(labels[page.path.split('/').pop()]||short);
}
function position(){const h=document.querySelector('header.workspace-header,.ww-header');panel.style.top=Math.max(0,h?.getBoundingClientRect().bottom||0)+'px';}
function setOpen(value){opened=value;position();panel.inert=!value;panel.classList.toggle('is-open',value);document.querySelectorAll('.header-search-btn,.site-search-trigger').forEach(b=>b.setAttribute('aria-expanded',String(value)));if(value)input.focus({preventScroll:true});else opener?.focus({preventScroll:true});}
function render(){
 results.replaceChildren();const words=term.toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const matches=(window.BRAND_PAGES||[]).filter(p=>words.length&&words.every(w=>(p.title+' '+searchLabel(p)+' '+p.path.replace(/[-/]/g,' ')).toLocaleLowerCase().includes(w)));
 const status=document.createElement('p');status.className='site-search-status';status.textContent=!term?translated('Enter a search term.'):!matches.length?translated('No results. Try another keyword.'):translated('Search results')+`: ${(pageNumber-1)*10+1}–${Math.min(pageNumber*10,matches.length)} / ${matches.length} · “${term}”`;results.append(status);
 const list=document.createElement('div');list.className='site-search-list';
 for(const item of matches.slice((pageNumber-1)*10,pageNumber*10)){const a=document.createElement('a');a.href=window.SiteLocale?.link?.(item.path)||new URL(item.path,new URL(root.dataset.siteRoot||'./',location.href));a.textContent=searchLabel(item);list.append(a);}results.append(list);
 if(matches.length>10){const nav=document.createElement('nav');nav.setAttribute('aria-label','Search result pages');for(const [label,delta] of [['Previous',-1],['Next',1]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=delta<0?pageNumber===1:pageNumber*10>=matches.length;b.onclick=()=>{pageNumber+=delta;render();results.scrollIntoView({block:'nearest'});};nav.append(b);}results.append(nav);}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)list.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
}
panel.querySelector('form').addEventListener('submit',e=>{e.preventDefault();term=input.value.trim();pageNumber=1;const url=new URL(location.href);if(term)url.searchParams.set('s',term);else url.searchParams.delete('s');history.replaceState(history.state,'',url);render();});
panel.querySelector('.site-search-close').onclick=()=>setOpen(false);
function mount(){
 const ww=document.querySelector('.ww-header-inner');if(ww&&!ww.querySelector('.site-search-trigger')){const b=document.createElement('button');b.type='button';b.className='site-search-trigger';b.setAttribute('aria-label','Open search');b.innerHTML=icon;ww.insertBefore(b,ww.querySelector('.ww-menu-toggle'));}
 document.querySelectorAll('.header-search-btn,.site-search-trigger').forEach(b=>{b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-expanded',String(opened));b.setAttribute('aria-label','Open search');});
}
document.addEventListener('click',e=>{const b=e.target.closest('.header-search-btn,.site-search-trigger');if(b){e.preventDefault();e.stopImmediatePropagation();opener=b;setOpen(!opened);}else if(opened&&!panel.contains(e.target)){setOpen(false);}},true);
document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setOpen(false);}},true);
window.addEventListener('resize',position);window.addEventListener('scroll',()=>{if(opened)position();},{passive:true});
window.addEventListener('brand:visit',()=>{setOpen(false);mount();});
mount();term=new URL(location.href).searchParams.get('s')||'';if(term){input.value=term;render();setOpen(true);}
// Deep-linked searches can mount before the locale dictionary finishes loading.
if(root.dataset.localeReady!=='true'){
 const ready=new MutationObserver(()=>{
  if(root.dataset.localeReady==='true'){ready.disconnect();if(term)render();}
 });
 ready.observe(root,{attributes:true,attributeFilter:['data-locale-ready']});
}
