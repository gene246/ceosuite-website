// Idempotent import cleanup. Run after importing recovered source pages.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
export function hardenHTML(source){
  // This recovered decoration has no local asset and has always rendered empty.
  source=source.replace(/url\(['"]?\/wp-content\/themes\/ceo-suite\/public\/images\/icons\/header-bg\.svg['"]?\)/g,'none');
  source=source.replace(/<link\b[^>]*(?:rel=["'](?:pingback|https:\/\/api\.w\.org\/)["']|href=["'][^"']*wp-json[^"']*["'])[^>]*>/gi,'');
  source=source.replace(/<meta\b[^>]*name=["']generator["'][^>]*>/gi,'');
  source=source.replace(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi,'');
  source=source.replaceAll(String.raw`https:\/\/prelive.ceosuite.com`,'').replaceAll(String.raw`http:\/\/prelive.ceosuite.com`,'');
  source=source.replace(/https?:\/\/prelive\.ceosuite\.com(?=[/"'\s\\<]|$)/gi,'');
  source=source.replace(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/gi,tag=>{
    if(/\brel=/.test(tag))return tag.replace(/\brel=(["'])(.*?)\1/i,(_,q,v)=>`rel=${q}${[...new Set([...v.split(/\s+/),'noopener'])].join(' ')}${q}`);
    return tag.replace(/>$/,' rel="noopener">');
  });
  source=source.replace(/<iframe\b[^>]*>/gi,tag=>{
    if(!/\breferrerpolicy=/i.test(tag))tag=tag.replace(/>$/,' referrerpolicy="strict-origin-when-cross-origin">');
    // Provider capabilities: scripts, same-origin APIs and opening map/share links.
    if(/https:\/\/(?:www\.google\.com|my\.matterport\.com)/i.test(tag)&&!/\bsandbox=/i.test(tag))tag=tag.replace(/>$/,' sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation">');
    return tag;
  });
  source=source.replace(/\s+onchange=(["'])this\.form\.submit\(\)\1/gi,' data-submit-on-change');
  source=source.replace(/\s+onclick=(["'])if \(window\.history\.length.*?\1/gi,' data-career-back');
  if(/<head\b/i.test(source)&&!source.includes('/shared/js/content-safety.js'))source=source.replace(/<head([^>]*)>/i,'<head$1><script src="/shared/js/content-safety.js"></script><script type="module" src="/shared/js/legacy-events.js"></script>');
  if(/data-site="ceosuite"/.test(source)&&!source.includes('/shared/js/workspace-entry.js'))source=source.replace(/<body\b([^>]*)>/i,'<body$1><script src="/shared/js/workspace-entry.js"></script>');
  return source.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(tag,attrs,body)=>{
    if(/\bsrc\s*=|\btype=["'](?:application\/ld\+json|application\/json)["']/i.test(attrs)||!body.trim())return tag;
    const name=createHash('sha256').update(body).digest('hex').slice(0,24)+'.js';
    const folder=path.join(root,'shared/js/recovered-inline');fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,name),body);
    return `<script${attrs} src="/shared/js/recovered-inline/${name}"></script>`;
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  let count=0;
  for(const filename of [path.join(root,'index.html'),...walk(path.join(root,'ceosuite')),...walk(path.join(root,'workwise'))]){
    if(!filename.endsWith('.html'))continue;
    const before=fs.readFileSync(filename,'utf8');if(before.startsWith('<!-- Generated locale route;'))continue;
    const after=hardenHTML(before);if(after!==before){fs.writeFileSync(filename,after);count++;}
  }
  console.log(`[harden] Updated ${count} source pages`);
}
