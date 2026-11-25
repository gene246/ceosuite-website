import {decode,htmlTokens,voidElements} from './baseline.mjs';

const ref=/\s(?:href|data-product-permalink)=(['"])(.*?)\1/i;
const card=/\bdata-directory-row\b|\bclass=(['"])[^"']*(?:location-card|2xl:flex-row[^"']*bg-white)[^"']*\1/i;

export function withoutWithdrawnLinks(source,brand,file,withdrawn) {
  if(!withdrawn.files.size&&!withdrawn.locales.size&&!withdrawn.cities.size) return source;
  const base=new URL('/'+brand+'/'+file,'https://site.invalid');
  const stack=[], ranges=[];
  function match(token) {
    const href=token.match(ref)?.[2];
    if(!href) return false;
    const url=URL.parse(decode(href),base);
    if(!url||url.origin!==base.origin) return false;
    const route=url.pathname.split('/').filter(Boolean);
    if(withdrawn.locales.has(route[0]) || withdrawn.cities.has(url.searchParams.get('ceo_loc'))) return true;
    if(url.pathname==='/' + brand + '/location.html') return withdrawn.ids.has(url.searchParams.get('slug'));
    return withdrawn.files.has(url.pathname);
  }
  for(const entry of source.matchAll(htmlTokens)) {
    const [token]=entry;
    const tag=token.match(/^<(\/?)([a-z][\w:-]*)/i);
    if(!tag) continue;
    const name=tag[2].toLowerCase();
    if(['script','style'].includes(name)) continue;
    if(tag[1]) {
      const index=stack.findLastIndex(frame=>frame.name===name);
      if(index<0) continue;
      for(const frame of stack.splice(index)) if(frame.withdrawn) ranges.push([frame.start,entry.index+token.length]);
      continue;
    }
    const frame={name,start:entry.index,card:card.test(token),withdrawn:false};
    if(['a','input'].includes(name)&&match(token)) {
      const container=frame.card?frame:stack.findLast(item=>item.card);
      if(container) container.withdrawn=true;
      else if(name==='a') frame.withdrawn=true;
    }
    if(!voidElements.has(name)&&!token.endsWith('/>')) stack.push(frame);
    else if(frame.withdrawn) ranges.push([frame.start,entry.index+token.length]);
  }
  let output='', end=0;
  for(const [start,finish] of ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1])) {
    if(start>end) output+=source.slice(end,start);
    end=Math.max(end,finish);
  }
  return output+source.slice(end);
}
