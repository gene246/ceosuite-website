import fs from 'node:fs';
import path from 'node:path';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {ROOT, regionalSettings, routeCatalog} from '../locale-routes.mjs';
import {cities} from '../../shared/js/office-globe-data.js';
import {officialContent,renderOfficialContent,selectOfficialVariant} from '../official-content.mjs';
import {escapeHtml, exteriorSlot} from './snapshot.mjs';

export const symbols = {
  ceosuite:{offices:'CEO_LOCATIONS', site:'CEO_SITE'},
  workwise:{offices:'WW_LOCATIONS', site:'WW_SITE'},
};
export const officeFiles = {
  ceosuite:{'kyobo-building':'kyobo-building-2', 'vietcombank-tower':'lotte-center-copy'},
  workwise:{'chinachem-tower':'work-wise-hong-kong-2'},
};
export const officeFile = (brand,id) => 'location/' + (officeFiles[brand][id] || id) + '.html';
export const marketCodes = {Singapore:'sg','Hong Kong':'hk',Korea:'kr','South Korea':'kr',Malaysia:'my',Indonesia:'id',Philippines:'ph',Thailand:'th',Vietnam:'vn',China:'cn',Japan:'jp'};
export const currencies = {sg:'SGD',hk:'HKD',kr:'KRW',my:'MYR',id:'IDR',ph:'PHP',th:'THB',vn:'VND',cn:'CNY',jp:'JPY'};
export const repoCities = cities;
export const repoOffices = {};
export const repoSites = {};

for (const [brand, names] of Object.entries(symbols)) {
  const window = {};
  for (const file of ['locations','site']) {
    runInNewContext(fs.readFileSync(path.join(ROOT,brand,'data',file+'.js'),'utf8'), {window},
      {timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
  }
  repoSites[brand] = window[names.site];
  repoOffices[brand] = Object.fromEntries(window[names.offices].map(record => {
    const id = record.slug;
    const pin = cities.flatMap(city => city.offices).find(office => office.href.endsWith('/'+brand+'/'+officeFile(brand,id)));
    const market = brand === 'workwise' ? 'hk' : marketCodes[record.country];
    const office = {
      name:record.name, market, city:record.city, address:record.address,
      lat:pin?.lat, lon:pin?.lon, headline:record.headline || '',
      description:[record.description].flat().filter(Boolean).join('\n\n'),
      info:(record.buildingInfo || record.access || []).join('\n'),
      phone:record.phone || '', email:record.email || '', hours:record.hours || '',
      amenities:(record.highlights || record.perks || []).map(item=>item.label || '').filter(Boolean).join('\n'),
      services:(record.prices || record.solutions || []).map(item=>[item.service || item.title || '',item.price || item.text || ''].join(' | ')).join('\n'),
    };
    return [id,{office, record, pin}];
  }));
}

export const originalExterior = repoOffices.ceosuite['centennial-tower'].pin.image.replace(/^\.\./,'');
export const mediaSlots = {ceosuite:{[exteriorSlot]:originalExterior},workwise:{}};
export const siteContacts = {
  ceosuite:{phone:repoSites.ceosuite.phone,...repoSites.ceosuite.social},
  workwise:{phone:repoSites.workwise.phone,email:repoSites.workwise.emailDisplay,...repoSites.workwise.social},
};

export function regionBaseline() {
  return Object.fromEntries(regionalSettings.ceosuite.regions.map((region,order) => [region.code,{
    name:region.name, order, currency:currencies[region.code],
    languages:region.locales.map(locale => locale.slice(0,locale.lastIndexOf('-'))),
    defaultLanguage:region.defaultLocale.slice(0,region.defaultLocale.lastIndexOf('-')),
  }]));
}

export const htmlTokens = /<!--[\s\S]*?-->|<(script|style)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<(?:[^"'<>]|"[^"]*"|'[^']*')*>|[^<]+|</gi;
export const voidElements = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const textTags = new Set('title h1 h2 h3 h4 h5 h6 p a button li label span strong em small dt dd figcaption td th blockquote div'.split(' '));
const excluded = new Set(['nav','footer','header','svg','noscript','script','style','template','textarea','select']);
const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—',hellip:'…',copy:'©',reg:'®'};
const fixedSections = {'ceo-premium-workspace':'Premium Workspace', 'ceo-client':'Our Clients and Testimonials', 'find-your-space':'Workspaces and Prices'};
const fingerprint=value=>createHash('sha256').update(value.replace(/\s+/g,' ')).digest('hex').slice(0,12);
const attribute=(tag,name)=>tag.match(new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'))?.slice(1).find(value=>value!==undefined);
const stripAttributes=(tag,names)=>tag.replace(new RegExp('\\s(?:'+names+')\\s*=\\s*(?:"[^"]*"|\'[^\']*\'|[^\\s>]+)','gi'),'');
const appendAttributes=(tag,attributes)=>tag.replace(/(\s*\/?>)$/,' '+attributes+'$1');
const normalizedSource=(src,base)=>{
  if(!base) return src;
  try {return new URL(src,base).href;} catch {return src;}
};
export function decode(text) {
  return text.replace(/&(#x[a-f\d]+|#\d+|\w+);/gi,(full,name) => {
    if (!name.startsWith('#')) return entities[name] ?? full;
    const code = name[1].toLowerCase()==='x' ? parseInt(name.slice(2),16) : Number(name.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : full;
  });
}

export function pageSource(brand,file,locale) {
  const source = fs.readFileSync(path.join(ROOT,brand,file),'utf8');
  if (!locale) return source;
  return renderOfficialContent(source,brand,file,regionalSettings[brand].locales[locale]?.contentLocale || locale);
}

export function pageList(brand) {
  return Object.entries(routeCatalog[brand]).filter(([,row]) => !row.contentAlias && !row.query).map(([file]) => file);
}

export function fieldsIn(html, changes, annotate=false, base, fixed=false) {
  const stack = [];
  const fields = {};
  const tokens = html.match(htmlTokens) || [];
  if(changes&&Object.keys(changes).length) changes=rebindFields(fieldsIn(html,undefined,false,base),changes);
  const anchors=new Map();
  for(const tag of tokens) {
    if(!/^<[a-z]/i.test(tag)) continue;
    const anchor=attribute(tag,'data-cms-key')||attribute(tag,'id');
    if(anchor) anchors.set(anchor,(anchors.get(anchor)||0)+1);
  }
  let section = 'Page title';
  let position = 0;
  let description=false,headEnd=-1;
  const archive=fixed&&/\/(?:blogs?|news)\.html$/.test(base||'');
  for (let index=0; index<tokens.length; index++) {
    const token = tokens[index];
    if (token.startsWith('<') && token.length > 1) {
      const match = token.match(/^<(\/?)([\w:-]+)/);
      if (!match) continue;
      const [,close,rawTag] = match;
      const tag = rawTag.toLowerCase();
      const listed=stack.some(entry=>entry.listed);
      if(archive&&!close&&tag==='input') {
        const name=attribute(token,'name');
        const label=stack.findLast(entry=>entry.tag==='label');
        if(label&&name==='selected_category') label.optionRole='Category Option';
        if(label&&['blog_sorting','news_sorting'].includes(name)) label.optionRole='Sort Option';
      }
      if(close&&tag==='head') headEnd=index;
      if(!close&&tag==='meta'&&attribute(token,'name')?.toLowerCase()==='description') {
        description=true;
        const value=decode(attribute(token,'content')||'');
        const id='meta-description-'+fingerprint(value);
        fields[id]={section:'Search settings',label:'Search description',value};
        if(Object.hasOwn(changes||{},id)) tokens[index]=appendAttributes(stripAttributes(token,'content'),'content="'+escapeHtml(changes[id])+'"');
      }
      if(!close&&tag==='img'&&stack.some(entry=>entry.tag==='main')&&!stack.some(entry=>entry.excluded)) {
        const src=attribute(token,'src');
        if(src&&!/^(?:data:|blob:)|\.svg(?:[?#]|$)/i.test(src)) {
          const id='photo-'+index+'-'+fingerprint(normalizedSource(src,base));
          const altId=id.replace(/^photo-/,'alt-');
          const alt=decode(attribute(token,'alt')||'');
          if(!listed) {
            fields[id]={section,label:alt||'Page photo',value:'',kind:'photo',altId};
            fields[altId]={section,label:'Photo alternative text',value:alt,kind:'alt'};
          }
          if((!annotate||listed)&&Object.hasOwn(changes||{},id)) {
            const picture=stack.findLast(entry=>entry.tag==='picture');
            if(picture) for(let i=picture.index+1;i<index;i++) {
              if(/^<source\b/i.test(tokens[i])) tokens[i]=stripAttributes(tokens[i],'srcset|data-srcset');
            }
            tokens[index]=appendAttributes(stripAttributes(token,'src|srcset|data-src|data-srcset|data-lazy-src|data-deferred-src|sizes|data-sizes'),
              'src="/shared/cms-media/'+escapeHtml(changes[id])+'"');
          }
          if(Object.hasOwn(changes||{},altId))
            tokens[index]=appendAttributes(stripAttributes(tokens[index],'alt'),'alt="'+escapeHtml(changes[altId])+'"');
          if(annotate&&!listed) tokens[index]=appendAttributes(tokens[index],'data-cms-photo="'+id+'"');
        }
      }
      if (close) {
        const found = stack.findLastIndex(entry => entry.tag === tag);
        if (found >= 0) stack.length = found;
      } else if (!voidElements.has(tag) && !['script','style'].includes(tag) && !token.endsWith('/>')) {
        const classes=fixed?(attribute(token,'class')||'').split(/\s+/):[];
        const home=base?.endsWith('/index.html');
        const listed=classes.includes('faq-tab-content')||base?.endsWith('/ceosuite/about-us.html')&&classes.includes('stagger-track')||
          home&&classes.some(name=>
          ['workspace-gallery','ww-hero-visual','stagger-track','ww-faqs'].includes(name)||
          name==='swiper-wrapper'&&stack.some(entry=>entry.clientSection))||
          archive&&tag==='a'&&classes.includes('group')&&stack.some(entry=>entry.tag==='main')||
          classes.some(name=>['wc-airwallex-currency-switching-quote-expire','gform_not_found'].includes(name))||
          archive&&classes.includes('pagination-numbers');
        const fixedSection=fixed&&fixedSections[attribute(token,'block-name')||attribute(token,'id')];
        const price=fixed&&(classes.includes('workspace-price')||/\sdata-space-price(?:\s|=|>)/.test(token));
        stack.push({tag,index,listed,price,fixedSection,clientSection:classes.includes('ceo-client'),
          excluded:excluded.has(tag) || /\b(?:id|class)=["'][^"']*(?:site-header|site-footer|header-root|footer-root|elementor-location-header|elementor-location-footer|mobile-menu)/i.test(token)});
      }
      position++;
      continue;
    }
    const value = decode(token.trim());
    const parent = stack.at(-1);
    if (!value || !parent || !textTags.has(parent.tag) || stack.some(entry => entry.excluded) ||
        !stack.some(entry => ['main','body','title'].includes(entry.tag)) || !/[\p{L}\p{N}]/u.test(value)) continue;
    const anchor=attribute(tokens[parent.index],'data-cms-key')||attribute(tokens[parent.index],'id');
    const explicit=anchors.get(anchor)===1&&/^[a-z][a-z0-9-]{0,80}$/i.test(anchor);
    const legacyId='text-'+position+'-'+index+'-'+fingerprint(value);
    const binding=explicit?'text-key-'+anchor:'text-'+position+'-'+index;
    const id=explicit?binding+'-'+(parent.copyCount=(parent.copyCount||0)+1):legacyId;
    const listed=stack.some(entry=>entry.listed);
    if (!listed&&/^h[1-3]$/.test(parent.tag)) section = value.slice(0,100);
    const fixedSection=stack.findLast(entry=>entry.fixedSection)?.fixedSection;
    if(!listed) fields[id] = {section:fixedSection||section,binding,legacyId,label:parent.price?'Price':parent.tag === 'title' ? 'Browser title' :
      /^h[1-6]$/.test(parent.tag) ? 'Heading' : parent.tag==='a' ? 'Link label' : 'Text',value};
    if(fixed&&!listed&&parent.tag!=='title') {
      const item=fields[id];
      const optionRole=archive&&stack.findLast(entry=>entry.optionRole)?.optionRole;
      const archiveButton=archive&&attribute(tokens[parent.index],'data-text')?.trim();
      if(optionRole||['Categories','Sort By'].includes(archiveButton)) {
        const categories=optionRole==='Category Option'||archiveButton==='Categories';
        item.section=categories?'Category Filter':'Sort Menu';
        item.editorLabel=optionRole||(categories?'Categories Button':'Sort By Button');
        item.labelWithCopy=Boolean(optionRole);
      } else {
        const element=stack.findLast(entry=>/^(?:h[1-6]|a|button|p|label|li|blockquote|figcaption)$/.test(entry.tag));
        const roles={a:'Link Text',button:'Button Text',p:'Paragraph',label:'Field Label',li:'List Item',blockquote:'Quote',figcaption:'Caption'};
        const pageHeading=element?.tag==='h1'||archive&&element?.tag==='h5'&&section==='Page title';
        item.editorLabel=parent.price?'Price':pageHeading?'Page Heading':
          roles[element?.tag]||(element?'Section Heading':'Page Copy');
        item.labelWithCopy=true;
        if(archive&&pageHeading) item.section='Page Content';
      }
    }
    if(annotate && !listed && parent.tag!=='title') {
      const copy=changes?.[id]??value;
      if(!tokens[parent.index].includes('data-cms-copy')) tokens[parent.index]=tokens[parent.index].replace(/>$/,' data-cms-copy="">');
      tokens[index]=token.match(/^\s*/)[0]+'<span data-cms-field="'+id+'">'+escapeHtml(copy)+'</span>'+token.match(/\s*$/)[0];
    }
    if (changes && Object.hasOwn(changes,id)) {
      if(!annotate || listed || parent.tag==='title') tokens[index] = token.match(/^\s*/)[0]+escapeHtml(changes[id])+token.match(/\s*$/)[0];
      if (!tokens[parent.index].includes('data-cms-copy')) {
        tokens[parent.index] = tokens[parent.index].replace(/>$/,' data-cms-copy="">');
      }
    }
  }
  if(!description&&headEnd>=0) {
    const id='meta-description-new';
    fields[id]={section:'Search settings',label:'Search description',value:''};
    if(Object.hasOwn(changes||{},id)) tokens[headEnd]='<meta name="description" content="'+escapeHtml(changes[id])+'">'+tokens[headEnd];
  }
  return changes ? tokens.join('') : fields;
}

const runtimeTargets = {
  '.flow-next h2':'Find an office heading',
  '.flow-next p':'Find an office description',
  '.office-atlas h2':'Office globe heading',
  '.office-carousel h2':'Office carousel heading',
};
let workwiseHomeFields;
function wiseWorkspaceFields() {
  if(workwiseHomeFields) return workwiseHomeFields;
  const window={};
  runInNewContext(fs.readFileSync(path.join(ROOT,'workwise/data/spaces.js'),'utf8'),{window},
    {timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
  workwiseHomeFields={};
  for(const [space,card] of Object.entries(window.WW_HOME_SPACE_COPY)) {
    if(space==='coworking') continue;
    const product=window.WW_SPACES[space];
    const section='Home · '+product.title;
    for(const [slot,label,value] of [
      ['title','Heading',card.title],['copy','Description',card.copy],['label','Photo Caption',card.label],['price','Price',product.prices[0].value],
      ['alt','Photo Alternative Text',product.title+' at Work Wise'],
      ...card.perks.map((perk,index)=>['perk'+index,'Highlight '+(index+1),perk]),
    ]) {
      const binding='interactive-'+fingerprint(space+'-'+slot);
      workwiseHomeFields[binding+'-'+fingerprint(value)]={binding,section,label,value,space,slot};
    }
    const binding='photo-interactive-'+fingerprint(space+'-image');
    workwiseHomeFields[binding+'-'+fingerprint(card.image)]={binding,section,label:'Workspace Photo',value:'',kind:'photo',space,
      slot:'image',original:'workwise/img/blue-white/'+card.image};
  }
  return workwiseHomeFields;
}

export function runtimeFields(brand,file,locale) {
  const variant=selectOfficialVariant(officialContent(brand,file),regionalSettings[brand].locales[locale]?.contentLocale||locale);
  const fields=Object.fromEntries((variant?.rules||[]).filter(rule=>Object.hasOwn(runtimeTargets,rule.target)).map(rule=>{
    const binding='interactive-'+fingerprint(rule.target+(rule.when||''));
    return [binding+'-'+fingerprint(rule.text),{binding,section:'Interactive sections',label:runtimeTargets[rule.target],
      value:rule.text,target:rule.target,when:rule.when}];
  }));
  if(brand==='workwise'&&file==='index.html') for(const [key,item] of Object.entries(wiseWorkspaceFields())) {
    const {space,slot}=item;
    const target=slot.startsWith('perk')?'[data-space-perks] li:nth-child('+(Number(slot.slice(4))+1)+')':'[data-space-'+slot+']';
    const when='[data-space-tab="'+space+'"][aria-selected="true"]';
    const published=variant?.rules?.find(rule=>rule.target===target&&rule.when===when);
    fields[key]=published?{...item,value:published.text}:item;
  }
  return fields;
}

export function pageFields(brand,file,locale,fixed=false) {
  return {...fieldsIn(pageSource(brand,file,locale),undefined,false,fieldBase(brand,file),fixed),...runtimeFields(brand,file,locale)};
}
const legacyField=/^(text|photo|alt)-\d+(?:-\d+)?-([a-f0-9]{12})$/;

export function rebindFields(catalog,edits) {
  let result=edits;
  for(const [oldId,value] of Object.entries(edits)) {
    if(Object.hasOwn(catalog,oldId)) continue;
    const exact=Object.entries(catalog).filter(([,item])=>item.legacyId===oldId);
    const fingerprint=legacyField.exec(oldId);
    const matches=exact.length||!fingerprint?exact:Object.entries(catalog).filter(([id,item])=>{
      const current=legacyField.exec(item.legacyId||id);
      return current?.[1]===fingerprint[1]&&current[2]===fingerprint[2];
    });
    if(matches.length!==1||Object.hasOwn(result,matches[0][0])) continue;
    if(result===edits) result={...edits};
    result[matches[0][0]]=value;
    delete result[oldId];
  }
  return result;
}

export function rebindPageRecords(brand,data) {
  let result=data;
  if(!data.pages||typeof data.pages!=='object'||Array.isArray(data.pages)) return result;
  const pages=new Set(pageList(brand));
  for(const [file,editions] of Object.entries(data.pages)) {
    if(!pages.has(file)||!editions||typeof editions!=='object'||Array.isArray(editions)) continue;
    for(const [locale,edits] of Object.entries(editions)) {
      if(!edits||typeof edits!=='object'||Array.isArray(edits)) continue;
      const rebound=rebindFields(pageFields(brand,file,locale),edits);
      if(rebound===edits) continue;
      if(result===data) result={...data,pages:{...data.pages}};
      result.pages[file]={...result.pages[file],[locale]:rebound};
    }
  }
  return result;
}

export const fieldBase=(brand,file)=>'https://content.invalid/'+brand+'/'+file;
