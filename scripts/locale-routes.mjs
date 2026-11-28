// One route resolver for the static export and development server.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderOfficialContent,officialContent,selectOfficialVariant,officialRevision} from './official-content.mjs';

export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(ROOT,'shared/data/localization',name),'utf8'));
export const routeCatalog=read('routes.json');
export const regionalSettings=read('regions.json');
export const prefix=(brand,locale)=>`${brand==='workwise'?'/workwise':''}/${locale}/`;
export const routeFile=(brand,file)=>routeCatalog[brand][file]?.contentAlias||file;
export function routeSlug(brand,file,locale,context={}){
  const routes=context.routes||routeCatalog;
  const settings=context.settings||regionalSettings;
  const row=routes[brand][routes[brand][file]?.contentAlias||file];
  const effective=settings[brand].locales[locale]?.contentLocale||locale;
  const slug=row?.localeSlugs?.[effective]??row?.slug??'';
  if(/[\x00-\x20<>"'\\]/.test(slug)||slug.split('/').some(part=>part==='.'||part==='..'))throw new Error('Invalid locale route slug');
  return slug;
}

export function resolveLocaleRoute(input,context={}){
  const settings=context.settings||regionalSettings;
  const routes=context.routes||routeCatalog;
  const url=new URL(input,'http://local');
  const parts=decodeURIComponent(url.pathname).split('/').filter(Boolean);
  const brand=parts[0]==='workwise'?'workwise':'ceosuite';
  const locale=parts[brand==='workwise'?1:0];
  if(!Object.hasOwn(settings[brand].locales,locale))return null;
  const slug=parts.slice(brand==='workwise'?2:1).join('/').replace(/\/index\.html$/,'').replace(/^index\.html$/,'');
  const entries=Object.entries(routes[brand]).filter(([file,row])=>(!row.locales||row.locales.includes(locale)) &&
    (row.slug===slug||routeSlug(brand,file,locale,context)===slug));
  // The static listing includes all offices; the map filters by ceo_loc at runtime.
  const selected=entries.find(([,row])=>!row.query&&!row.contentAlias&&row.slug===slug)||entries.find(([,row])=>!row.query&&!row.contentAlias)||entries.find(([,row])=>!row.query);
  if(!selected)return null;
  return {brand,locale,internal:routes[brand][selected[0]].contentAlias||selected[0],slug};
}

const preparedPages=new Map();
const preparedPageLimit=192;
export function renderLocalePage({brand,locale,internal,slug},context={}){
  const routes=context.routes||routeCatalog;
  const settings=context.settings||regionalSettings;
  const requested=locale;
  internal=routes[brand][internal]?.contentAlias||internal;
  const template=routes[brand][internal]?.template||internal;
  const custom=template!==internal;
  locale=settings[brand].locales[locale].contentLocale||locale;
  const contentLocale=locale;
  const variant=selectOfficialVariant(officialContent(brand,template),contentLocale);
  if(settings[brand].locales[requested].managed||context.snapshot?.brands[brand].pages[internal]?.[requested])locale=requested;
  else if(variant?.resolvedLocale&&settings[brand].locales[variant.resolvedLocale])locale=variant.resolvedLocale;
  slug=routeSlug(brand,internal,locale,context);
  const filename=path.join(ROOT,brand,template);
  const modified=fs.statSync(filename).mtimeMs+':'+officialRevision(brand,template);
  const key=brand+'/'+internal+'/'+contentLocale;
  const saved=preparedPages.get(key);
  if(saved){preparedPages.delete(key);preparedPages.set(key,saved);}
  let source=saved?.modified===modified?saved.source:fs.readFileSync(filename,'utf8');
  const prepared=saved?.modified===modified;
  const base=new URL(`/${brand}/${template}`,'http://local');
  const absolute=value=>{
    if(!value||/^(#|data:|blob:|javascript:|tel:|mailto:)/i.test(value))return value;
    try{const url=new URL(value,base);return url.origin===base.origin?url.pathname+url.search+url.hash:value;}catch{return value;}
  };
  if(!prepared){
  source=renderOfficialContent(source,brand,template,contentLocale);
  source=source.replace(/\b(href|src|poster|data-lazy-src|data-deferred-src|data-product-permalink|data-product-image|data-lang-switch-base)=(['"])(.*?)\2/gi,(_,key,q,value)=>`${key}=${q}${absolute(value)}${q}`);
  source=source.replace(/\bsrcset=(['"])(.*?)\1/gi,(_,q,value)=>`srcset=${q}${value.split(',').map(item=>{const [url,...size]=item.trim().split(/\s+/);return [absolute(url),...size].join(' ');}).join(', ')}${q}`);
  source=source.replace(/url\((['"]?)([^)'"\s]+)\1\)/gi,(_,q,value)=>`url(${q}${absolute(value)}${q})`);
  preparedPages.set(key,{modified,source});
  while(preparedPages.size>preparedPageLimit)preparedPages.delete(preparedPages.keys().next().value);
  }
  if(brand==='workwise'&&internal==='booking.html'){
    const booking=prefix(brand,locale)+routeSlug(brand,'get-in-touch.html',locale,context)+'/';
    source=source.replace('href="/workwise/get-in-touch.html?', 'href="'+booking+'?');
  }
  if(context.transform)source=context.transform(source,brand,internal,requested);
  source=source.replace(/(<html\b[^>]*\blang=)["'][^"']*["']/i,`$1"${locale}"`);
  source=source.replace(/data-site-root=["'][^"']*["']/i,`data-site-root="/${brand}/"`);
  source=source.replace(/<html\b/i,`<html data-locale="${locale}" data-route-page="${internal}"`);
  source=source.replace(/<link\b[^>]*\brel=["'](?:canonical|alternate)["'][^>]*>/gi,'');
  const canonical=prefix(brand,locale)+(slug?slug+'/':'');
  const advertised=new Set(settings[brand].regions.flatMap(region=>region.locales));
  const alternates=[...advertised].map(l=>{const s=routeSlug(brand,internal,l,context);return `<link rel="alternate" hreflang="${l}" href="${prefix(brand,l)+(s?s+'/':'')}">`;}).join('');
  const head=`<base href="/${brand}/${custom||path.posix.dirname(internal)==='.'?'':path.posix.dirname(internal)+'/'}"><link rel="canonical" href="${canonical}">${alternates}<link rel="stylesheet" href="/shared/css/regional-navigation.css"><script type="module" src="/shared/js/regional-navigation.js"></script>`;
  source=source.replace(/<head([^>]*)>/i,`<head$1>${head}`);
  return source;
}

export async function exportLocaleRoutes(destination,context={}){
  const routes=context.routes||routeCatalog;
  const settings=context.settings||regionalSettings;
  let count=0;
  let writes=[];
  const targets=new Set();
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(settings[brand].locales)){
    for(const [internal,row] of Object.entries(routes[brand])){
      if(row.query||row.locales&&!row.locales.includes(locale))continue;
      for(const slug of new Set([row.slug,routeSlug(brand,internal,locale,context)])){
      const folder=path.join(destination,prefix(brand,locale),slug);
      const target=path.join(folder,'index.html');
      if(targets.has(target))continue;
      targets.add(target);
      const marker='<!-- Generated locale route; edit the original brand page, then run npm run routes:local. -->';
      // Source previews need physical directories too: ordinary static servers
      // cannot execute resolveLocaleRoute. Never overwrite a hand-authored page.
      if(path.resolve(destination)===ROOT && fs.existsSync(target) && !fs.readFileSync(target,'utf8').startsWith(marker)){
        throw new Error(`Refusing to overwrite a source page: ${target}`);
      }
      const html=marker+'\n'+renderLocalePage({brand,locale,internal,slug:row.slug},context);
      writes.push((async()=>{
        await fs.promises.mkdir(folder,{recursive:true});
        if(context.freshDestination) await fs.promises.writeFile(target,html);
        else {
          let previous;
          try{previous=await fs.promises.readFile(target,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;}
          if(previous!==html)await fs.promises.writeFile(target,html);
        }
      })());
      if(writes.length===16){await Promise.all(writes);writes=[];}
      count++;
      }
    }
  }
  await Promise.all(writes);
  return count;
}

// Explicit source-preview preparation; importing this module has no write side effects.
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url) && process.argv.includes('--local')){
  console.log(`[routes] generated ${await exportLocaleRoutes(ROOT)} source-preview locale pages`);
}
