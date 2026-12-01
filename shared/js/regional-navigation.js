/* Public locale URLs, regional contact channels and official text catalogs.
   Editable configuration lives in shared/data/localization. */
const root=document.documentElement;
import './carousel-motion.js';
import {mountNavbarWaves} from './logo-wave.js';
import {formatLocationLabel} from './regional-settings.js';
const brand=root.dataset.site;
const dataRoot=new URL('../data/localization/',import.meta.url);
const assetRoot=new URL('../../',import.meta.url);
const json=async name=>{const response=await fetch(new URL(name,dataRoot),{cache:'no-cache'});if(!response.ok)throw new Error(`Cannot load ${name}`);return response.json();};
const normalize=text=>text.normalize('NFKC').replace(/[’‘]/g,"'").replace(/\bco[ -]working\b/gi,'coworking').replace(/\s+/g,' ').trim().toLocaleLowerCase('en');
const node=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;};
const image=(src,alt='')=>{const img=node('img');img.src=/^\/(?!\/)/.test(src)?new URL(src.slice(1),assetRoot).href:src;img.alt=alt;return img;};
const prefix=(site,locale)=>`${site==='workwise'?'/workwise':''}/${locale}/`;
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/regional-navigation.css',import.meta.url);document.head.append(sheet);
const phoneIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 15.5 16.5 14l-2 2a15 15 0 0 1-6.5-6.5l2-2L8.5 4H5a2 2 0 0 0-2 2c0 8.3 6.7 15 15 15a2 2 0 0 0 2-2Z"/></svg>';
const whatsappIcon=new URL('../site-assets/prelive.ceosuite.com/workwise/wp-content/uploads/sites/2/2026/06/ic_baseline-whatsapp.svg',import.meta.url).href;

export const regionalContext=readRegionalContext();

async function readRegionalContext(){
  if(!['ceosuite','workwise'].includes(brand))return;
  const settings=await json('regions.json');
  const config=settings[brand];
  const urlLocale=location.pathname.split('/')[brand==='workwise'?2:1];
  const requested=root.dataset.locale||urlLocale;
  const locale=config.locales[requested]?requested:config.defaultLocale;
  const current=config.locales[locale];
  const selectedLanguage=current.language||(locale==='zh-hk'?'zh-Hant':locale.startsWith('zh-')?'zh-Hans':'en');
  const regionNames=new Intl.DisplayNames([selectedLanguage],{type:'region'});
  const countryName=region=>{
    if(selectedLanguage==='en'&&region.name) return formatLocationLabel(region.customName||region.name);
    if(region.customName) return region.customName;
    if(region.code==='cn'&&selectedLanguage.startsWith('zh')) return selectedLanguage==='zh-Hant'?'中國':'中国';
    if(region.code==='hk'&&selectedLanguage.startsWith('zh')) {
      return current.region==='cn'?(selectedLanguage==='zh-Hant'?'中國 · 香港':'中国 · 香港'):'香港';
    }
    return regionNames.of(region.code.toUpperCase());
  };
  return {settings,config,locale,current,selectedLanguage,countryName};
}

async function start(){
  if(!['ceosuite','workwise'].includes(brand))return;
  const [{settings,config,locale,current,selectedLanguage,countryName},routes]=await Promise.all([regionalContext,json('routes.json')]);
  const navigationLabels={
    en:['Choose Your Country','Choose Your Language','Email'],
    'zh-Hans':['选择国家','选择语言','电子邮件'],
    'zh-Hant':['選擇國家','選擇語言','電子郵件'],
    ja:['国を選択','言語を選択','メール'],
    ko:['국가 선택','언어 선택','이메일'],
    ms:['Pilih Negara Anda','Pilih Bahasa Anda','E-mel'],
    id:['Pilih Negara Anda','Pilih Bahasa Anda','Email'],
    fil:['Piliin ang Iyong Bansa','Piliin ang Iyong Wika','Email'],
    th:['เลือกประเทศ','เลือกภาษา','อีเมล'],
    vi:['Chọn quốc gia','Chọn ngôn ngữ','Email']
  };
  const labels=navigationLabels[selectedLanguage]||navigationLabels.en;
  const otherLocale=site=>{
    if(site===brand)return locale;
    if(site==='workwise')return selectedLanguage==='zh-Hans'?'zh-hans':selectedLanguage==='zh-Hant'?'zh-hk':'en-hk';
    if(settings.ceosuite.locales[locale])return locale;
    const fallback=selectedLanguage==='zh-Hans'?'zh-hans-hk':selectedLanguage==='zh-Hant'?'zh-hant-hk':'en-hk';
    return settings.ceosuite.locales[fallback]?fallback:settings.ceosuite.defaultLocale;
  };
  root.dataset.locale=locale;root.lang=locale;
  const contactCountry=settings.ceosuite.regions.find(r=>r.code===current.region)?.name||'Hong Kong';
  const {messaging,formatPriceText}=await import('./regional-settings.js');
  const supported=messaging[contactCountry]||messaging.default;
  const channels=current.channels.filter(c=>c.icon!=='whatsapp'&&supported.includes(c.label.toLowerCase().replace(/\s/g,'')));
  // Some pages have no enquiry form and do not load the contact scripts themselves.
  if(!window.__ENV__) await import('./env.generated.js').catch(()=>{});
  if(!window.Contact) await import('./contact.js');
  window.Contact.configureWhatsApp(config,locale);
  const env=window.__ENV__?.[brand];
  const emailAddress=current.email||env?.email;
  const whatsApp=window.Contact.whatsAppLink();
  if(whatsApp) channels.unshift({label:'WhatsApp',icon:'whatsapp',href:whatsApp});
  const selectedCity=new URLSearchParams(location.search).get('ceo_loc');
  const selectedState=brand==='ceosuite'&&selectedCity&&!new URLSearchParams(location.search).has('ceo_state')?
    Object.entries(routes.ceosuite).find(([,r])=>new URLSearchParams(r.query).get('ceo_loc')===selectedCity):null;
  const internal=()=>{
    const query=new URLSearchParams(location.search);
    const city=query.get('ceo_loc');
    const state=brand==='ceosuite'&&city&&!query.has('ceo_state')?
      Object.entries(routes.ceosuite).find(([,r])=>new URLSearchParams(r.query).get('ceo_loc')===city):null;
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
    const original=routes[site]?.[file];
    const row=original?.contentAlias?routes[site][original.contentAlias]:original;if(!row)return null;
    if(row.locales&&!row.locales.includes(selected))selected=settings[site].defaultLocale;
    const effective=settings[site].locales[selected]?.contentLocale||selected;
    const slug=row.localeSlugs?.[effective]??row.slug;
    const url=new URL(prefix(site,selected)+(slug?slug+'/':''),location.origin);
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
    const parts=decodeURIComponent(url.pathname).split('/').filter(Boolean);
    const site=parts[0]==='workwise'?'workwise':'ceosuite';
    const selected=parts[site==='workwise'?1:0];
    if(!settings[site].locales[selected])return null;
    const slug=parts.slice(site==='workwise'?2:1).join('/').replace(/\/index\.html$/,'').replace(/^index\.html$/,'');
    const entry=Object.entries(routes[site]).find(([,row])=>(row.slug===slug||row.localeSlugs?.[selected]===slug)&&!row.query&&!row.contentAlias);
    return entry?{brand:site,locale:selected,path:entry[0]}:null;
  };
  const contentIdentity=file=>{
    const ids=routes[brand]?.[file]?.sourceIdentities;
    return ids?.[current.contentLocale||locale]||ids?.['en-'+current.region]||ids?.[config.defaultLocale]||file;
  };
  window.SiteLocale={brand,locale,identify,contentIdentity,region:current.region,url:currentUrl,resolve:url=>{const a=node('a');a.href=url;localizeLink(a);return a.href;},link:(file,search='',hash='')=>publicUrl(brand,file,locale,search,hash)?.href};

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
    panel.dataset.noLocalize='';
    panel.append(node('p','regional-panel-heading',kind==='region'?labels[0]:labels[1]));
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
  const flag=menu('region',`${labels[0]}: ${countryName(region)}`,config.regions.map(r=>{
    const languageOf=l=>config.locales[l].language||(l==='zh-hk'?'zh-Hant':l.startsWith('zh-')?'zh-Hans':l.split('-')[0]);
    const same=r.locales.find(l=>languageOf(l)===languageOf(locale));
    return {label:countryName(r),flag:r.flag,active:r.code===current.region,locale:same||r.defaultLocale,href:currentUrl(same||r.defaultLocale).href};
  }));flag.append(image(region.flag,countryName(region)));flag.insertAdjacentHTML('beforeend',chevronIcon);
  if(brand==='workwise'){
    const display=node('span','regional-fixed-region');display.title=countryName(region);
    display.append(image('/shared/assets/regional/hk.svg',display.title));
    flag.replaceWith(display);document.getElementById('regional-region')?.remove();
  }
  const language=menu('language',`${labels[1]}: ${current.label}`,region.locales.map(l=>({label:config.locales[l].label,active:l===locale,locale:l,href:currentUrl(l).href})));
  language.append(node('span','',current.shortLabel));language.insertAdjacentHTML('beforeend',chevronIcon);
  const ceoSlot=document.querySelector('header .language-div');
  const wiseSlot=document.querySelector('.ww-header-inner');
  const fallbackSlot=root.dataset.page==='404'?document.querySelector('header .site-header__inner'):null;
  if(fallbackSlot) {
    const cluster=node('div','regional-fallback-controls');
    cluster.append(sisterLink,controls);
    fallbackSlot.insertBefore(cluster,fallbackSlot.querySelector('.nav-toggle'));
  } else {
    if(ceoSlot)ceoSlot.append(controls);
    else if(wiseSlot)wiseSlot.insertBefore(controls,wiseSlot.querySelector('.ww-menu-toggle'));
    else document.querySelector('header')?.append(controls);
    if(wiseSlot)wiseSlot.append(sisterLink);
    else controls.before(sisterLink);
  }
  mountNavbarWaves(sisterLink);
  document.addEventListener('pointerdown',event=>{if(openPanel&&!openPanel.contains(event.target)&&!controls.contains(event.target))closePanel();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closePanel(true);});
  document.addEventListener('focusin',event=>{if(openPanel&&!openPanel.contains(event.target)&&!controls.contains(event.target))closePanel();});


  const dock=node('aside','regional-contact-dock');dock.setAttribute('aria-label','Contact options');dock.dataset.noLocalize='';
  document.querySelectorAll('.workspace-call,.workspace-whatsapp').forEach(el=>el.remove());
  const dockToggle=node('button','regional-contact regional-dock-toggle');
  dockToggle.type='button';
  dockToggle.innerHTML=phoneIcon;
  dockToggle.setAttribute('aria-label',selectedLanguage==='th'?'ติดต่อเรา':selectedLanguage==='zh-Hans'?'联系我们':selectedLanguage==='zh-Hant'?'聯絡我們':'Contact options');
  const options=node('div','regional-dock-options');options.id='regional-dock-options';
  dockToggle.setAttribute('aria-controls',options.id);
  function setDockOpen(open,restoreFocus=false){
    dockToggle.setAttribute('aria-expanded',String(open));
    if(restoreFocus) dockToggle.focus({preventScroll:true});
  }
  setDockOpen(false);
  dockToggle.onclick=()=>setDockOpen(dockToggle.getAttribute('aria-expanded')!=='true');
  dock.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&dockToggle.getAttribute('aria-expanded')==='true') {
      event.preventDefault();
      setDockOpen(false,true);
    }
  });
  document.addEventListener('pointerdown',event=>{
    if(!dock.contains(event.target)) setDockOpen(false);
  });
  const mobileDock=matchMedia('(max-width:600px)');
  mobileDock.addEventListener('change',()=>setDockOpen(false));
  dock.append(dockToggle,options);
  const call=node('a','regional-contact workspace-call');call.href=current.phone;call.innerHTML=phoneIcon;call.append(node('span','regional-tooltip','Phone'));call.setAttribute('aria-label',`Phone ${current.phoneLabel}`);options.append(call);
  if(emailAddress){const email=node('a','regional-contact','@');email.href='mailto:'+emailAddress;email.setAttribute('aria-label',labels[2]);email.append(node('span','regional-tooltip',labels[2]));options.append(email);}
  for(const channel of channels){
    const control=node(channel.href?'a':'button','regional-contact'+(channel.icon==='whatsapp'?' workspace-whatsapp':''));
    if(channel.href){control.href=channel.href;control.target='_blank';control.rel='noopener noreferrer';}else{control.type='button';control.setAttribute('aria-haspopup','dialog');}
    control.append(image(channel.icon==='whatsapp'?whatsappIcon:channel.icon));
    control.append(node('span','regional-tooltip',channel.label));control.setAttribute('aria-label',channel.label);options.append(control);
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
  const existingChat=document.querySelector('.workspace-chat');if(existingChat)options.append(existingChat);
  document.body.append(dock);
  document.querySelectorAll('header a[href^="tel:"]').forEach(a=>{a.href=current.phone;if(!a.querySelector('svg,img'))a.textContent=current.phoneLabel;});
  await import('./chat-preview.js');
  const chat=document.querySelector('.workspace-chat');if(chat){options.append(chat);chat.classList.add('regional-contact');chat.querySelector('span')?.classList.add('regional-tooltip');}

  // Locale changes use document navigation; compatible same-locale pages may
  // retain the shell and dispatch brand:visit after replacing the main content.
  // Rewrite only page links, leaving assets, external services and enquiry actions intact.
  rewriteLinks(document);
  const collator=new Intl.Collator(selectedLanguage,{sensitivity:'base',numeric:true});
  function sortFooterLocations(){
    for(const list of document.querySelectorAll('footer .footer-our-locations-menu > ul, footer .footer__cities')){
      if(selectedLanguage==='en') for(const link of list.querySelectorAll(':scope > li > a')) {
        const label=link.textContent.trim();
        const formatted=formatLocationLabel(label);
        if(label!==formatted) link.textContent=formatted;
      }
      const rows=[...list.querySelectorAll(':scope > li')];
      const sorted=[...rows].sort((a,b)=>collator.compare(a.textContent.trim(),b.textContent.trim()));
      if(sorted.some((row,index)=>row!==rows[index]))list.append(...sorted);
    }
  }
  new MutationObserver(changes=>{for(const change of changes){if(change.type==='attributes')localizeLink(change.target);else change.addedNodes.forEach(n=>{if(n.nodeType===1)rewriteLinks(n);});}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});

  const {mountOfficialContent}=await import('./official-content.js');
  window.addEventListener('brand:visit',()=>{
    delete root.dataset.localeReady;
    mountOfficialContent({brand,page:internal(),locale:current.contentLocale||locale})
      .then(()=>{sortFooterLocations();root.dataset.localeReady='true';}).catch(console.error);
  });
  const official=await mountOfficialContent({brand,page:internal(),locale:current.contentLocale||locale});
  sortFooterLocations();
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
  if(!official){
    formatPrices(document.body);
    new MutationObserver(changes=>{for(const change of changes){if(change.type==='characterData')formatPrices(change.target);else change.addedNodes.forEach(formatPrices);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  window.dispatchEvent(new CustomEvent('locale:ready',{detail:{brand,locale}}));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>start().catch(console.error),{once:true});
else start().catch(console.error);

// Delegation also covers navigation replaced during a brand or locale visit.
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || root.dataset.site !== 'ceosuite') return;
  const link = event.target.closest?.('header.workspace-header .desktop-menu a[href*="contact-us"]');
  if (!link) return;
  const bounds = link.getBoundingClientRect();
  link.style.setProperty('--enquiry-glow-x', (event.clientX - bounds.left) + 'px');
});
document.addEventListener('focusin', event => {
  const link = event.target.closest?.('header.workspace-header .desktop-menu a[href*="contact-us"]');
  if (link?.matches(':focus-visible')) link.style.removeProperty('--enquiry-glow-x');
});
