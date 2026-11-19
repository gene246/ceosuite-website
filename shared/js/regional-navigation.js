/* Public locale URLs, regional contact channels and official text catalogs.
   Editable configuration lives in shared/data/localization. */
const root=document.documentElement;
const brand=root.dataset.site;
const dataRoot=new URL('../data/localization/',import.meta.url);
const json=async name=>{const response=await fetch(new URL(name,dataRoot),{cache:'no-cache'});if(!response.ok)throw new Error(`Cannot load ${name}`);return response.json();};
const normalize=text=>text.normalize('NFKC').replace(/[’‘]/g,"'").replace(/\bco[ -]working\b/gi,'coworking').replace(/\s+/g,' ').trim().toLocaleLowerCase('en');
const node=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;};
const image=(src,alt='')=>{const img=node('img');img.src=src;img.alt=alt;return img;};
const prefix=(site,locale)=>`${site==='workwise'?'/workwise':''}/${locale}/`;
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/regional-navigation.css',import.meta.url);document.head.append(sheet);
const phoneIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 15.5 16.5 14l-2 2a15 15 0 0 1-6.5-6.5l2-2L8.5 4H5a2 2 0 0 0-2 2c0 8.3 6.7 15 15 15a2 2 0 0 0 2-2Z"/></svg>';
const whatsappIcon=new URL('../site-assets/prelive.ceosuite.com/workwise/wp-content/uploads/sites/2/2026/06/ic_baseline-whatsapp.svg',import.meta.url).href;

async function start(){
  if(!['ceosuite','workwise'].includes(brand))return;
  const [settings,routes]=await Promise.all([json('regions.json'),json('routes.json')]);
  const config=settings[brand];
  const urlLocale=location.pathname.split('/')[brand==='workwise'?2:1];
  const locale=config.locales[root.dataset.locale||urlLocale]?root.dataset.locale||urlLocale:config.defaultLocale;
  const current=config.locales[locale];
  const selectedLanguage=current.language||(locale==='zh-hk'?'zh-Hant':locale.startsWith('zh-')?'zh-Hans':'en');
  const otherLocale=site=>{
    if(site===brand)return locale;
    if(site==='workwise')return selectedLanguage==='zh-Hans'?'zh-hans':selectedLanguage==='zh-Hant'?'zh-hk':'en-hk';
    if(settings.ceosuite.locales[locale])return locale;
    return selectedLanguage==='zh-Hans'?'zh-hans-hk':selectedLanguage==='zh-Hant'?'zh-hant-hk':'en-hk';
  };
  root.dataset.locale=locale;root.lang=locale;
  const contactCountry=settings.ceosuite.regions.find(r=>r.code===current.region)?.name||'Hong Kong';
  const {messaging,formatPriceText}=await import('./regional-settings.js');
  const supported=messaging[contactCountry]||messaging.default;
  const channels=current.channels.filter(c=>supported.includes(c.label.toLowerCase().replace(/\s/g,'')));
  const env=window.__ENV__?.[brand];
  const emailAddress=current.email||env?.email;
  if(!channels.some(c=>c.icon==='whatsapp')&&env?.whatsapp)channels.unshift({label:'WhatsApp',icon:'whatsapp',href:'https://wa.me/'+env.whatsapp.replace(/\D/g,'')});
  const selectedCity=new URLSearchParams(location.search).get('ceo_loc');
  const selectedState=brand==='ceosuite'&&selectedCity?Object.entries(routes.ceosuite).find(([,r])=>new URLSearchParams(r.query).get('ceo_loc')===selectedCity):null;
  const internal=()=>{
    const city=new URLSearchParams(location.search).get('ceo_loc');
    const state=brand==='ceosuite'&&city?Object.entries(routes.ceosuite).find(([,r])=>new URLSearchParams(r.query).get('ceo_loc')===city):null;
    return state?.[0]||root.dataset.routePage||((root.dataset.page||'index').replace(/\.html$/,'')+'.html');
  };
  if(selectedState?.[1].hero&&document.querySelector('.ceo-location-banner')){
    const hero=selectedState[1].hero;
    document.querySelector('.js-hero-subtitle').textContent=hero.city;
    document.querySelector('.js-hero-title').textContent=hero.title;
    const photo=document.querySelector('.js-hero-image');photo.src=hero.image;photo.alt=hero.city;
    const contact=document.querySelector('.js-hero-contact');
    if(contact&&hero.email){const email=node('a','',hero.email.slice(7));email.href=hero.email;contact.replaceChildren(email);}
  }
  const publicUrl=(site,file,selected,search='',hash='')=>{
    const row=routes[site]?.[file];if(!row)return null;
    const url=new URL(prefix(site,selected)+(row.slug?row.slug+'/':''),location.origin);
    url.search=search||row.query;url.hash=hash;return url;
  };
  const currentUrl=selected=>publicUrl(brand,internal(),selected,location.search,location.hash)||new URL(prefix(brand,selected),location.origin);
  const sister=brand==='ceosuite'?'workwise':'ceosuite';
  const sisterLink=node('a','regional-sister-brand');
  sisterLink.href=publicUrl(sister,'index.html',otherLocale(sister)).href;
  sisterLink.setAttribute('aria-label',sister==='workwise'?'Work Wise homepage':'CEO SUITE homepage');
  sisterLink.title=sister==='workwise'?'Visit Work Wise':'Visit CEO SUITE';
  sisterLink.append(image(sister==='workwise'?'/workwise/img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg':'/ceosuite/img/uploads/2026/10/Group-11.svg',sister==='workwise'?'Work Wise':'CEO SUITE'));

  const localizeLink=anchor=>{
    if(anchor.closest('[data-no-localize]')||anchor.hasAttribute('download'))return;
    const raw=anchor.getAttribute('href');if(!raw||raw==='#')return;
    if(raw.startsWith('#')){anchor.href=location.pathname+location.search+raw;return;}
    let url;try{url=new URL(raw,document.baseURI);}catch{return;}
    if(url.origin!==location.origin)return;
    const match=url.pathname.match(/^\/(ceosuite|workwise)\/(.*)$/);if(!match)return;
    const site=match[1],file=match[2]||'index.html';
    const selected=otherLocale(site);
    const next=publicUrl(site,file,selected,url.search,url.hash);
    if(next&&next.href!==anchor.href)anchor.href=next.href;
  };
  const rewriteLinks=scope=>{if(scope.matches?.('a[href]'))localizeLink(scope);scope.querySelectorAll?.('a[href]').forEach(localizeLink);};
  // Share public route identity with the persistent-document router.
  const identify=value=>{
    const url=new URL(value,location.href);
    if(url.origin!==location.origin)return null;
    const parts=url.pathname.split('/').filter(Boolean);
    const site=parts[0]==='workwise'?'workwise':'ceosuite';
    const selected=parts[site==='workwise'?1:0];
    if(!settings[site].locales[selected])return null;
    const slug=parts.slice(site==='workwise'?2:1).join('/').replace(/\/index\.html$/,'').replace(/^index\.html$/,'');
    const entry=Object.entries(routes[site]).find(([,row])=>row.slug===slug&&!row.query);
    return entry?{brand:site,locale:selected,path:entry[0]}:null;
  };
  window.SiteLocale={brand,locale,identify,region:current.region,url:currentUrl,resolve:url=>{const a=node('a');a.href=url;localizeLink(a);return a.href;},link:(file,search='',hash='')=>publicUrl(brand,file,locale,search,hash)?.href};

  // The original header's Alpine locale controls point at production; replace them.
  document.getElementById('region-modal')?.remove();
  document.querySelectorAll('header .language-div').forEach(el=>el.replaceChildren());
  let openPanel,opener;
  const closeTimers=new WeakMap();
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const chevronIcon='<svg class="regional-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function closePanel(restore=false,immediate=false){
    if(!openPanel)return;
    const panel=openPanel,trigger=opener;
    openPanel=null;opener=null;
    trigger?.setAttribute('aria-expanded','false');
    panel.inert=true;panel.setAttribute('aria-hidden','true');panel.classList.remove('is-open');
    clearTimeout(closeTimers.get(panel));
    if(immediate||reducedMotion.matches)panel.hidden=true;
    else closeTimers.set(panel,setTimeout(()=>{if(!panel.classList.contains('is-open'))panel.hidden=true;},200));
    if(restore)trigger?.focus();
  }
  const controls=node('div','regional-controls');controls.setAttribute('aria-label','Country and language');
  const menu=(kind,label,items)=>{
    const button=node('button','regional-trigger');button.type='button';button.setAttribute('aria-label',label);button.title=label;button.setAttribute('aria-expanded','false');
    const panel=node('div',`regional-panel regional-panel-${kind}`);panel.hidden=true;panel.inert=true;panel.setAttribute('aria-hidden','true');panel.id='regional-'+kind;panel.setAttribute('aria-label',label);panel.setAttribute('role','navigation');button.setAttribute('aria-controls',panel.id);
    panel.append(node('p','regional-panel-heading',kind==='region'?'Choose Your Country':'Choose Your Language'));
    const list=node('div','regional-options');
    for(const item of items){const a=node('a','regional-option');a.href=item.href;if(item.locale)a.dataset.locale=item.locale;if(item.active)a.setAttribute('aria-current','true');if(item.flag)a.append(image(item.flag));a.append(node('span','regional-option-label',item.label));list.append(a);}
    panel.append(list);document.body.append(panel);
    function position(){panel.style.width=Math.min(kind==='region'?360:220,document.documentElement.clientWidth-24)+'px';const r=button.getBoundingClientRect();panel.style.top=Math.min(r.bottom+10,innerHeight-150)+'px';panel.style.right=Math.max(12,Math.min(document.documentElement.clientWidth-r.right,document.documentElement.clientWidth-panel.offsetWidth-12))+'px';panel.style.maxHeight=Math.max(120,innerHeight-r.bottom-24)+'px';}
    button.addEventListener('click',()=>{
      const opening=openPanel!==panel;
      closePanel(false,opening);
      if(!opening)return;
      clearTimeout(closeTimers.get(panel));
      opener=button;openPanel=panel;
      panel.querySelectorAll('a[data-locale]').forEach(a=>a.href=currentUrl(a.dataset.locale).href);
      panel.hidden=false;panel.inert=false;panel.setAttribute('aria-hidden','false');
      button.setAttribute('aria-expanded','true');position();
      // Positioning flushes the closed state; transitions can then reverse
      // naturally if this panel is reopened before its exit finishes.
      const bounds=panel.getBoundingClientRect(),anchor=button.getBoundingClientRect();
      panel.style.transformOrigin=(anchor.left+anchor.width/2-bounds.left)+'px top';
      panel.classList.add('is-open');
    });
    panel.addEventListener('transitionend',event=>{
      if(event.target===panel&&event.propertyName==='opacity'&&!panel.classList.contains('is-open')){
        clearTimeout(closeTimers.get(panel));panel.hidden=true;
      }
    });
    panel.addEventListener('keydown',event=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
      const links=[...panel.querySelectorAll('a')],index=links.indexOf(document.activeElement);
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?links.length-1:(index+(event.key==='ArrowDown'?1:-1)+links.length)%links.length;
      links[next]?.focus();
    });
    button.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();if(openPanel!==panel)button.click();panel.querySelector('a')?.focus();}});
    window.addEventListener('resize',()=>{if(openPanel===panel)position();});
    window.addEventListener('scroll',()=>{if(openPanel===panel){if(button.getBoundingClientRect().bottom<=0)closePanel();else position();}},{passive:true});
    controls.append(button);return button;
  };
  const region=config.regions.find(r=>r.code===current.region)||{
    ...[...settings.ceosuite.regions,...(settings.ceosuite.legacyRegions||[])].find(r=>r.code===current.region),locales:[locale],defaultLocale:locale
  };
  const flag=menu('region',`Country: ${region.name}`,config.regions.map(r=>{
    const languageOf=l=>config.locales[l].language||(l==='zh-hk'?'zh-Hant':l.startsWith('zh-')?'zh-Hans':l.split('-')[0]);
    const same=r.locales.find(l=>languageOf(l)===languageOf(locale));
    return {label:r.code==='hk'&&locale.startsWith('zh-')?(current.language==='zh-Hant'||locale==='zh-hk'?'中國 · 香港':'中国 · 香港'):r.name,flag:r.flag,active:r.code===current.region,locale:same||r.defaultLocale,href:currentUrl(same||r.defaultLocale).href};
  }));flag.append(image(region.flag,region.name));flag.insertAdjacentHTML('beforeend',chevronIcon);
  if(brand==='workwise'){
    const display=node('span','regional-fixed-region');display.title='Hong Kong';
    display.append(image('/shared/assets/regional/hk.svg','Hong Kong'));
    flag.replaceWith(display);document.getElementById('regional-region')?.remove();
  }
  const language=menu('language',`Language: ${current.label}`,region.locales.map(l=>({label:config.locales[l].label,active:l===locale,locale:l,href:currentUrl(l).href})));
  language.append(node('span','',current.shortLabel));language.insertAdjacentHTML('beforeend',chevronIcon);
  const ceoSlot=document.querySelector('header .language-div');
  const wiseSlot=document.querySelector('.ww-header-inner');
  if(ceoSlot)ceoSlot.append(controls);
  else if(wiseSlot)wiseSlot.insertBefore(controls,wiseSlot.querySelector('.ww-menu-toggle'));
  else document.querySelector('header')?.append(controls);
  controls.before(sisterLink);
  document.addEventListener('pointerdown',event=>{if(openPanel&&!openPanel.contains(event.target)&&!controls.contains(event.target))closePanel();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closePanel(true);});
  document.addEventListener('focusin',event=>{if(openPanel&&!openPanel.contains(event.target)&&!controls.contains(event.target))closePanel();});


  const dock=node('aside','regional-contact-dock');dock.setAttribute('aria-label','Contact options');dock.dataset.noLocalize='';
  document.querySelectorAll('.workspace-call,.workspace-whatsapp').forEach(el=>el.remove());
  const call=node('a','regional-contact workspace-call');call.href=current.phone;call.innerHTML=phoneIcon;call.append(node('span','regional-tooltip','Phone'));call.setAttribute('aria-label',`Phone ${current.phoneLabel}`);dock.append(call);
  if(emailAddress){const email=node('a','regional-contact','@');email.href='mailto:'+emailAddress;email.setAttribute('aria-label','Email');dock.append(email);}
  for(const channel of channels){
    const control=node(channel.href?'a':'button','regional-contact'+(channel.icon==='whatsapp'?' workspace-whatsapp':''));
    if(channel.href){control.href=channel.href;control.target='_blank';control.rel='noopener noreferrer';}else{control.type='button';control.setAttribute('aria-haspopup','dialog');}
    control.append(image(channel.icon==='whatsapp'?whatsappIcon:channel.icon));
    control.append(node('span','regional-tooltip',channel.label));control.setAttribute('aria-label',channel.label);dock.append(control);
    if(channel.qr){
      const dialog=node('dialog','regional-qr');dialog.setAttribute('aria-label',channel.label);
      const close=node('button','regional-qr-close','×');close.type='button';close.setAttribute('aria-label','Close');close.onclick=()=>dialog.close();
      dialog.append(close,node('h2','',channel.label),image(channel.qr,`${channel.label} QR code`));
      if(channel.account)dialog.append(node('p','regional-account',channel.account));
      dialog.append(node('p','',`Scan with ${channel.label}`));document.body.append(dialog);
      control.onclick=()=>dialog.showModal();dialog.addEventListener('close',()=>control.focus());
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    }
  }
  const existingChat=document.querySelector('.workspace-chat');if(existingChat)dock.append(existingChat);
  document.body.append(dock);
  document.querySelectorAll('header a[href^="tel:"]').forEach(a=>{a.href=current.phone;if(!a.querySelector('svg,img'))a.textContent=current.phoneLabel;});
  await import('./chat-preview.js');
  const chat=document.querySelector('.workspace-chat');if(chat){dock.append(chat);chat.classList.add('regional-contact');chat.querySelector('span')?.classList.add('regional-tooltip');}

  // Whole-document navigation keeps locale-specific data and legacy widgets isolated.
  // Rewrite only page links, leaving assets, external services and enquiry actions intact.
  rewriteLinks(document);
  const footerLocations=[...document.querySelectorAll('footer a[href*="ceo_loc="]')];
  const slots=footerLocations.map(a=>a.parentElement);
  const sorted=[...footerLocations].sort((a,b)=>a.textContent.trim().localeCompare(b.textContent.trim(),'en'));
  slots.forEach((slot,i)=>slot.replaceChildren(sorted[i]));
  new MutationObserver(changes=>{for(const change of changes){if(change.type==='attributes')localizeLink(change.target);else change.addedNodes.forEach(n=>{if(n.nodeType===1)rewriteLinks(n);});}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});

  if(!locale.startsWith('en-')){
    const [catalog,custom]=await Promise.all([json(`${brand}-${current.catalogLocale||locale}.json`).catch(()=>null),json('interface.json')]);
    const languageKey=current.language||(locale.startsWith('zh-')?(locale==='zh-hk'?'zh-Hant':'zh-Hans'):locale.split('-')[0]);
    const fallback=brand==='workwise'&&locale==='zh-cn'?await json('workwise-zh-hans.json'):null;
    const entries=()=>({...fallback?.messages,...fallback?.pageMessages?.[internal()],...catalog?.messages,...catalog?.pageMessages?.['index.html'],...catalog?.pageMessages?.[internal()],...custom[languageKey]});
    const messages=new Map(Object.entries(entries()).map(([a,b])=>[normalize(a),b]));
    const translate=text=>{
      const direct=messages.get(normalize(text));if(direct)return direct;
      if(text.startsWith('Edit '))return (messages.get(normalize('Edit'))||'Edit')+' '+(translate(text.slice(5))||text.slice(5));
      if(text.includes(': ')){
        const [label,...parts]=text.split(': '),translated=messages.get(normalize(label));
        if(translated)return translated+': '+(translate(parts.join(': '))||parts.join(': '));
      }
      const priced=text.replace(/\b(Per Month|Per Day|Per Hour|Billed Annually|You save|per year)\b/gi,part=>messages.get(normalize(part))||part);
      if(priced!==text)return priced;
      if(text.includes(' · '))return text.split(' · ').map(part=>messages.get(normalize(part))||part).join(' · ');
      const decorated=text.match(/^([←−]\s*)?(.+?)(\s*\*|\s*→)?$/);
      const inner=decorated&&messages.get(normalize(decorated[2]));
      return inner?(decorated[1]||'')+inner+(decorated[3]||''):null;
    };
    window.SiteLocale.translate=text=>translate(text)||text;
    const skipped='script,style,svg,code,textarea,[data-no-localize],.ww-logo,.workspace-logo,.leaflet-control-attribution,.ww-wordmark,.ww-logo-wave,[translate="no"]';
    const apply=scope=>{
      if(scope.nodeType===1&&scope.closest(skipped))return;
      const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode:text=>text.parentElement?.closest(skipped)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
      const texts=[];if(scope.nodeType===3)texts.push(scope);else while(walker.nextNode())texts.push(walker.currentNode);
      for(const text of texts){if(text.parentElement?.closest(skipped))continue;const translated=translate(text.nodeValue.trim());if(translated&&text.nodeValue.trim()!==translated)text.nodeValue=text.nodeValue.replace(/\S[\s\S]*\S|\S/,()=>translated);}
      scope.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(el=>{for(const attribute of ['placeholder','aria-label','title']){const text=el.getAttribute(attribute);if(text){const value=translate(text);if(value)el.setAttribute(attribute,value);}}});
    };
    const hero=document.querySelector('#home-title');
    const heading=messages.get(normalize('Asia’s Premium Serviced Offices for Rent'));
    if(hero&&heading)hero.textContent=heading;
    apply(document.body);
    window.addEventListener('brand:visit',()=>{
      messages.clear();for(const [a,b] of Object.entries(entries()))messages.set(normalize(a),b);
      apply(document.querySelector('main')||document.body);
    });
    new MutationObserver(changes=>{for(const change of changes){if(change.type==='characterData')apply(change.target);else change.addedNodes.forEach(apply);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
    root.dataset.translationSource='official-catalog';
  }
  root.dataset.localeReady='true';
  const formatPrices=scope=>{
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    const texts=[];if(scope.nodeType===3)texts.push(scope);else while(walker.nextNode())texts.push(walker.currentNode);
    for(const text of texts){
      if(text.parentElement?.closest('script,style,textarea,code,.price-reels,[translate="no"]'))continue;
      const formatted=formatPriceText(text.nodeValue,locale);
      if(formatted!==text.nodeValue)text.nodeValue=formatted;
    }
  };
  formatPrices(document.body);
  new MutationObserver(changes=>{for(const change of changes){if(change.type==='characterData')formatPrices(change.target);else change.addedNodes.forEach(formatPrices);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
  window.dispatchEvent(new CustomEvent('locale:ready',{detail:{brand,locale}}));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>start().catch(console.error),{once:true});
else start().catch(console.error);
