import {brands,categories,exteriorSlot,keyPattern,languagePattern,maxSnapshotBytes,revisionPattern,slugPattern} from './snapshot.mjs';
import {officeFile,pageFields,pageList,rebindFields,regionBaseline,repoOffices} from './baseline.mjs';
import {regionalSettings,routeCatalog,routeSlug} from '../locale-routes.mjs';
import {priceModes} from './pricing.mjs';
import {validateLists} from './listed.mjs';

export class ContentError extends Error {
  status = 422;
}

const fail = message => {throw new ContentError(message);};
const requireThat = (condition,message) => {if (!condition) fail(message);};
const object = value => value && typeof value==='object' && !Array.isArray(value);
const own = (value,key) => Object.hasOwn(value,key);
const validText = (value,max=1500) => typeof value==='string' && value.length<=max && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value);
const nonempty = value => typeof value==='string' && Boolean(value.trim());
const plain = (row,keys) => requireThat(object(row) && Object.keys(row).every(key=>keys.includes(key)), 'Unsupported fields were submitted.');
const officeKeys = ['archived','redirect','name','market','city','address','lat','lon','headline','description','hours','phone','email','info','photo','translations','amenities','services','exterior','interior','pricing'];
const marketKeys = ['archived','redirect','name','order','currency','languages','defaultLanguage'];
const contactKeys = ['phone','email','address','whatsapp','facebook','linkedin','instagram'];

function verifyContact(contact,fields,location) {
  plain(contact,fields);
  for (const [key,value] of Object.entries(contact)) {
    const requireThat=(ok,message)=>{if(!ok) throw Object.assign(new ContentError(message),{location:{...location,field:key}});};
    requireThat(validText(value,600), 'Invalid '+key+'.');
    if (!value) continue;
    if (key==='email') requireThat(/^[\w.!#$%&'*+/=?^_{}|~-]+@[\w-]+(?:\.[\w-]+)+$/u.test(value),'Enter a valid email address.');
    if (key==='phone') requireThat(/^\+?[\d(). -]{7,35}$/.test(value) && value.replace(/\D/g,'').length>=7 && value.replace(/\D/g,'').length<=15,'Enter a valid phone number.');
    if (key==='whatsapp') requireThat(/^[1-9]\d{7,14}$/.test(value),'Enter a WhatsApp number with its country code and digits only.');
    if (['facebook','linkedin','instagram'].includes(key)) {
      let url;
      try {url=new URL(value);} catch {requireThat(false,'Enter an HTTPS link for '+key+'.');}
      requireThat(url.protocol==='https:' && !url.username && !url.password &&
        (url.hostname===key+'.com' || url.hostname.endsWith('.'+key+'.com')), 'Enter an HTTPS '+key+' link.');
    }
  }
}

export function effectiveMarkets(data) {
  const catalog = regionBaseline();
  for (const [id,changes] of Object.entries(data)) catalog[id] = {...catalog[id],...changes};
  return catalog;
}

function availableLandingLocale(locale,markets) {
  if(typeof locale!=='string') return false;
  const code=locale.split('-').at(-1);
  if(!own(markets,code)||markets[code].archived) return false;
  return markets[code].languages.includes(locale.slice(0,-code.length-1));
}

export function landingLocale(data) {
  const markets=effectiveMarkets(data.markets);
  const preferred=data.landing?.root?.locale||regionalSettings.ceosuite.defaultLocale;
  if(availableLandingLocale(preferred,markets)) return preferred;
  const [code,market]=Object.entries(markets).filter(([,row])=>!row.archived)
    .sort((a,b)=>a[1].order-b[1].order||a[0].localeCompare(b[0]))[0];
  return market.defaultLanguage+'-'+code;
}

export function validateSnapshot(snapshot,{draft=false}={}) {
  requireThat(object(snapshot) && snapshot.schema===1 && typeof snapshot.revision==='string' && revisionPattern.test(snapshot.revision),'Unsupported CMS snapshot.');
  plain(snapshot.brands,brands);
  requireThat(Buffer.byteLength(JSON.stringify(snapshot))<=maxSnapshotBytes-128,'The published content exceeds the snapshot limit.');
  for (const brand of brands) validateBrand(brand,snapshot.brands[brand],{draft});
  return snapshot;
}

export function validateBrand(brand,data,{draft=false}={}) {
  requireThat(brands.includes(brand),'Unknown brand.');
  plain(data,categories);
  for (const category of categories) {
    if((category==='lists'||category==='landing')&&!own(data,category)) continue;
    requireThat(object(data[category]), 'Missing '+category+' records.');
  }
  const markets = effectiveMarkets(data.markets);
  function validLocale(locale) {
    const market=markets[locale.split('-').at(-1)];
    return own(regionalSettings[brand].locales,locale) ||
      (brand==='ceosuite' && market?.languages.includes(locale.slice(0,locale.lastIndexOf('-'))));
  }
  validateLists(brand,data,requireThat,validLocale);
  requireThat(brand==='ceosuite'||!Object.keys(data.markets).length,'Work Wise is Hong Kong only.');
  requireThat(Object.keys(data.markets).length<=64,'Too many markets.');
  for (const [id,row] of Object.entries(data.markets)) {
    plain(row,marketKeys);
    requireThat(/^[a-z]{2}$/.test(id),'Use a two-letter market slug, such as sg.');
    requireThat(row.archived===undefined||typeof row.archived==='boolean','Archive must be a checkbox.');
    const market=markets[id];
    const at=(ok,field,message)=>{if(!ok) throw Object.assign(new ContentError(message),{location:{brand,category:'markets',id,field}});};
    at(nonempty(market.name)&&validText(market.name,100),'name','Enter a country name of up to 100 characters.');
    at(Number.isInteger(market.order)&&market.order>=0&&market.order<=999,'order','Choose a display order between 0 and 999.');
    at(/^[A-Z]{3}$/.test(market.currency),'currency','Enter a three-letter currency code.');
    at(Array.isArray(market.languages) && market.languages.length && new Set(market.languages).size===market.languages.length &&
      market.languages.length<=8 && market.languages.every(lang=>typeof lang==='string'&&languagePattern.test(lang)),
      'include-en','Choose between one and eight languages.');
    at(market.languages.includes(market.defaultLanguage),'defaultLanguage','Choose a default from the selected languages.');
    if (row.redirect) at(row.archived && row.redirect!==id && own(markets,row.redirect) && !markets[row.redirect].archived,'redirect','Choose an active redirect market.');
  }
  requireThat(Object.values(markets).some(market=>!market.archived),'Keep at least one active CEO SUITE market.');
  const landing=data.landing||{};
  plain(landing,['root']);
  if(own(landing,'root')) {
    requireThat(brand==='ceosuite','The landing page setting is for CEO SUITE.');
    plain(landing.root,['locale']);
    requireThat(availableLandingLocale(landing.root.locale,markets),'Choose an active country and language for the landing page on Home.');
  }
  const activeNames=Object.values(markets).filter(market=>!market.archived).map(market=>market.name.toLowerCase());
  requireThat(new Set(activeNames).size===activeNames.length,'Market names must be unique.');
  const officeLocales=brand==='workwise'?regionalSettings.workwise.regions[0].locales:
    Object.entries(markets).flatMap(([code,market])=>market.languages.map(lang=>lang+'-'+code));
  const activeOfficeLocales=brand==='workwise'?officeLocales:
    Object.entries(markets).filter(([,market])=>!market.archived).flatMap(([code,market])=>market.languages.map(lang=>lang+'-'+code));
  const baseline=repoOffices[brand];
  const routeIds=new Set(Object.keys(routeCatalog[brand]).filter(file=>file.startsWith('location/')));
  const reservedSlugs=new Set(Object.keys(regionalSettings[brand].locales).flatMap(locale=>
    Object.keys(routeCatalog[brand]).flatMap(file=>[routeCatalog[brand][file].slug,routeSlug(brand,file,locale)])));
  requireThat(Object.keys(data.offices).length<=300,'Too many office records.');
  for (const [id,row] of Object.entries(data.offices)) {
    function at(condition,field,message,edition) {
      if(!condition) throw Object.assign(new ContentError(message),{location:{brand,category:'offices',id,field,edition}});
    }
    plain(row,officeKeys);
    requireThat(id.length<=90 && slugPattern.test(id),'Use a unique lowercase office URL slug.');
    if (!own(baseline,id)) requireThat(!routeIds.has(officeFile(brand,id)) && !reservedSlugs.has(officeFile(brand,id).slice(0,-5)) &&
      !Object.keys(baseline).some(existing=>officeFile(brand,existing)===officeFile(brand,id)), 'That office URL is already in use.');
    const office={...baseline[id]?.office,...row};
    if (brand==='workwise') requireThat(office.market==='hk' && office.city==='Hong Kong','Work Wise offices must be in Hong Kong.');
    for (const [key,value] of Object.entries(row)) {
      if (['lat','lon','archived','translations','exterior','interior','pricing'].includes(key)) continue;
      at(validText(value,key==='description'||key==='info'?16000:700),key, 'Invalid office '+key+'.');
    }
    if (row.services) at(row.services.split('\n').filter(line=>line.trim()).every(line=>{
      const parts=line.split('|').map(part=>part.trim());
      return parts.length===2 && parts.every(Boolean);
    }),'services','Enter a name and approved details for each service.');
    requireThat(!own(baseline,id)||(!row.amenities&&!row.services&&!row.pricing),'Edit the existing showcase sections from Pages.');
    for (const [key,max] of [['exterior',8],['interior',12]]) {
      if (row[key]===undefined) continue;
      at(Array.isArray(row[key]) && row[key].length<=max && new Set(row[key]).size===row[key].length &&
        row[key].every(photo=>typeof photo==='string'&&keyPattern.test(photo)&&photo.startsWith(brand+'/')),key,
        'Choose up to '+max+' '+key+' photos from this brand.');
    }
    if (row.exterior) at(row.exterior.length>0 && row.photo===row.exterior[0],'exterior','Add at least one exterior photo.');
    if (row.pricing!==undefined) {
      const {currency,mode,amounts}=row.pricing||{};
      const lines=String(row.services||'').split(/\n/).filter(line=>line.trim());
      at(object(row.pricing) && Object.keys(row.pricing).every(key=>['currency','mode','amounts'].includes(key)) &&
        /^[A-Z]{3}$/.test(currency) && priceModes.includes(mode) && Array.isArray(amounts) && amounts.length===lines.length &&
        amounts.every(amount=>Number.isFinite(amount)&&amount>0&&amount<1e13),'pricing','Enter a price above zero for each service.');
    }
    if (row.translations!==undefined) {
      requireThat(object(row.translations),'Enter office text for a supported language.');
      for (const [locale,copy] of Object.entries(row.translations)) {
        requireThat(officeLocales.includes(locale),'Unknown office language.');
        plain(copy,['name','city','address','headline','description','info','hours','amenities','services']);
        for(const [key,value] of Object.entries(copy)) at(validText(value,['description','info','amenities','services'].includes(key)?16000:700),'language-'+key,'Check '+key+' in '+locale+' for '+id+'.',locale);
        if(copy.services) at(copy.services.split('\n').filter(line=>line.trim()).every(line=>{
          const parts=line.split('|').map(part=>part.trim());
          return parts.length===2 && parts.every(Boolean);
        }),'language-services','Enter a name and approved details for each service in '+locale+'.',locale);
      }
    }
    if (row.archived!==undefined) requireThat(typeof row.archived==='boolean','Archive must be a checkbox.');
    if (row.photo) requireThat(keyPattern.test(row.photo) && row.photo.startsWith(brand+'/'),'Choose a media file from this brand.');
    if (row.redirect) {
      const next=data.offices[row.redirect];
      requireThat(row.archived && row.redirect!==id && (own(baseline,row.redirect)||own(data.offices,row.redirect)) && !next?.archived &&
        !markets[next?.market||baseline[row.redirect]?.office.market]?.archived, 'The redirect must point to an active office in the same brand.');
    }
    verifyContact(Object.fromEntries(['phone','email'].filter(key=>own(row,key)).map(key=>[key,row[key]])),['phone','email'],{brand,category:'offices',id});
    for (const [key,max] of [['lat',90],['lon',180]]) {
      if (own(row,key)) at(Number.isFinite(row[key]) && Math.abs(row[key])<=max,key,'Enter valid map coordinates for '+id+'.');
    }
    requireThat(own(markets,office.market),'Choose a market for the office.');
    if (!office.archived && !draft) {
      for (const key of ['name','city','address']) at(nonempty(office[key]),key,'Enter '+key+' for '+id+'.');
      if (!own(baseline,id) || nonempty(baseline[id].office.description) || own(row,'description'))
        at(nonempty(office.description),'description','Enter description for '+id+'.');
      if (!own(baseline,id)) {
        at(brand==='workwise'||nonempty(office.headline),'headline','Enter the showcase headline for '+id+'.');
        at(office.photo,'upload','Choose an office photo for '+id+'.');
        for(const key of ['lat','lon']) at(Number.isFinite(office[key]),key,'Find the map pin or enter coordinates for '+id+'.');
        const required=brand==='ceosuite'?['name','city','address','headline','description']:['name','city','address','description'];
        for(const key of ['info','hours','amenities','services']) if(nonempty(office[key])) required.push(key);
        // Editions left out show the English text; an edition that is included must be complete.
        for(const locale of activeOfficeLocales.filter(locale=>own(office.translations||{},locale))) for(const key of required) {
          at(nonempty(office.translations[locale][key]),'language-'+key,
            'Fill '+key+' for '+id+' in '+locale+', or choose Auto translate everything.',locale);
        }
      }
      if (!own(baseline,id) || ['lat','lon','address','city','market'].some(key=>own(row,key))) {
        at(Number.isFinite(office.lat) && Number.isFinite(office.lon),Number.isFinite(office.lat)?'lon':'lat','Verify the map pin for '+id+'.');
      }
    }
  }
  if (!draft && brand==='ceosuite') {
    const affected = [...new Set([...Object.keys(baseline),...Object.keys(data.offices)])].filter(id=>
      !data.offices[id]?.archived && markets[data.offices[id]?.market||baseline[id]?.office.market]?.archived);
    requireThat(!affected.length, 'Reassign or explicitly archive these offices before archiving their market: '+affected.join(', '));
  }
  for (const [slot,key] of Object.entries(data.media)) {
    requireThat(brand==='ceosuite' && slot===exteriorSlot && keyPattern.test(key) && key.startsWith(brand+'/'),'Unknown media slot or file.');
  }
  for (const [id,row] of Object.entries(data.contact)) {
    requireThat(id==='main'||(brand==='ceosuite'&&own(markets,id)),'Invalid contact scope.');
    verifyContact(row,contactKeys,{brand,category:'contact',id});
  }
  const pages=new Set(pageList(brand));
  for (const [file,locales] of Object.entries(data.pages)) {
    requireThat(pages.has(file) && object(locales),'Unknown editable page.');
    for (const [locale,fields] of Object.entries(locales)) {
      requireThat(validLocale(locale) && object(fields),'Unknown page language.');
      const catalog=pageFields(brand,file,locale);
      for (const [key,value] of Object.entries(rebindFields(catalog,fields))) {
        const requireThat=(ok,message)=>{if(!ok) throw Object.assign(new ContentError(message),{location:{brand,category:'pages',id:file,field:key,edition:locale}});};
        requireThat(own(catalog,key) && validText(value,9000),'A page field changed in the repository. Reopen the page and review the field before publishing.');
        if(catalog[key].kind==='photo') requireThat(keyPattern.test(value)&&value.startsWith(brand+'/'),'Choose an uploaded photo for this site.');
      }
    }
  }
  return data;
}

