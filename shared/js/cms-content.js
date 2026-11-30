/* Managed editions extend the existing cards and navigation with published records. */
(() => {
  const data=window.CMS_PUBLISHED;
  const root=document.documentElement;
  const brand=root.dataset.site;
  if (!data || !brand) return;
  const base='/'+brand+'/';
  const hrefOf=file=>base+file;
  const locOf=anchor=>{
    try {
      const url=new URL(anchor.getAttribute('href'),document.baseURI);
      return url.origin===location.origin?url:null;
    } catch {return null;}
  };
  const locked='[data-cms-copy]';
  const protectedText=(el,text)=>{
    if (!el || el.closest(locked) || text==null) return;
    el.textContent=text;
    el.setAttribute('data-cms-copy','');
  };
  const textPatch=(scope,values)=>{
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node=walker.currentNode;
      const parent=node.parentElement;
      if (parent.closest(locked+',script,style,svg,textarea')) continue;
      const original=node.nodeValue.trim().replace(/\s+/g,' ');
      const update=values.get(original);
      if (update!==undefined) {
        node.nodeValue=node.nodeValue.replace(node.nodeValue.trim(),()=>update);
        parent.setAttribute('data-cms-copy','');
      }
    }
  };
  const number=value=>String(value||'').replace(/\D/g,'');
  const formatTel=value=>'tel:+'+number(value);
  const pageLocale=root.dataset.cmsEdition||root.dataset.locale||root.lang;
  const offices=(brand==='ceosuite'?window.CEO_LOCATIONS:window.WW_LOCATIONS).map(record=>
    ({...record,...record.translations?.[pageLocale]}));
  const slug=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const marketHref=market=>'/'+market.defaultLocale+'/';

  function officeLink(anchor,office) {
    const url=locOf(anchor);
    const file=hrefOf(office.file);
    const legacy=url?.pathname===base+'location.html' && url.searchParams.get('slug')===office.id;
    return url?.pathname===file || legacy;
  }

  function patchCard(card,row) {
    const changed=key=>!row.oldFile||row.changed.includes(key);
    const check=card.querySelector('input[data-product-permalink]');
    if (check) {
      if(changed('name')) check.dataset.productTitle=row.name;
      check.dataset.productPermalink=hrefOf(row.file);
      if (row.photo) check.dataset.productImage=row.photo;
    }
    if(changed('name')) protectedText(card.querySelector('h6,h3'),row.name);
    if(changed('address')) protectedText(card.querySelector('[data-directory-copy] .text-body-small, img[src*="location-black.svg"] + span, .location-card__body p'),row.address);
    const phone=card.querySelector('a[href^="tel:"]');
    if(phone && changed('phone')) {
      if(row.phone) {phone.href=formatTel(row.phone);protectedText(phone,row.phone);}
      else phone.parentElement.remove();
    }
    const image=card.querySelector('img');
    if(image && row.photo) {
      image.src=row.photo;
      image.alt=row.name;
      image.removeAttribute('srcset');
      image.removeAttribute('data-lazy-src');
      image.removeAttribute('data-lazy-srcset');
    }
  }

  function patchShowcase(main,row) {
    const changed=key=>row.changed.includes(key);
    const copy=row.translations?.[root.dataset.cmsEdition||root.dataset.locale||root.lang]||{};
    if(changed('name')) protectedText(main.querySelector('h1,#workwise-location-detail-banner-slider h2'),row.name);
    if(changed('address')) {
      const addresses=main.querySelectorAll('#ceo-location-detail img[src*="location-black.svg"] + h2, #ceo-location-detail-map img[src*="location"] + :is(span,div), #workwise-location-map img[alt="location"] ~ span p');
      for(const address of addresses) {
        const first=address.firstChild;
        if(address.querySelector('br')&&first?.nodeType===3&&!address.closest(locked)) {
          first.nodeValue=row.address;
          address.setAttribute('data-cms-copy','');
        } else protectedText(address,row.address);
      }
    }
    if(changed('headline')||copy.headline!==undefined) protectedText(main.querySelector('#ceo-location-detail h2.heading5-small'),copy.headline??row.headline);
    const assignLines=(elements,value,separator,tag)=>{
      if(!elements.length||value===undefined) return;
      const lines=value.split(separator).map(line=>line.trim()).filter(Boolean);
      const sample=elements[0];
      for(const [index,element] of elements.entries()) {
        if(element.closest(locked)) continue;
        if(lines[index]!==undefined) protectedText(element,lines[index]);
        else element.remove();
      }
      for(const line of lines.slice(elements.length)) {
        const element=document.createElement(tag);
        element.className=sample.className;
        protectedText(element,line);
        sample.parentElement?.append(element);
      }
    };
    if(changed('description')||copy.description!==undefined) {
      const description=main.querySelectorAll('#ceo-location-detail [class*="6xl:pr-"] p, #workwise-location-detail-banner-slider h2 + div > p:not(:first-child)');
      assignLines([...description].filter(el=>!el.querySelector('a')),copy.description??row.description,/\n\s*\n/,'p');
    }
    if(changed('info')||copy.info!==undefined) assignLines([...main.querySelectorAll('#ceo-location-detail .custom-list-style li, #workwise-location-map .accessibility_content li')],
      copy.info??row.info,/\n/,'li');
    if(changed('hours')) for(const label of main.querySelectorAll('img[alt="time"] ~ span p, img[alt="time"] + span')) protectedText(label,row.hours);
    if(changed('phone')) for(const anchor of main.querySelectorAll('a[href^="tel:"]')) {
      if(number(anchor.href)!==number(row.oldPhone)) continue;
      if(row.phone) {anchor.href=formatTel(row.phone);protectedText(anchor,row.phone);}
      else anchor.remove();
    }
    if(changed('email')) for(const anchor of main.querySelectorAll('a[href^="mailto:"]')) {
      if(anchor.getAttribute('href')!=='mailto:'+row.oldEmail) continue;
      if(row.email) {anchor.href='mailto:'+row.email;protectedText(anchor,row.email);}
      else anchor.remove();
    }
    if(row.map && ['lat','lon','address','city','market'].some(changed)) {
      for(const frame of main.querySelectorAll('iframe[src*="google.com/maps"]')) frame.src=row.map;
    }
    if(row.photo) for(const image of main.querySelectorAll('.concept-contact-banner img,.location-detail-images .swiper-slide:first-child img,#workwise-location-detail-banner-slider .swiper-slide:first-child img,.loc-hero > img')) {
      image.src=row.photo;
      image.removeAttribute('srcset');
    }
  }

  function officeChanges() {
    const ceo=document.querySelector('.ceo-location-list');
    const wise=document.querySelector('[data-directory-rows]');
    const example=ceo?.querySelector('input[data-product-permalink]')?.closest('[class*="2xl:flex-row"]') ||
      wise?.querySelector('[data-directory-row]');
    const parent=example?.parentElement;
    const template=example?.cloneNode(true);
    const main=document.querySelector('main')||document.body;
    for (const originalRow of data.officeChanges) {
      const copy=originalRow.translations?.[pageLocale]||{};
      const row={...originalRow,...copy,changed:[...new Set([...originalRow.changed,...Object.keys(copy)])]};
      const anchors=[...document.querySelectorAll('a[href]')].filter(a=>officeLink(a,row));
      const blocks=new Set(anchors.map(anchor=>anchor.closest('[data-directory-row],.location-card,[class*="2xl:flex-row"][class*="bg-white"]')).filter(Boolean));
      if (row.archived) {
        for (const block of blocks) block.remove();
        for (const anchor of anchors) {
          if (!anchor.isConnected) continue;
          const item=anchor.closest('li');
          if (item && item.querySelectorAll('a').length===1) item.remove();
          else if (anchor.closest('header,footer,[data-directory-rows]') || !anchor.children.length) anchor.remove();
          else anchor.replaceWith(...anchor.childNodes);
        }
        continue;
      }
      for (const block of blocks) patchCard(block,row);
      for (const anchor of anchors) {
        if (anchor.textContent.trim()===row.oldName) protectedText(anchor,row.name);
      }
      if (!row.oldFile && parent && !blocks.size) {
        const card=template.cloneNode(true);
        for (const input of card.querySelectorAll('[id]')) input.removeAttribute('id');
        const check=card.querySelector('input[data-product-permalink]');
        if (check) {
          check.dataset.productId='cms-'+row.id;
          check.id='cms-'+row.id;
          check.parentElement.querySelector('label').htmlFor=check.id;
        }
        const link=card.matches('a')?card:card.querySelector('a[href*="/location/"],a[href^="location/"]');
        if (link) link.href=hrefOf(row.file);
        patchCard(card,row);
        parent.append(card);
      }
      const values=new Map();
      for(const [oldKey,key] of [['oldName','name'],['oldAddress','address'],['oldDetailAddress','address'],
        ['oldLocationLine','address'],['oldPhone','phone'],['oldEmail','email'],['oldHeadline','headline']]) {
        const original=row[oldKey]?.trim().replace(/\s+/g,' ');
        if(original && row[key]!==undefined && row[key]!==row[oldKey]) values.set(original,row[key]);
      }
      const isDetail=hrefOf(row.file)===location.pathname ||
        root.dataset.routePage===row.file;
      if (isDetail) {
        const oldDescription=(row.oldDescription||'').split(/\n\s*\n/);
        const description=(row.description||'').split(/\n\s*\n/);
        oldDescription.forEach((text,index)=>{if(text && description[index]!==undefined && text!==description[index]) values.set(text,description[index]);});
        const oldInfo=(row.oldInfo||'').split('\n');
        const info=(row.info||'').split('\n');
        oldInfo.forEach((text,index)=>{if(text && info[index]!==undefined && text!==info[index]) values.set(text,info[index]);});
        for(const key of ['Amenities','Services']) {
          const before=(row['old'+key]||'').split('\n');
          const after=(row[key.toLowerCase()]||'').split('\n');
          before.forEach((line,index)=>{
            const original=line.split('|').map(part=>part.trim());
            const updated=(after[index]||'').split('|').map(part=>part.trim());
            original.forEach((text,part)=>{if(text&&updated[part]&&text!==updated[part]) values.set(text,updated[part]);});
          });
        }
        if(row.oldFile) patchShowcase(main,row);
        if (row.oldName && row.oldName!==row.name && !document.querySelector('title').hasAttribute('data-cms-copy')) {
          document.title=document.title.replace(row.oldName,()=>row.name);
          for(const meta of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]')) {
            meta.content=meta.content.replace(row.oldName,()=>row.name);
          }
        }
      }
      if(values.size) textPatch(main,values);
      for (const el of main.querySelectorAll('[data-var-location]')) {
        if(el.dataset.varLocation===row.oldName) el.dataset.varLocation=row.name;
      }
    }
    if(brand==='workwise') {
      for(const section of document.querySelectorAll('header,footer')) {
        const lists=new Set([...section.querySelectorAll('a[href*="location/"]')].map(link=>link.closest('ul')||link.parentElement).filter(Boolean));
        for(const list of lists) for(const row of data.officeChanges.filter(office=>!office.oldFile&&!office.archived)) {
          if([...list.querySelectorAll('a[href]')].some(link=>officeLink(link,row))) continue;
          const link=document.createElement('a');
          link.href=hrefOf(row.file);
          link.textContent=row.name;
          if(list.tagName==='UL') {const item=document.createElement('li');item.append(link);list.append(item);}
          else list.append(link);
        }
      }
    }
  }

  function marketLists() {
    if (!data.markets) return;
    const edits=data.markets.filter(market=>market.customName || market.managed || market.flag.endsWith('/global.svg'));
    const withdrawn=new Set(data.withdrawnCities);
    for(const anchor of document.querySelectorAll('a[href]')) {
      const url=locOf(anchor);
      if (!url) continue;
      const edition=url.pathname.split('/')[1];
      if (data.archivedMarkets.includes(edition.split('-').at(-1)) ||
        withdrawn.has(url.searchParams.get('ceo_loc'))) {
        if(anchor.closest('header,footer,nav')) (anchor.closest('li')||anchor).remove();
        else anchor.replaceWith(...anchor.childNodes);
      }
    }
    const footerLists=document.querySelectorAll('footer .footer-our-locations-menu > ul, footer .footer__cities');
    for(const list of footerLists) {
      const example=list.querySelector('a');
      const append=(href,label,market=false)=>{
        const row=document.createElement('li');
        const link=document.createElement('a');
        link.href=href;
        link.textContent=label;
        if(example) link.className=example.className;
        link.setAttribute('data-cms-copy','');
        if(market) link.dataset.noLocalize='';
        row.append(link);
        list.append(row);
      };
      for(const market of edits) {
        if ([...list.querySelectorAll('a')].some(a=>a.getAttribute('href')===marketHref(market))) continue;
        append(marketHref(market),market.name,true);
      }
      for(const {city,market,labels} of data.footerStates||[]) {
        if([...list.querySelectorAll('a[href]')].some(anchor=>{
          const params=locOf(anchor)?.searchParams;
          return params?.get('ceo_state')===city&&params.get('ceo_market')===market;
        })) continue;
        const query=new URLSearchParams({ceo_loc:city.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'-'),ceo_state:city,ceo_market:market});
        append(hrefOf('locations.html')+'?'+query,labels[pageLocale]||city);
      }
    }
    const select=document.querySelector('.ceo-location-list input[name="location"]')?.closest('.custom-dropdown');
    const first=select?.querySelector('li[data-slug]');
    if(first && data.officeChanges.length) {
      const list=first.parentElement;
      for (const item of list.querySelectorAll('li[data-slug]')) if(withdrawn.has(item.dataset.slug)) item.remove();
      for(const city of new Set(data.officeChanges.filter(row=>!row.archived).map(row=>row.city))) {
        if ([...list.querySelectorAll('li')].some(item=>item.dataset.slug===slug(city))) continue;
        const item=document.createElement('li');
        item.dataset.slug=slug(city);
        item.dataset.parentId='';
        item.textContent=city;
        list.append(item);
      }
    }
  }

  function updateChoices() {
    if (!offices || (!data.officeChanges.length && !data.markets?.some(market=>market.flag.endsWith('/global.svg')))) return;
    for(const select of document.querySelectorAll('select[data-fill]')) {
      if(!['locations','cities'].includes(select.dataset.fill)) continue;
      const selected=select.value;
      const fill=select.dataset.fill;
      const cities=[...new Set(offices.map(office=>office.city))];
      if(fill==='cities') for(const market of data.markets||[]) {
        if(market.flag.endsWith('/global.svg') && !data.officeChanges.some(row=>!row.archived && row.market===market.code)) cities.push(market.name);
      }
      const values=fill==='cities'?cities.map(city=>[city,city]):offices.map(o=>[o.name,brand==='ceosuite'?o.name+' – '+o.city:o.name]);
      const placeholder=[...select.options].find(opt=>!opt.value);
      select.replaceChildren(...(placeholder?[placeholder]:[]),...values.map(([value,label])=>new Option(label,value)));
      const requested=new URLSearchParams(location.search).get(select.name);
      select.value=offices.find(o=>o.slug===requested)?.name || values.find(([value])=>value===requested)?.[0] ||
        values.find(([value])=>value===selected)?.[0] || '';
    }
  }

  function contacts() {
    const contacts=data.contact;
    const main=contacts.main||{};
    const region=(root.dataset.locale||location.pathname.split('/')[1]).split('-').at(-1);
    const local=contacts[region]||{};
    const originPath=href=>href?.replace(/\/$/,'');
    for(const anchor of document.querySelectorAll('a[href]')) {
      const href=anchor.getAttribute('href');
      for(const network of ['facebook','linkedin','instagram']) if(Object.hasOwn(main,network) &&
        (originPath(href)===originPath(data.defaults[network])||(!href&&anchor.getAttribute('aria-label')?.toLowerCase()===network))) {
        if(main[network]) anchor.href=main[network];else anchor.remove();
      }
      if(!anchor.closest('header,footer,main')) continue;
      if(main.phone && href.startsWith('tel:') && number(href)===number(data.defaults.phone)) {
        anchor.href=formatTel(local.phone||main.phone);
        protectedText(anchor.querySelector('span')||(!anchor.children.length?anchor:null),local.phone||main.phone);
      }
      if(main.email && href.startsWith('mailto:') && href.slice(7)===(data.defaults.email||window.__ENV__?.[brand]?.email)) {
        anchor.href='mailto:'+(local.email||main.email);
        protectedText(anchor.querySelector('span')||(!anchor.children.length?anchor:null),local.email||main.email);
      }
    }
    if (main.email && window.__ENV__?.[brand]) window.__ENV__[brand].email=main.email;
    const isContact=['contact-us','get-in-touch'].some(file=>(root.dataset.routePage||root.dataset.page||location.pathname).includes(file));
    if ((main.address||local.address) && isContact) {
      const existing=document.querySelector('main address,main [data-contact-address]');
      if(existing) protectedText(existing,local.address||main.address);
      else {
        const address=document.createElement('address');
        address.className='text-body-small';
        protectedText(address,local.address||main.address);
        (document.querySelector('main .container,main .container-sm,main')||document.body).append(address);
      }
    }
    if(isContact&&data.markets) regionalContacts(main);
  }

  function regionalContacts(main) {
    const block=document.querySelector('.ceo-contact-us-by-location');
    const list=block?.querySelector('.custom-dropdown-option-content');
    const first=block?.querySelector('.contact-location-item');
    if(!list||!first) return;
    const panels=first.parentElement;
    const labels=city=>city.toLowerCase().replace('ho chi minh city','ho chi minh');
    const update=(panel,market)=>{
      const contact=data.contact[market.code]||{};
      const email=panel.querySelector('a[href^="mailto:"]');
      if(email&&(contact.email||main.email)) {email.href='mailto:'+(contact.email||main.email);protectedText(email,contact.email||main.email);}
      const created=panel.hasAttribute('data-cms-regional');
      if(created&&email&&!contact.email&&!main.email) email.closest('li').remove();
      const phoneList=panel.querySelector('img[alt="Phone"]')?.closest('li');
      if(phoneList&&(contact.phone||main.phone)) {
        let regionalPhone=phoneList.querySelector('[data-cms-regional-phone]');
        if(!regionalPhone) {
          regionalPhone=document.createElement('a');
          regionalPhone.dataset.cmsRegionalPhone='';
          regionalPhone.className='text-label font-bold text-grey';
          phoneList.firstElementChild.after(regionalPhone);
        }
        regionalPhone.href=formatTel(contact.phone||main.phone);
        protectedText(regionalPhone,contact.phone||main.phone);
      } else if(created) phoneList?.remove();
      const address=contact.address||main.address;
      if(address&&!panel.querySelector('[data-contact-address]')) {
        const item=document.createElement('li');
        item.className='text-label font-normal text-grey mb-[26px]';
        item.dataset.contactAddress='';
        protectedText(item,address);
        panel.insertBefore(item,panel.lastElementChild);
      }
    };
    for(const panel of panels.querySelectorAll('.contact-location-item')) {
      const [country,city]=panel.dataset.location.split(' - ');
      const market=city==='Hong Kong'?data.markets.find(entry=>entry.code==='hk'):
        data.markets.find(entry=>entry.name===country||entry.baselineNames.includes(country));
      if(!market||data.withdrawnCities.some(withdrawn=>withdrawn===slug(city))) {
        const option=[...list.children].find(item=>item.dataset.value===panel.dataset.location);
        option?.remove();
        panel.remove();
      } else update(panel,market);
    }
    const additions=data.officeChanges.filter(row=>!row.oldFile&&!row.archived).map(row=>[row.market,row.city]);
    for(const market of data.markets.filter(row=>row.flag.endsWith('/global.svg'))) {
      if(!additions.some(([code])=>code===market.code)) additions.push([market.code,market.name]);
    }
    for(const [code,city] of additions) {
      const market=data.markets.find(row=>row.code===code);
      if(!market||[...panels.children].some(panel=>labels(panel.dataset.location?.split(' - ')[1]||'')===labels(city))) continue;
      const value=market.name+' - '+city;
      const panel=first.cloneNode(true);
      panel.dataset.cmsRegional='';
      panel.dataset.location=value;
      panel.style.display='none';
      for(const item of panel.querySelectorAll('li')) {
        if(item.querySelector('img[alt="Phone"]')) [...item.children].slice(1).forEach(row=>row.remove());
      }
      panel.querySelectorAll('[data-cms-copy],[data-contact-address],[data-cms-regional-phone]').forEach(el=>{
        if(el.hasAttribute('data-contact-address')||el.hasAttribute('data-cms-regional-phone')) el.remove();
        else el.removeAttribute('data-cms-copy');
      });
      update(panel,market);
      panels.append(panel);
      const option=document.createElement('li');
      option.dataset.value=value;
      option.textContent=market.name===city?city:market.name+' – '+city;
      list.append(option);
    }
    if(![...panels.children].some(panel=>panel.style.display!=='none')&&list.firstElementChild) {
      const option=list.firstElementChild;
      block.querySelector('input[name="contact_location"]').value=option.dataset.value;
      protectedText(block.querySelector('.selected-text'),option.textContent);
      const panel=[...panels.children].find(item=>item.dataset.location===option.dataset.value);
      if(panel) panel.style.display='block';
    }
  }

  const apply=()=>{
    officeChanges();
    marketLists();
    updateChoices();
    contacts();
  };
  window.CMSApplyContent=apply;
  window.CMSContactFor=(vars={})=>{
    const selected=offices?.find(o=>o.name===vars.location||o.slug===vars.location||o.city===(vars.cityChoice||vars.location));
    const office=data.officeChanges.find(row=>!row.archived && row.id===selected?.slug);
    const market=office?.market||data.markets?.find(row=>row.name===vars.country||row.name===selected?.country||
      (selected?.country==='Korea'&&row.code==='kr'))?.code;
    const region=(root.dataset.locale||location.pathname.split('/')[1]).split('-').at(-1);
    return data.contact[market||region]||{};
  };
  apply();
  window.Contact?.updateWhatsAppShortcuts();
})();
