import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
export function assetProblems(filename,root=ROOT){
  const text=fs.readFileSync(filename,'utf8'),refs=[];
  if(filename.endsWith('.html')){
    for(const [,value] of text.matchAll(/\b(?:src|href|poster)=["']([^"']+)["']/gi)){
      if(/\.(?:m?js|css|woff2?|ttf|png|jpe?g|svg|webp|mp4)(?:[?#]|$)/i.test(value))refs.push(value);
    }
  }else if(filename.endsWith('.css')){
    for(const [,value] of text.matchAll(/url\(\s*["']?([^)'"\s]+)["']?\s*\)/gi))refs.push(value);
  }else{
    for(const [,value] of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(|\bimport\s+)["']([^"']+)["']/g))if(value.startsWith('.')||value.startsWith('/'))refs.push(value);
    for(const [,value] of text.matchAll(/\bnew URL\(\s*["']([^"']+)["']\s*,\s*(?:import\.meta\.url|document\.currentScript\.src)\s*\)/g))refs.push(value);
  }
  const base=text.match(/<base\b[^>]*href=["']([^"']+)/i)?.[1];
  return [...new Set(refs)].flatMap(ref=>{
    if(/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(ref))return [];
    const pathname=ref.split(/[?#]/)[0];
    const directory=base?path.resolve(root,'.'+base):path.dirname(filename);
    const resolved=pathname.startsWith('/')?path.join(root,pathname):path.resolve(directory,pathname);
    return fs.existsSync(resolved)?[]:[`${path.relative(root,filename)} → ${ref}`];
  });
}
export function checkShared(){
  function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['site-assets','vendor'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&/\.(?:m?js|css)$/.test(e.name)?[path.join(dir,e.name)]:[]);}
  return [path.join(ROOT,'index.html'),...walk(path.join(ROOT,'shared'))].flatMap(file=>assetProblems(file));
}
