// One route resolver for the static export and development server.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(ROOT,'shared/data/localization',name),'utf8'));
export const routeCatalog=read('routes.json');
export const regionalSettings=read('regions.json');
export const prefix=(brand,locale)=>`${brand==='workwise'?'/workwise':''}/${locale}/`;

export function resolveLocaleRoute(input){
  const url=new URL(input,'http://local');
  const parts=url.pathname.split('/').filter(Boolean);
  const brand=parts[0]==='workwise'?'workwise':'ceosuite';
  const locale=parts[brand==='workwise'?1:0];
  if(!regionalSettings[brand].locales[locale])return null;
  const slug=parts.slice(brand==='workwise'?2:1).join('/').replace(/\/index\.html$/,'').replace(/^index\.html$/,'');
  const entries=Object.entries(routeCatalog[brand]).filter(([,row])=>row.slug===slug);
  // The static listing includes all offices; the map filters by ceo_loc at runtime.
  const selected=entries.find(([,row])=>!row.query);
  if(!selected)return null;
  return {brand,locale,internal:selected[0],slug};
}

const preparedPages=new Map();
export function renderLocalePage({brand,locale,internal,slug}){
  const filename=path.join(ROOT,brand,internal);
  const modified=fs.statSync(filename).mtimeMs;
  const key=brand+'/'+internal;
  const saved=preparedPages.get(key);
  let source=saved?.modified===modified?saved.source:fs.readFileSync(filename,'utf8');
  const prepared=saved?.modified===modified;
  const base=new URL(`/${brand}/${internal}`,'http://local');
  const absolute=value=>{
    if(!value||/^(#|data:|blob:|javascript:|tel:|mailto:)/i.test(value))return value;
    try{const url=new URL(value,base);return url.origin===base.origin?url.pathname+url.search+url.hash:value;}catch{return value;}
  };
  if(!prepared){
  source=source.replace(/\b(href|src|poster|data-lazy-src|data-deferred-src|data-product-permalink|data-product-image|data-lang-switch-base)=(['"])(.*?)\2/gi,(_,key,q,value)=>`${key}=${q}${absolute(value)}${q}`);
  source=source.replace(/\bsrcset=(['"])(.*?)\1/gi,(_,q,value)=>`srcset=${q}${value.split(',').map(item=>{const [url,...size]=item.trim().split(/\s+/);return [absolute(url),...size].join(' ');}).join(', ')}${q}`);
  source=source.replace(/url\((['"]?)([^)'"\s]+)\1\)/gi,(_,q,value)=>`url(${q}${absolute(value)}${q})`);
  preparedPages.set(key,{modified,source});
  }
  source=source.replace(/(<html\b[^>]*\blang=)["'][^"']*["']/i,`$1"${locale}"`);
  source=source.replace(/data-site-root=["'][^"']*["']/i,`data-site-root="/${brand}/"`);
  source=source.replace(/<html\b/i,`<html data-locale="${locale}" data-route-page="${internal}"`);
  source=source.replace(/<link\b[^>]*\brel=["'](?:canonical|alternate)["'][^>]*>/gi,'');
  const canonical=prefix(brand,locale)+(slug?slug+'/':'');
  const alternates=Object.keys(regionalSettings[brand].locales).map(l=>`<link rel="alternate" hreflang="${l}" href="${prefix(brand,l)+(slug?slug+'/':'')}">`).join('');
  const head=`<base href="/${brand}/${path.posix.dirname(internal)==='.'?'':path.posix.dirname(internal)+'/'}"><link rel="canonical" href="${canonical}">${alternates}<link rel="stylesheet" href="/shared/css/regional-navigation.css"><script type="module" src="/shared/js/regional-navigation.js"></script>`;
  source=source.replace(/<head([^>]*)>/i,`<head$1>${head}`);
  return source;
}

export function exportLocaleRoutes(destination){
  let count=0;
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(regionalSettings[brand].locales)){
    for(const [internal,row] of Object.entries(routeCatalog[brand])){
      if(row.query)continue;
      const folder=path.join(destination,prefix(brand,locale),row.slug);
      const target=path.join(folder,'index.html');
      const marker='<!-- Generated locale route; edit the original brand page, then run npm run routes:local. -->';
      // Source previews need physical directories too: ordinary static servers
      // cannot execute resolveLocaleRoute. Never overwrite a hand-authored page.
      if(path.resolve(destination)===ROOT && fs.existsSync(target) && !fs.readFileSync(target,'utf8').startsWith(marker)){
        throw new Error(`Refusing to overwrite a source page: ${target}`);
      }
      const html=marker+'\n'+renderLocalePage({brand,locale,internal,slug:row.slug});
      fs.mkdirSync(folder,{recursive:true});
      if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==html)fs.writeFileSync(target,html);
      count++;
    }
  }
  return count;
}

// Explicit source-preview preparation; importing this module has no write side effects.
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url) && process.argv.includes('--local')){
  console.log(`[routes] generated ${exportLocaleRoutes(ROOT)} source-preview locale pages`);
}
