import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT,regionalSettings,routeCatalog,routeSlug,prefix} from '../locale-routes.mjs';
import {createHash} from 'node:crypto';
import {brands,escapeHtml,exteriorSlot,keysOf,maxImageBytes,stableContent,syntheticLanguages} from './snapshot.mjs';
import {fieldBase,fieldsIn,marketCodes,officeFile,regionBaseline,repoCities,repoOffices,repoSites,runtimeFields,siteContacts,symbols} from './baseline.mjs';
import {effectiveMarkets,landingLocale,validateSnapshot} from './validate.mjs';
import {renderOfficialContent} from '../official-content.mjs';
import {withoutWithdrawnLinks} from './archive.mjs';
import {articleDataOutputs,prepareLists,renderLists} from './listed.mjs';

const asJson = value => JSON.stringify(value).replaceAll('<','\\u003c');
const marker = '/cms-revision.json';
const pageScript = '/shared/js/cms-content.js';
const photoPath = key => '/shared/cms-media/'+key;
const tel = phone => 'tel:'+phone.replace(/[^\d+]/g,'');
const stripHtml = file => file.slice(0,-5);
const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const activeData = x => Object.values(x).some(value=>Object.keys(value).length>0);
const stateKey = ({market,city}) => market+':'+city.normalize('NFKC').trim().toLowerCase();

function actualOffices(brand, changes, markets) {
  const baseline=repoOffices[brand];
  return Object.fromEntries([...new Set([...Object.keys(baseline),...Object.keys(changes)])].map(id=>{
    const original=baseline[id], patch=changes[id];
    const office={...original?.office,...patch};
    const file=officeFile(brand,id);
    const market=markets[office.market];
    const country=market.name;
    const photo=office.photo ? photoPath(office.photo) : '';
    // Exterior photos front the globe and cards; interior photos join them on the office page.
    const exterior=(office.exterior||[]).map(photoPath), interior=(office.interior||[]).map(photoPath);
    const map=patch && Number.isFinite(office.lat) && Number.isFinite(office.lon) ?
      'https://maps.google.com/maps?q='+office.lat+','+office.lon+'&z=16&output=embed' : original?.record.map;
    const record={...original?.record};
    if (patch) {
      for (const key of ['name','city','address','phone','email','hours']) record[key]=office[key]||'';
      const lines=(value,split)=>String(value||'').split(split).map(text=>text.trim()).filter(Boolean);
      const translations=Object.fromEntries(Object.entries(office.translations||{}).map(([locale,copy])=>{
        const amenities=copy.amenities===undefined?null:lines(copy.amenities,/\n/).map(label=>({label}));
        const services=copy.services===undefined?null:lines(copy.services,/\n/).map(line=>line.split('|').map(value=>value.trim()));
        return [locale,{
          ...copy,
          ...(copy.address!==undefined?{detailAddress:copy.address,locationLine:copy.address}:{}),
          ...(copy.city!==undefined?{badge:copy.city.toUpperCase()}:{}),
          ...(copy.description!==undefined&&brand==='ceosuite'?{description:lines(copy.description,/\n\s*\n/)}:{}),
          ...(copy.info!==undefined?{buildingInfo:lines(copy.info,/\n/),access:lines(copy.info,/\n/)}:{}),
          ...(amenities?{highlights:amenities,perks:amenities}:{}),
          ...(services?{prices:services.map(([service,price])=>({service,price})),
            solutions:services.map(([title,text],index)=>({...record.solutions?.[index],title,text}))}:{}),
        }];
      }));
      const amenities=lines(office.amenities,/\n/).map(label=>({label}));
      const services=lines(office.services,/\n/).map(line=>line.split('|').map(value=>value.trim()));
      Object.assign(record,{slug:id,country,brand,headline:office.headline||office.name,badge:office.city.toUpperCase(),
        map,detailAddress:office.address,locationLine:office.address,
        description:brand==='ceosuite'?lines(office.description,/\n\s*\n/):office.description,
        buildingInfo:lines(office.info,/\n/),access:lines(office.info,/\n/),
        cover:photo||record.cover,gallery:exterior.length||interior.length?[...(exterior.length?exterior:[photo||record.cover].filter(Boolean)),
          ...(interior.length?interior:(record.gallery||[]).slice(1))]:photo?[photo,...(record.gallery||[]).slice(1)]:record.gallery||[],
        heroImage:photo||record.heroImage,cardImage:photo||record.cardImage,
        prices:record.prices||services.map(([service,price])=>({service,price})),
        highlights:record.highlights||amenities,perks:record.perks||amenities,
        solutions:record.solutions||services.map(([title,text])=>({title,text,image:photo,cta:true})),
        translations,pageUrl:'/'+brand+'/'+file});
    } else if (market.name!==regionBaseline()[office.market]?.name) {
      record.country=country;
    }
    return [id,{id,file,office,original,patch,record,photo,exterior,country}];
  }));
}

function changeRegions(settings, markets, edits, contact, wiseContact) {
  const config=settings.ceosuite;
  const first=config.defaultLocale;
  const fallback={...config.locales[first]};
  const regions=[];
  Object.entries(markets).sort((a,b)=>a[1].order-b[1].order || a[0].localeCompare(b[0])).forEach(([code,market])=>{
    const baseline=config.regions.find(region=>region.code===code);
    const change=edits[code];
    if (market.archived) {
      for (const [locale,record] of Object.entries(config.locales)) if(record.region===code) delete config.locales[locale];
      return;
    }
    const locales=change?.languages || !baseline ? market.languages.map(lang=>lang+'-'+code) : baseline.locales;
    const defaultLocale=change?.defaultLanguage || !baseline ? market.defaultLanguage+'-'+code : baseline.defaultLocale;
    regions.push({...baseline,code,defaultLocale,locales,name:market.name,customName:change?.name||undefined,
      flag:baseline?.flag||'/shared/assets/regional/global.svg'});
    const primary = contact[code] || {};
    for (const locale of locales) {
      const language=locale.slice(0,locale.lastIndexOf('-'));
      const officialLanguage=language==='zh'?'zh-Hans':new Intl.Locale(language).toString();
      const label=syntheticLanguages[language]||new Intl.DisplayNames([officialLanguage],{type:'language'}).of(officialLanguage);
      config.locales[locale] ||= {...fallback,region:code,managed:true,label,
        shortLabel:language.split('-')[0].toUpperCase(),language:officialLanguage,contentLocale:locale,source:undefined};
    }
    for (const current of Object.values(config.locales).filter(row=>row.region===code)) applyContact(current,contact.main,primary);
  });
  config.regions=regions;
  if (!config.locales[first] || !regions.some(region=>region.locales.includes(first))) config.defaultLocale=regions[0].defaultLocale;
  for (const current of Object.values(settings.workwise.locales)) applyContact(current,wiseContact.main, {});
}

function applyContact(current,main={},regional={}) {
  if (regional.phone || main.phone) {
    current.phoneLabel=regional.phone || main.phone;
    current.phone=tel(current.phoneLabel);
  }
  if (regional.email || main.email) current.email=regional.email || main.email;
  if (regional.whatsapp || main.whatsapp) current.channels=[
    ...current.channels.filter(channel=>channel.icon!=='whatsapp'),
    {label:'WhatsApp',icon:'whatsapp',href:'https://wa.me/'+(regional.whatsapp||main.whatsapp)},
  ];
}

function globeFor(brand,offices,media,world) {
  const groups=structuredClone(repoCities);
  for (const city of groups) {
    const original=city.offices.map(pin=>Object.values(offices).find(row=>pin.href.endsWith('/'+brand+'/'+row.file))).find(Boolean);
    if(original) city.country=original.country;
    city.offices=city.offices.filter(pin=>{
      const row=Object.values(offices).find(entry=>pin.href.endsWith('/'+brand+'/'+entry.file));
      if (!row) return true;
      if (!row.patch && !row.office.archived && !world[row.office.market]?.customName) return true;
      return false;
    });
  }
  for (const row of Object.values(offices)) {
    const {office,original,country,photo,exterior,file,patch}=row;
    if ((!patch && !world[office.market]?.customName) || office.archived) continue;
    const pin={...original?.pin,name:office.name,address:office.address,country,market:office.market,href:'/'+brand+'/'+file,lat:office.lat,lon:office.lon,
      translations:Object.fromEntries(Object.entries(office.translations||{}).map(([locale,copy])=>[locale,
        {name:copy.name,address:copy.address,city:copy.city}]))};
    if (photo) Object.assign(pin,{image:photo,exteriorPhotos:exterior.length?exterior:[photo]});
    let city=groups.find(group=>group.name===office.city && group.country===country);
    if (!city) {city={name:office.city,country,lat:office.lat,lon:office.lon,offices:[]};groups.push(city);}
    city.offices.push(pin);
  }
  for(const city of groups) {
    if(city.offices.length!==1) continue;
    const [pin]=city.offices;
    const row=Object.values(offices).find(entry=>pin.href.endsWith('/'+brand+'/'+entry.file));
    if(row?.patch&&(Object.hasOwn(row.patch,'lat')||Object.hasOwn(row.patch,'lon'))) {
      city.lat=pin.lat;
      city.lon=pin.lon;
    }
  }
  const replacement=media[exteriorSlot];
  if (brand==='ceosuite' && replacement) {
    const pin=groups.flatMap(city=>city.offices).find(o=>o.href.endsWith('/ceosuite/location/centennial-tower.html'));
    if (pin) {
      const original=pin.image;
      pin.image=photoPath(replacement);
      pin.exteriorPhotos=(pin.exteriorPhotos||[original]).map(value=>value===original?pin.image:value);
    }
  }
  return groups.filter(group=>group.offices.length);
}

function officeTemplate(source,brand,row,locale) {
  const edition=row.office.translations?.[locale]||{};
  const label=escapeHtml(edition.name||row.office.name)+' | '+(brand==='ceosuite'?'CEO SUITE':'Work Wise');
  const description=edition.headline||edition.description||row.office.headline||row.office.name;
  return source.replace('<html ','<html data-cms-office="'+row.id+'" data-cms-edition="'+locale+'" ')
    .replace(/<title>[\s\S]*?<\/title>/i,()=>'<title>'+label+'</title>')
    .replace('</head>','<meta name="description" content="'+escapeHtml(description)+'"></head>');
}

const redirection = destination => '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page moved</title><meta http-equiv="refresh" content="0; url='+escapeHtml(destination)+'"><a href="'+escapeHtml(destination)+'">Open the new page</a></html>';

export function prepareSnapshot(snapshot) {
  validateSnapshot(snapshot);
  if (!brands.some(brand=>activeData(snapshot.brands[brand]))) return {};
  const routes=structuredClone(routeCatalog), settings=structuredClone(regionalSettings);
  const world=effectiveMarkets(snapshot.brands.ceosuite.markets);
  for (const [id,edit] of Object.entries(snapshot.brands.ceosuite.markets)) if(edit.name) world[id].customName=true;
  if (Object.keys(snapshot.brands.ceosuite.markets).length || brands.some(brand=>Object.keys(snapshot.brands[brand].contact).length)) {
    changeRegions(settings,world,snapshot.brands.ceosuite.markets,snapshot.brands.ceosuite.contact,snapshot.brands.workwise.contact);
  }
  const offices={}, publicData={}, lists={}, retired=[], retiredMarkets=[];
  for (const [id,market] of Object.entries(world)) if(market.archived) {
    const locales=new Set([...Object.entries(regionalSettings.ceosuite.locales).filter(([,row])=>row.region===id).map(([locale])=>locale),
      ...market.languages.map(language=>language+'-'+id)]);
    for (const locale of locales) retiredMarkets.push({locale,destination:market.redirect?settings.ceosuite.regions.find(region=>region.code===market.redirect)?.defaultLocale:null});
  }
  for (const brand of brands) {
    const data=snapshot.brands[brand];
    lists[brand]=prepareLists(brand,data.lists||{},routes[brand]);
    offices[brand]=actualOffices(brand,data.offices,brand==='ceosuite'?world:{hk:{name:'Hong Kong'}});
    const localeConfig=settings[brand];
    const markets=brand==='ceosuite'?localeConfig.regions.map(region=>({...region,currency:world[region.code].currency,
      baselineNames:Object.keys(marketCodes).filter(name=>marketCodes[name]===region.code)})):undefined;
    const changed=Object.values(offices[brand]).filter(row=>row.patch);
    for (const row of changed) {
      if (row.office.archived) {
        const aliases=Object.entries(routes[brand]).filter(([file,route])=>file===row.file||route.contentAlias===row.file);
        retired.push({brand,row,aliases});
        for (const [file] of aliases) delete routes[brand][file];
      } else if (!routes[brand][row.file]) {
        routes[brand][row.file]={slug:stripHtml(row.file),query:'',template:'location.html'};
        if(brand==='workwise') routes[brand][row.file].locales=settings.workwise.regions[0].locales;
      }
    }
    if (brand==='ceosuite') {
      const activeCities=new Set(Object.values(offices[brand]).filter(row=>!row.office.archived).map(row=>slugify(row.office.city)));
      const affected=new Set(changed.map(row=>row.original?.office.city).filter(Boolean).map(slugify));
      for (const [file,row] of Object.entries(routes[brand])) {
        const city=new URLSearchParams(row.query).get('ceo_loc');
        if (city && affected.has(city) && !activeCities.has(city)) delete routes[brand][file];
      }
    }
    if (!activeData(data)) continue;
    const interactiveCopy={}, homeSpaceCopy={};
    for(const [file,editions] of Object.entries(data.pages)) for(const [locale,edits] of Object.entries(editions)) {
      const runtime=runtimeFields(brand,file,locale);
      const entries=[];
      for(const [key,text] of Object.entries(edits)) {
        const item=runtime[key];
        if(item?.space) ((homeSpaceCopy[locale]||={})[item.space]||={})[item.slot]=item.kind==='photo'?photoPath(text):text;
        else if(item) entries.push({target:item.target,when:item.when,text});
      }
      if(entries.length) (interactiveCopy[file]||={})[locale]=entries;
    }
    const footerStates=new Map();
    if(brand==='ceosuite') {
      const originalStates=new Set(Object.values(repoOffices[brand]).map(({office})=>stateKey(office)));
      for(const {office} of changed) {
        if(office.archived) continue;
        const key=stateKey(office);
        if(originalStates.has(key)||footerStates.has(key)) continue;
        const labels=Object.fromEntries(Object.entries(office.translations||{}).filter(([,copy])=>copy.city).map(([locale,copy])=>[locale,copy.city]));
        const city=office.city, market=office.market;
        const query=new URLSearchParams({ceo_loc:city.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'-'),ceo_state:city,ceo_market:market});
        footerStates.set(key,{city,market,labels,query:query.toString()});
      }
    }
    publicData[brand]={markets,interactiveCopy,homeSpaceCopy,footerStates:[...footerStates.values()],marketListsChanged:Object.keys(data.markets).length>0, officeChanges:changed.map(({id,file,office,original,photo,country,record})=>office.archived?{id,file,archived:true}:({
      id,file,oldFile:original?file:null,oldName:original?.office.name,oldAddress:original?.office.address,
      oldDetailAddress:original?.record.detailAddress,oldLocationLine:original?.record.locationLine,
      oldPhone:original?.office.phone,oldEmail:original?.office.email,oldMap:original?.record.map,
      oldHeadline:original?.office.headline,oldDescription:original?.office.description,oldInfo:original?.office.info,
      oldAmenities:original?.office.amenities,oldServices:original?.office.services,
      name:office.name,address:office.address,city:office.city,market:office.market,country,
      changed:Object.keys(offices[brand][id].patch),
      archived:!!office.archived,redirect:office.redirect,photo:photo||null,phone:office.phone,email:office.email,hours:office.hours,
      headline:office.headline,description:office.description,info:office.info,translations:office.translations,map:record.map,
    })),contact:data.contact,defaults:siteContacts[brand],
    ...(brand==='workwise'&&lists[brand]?.articles.news?.length?{news:lists[brand].articles.news.map(({body,...row})=>row)}:{}),
    archivedMarkets:brand==='ceosuite'?Object.keys(world).filter(key=>world[key].archived):[],
    withdrawnCities:brand==='ceosuite'?Object.values(routeCatalog[brand]).filter(row=>row.query&&!Object.values(routes[brand]).includes(row)).flatMap(row=>{
      const city=new URLSearchParams(row.query).get('ceo_loc');
      return city && !Object.values(routes[brand]).some(active=>active.query===row.query)?[city]:[];
    }):[]};
  }
  const withdrawn=Object.fromEntries(brands.map(brand=>{
    const closed=retired.filter(row=>row.brand===brand);
    const files=new Set(closed.flatMap(({row,aliases})=>[row.file,...aliases.map(([file])=>file)]).map(file=>'/'+brand+'/'+file));
    for(const [file] of lists[brand]?.withdrawals||[]) {
      files.add('/'+brand+'/'+file);
      for(const locale of Object.keys(settings[brand].locales)) for(const slug of new Set([routeCatalog[brand][file].slug,routeSlug(brand,file,locale)])) {
        const pathname=prefix(brand,locale)+slug;
        files.add(pathname);
        files.add(pathname+'/');
      }
    }
    for(const {aliases} of closed) for(const [,entry] of aliases) for(const locale of Object.keys(settings[brand].locales)) {
      for(const slug of new Set([entry.slug,entry.localeSlugs?.[locale]].filter(Boolean))) {
        const pathname=prefix(brand,locale)+slug;
        files.add(pathname);
        files.add(pathname+'/');
      }
    }
    return [brand,{files,ids:new Set(closed.map(({row})=>row.id)),cities:new Set(publicData[brand]?.withdrawnCities||[]),
      locales:new Set(brand==='ceosuite'?retiredMarkets.map(market=>market.locale):[])}];
  }));
  const context={routes,settings,offices,publicData,retired,retiredMarkets,world,snapshot,lists,
    landingLocale:landingLocale(snapshot.brands.ceosuite),transform(source,brand,file,locale) {
    const data=snapshot.brands[brand];
    const visual=context.visualEditing?.brand===brand&&context.visualEditing.file===file&&context.visualEditing.locale===locale;
    const base=fieldBase(brand,routes[brand][file]?.template||file);
    if (!publicData[brand]) return visual?fieldsIn(source,{},true,base,true):source;
    const office=Object.values(offices[brand]).find(row=>row.file===file && routes[brand][file]?.template);
    const edits=data.pages[file]?.[locale||settings[brand].defaultLocale];
    if (edits || visual) source=fieldsIn(source,edits||{},visual,base,visual);
    source=renderLists(source,brand,file,locale||settings[brand].defaultLocale,lists[brand],offices[brand]);
    source=withoutWithdrawnLinks(source,brand,file,withdrawn[brand]);
    if (publicData[brand].interactiveCopy[file]?.[locale||settings[brand].defaultLocale]||
        file==='index.html'&&publicData[brand].homeSpaceCopy[locale||settings[brand].defaultLocale]) {
      source=source.replace(/<html\b/i,tag=>tag+' data-cms-locale="'+(locale||settings[brand].defaultLocale)+'"');
    }
    if (office) source=officeTemplate(source,brand,office,locale||settings[brand].defaultLocale);
    // Some templates (including the Work Wise home page) omit the office data script.
    const officeData=/<script\b[^>]*\bsrc=["'][^"']*data\/locations\.js["']/i.test(source)?'':
      '<script src="/'+brand+'/data/locations.js"></script>';
    return source.replace(/<head\b[^>]*>/i,head=>head+
      '<script src="/'+brand+'/data/cms-published.js"></script>').replace(/<\/body>/i,
      officeData+'<script src="'+pageScript+'"></script></body>')
      .replace(/<html\b/i,tag=>brand==='workwise'&&file==='news.html'?tag+' data-cms-news':tag);
  }};
  for (const brand of brands) {
    for (const locale of Object.keys(settings[brand].locales)) {
      const used=new Map();
      for (const [file,row] of Object.entries(routes[brand])) {
        if (row.query || row.contentAlias) continue;
        for (const slug of new Set([row.slug,routeSlug(brand,file,locale,context)])) {
          const previous=used.get(slug);
          if (previous && (row.template || routes[brand][previous].template)) throw new Error('Duplicate published route: '+prefix(brand,locale)+slug);
          used.set(slug,file);
        }
      }
    }
  }
  return context;
}

export async function renderManagedSource(brand,file,context) {
  const row=context.routes[brand][file];
  let source=await fs.readFile(path.join(ROOT,brand,row.template||file),'utf8');
  const fallback=context.settings[brand].defaultLocale;
  if (context.snapshot.brands[brand].pages[file]?.[fallback]) source=renderOfficialContent(source,brand,file,fallback);
  const html=context.transform(source,brand,file,null);
  if(!row.template) return html;
  const directory=path.posix.dirname(row.template);
  const base='/'+brand+'/'+(directory==='.'?'':directory+'/');
  return html.replace(/<head(?:\s[^>]*)?>/i,head=>head+'<base href="'+base+'">');
}

export async function copyPublishedMedia(destination,snapshot,readMedia) {
  for (const key of keysOf(snapshot)) {
    const image=await readMedia(key);
    if (!image?.length||image.length>maxImageBytes) throw new Error('Published photo unavailable: '+key);
    const output=path.join(destination,photoPath(key));
    await fs.mkdir(path.dirname(output),{recursive:true});
    await fs.writeFile(output,image);
  }
}

export async function writeManaged(destination, snapshot, context, readMedia,{onDemand=false,mediaCopied=false,previewBase='',commit}={}) {
  const write = async (file,body) => {
    if(previewBase) {
      body=body.replace(/(["'])(\/shared\/cms-media\/)/g,'$1'+previewBase+'$2');
      if(file.endsWith('.html')) body=body.replace(/(URL=)(\/(?!\/))/gi,'$1'+previewBase+'$2');
    }
    const output=path.join(destination,file);
    await fs.mkdir(path.dirname(output),{recursive:true});
    await fs.writeFile(output,body);
  };
  if (context.settings) {
    for (const [file,value] of [['routes',context.routes],['regions',context.settings]]) {
      await write('shared/data/localization/'+file+'.json',asJson(value));
    }
    for (const brand of brands) {
      const data=context.publicData[brand];
      if (!data) continue;
      const offices=context.offices[brand];
      const available=Object.values(offices).filter(row=>!row.office.archived);
      const site=structuredClone(repoSites[brand]);
      const main=data.contact.main||{};
      Object.assign(site,{...main,phoneHref:main.phone?tel(main.phone):site.phoneHref,emailDisplay:main.email||site.emailDisplay,
        social:{...site.social,...Object.fromEntries(['instagram','facebook','linkedin'].filter(key=>Object.hasOwn(main,key)).map(key=>[key,main[key]]))}});
      if (brand==='ceosuite' && (data.officeChanges.length || Object.keys(snapshot.brands.ceosuite.markets).length)) site.regions=data.markets.map(market=>({
        country:market.name,cities:[...new Set(available.filter(row=>row.office.market===market.code).map(row=>row.office.city))],locale:market.defaultLocale,
      }));
      await write(brand+'/data/cms-published.js','window.CMS_PUBLISHED='+asJson(data)+';\n');
      for(const [file,global,rows] of articleDataOutputs(brand,context.lists[brand])) {
        await write(file,'window.'+global+'='+asJson(rows)+';\n');
      }
      await write(brand+'/data/locations.js','window.'+symbols[brand].offices+' = '+asJson(available.map(row=>row.record))+';\n');
      await write(brand+'/data/site.js','window.'+symbols[brand].site+' = '+asJson(site)+';\n');
      if(!onDemand) for (const file of Object.keys(context.routes[brand])) {
        await write(brand+'/'+file,await renderManagedSource(brand,file,context));
      }
      if(!onDemand) for(const [file] of context.lists[brand]?.withdrawals||[]) {
        await fs.rm(path.join(destination,brand,file),{force:true});
      }
    }
    if (brands.some(brand=>Object.keys(snapshot.brands[brand].offices).length||Object.keys(snapshot.brands[brand].media).length) ||
        Object.keys(snapshot.brands.ceosuite.markets).length) {
      const file='shared/js/office-globe-data.js';
      const original=await fs.readFile(path.join(ROOT,file),'utf8');
      const primary=globeFor('ceosuite',context.offices.ceosuite,snapshot.brands.ceosuite.media,context.world);
      const wise=globeFor('workwise',context.offices.workwise,{},{}).filter(city=>city.offices.some(pin=>pin.href.includes('/workwise/')));
      await write(file,original.slice(0,original.indexOf('export const cities'))+
        'export const cities = globalThis.document?.documentElement.dataset.site==="workwise" ? '+asJson(wise)+' : '+asJson(primary)+';\n');
    }
    for (const {brand,row,aliases} of context.retired) {
      const next=context.offices[brand][row.office.redirect];
      await fs.rm(path.join(destination,brand,row.file),{force:true});
      for (const [file,original] of aliases) {
        await fs.rm(path.join(destination,brand,file),{force:true});
        if (!next) continue;
        await write(brand+'/'+file,redirection('/'+brand+'/'+next.file));
        for (const locale of Object.keys(context.settings[brand].locales)) {
          for (const slug of new Set([original.slug,routeSlug(brand,file,locale)])) {
            await write(prefix(brand,locale)+slug+'/index.html',redirection(prefix(brand,locale)+routeSlug(brand,next.file,locale,context)+'/'));
          }
        }
      }
    }
    for (const {locale,destination:target} of context.retiredMarkets) {
      if (target) await write(locale+'/index.html',redirection('/'+target+'/'));
    }
    for (const [file,row] of Object.entries(routeCatalog.ceosuite)) {
      if (row.query && !context.routes.ceosuite[file]) await fs.rm(path.join(destination,'ceosuite',file),{force:true});
    }
    if (!onDemand&&context.landingLocale!==regionalSettings.ceosuite.defaultLocale) {
      const root=await fs.readFile(path.join(ROOT,'index.html'),'utf8');
      const oldLocale=regionalSettings.ceosuite.defaultLocale;
      await write('index.html',root.replaceAll(oldLocale+'/',context.landingLocale+'/'));
    }
  }
  if (!mediaCopied) await copyPublishedMedia(destination,snapshot,readMedia);
  await write(marker,JSON.stringify({schema:1,revision:snapshot.revision,release:snapshot.release,commit,brands:Object.fromEntries(brands.map(brand=>[brand,draftIdentity(snapshot.brands[brand])]))}));
}

export function draftIdentity(data) {
  return createHash('sha256').update(JSON.stringify(data.offices?stableContent(data):data)).digest('hex');
}
