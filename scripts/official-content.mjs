// Apply escaped, text-only patches captured from the official country pages.
// The token stream retains every existing tag, class, asset and script hook.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {preserveEnglishLocationLabel} from '../shared/js/regional-settings.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tokenPattern=/<!--[\s\S]*?-->|<(script|style)\b(?:"[^"]*"|'[^']*'|[^'">])*?>[\s\S]*?<\/\1\s*>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/gi;
const packs=new Map();
export function officialContent(brand,page){
  const filename=path.join(root,'shared/data/official-content',brand,page.replace(/\.html$/,'.json'));
  if(!fs.existsSync(filename))return null;
  const modified=fs.statSync(filename).mtimeMs;
  let cached=packs.get(filename);
  if(cached?.modified!==modified){cached={modified,pack:JSON.parse(fs.readFileSync(filename,'utf8'))};packs.set(filename,cached);}
  return cached.pack;
}
export function selectOfficialVariant(pack,locale){
  if(!pack)return null;
  return pack.variants[locale]||Object.values(pack.variants).find(v=>v.resolvedLocale===locale)||pack.variants['en-'+locale.split('-').at(-1)]||pack.variants[pack.defaultLocale]||null;
}
export function officialRevision(brand,page){
  const filename=path.join(root,'shared/data/official-content',brand,page.replace(/\.html$/,'.json'));
  return fs.existsSync(filename)?fs.statSync(filename).mtimeMs:0;
}
export function renderOfficialContent(source,brand,page,locale){
  const pack=officialContent(brand,page);
  if(!pack)return source;
  const hash=createHash('sha256').update(source.replace(/\r\n?/g,'\n')).digest('hex');
  if(pack.sourceSha256!==hash)throw new Error(`Official content is stale for ${brand}/${page}; run the content sync after editing its template`);
  const selected=selectOfficialVariant(pack,locale);
  if(!selected)return source;
  const tokens=source.match(tokenPattern)||[];
  for(const [index,value] of selected.patches){
    if(typeof tokens[index]!=='string'||tokens[index].startsWith('<')||/[<>]/.test(value))throw new Error(`Invalid text-only content patch: ${brand}/${page}`);
    const anchor=tokens[index-1]?.match(/^<a\b[^>]*\shref=(["'])(.*?)\1/i);
    if(preserveEnglishLocationLabel(anchor?.[2],tokens[index],value,locale)) continue;
    tokens[index]=value;
  }
  let schemaIndex=0;
  for(let i=0;i<tokens.length;i++){
    const token=tokens[i];
    if(!/^<script\b/i.test(token)||! /\btype=["']application\/ld\+json["']/i.test(token))continue;
    const data=JSON.stringify(selected.structuredData?.[schemaIndex++]||{}).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('prelive.ceosuite.com','www.ceosuite.com');
    tokens[i]=token.slice(0,token.indexOf('>')+1)+data+token.slice(token.toLowerCase().lastIndexOf('</script'));
  }
  const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  for(const row of selected.attributes||[]){
    if(!['placeholder','title','aria-label','alt'].includes(row.attribute)||!tokens[row.token]?.startsWith('<'))throw new Error('Invalid presentation attribute patch');
    tokens[row.token]=tokens[row.token].replace(new RegExp('\\b'+row.attribute+'=(["\x27])(.*?)\\1','is'),()=>`${row.attribute}="${escape(row.value)}"`);
  }
  let result=tokens.join('');
  if(selected.title)result=result.replace(/<title>[\s\S]*?<\/title>/i,()=>`<title>${escape(selected.title)}</title>`);
  result=result.replace(/<meta\b[^>]*>/gi,tag=>{
    const key=tag.match(/\b(?:name|property)=["']([^"']+)["']/)?.[1];
    return key&&Object.hasOwn(selected.meta||{},key)?tag.replace(/\bcontent=(["'])(.*?)\1/is,()=>`content="${escape(selected.meta[key])}"`):tag;
  });
  let counter=0;
  result=result.replace(/\bdata-number=["'][^"']*["']/g,match=>{
    const value=selected.counters?.[counter++];return value===undefined?match:`data-number="${escape(value)}"`;
  });
  return result;
}
