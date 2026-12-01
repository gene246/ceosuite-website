/* Official copy inside the retained interactive components. No remote HTML or code. */
import {preserveEnglishLocationLabel} from './regional-settings.js';
const norm=value=>String(value||'').replace(/\s+/g,' ').trim();
const skip='script,style,svg,textarea,noscript,[data-no-localize],[data-cms-copy],[translate="no"],.price-reels';
let dispose;
let revision=0;

function replaceText(element,value){
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode()){
    const text=walker.currentNode;
    if(norm(text.nodeValue)&&!text.parentElement.closest(skip)&&!text.parentElement.closest('[aria-hidden="true"]'))nodes.push(text);
  }
  if(!nodes.length||norm(nodes.map(n=>n.nodeValue).join(''))===value)return;
  const pieces=value.includes(' ')?value.match(/\S+\s*/g)||[]:Array.from(value);
  const lengths=nodes.map(n=>Math.max(1,(norm(n.nodeValue).match(/\S+/g)||[]).length));
  const total=lengths.reduce((a,b)=>a+b,0);
  let at=0;
  nodes.forEach((text,i)=>{
    const end=i===nodes.length-1?pieces.length:at+Math.round(pieces.length*lengths[i]/total);
    const next=pieces.slice(at,end).join('');at=end;
    if(text.nodeValue!==next)text.nodeValue=next;
  });
}

function replacePrice(element,value){
  if(element.querySelector('.price-reels'))return;
  const price=element.querySelector('.workspace-price');
  const match=value.match(/\d[\d,.]*/);
  if(!price||!match){replaceText(element,value);return;}
  const before=value.slice(0,match.index),after=value.slice(match.index+match[0].length);
  if(price.textContent!==match[0])price.textContent=match[0];
  const first=element.firstChild,last=element.lastChild;
  if(first?.nodeType===3&&first.nodeValue!==before)first.nodeValue=before;
  if(last?.nodeType===3&&last!==first&&last.nodeValue!==after)last.nodeValue=after;
}

export async function mountOfficialContent({brand,page,locale}){
  const active=++revision;
  dispose?.();
  dispose=undefined;
  if(window.SiteLocale)window.SiteLocale.translate=value=>value;
  const url=new URL(`../data/official-content/${brand}/${page.replace(/\.html$/,'.json')}`,import.meta.url);
  const response=await fetch(url,{cache:'no-cache'});
  if(!response.ok)return false;
  const pack=await response.json();
  if(active!==revision)return false;
  const variant=pack.variants[locale]||Object.values(pack.variants).find(v=>v.resolvedLocale===locale)||pack.variants['en-'+locale.split('-').at(-1)]||pack.variants[pack.defaultLocale];
  if(!variant)return false;
  const glossaryLocale=Object.entries(pack.variants).find(([,value])=>value===variant)?.[0]||locale;
  const glossaryReady=fetch(new URL(`../data/official-content/${brand}/runtime-${glossaryLocale}.json`,import.meta.url))
    .then(response=>response.ok?response.json():{}).catch(()=>({}));
  const messages=new Map(Object.entries(variant.messages).map(([from,to])=>[norm(from),to]));
  const translated=new Set([...messages.values()].map(norm));
  const requested=document.documentElement.dataset.cmsLocale||locale;
  const edits=window.CMS_PUBLISHED?.interactiveCopy?.[page]?.[requested]||[];
  function apply(scope){
    if(scope.nodeType===3){
      if(!scope.parentElement?.closest(skip)){
        const value=messages.get(norm(scope.nodeValue));
        if(value&&!translated.has(norm(scope.nodeValue))&&norm(scope.nodeValue)!==norm(value)) {
          const href=scope.parentElement?.closest('a')?.getAttribute('href');
          if(!preserveEnglishLocationLabel(href,scope.nodeValue,value,locale)) scope.nodeValue=value;
        }
      }
      return;
    }
    if(scope.nodeType!==1||scope.closest(skip))return;
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(apply);
  }
  function rules(){
    for(const row of variant.attributes||[]){
      if(!['placeholder','title','aria-label','alt'].includes(row.attribute))continue;
      const selector=row.tag+'['+row.key+'="'+CSS.escape(row.identity)+'"]';
      for(const element of document.querySelectorAll(selector)){
        if(element.getAttribute(row.attribute)!==row.value)element.setAttribute(row.attribute,row.value);
      }
    }
    for(const rule of variant.rules){
      if(edits.some(edit=>edit.target===rule.target&&edit.when===rule.when))continue;
      if(rule.when&&!document.querySelector(rule.when))continue;
      for(const element of document.querySelectorAll(rule.target)){
        if(element.closest('[data-cms-copy]')||element.querySelector('[data-cms-copy]'))continue;
        if(rule.format==='price')replacePrice(element,rule.text);else replaceText(element,rule.text);
      }
    }
    for(const edit of edits){
      if(edit.when&&!document.querySelector(edit.when))continue;
      for(const element of document.querySelectorAll(edit.target)){
        if(element.closest('[data-cms-copy]')||element.querySelector('[data-cms-copy]'))continue;
        replaceText(element,edit.text);
        element.setAttribute('data-cms-copy','');
      }
    }
  }
  apply(document.body);rules();
  let queued=false;
  const observer=new MutationObserver(changes=>{
    observer.disconnect();
    try{
    for(const change of changes){
      if(change.type==='characterData')apply(change.target);
      else if(change.type==='childList')change.addedNodes.forEach(apply);
    }
    if(!queued&&changes.some(change=>change.type!=='characterData')){queued=true;rules();queued=false;}
    }finally{observe();}
  });
  const observe=()=>observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-selected','placeholder']});
  observe();
  dispose=()=>{observer.disconnect();window.removeEventListener('pagehide',dispose);};
  window.addEventListener('pagehide',dispose,{once:true});
  document.documentElement.dataset.translationSource='official-page-snapshot';
  document.documentElement.dataset.officialSource=variant.url;
  if(variant.resolvedLocale&&variant.resolvedLocale!==locale)document.documentElement.dataset.contentFallback=variant.resolvedLocale;
  else delete document.documentElement.dataset.contentFallback;
  if(window.SiteLocale)window.SiteLocale.translate=value=>messages.get(norm(value))||value;
  // The first paint already has server-rendered locale copy. Shared editorial
  // vocabulary can arrive later without delaying navigation or the intro.
  glossaryReady.then(glossary=>{
    if(active!==revision)return;
    observer.disconnect();
    try{
    for(const [from,to] of Object.entries(glossary)){
      const key=norm(from);if(!messages.has(key))messages.set(key,to);
      translated.add(norm(to));
    }
    window.dispatchEvent(new CustomEvent('official:copy-ready',{detail:{brand,locale}}));
    apply(document.body);rules();
    }finally{observe();}
  });
  return true;
}
