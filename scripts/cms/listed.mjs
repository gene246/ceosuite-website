import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {ROOT,prefix,regionalSettings,routeCatalog} from '../locale-routes.mjs';
import {decode,htmlTokens,officeFile,pageSource,repoOffices,voidElements} from './baseline.mjs';
import {escapeHtml as esc,keyPattern,slugPattern} from './snapshot.mjs';

export const listPage=(brand,kind)=>({
  blog:brand==='workwise'?'blogs.html':'blog.html',news:'news.html',
  faq:brand==='workwise'?'faqs.html':'frequently-asked-questions.html',
  showcase:'index.html',clients:'index.html',testimonials:'index.html',
})[kind];
const articleFiles={ceosuite:{blog:['blog','CEO_BLOG'],news:['news','CEO_NEWS']},workwise:{blog:['blogs','WW_BLOGS']}};
const articleSample={ceosuite:'blog/communicate-globally-start-a-conference-call-2.html',workwise:'blog/why-hospitality-led-workspaces-matter.html'};
const isArticle=kind=>kind==='blog'||kind==='news';
const isHome=kind=>['showcase','clients','testimonials'].includes(kind);
const listingTypes={
  career:{brand:'ceosuite',directory:'career',index:'careers.html'},
  workspace:{brand:'workwise',directory:'product',index:'spaces.html'},
};
const workspaceTypes={coworking:'Coworking','private-offices':'Private Offices','meeting-room':'Meeting Room','virtual-office':'Virtual Office'};
const listingFile=(kind,slug)=>listingTypes[kind].directory+'/'+slug+'.html';
export const articleFile=(kind,id)=>kind+'/'+id+'.html';
const attributes=(token,name)=>decode(token.match(new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'))?.slice(1).find(value=>value!==undefined)||'');
const hasClass=(node,name)=>node?.classes.includes(name);
const plainText=html=>decode(html.replace(/<\/(?:p|h[1-6]|li|ul|ol|blockquote)\s*>|<br\s*\/?\s*>/gi,'\n')
  .replace(/<[^>]*>/g,'').split('\n').map(line=>line.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n'));
const paragraphs=text=>text.split(/\n+/).filter(line=>line.trim()).map(line=>'<p>'+esc(line)+'</p>').join('');
function articleLink(value) {
  try {
    const url=new URL(value,'https://content.invalid/');
    if(!value||/[\s\\\x00-\x1f]/.test(value)||value.startsWith('//')||
      !['http:','https:','mailto:','tel:'].includes(url.protocol)||url.username||url.password) return '';
    return value.replaceAll('(','%28').replaceAll(')','%29');
  } catch {return '';}
}

function articleEditorCopy(html) {
  return plainText(html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi,(_tag,attrs,contents)=>{
    const label=plainText(contents).replaceAll('[','').replaceAll(']','');
    const href=articleLink(attributes('<a '+attrs+'>','href'));
    return href&&label?'['+label+']('+href+')':contents;
  }).replace(/<h([1-6])\b[^>]*>/gi,(_tag,level)=>'\n'+'#'.repeat(Math.max(2,Number(level)))+' ')
    .replace(/<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi,(_tag,list,contents)=>{
      let index=0;
      return contents.replace(/<li\b[^>]*>/gi,()=>'\n'+(list.toLowerCase()==='ol'?++index+'. ':'- '));
    }));
}

function articleBody(item) {
  if(item.bodyFormat!=='markdown') return paragraphs(item.body);
  const inline=text=>{
    let end=0;
    const output=[];
    for(const match of text.matchAll(/\[([^\]\r\n]+)\]\(([^()\s]+)\)/g)) {
      const href=articleLink(match[2]);
      output.push(esc(text.slice(end,match.index)),href?'<a href="'+esc(href)+'">'+esc(match[1])+'</a>':esc(match[0]));
      end=match.index+match[0].length;
    }
    return output.join('')+esc(text.slice(end));
  };
  const output=[];
  let list='';
  const closeList=()=>{if(list) output.push('</'+list+'>');list='';};
  for(const input of item.body.split(/\r?\n/)) {
    const line=input.trim();
    const bullet=/^(-|\d+\.)\s+(.+)$/.exec(line);
    if(bullet) {
      const next=bullet[1]==='-'?'ul':'ol';
      if(list!==next) {closeList();list=next;output.push('<'+list+'>');}
      output.push('<li>'+inline(bullet[2])+'</li>');
      continue;
    }
    closeList();
    if(!line) continue;
    const heading=/^(#{2,6})\s+(.+)$/.exec(line);
    const tag=heading?'h'+heading[1].length:'p';
    output.push('<'+tag+'>'+inline(heading?.[2]||line)+'</'+tag+'>');
  }
  closeList();
  return output.join('');
}

const photoUrl=key=>'/shared/cms-media/'+key;
const idFor=value=>createHash('sha256').update(value).digest('hex').slice(0,16);
const localAsset=(brand,file,value)=>!value?'':new URL(value,'https://site.invalid/'+brand+'/'+file).pathname;

function markup(source) {
  const nodes=[], stack=[];
  for(const match of source.matchAll(htmlTokens)) {
    const [token]=match;
    const tag=token.match(/^<(\/?)([a-z][\w:-]*)/i);
    if(!tag) continue;
    const name=tag[2].toLowerCase();
    const start=match.index, openEnd=start+token.length;
    if(tag[1]) {
      const index=stack.findLastIndex(node=>node.name===name);
      if(index<0) continue;
      Object.assign(stack[index],{closeStart:start,end:openEnd});
      stack.length=index;
      continue;
    }
    const parent=stack.at(-1), children=[];
    const node={name,token,start,openEnd,closeStart:openEnd,end:openEnd,children,parent,classes:attributes(token,'class').split(/\s+/)};
    parent?.children.push(node);
    nodes.push(node);
    if(!voidElements.has(name)&&!['script','style'].includes(name)&&!token.endsWith('/>')) stack.push(node);
  }
  const patches=[];
  const patch=(start,end,text)=>patches.push({start,end,text});
  return {nodes,
    find:predicate=>nodes.find(predicate),
    inside:node=>node?source.slice(node.openEnd,node.closeStart):'',
    full:node=>node?source.slice(node.start,node.end):'',
    replace:(node,text)=>node&&patch(node.start,node.end,text),
    fill:(node,text)=>node&&patch(node.openEnd,node.closeStart,text),
    finish() {
      let result='', offset=0;
      for(const {start,end,text} of patches.sort((a,b)=>a.start-b.start||b.end-a.end)) {
        if(start<offset) continue;
        result+=source.slice(offset,start)+text;
        offset=end;
      }
      return result+source.slice(offset);
    },
  };
}

const dataCache={};
const catalogCache={};
const topicCache={};
const articleOwnerCache={};
const homeFaqKeys={};
function articleSources(brand,kind) {
  const key=brand+'/'+kind;
  if(Object.hasOwn(dataCache,key)) return dataCache[key];
  const input=articleFiles[brand][kind];
  if(!input) return dataCache[key]=[];
  const [file,global]=input;
  const window={};
  runInNewContext(fs.readFileSync(path.join(ROOT,brand,'data',file+'.js'),'utf8'),{window},
    {timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
  return dataCache[key]=window[global];
}

function articleOwners(brand) {
  if(articleOwnerCache[brand]) return articleOwnerCache[brand];
  const routes=routeCatalog[brand];
  const canonical=new Map();
  for(const kind of ['blog','news']) for(const {slug} of articleSources(brand,kind)) {
    const file=articleFile(kind,slug);
    canonical.set(file,new Set(Object.values(routes[file]?.sourceIdentities||{}).map(url=>url.replace(/\/$/,''))));
  }
  const owners=new Map([...canonical.keys()].map(file=>[file,file.slice(0,-5)]));
  for(const [file,row] of Object.entries(routes)) {
    if(!/^(?:blog|news)\//.test(file)||owners.has(file)) continue;
    const sources=Object.values(row.sourceIdentities||{}).map(url=>url.replace(/\/$/,''));
    const matched=[...canonical].filter(([,ids])=>sources.length&&sources.every(source=>ids.has(source)));
    if(matched.length===1) owners.set(file,matched[0][0].slice(0,-5));
  }
  return articleOwnerCache[brand]=owners;
}

function faqNodes(tree) {
  return tree.nodes.filter(node=>hasClass(node,'faq-content')&&attributes(node.token,'data-question')&&
    hasClass(node.parent,'faq-tab-content')).map(node=>{
    const topic=attributes(node.parent.token,'data-id');
    const id='faq/'+idFor(topic+'\n'+attributes(node.token,'data-question').trim());
    return {id,topic,node};
  });
}

function homeFaqNodes(tree) {
  return tree.find(node=>hasClass(node,'ww-faqs'))?.children.filter(node=>node.name==='details')||[];
}

function homeNodes(brand,tree) {
  if(brand==='workwise') return {
    showcase:tree.nodes.filter(node=>node.name==='a'&&hasClass(node,'ww-hero-place')),
    clients:[],testimonials:[],
  };
  const clients=tree.find(node=>hasClass(node,'ceo-client'));
  return {
    showcase:tree.find(node=>hasClass(node,'concept-photos'))?.children.filter(node=>node.name==='img')||[],
    clients:tree.nodes.filter(node=>node.name==='img'&&within(node,clients)&&hasClass(node.parent?.parent,'swiper-slide')),
    testimonials:tree.find(node=>hasClass(node,'stagger-track'))?.children.filter(node=>node.name==='figure')||[],
  };
}

function within(node,container) {
  for(let current=node.parent;current;current=current.parent) if(current===container) return true;
  return false;
}

function officeId(brand,href) {
  const file=new URL(href,'https://site.invalid/'+brand+'/').pathname.slice(brand.length+2);
  return Object.keys(repoOffices[brand]).find(id=>officeFile(brand,id)===file)||'';
}

export function listedBaseline(brand) {
  if(catalogCache[brand]) return catalogCache[brand];
  const catalog={};
  for(const [kind,{brand:site,directory}] of Object.entries(listingTypes)) {
    if(site!==brand) continue;
    for(const [file,row] of Object.entries(routeCatalog[brand])) {
      if(!file.startsWith(directory+'/')||row.contentAlias||row.query) continue;
      const slug=file.slice(directory.length+1,-5);
      const source=pageSource(brand,file);
      const title=plainText(source.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]||'').split(' | ')[0];
      catalog[kind+'/'+slug]={title:title||slug.replaceAll('-',' '),fixed:true};
    }
  }
  for(const kind of ['blog','news']) for(const row of articleSources(brand,kind)) {
    const id=kind+'/'+row.slug;
    catalog[id]={title:row.title,summary:row.excerpt||'',body:articleEditorCopy(row.body||''),date:row.date,
      originalPhoto:localAsset(brand,listPage(brand,kind),row.image)};
  }
  const faq=markup(pageSource(brand,listPage(brand,'faq'),regionalSettings[brand].defaultLocale));
  topicCache[brand]=[...new Set(faq.nodes.filter(node=>hasClass(node,'faq-tab-content')).map(node=>attributes(node.token,'data-id')).filter(Boolean))];
  for(const {id,topic,node} of faqNodes(faq)) {
    catalog[id]={topic,title:plainText(faq.inside(node.children.find(child=>hasClass(child,'faq-question')))),
      body:plainText(faq.inside(node.children.find(child=>hasClass(child,'faq-answer'))))};
  }
  const home=markup(pageSource(brand,'index.html',regionalSettings[brand].defaultLocale));
  if(brand==='workwise') {
    topicCache[brand].push('Home');
    homeFaqKeys[brand]=homeFaqNodes(home).map(node=>{
      const question=node.children.find(child=>child.name==='summary');
      const title=plainText(home.inside(question));
      const match=Object.entries(catalog).find(([id,item])=>id.startsWith('faq/')&&item.title===title);
      if(match) return match[0];
      const id='faq/home-'+idFor(title);
      catalog[id]={topic:'Home',title,body:plainText(home.inside(node).replace(home.full(question),''))};
      return id;
    });
  }
  const groups=homeNodes(brand,home);
  for(const [kind,nodes] of Object.entries(groups)) nodes.forEach((node,index)=>{
    const id=kind+'/original-'+(index+1), position=(index+1)*100;
    let item;
    if(kind==='showcase'&&brand==='workwise') {
      const image=home.find(child=>child.name==='img'&&hasClass(child.parent,'ww-hero-photo'));
      const title=plainText(home.inside(node.children[0]));
      item={title,office:officeId(brand,attributes(node.token,'href')),originalPhoto:localAsset(brand,'index.html',attributes(image.token,'src'))};
    } else if(kind==='showcase') {
      const title=attributes(node.token,'alt');
      item={title,office:officeId(brand,attributes(node.token,'data-destination')),originalPhoto:localAsset(brand,'index.html',attributes(node.token,'src'))};
    } else if(kind==='clients') {
      item={title:attributes(node.token,'alt')||'Client Logo '+(index+1),originalPhoto:localAsset(brand,'index.html',attributes(node.token,'src'))};
    } else {
      const caption=node.children.find(child=>child.name==='figcaption');
      const author=caption?.children.find(child=>child.name==='strong');
      const image=node.children.find(child=>child.name==='img');
      item={title:plainText(home.inside(author)),byline:plainText(home.inside(caption).replace(home.full(author),'')),
        body:plainText(home.inside(node.children.find(child=>child.name==='blockquote'))),
        originalPhoto:localAsset(brand,'index.html',image&&attributes(image.token,'src'))};
    }
    catalog[id]={...item,position};
  });
  return catalogCache[brand]=catalog;
}

export function listedTopics(brand) {
  listedBaseline(brand);
  return topicCache[brand];
}

const fieldLists={
  blog:['title','summary','date','body','bodyFormat','photo'],news:['title','summary','date','body','bodyFormat','photo'],
  'news-settings':['title','summary'],
  career:['title','summary','body','bodyFormat','photo','area','applicationLink'],
  workspace:['title','summary','body','bodyFormat','photo','area','price','workspaceType'],
  faq:['title','body','topic'],showcase:['title','office','photo','position','useBuildingPhoto'],
  clients:['title','photo','position'],testimonials:['title','byline','body','photo','position'],
};
const textLimits={title:180,summary:700,body:50000,byline:240,area:160,price:160};
const textValid=(value,max)=>typeof value==='string'&&value.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value);
export function validateLists(brand,data,requireThat,validLocale) {
  const records=Object.entries(data.lists||{});
  if(!records.length) return;
  requireThat(records.length<=500,'Too many list changes.');
  const baseline=listedBaseline(brand);
  for(const [id,patch] of records) {
    const [kind,slug,...extra]=id.split('/');
    requireThat(Object.hasOwn(fieldLists,kind)&&!!slug&&slug.length<=110&&slugPattern.test(slug)&&!extra.length&&
      !['constructor','prototype','index'].includes(slug),'Choose a valid list item.');
    const original=baseline[id];
    const settings=kind==='news-settings';
    const listing=Object.hasOwn(listingTypes,kind)?listingTypes[kind]:null;
    requireThat(!listing||listing.brand===brand,'Choose a listing for this website.');
    requireThat(!settings||brand==='workwise'&&slug==='archive','Choose the Work Wise News page.');
    requireThat(patch&&typeof patch==='object'&&!Array.isArray(patch)&&
      Object.keys(patch).length&&Object.keys(patch).every(field=>field==='translations'||field==='archived'&&!settings||fieldLists[kind].includes(field)),
    'That item contains an unsupported field.');
    if(Object.hasOwn(patch,'bodyFormat'))
      requireThat(patch.bodyFormat==='markdown'&&Object.hasOwn(patch,'body'),'Choose valid article formatting.');
    if(Object.hasOwn(patch,'translations')) {
      const translations=patch.translations;
      requireThat(translations&&typeof translations==='object'&&!Array.isArray(translations)&&Object.keys(translations).length<=64,'Choose valid language editions.');
      for(const [locale,edition] of Object.entries(translations)) {
        requireThat(validLocale(locale)&&edition&&typeof edition==='object'&&!Array.isArray(edition),'Choose a published language edition.');
        for(const [field,value] of Object.entries(edition)) requireThat(Object.hasOwn(textLimits,field)&&
          fieldLists[kind].includes(field)&&textValid(value,textLimits[field])&&Boolean(value.trim()),'Enter valid '+field+' text for '+locale+'.');
      }
    }
    requireThat(patch.archived===undefined||patch.archived===true,'Invalid removal.');
    if(isArticle(kind)&&!original) requireThat(!Object.hasOwn(routeCatalog[brand],articleFile(kind,slug))&&
      !Object.values(routeCatalog[brand]).some(row=>[row.slug,...Object.values(row.localeSlugs||{})].includes(kind+'/'+slug)),
    'An article already uses that address.');
    if(listing&&!original?.fixed) requireThat(!Object.hasOwn(routeCatalog[brand],listingFile(kind,slug))&&
      !Object.values(routeCatalog[brand]).some(row=>[row.slug,...Object.values(row.localeSlugs||{})].includes(listing.directory+'/'+slug)),
      'A listing already uses that address.');
    if(patch.archived) {
      requireThat(Object.keys(patch).length===1,'A removed item cannot also contain edits.');
      continue;
    }
    for(const [key,max] of Object.entries(textLimits)) if(Object.hasOwn(patch,key)) {
      requireThat(textValid(patch[key],max),'Enter valid '+key+' text.');
    }
    if(settings) continue;
    if(listing) {
      requireThat(!original?.fixed,'Use the existing page editor for this listing.');
      requireThat(Boolean(patch.body?.trim()),'Enter a listing description.');
      if(kind==='workspace') requireThat(Object.hasOwn(workspaceTypes,patch.workspaceType),'Choose an existing booking category.');
      else {
        const link=typeof patch.applicationLink==='string'&&patch.applicationLink.length<=600&&articleLink(patch.applicationLink);
        requireThat(link&&/^(https:\/\/|mailto:)/i.test(link),'Enter an HTTPS application link or a mailto link.');
      }
    }
    const item={...original,...patch};
    requireThat(item.title?.trim(),'Enter a name or title.');
    if(isArticle(kind)?!original||original.body||Object.hasOwn(patch,'body'):['faq','testimonials'].includes(kind)) {
      requireThat(item.body?.trim(),'Enter the text for this item.');
    }
    if(isArticle(kind)) requireThat(/^\d{4}-\d\d-\d\d$/.test(item.date)&&
      Number.isFinite(Date.parse(item.date))&&new Date(item.date).toISOString().slice(0,10)===item.date,'Choose a valid date.');
    if(kind==='faq') requireThat(listedTopics(brand).includes(item.topic),'Choose a question topic.');
    if(isHome(kind)) requireThat(Number.isFinite(item.position)&&Math.abs(item.position)<=1000000,'Choose a valid position.');
    if(Object.hasOwn(patch,'photo')) requireThat(typeof patch.photo==='string'&&keyPattern.test(patch.photo)&&patch.photo.startsWith(brand+'/'),'Choose a photo for this website.');
    if(Object.hasOwn(patch,'useBuildingPhoto')) requireThat(patch.useBuildingPhoto===true&&!patch.photo,'Choose one showcase photo.');
    if(kind==='clients') requireThat(item.photo||item.originalPhoto,'Choose a logo.');
    if(kind==='showcase') requireThat(typeof item.office==='string'&&slugPattern.test(item.office)&&
      (Object.hasOwn(repoOffices[brand],item.office)||Object.hasOwn(data.offices,item.office)),'Choose a building for the showcase.');
  }
}

function localizedPatch(patch,locale,article=false) {
  const edition=patch.translations?.[locale];
  return edition?{...patch,...edition,...(article&&edition.body?{bodyFormat:'markdown'}:{})}:patch;
}

function itemsFor(brand,patches,kind) {
  const baseline=listedBaseline(brand);
  return [...new Set([...Object.keys(baseline),...Object.keys(patches)])].filter(id=>id.startsWith(kind+'/')&&!patches[id]?.archived)
    .map(id=>({id,patch:patches[id],...baseline[id],...patches[id]}))
    .sort((a,b)=>(a.position??0)-(b.position??0));
}

export function prepareLists(brand,patches,routes) {
  if(!Object.keys(patches).length) return null;
  const withdrawals=new Map();
  const owners=articleOwners(brand);
  const articles={};
  const listings={};
  for(const [id,patch] of Object.entries(patches)) {
    const [kind,slug]=id.split('/');
    if(!Object.hasOwn(listingTypes,kind)||listingTypes[kind].brand!==brand) continue;
    const file=listingFile(kind,slug);
    if(patch.archived) {
      for(const [candidate,row] of Object.entries(routes)) if(candidate===file||row.contentAlias===file) {
        withdrawals.set(candidate,row);
        delete routes[candidate];
      }
    } else {
      routes[file]={slug:listingTypes[kind].directory+'/'+slug,query:'',template:listingTypes[kind].index};
      if(brand==='workwise') routes[file].locales=regionalSettings[brand].regions[0].locales;
      listings[file]={kind,patch};
    }
  }
  for(const kind of ['blog','news']) {
    if(!Object.keys(patches).some(id=>id.startsWith(kind+'/'))) continue;
    const baseline=articleSources(brand,kind);
    const rows=itemsFor(brand,patches,kind);
    articles[kind]=rows.map(item=>{
      const slug=item.id.split('/')[1];
      const original=baseline.find(row=>row.slug===slug);
      const file=articleFile(kind,slug);
      if(!routes[file]) routes[file]={slug:kind+'/'+slug,query:'',template:articleSample[brand]};
      if(!item.patch) return original;
      return {...original,slug,kind,title:item.title,date:item.date,excerpt:item.summary||'',
        image:item.photo?photoUrl(item.photo):original?.image||'',body:Object.hasOwn(item.patch,'body')?articleBody(item):original?.body||'',
        managed:true,managedFields:Object.keys(item.patch),
        ...(item.translations?{translations:Object.fromEntries(Object.entries(item.translations).map(([locale,{title,summary}])=>
          [locale,{title,summary}]))}:{})};
    });
    for(const id of Object.keys(patches).filter(id=>id.startsWith(kind+'/')&&patches[id].archived)) {
      const file=id+'.html';
      for(const [candidate,row] of Object.entries(routes)) if(candidate===file||row.contentAlias===file||owners.get(candidate)===id) {
        withdrawals.set(candidate,row);
        delete routes[candidate];
      }
    }
  }
  if(brand==='workwise'&&articles.news?.length) routes['news.html']={slug:'news',query:'',template:'blogs.html'};
  return {patches,articles,listings,withdrawals,owners};
}

function faqRow(item) {
  return '<div class="faq-content bg-ghost-white1" data-tab="'+esc(item.topic)+'" data-question="'+esc(item.title.toLowerCase())+
    '" data-answer="'+esc(item.body.toLowerCase())+'"><h6 class="faq-question">'+esc(item.title)+'</h6><div class="faq-answer">'+paragraphs(item.body)+'</div></div>';
}

function renderFaq(brand,tree,patches) {
  const nodes=faqNodes(tree);
  const matches=new Map(nodes.map(row=>[row.id,row]));
  for(const {id,node,topic} of nodes) {
    const edit=patches[id];
    if(edit?.archived||(edit?.topic&&edit.topic!==topic)) tree.replace(node,'');
    else if(edit) {
      const title=node.children.find(child=>hasClass(child,'faq-question'));
      const answer=node.children.find(child=>hasClass(child,'faq-answer'));
      const updated=node.token.replace(/\sdata-(?:question|answer)=(["'])([\s\S]*?)\1/g,'')+
        tree.full(node).slice(node.token.length);
      const row=markup(updated);
      if(Object.hasOwn(edit,'title')) row.fill(row.find(child=>hasClass(child,'faq-question')),'<span data-cms-copy>'+esc(edit.title)+'</span>');
      if(Object.hasOwn(edit,'body')) row.fill(row.find(child=>hasClass(child,'faq-answer')),'<div data-cms-copy>'+paragraphs(edit.body)+'</div>');
      const q=edit.title??plainText(tree.inside(title)), a=edit.body??plainText(tree.inside(answer));
      tree.replace(node,row.finish().replace(/^<div\b/, '<div data-question="'+esc(q.toLowerCase())+'" data-answer="'+esc(a.toLowerCase())+'"'));
    }
  }
  const added=itemsFor(brand,patches,'faq').filter(item=>item.patch&&matches.get(item.id)?.topic!==item.topic);
  for(const group of tree.nodes.filter(node=>hasClass(node,'faq-tab-content'))) {
    const topic=attributes(group.token,'data-id');
    const rows=added.filter(item=>item.topic===topic);
    if(rows.length) tree.replace({start:group.closeStart,end:group.closeStart},rows.map(faqRow).join(''));
  }
}

function renderHomeFaq(brand,tree,patches) {
  const base=listedBaseline(brand);
  const ids=homeFaqKeys[brand];
  const container=tree.find(node=>hasClass(node,'ww-faqs'));
  if(!container) return;
  homeFaqNodes(tree).forEach((node,index)=>{
    const id=ids[index], item=patches[id];
    if(!item) return;
    if(item.archived||base[id].topic==='Home'&&item.topic&&item.topic!=='Home') {
      tree.replace(node,'');
      return;
    }
    const title=node.children.find(child=>child.name==='summary');
    if(item.body) tree.fill(node,(item.title?'<summary data-cms-copy>'+esc(item.title)+'</summary>':tree.full(title))+
      '<div data-cms-copy>'+paragraphs(item.body)+'</div>');
    else if(item.title) tree.fill(title,'<span data-cms-copy>'+esc(item.title)+'</span>');
  });
  const added=itemsFor(brand,patches,'faq').filter(item=>item.topic==='Home'&&!ids.includes(item.id));
  if(added.length) tree.replace({start:container.closeStart,end:container.closeStart},added.map(item=>
    '<details data-cms-copy><summary>'+esc(item.title)+'</summary>'+paragraphs(item.body)+'</details>').join(''));
}

function photoFor(item,office) {
  if(item.photo) return photoUrl(item.photo);
  if(item.originalPhoto&&!item.useBuildingPhoto&&(!item.patch?.office||item.office===item.originalOffice)) return item.originalPhoto;
  return office?.exterior?.[0]||office?.photo||office?.record?.cover||office?.record?.heroImage||'';
}

function testimonialFigure(tree,item,previous) {
  if(previous&&!item.patch) return tree.full(previous);
  const caption=previous?.children.find(node=>node.name==='figcaption');
  const author=caption?.children.find(node=>node.name==='strong');
  const quote=previous?.children.find(node=>node.name==='blockquote');
  const title=item.patch?.title??(author?plainText(tree.inside(author)):item.title);
  const body=item.patch?.body??(quote?plainText(tree.inside(quote)):item.body);
  const byline=item.patch?.byline??(caption?plainText(tree.inside(caption).replace(tree.full(author),'')):item.byline);
  const previousPhoto=previous?.children.find(node=>node.name==='img');
  const photo=!item.patch?.photo&&previousPhoto?attributes(previousPhoto.token,'src'):photoFor(item);
  return '<figure>'+(photo?'<img alt="" loading="lazy" src="'+esc(photo)+'">':'')+'<blockquote>'+esc(body)+
    '</blockquote><figcaption><strong>'+esc(title)+'</strong>'+esc(byline||'')+'</figcaption></figure>';
}

let aboutTestimonialIds;
function renderAboutTestimonials(tree,patches) {
  const brand='ceosuite', track=tree.find(node=>hasClass(node,'stagger-track'));
  if(!track) return;
  const baseline=listedBaseline(brand);
  if(!aboutTestimonialIds) {
    const template=markup(pageSource(brand,'about-us.html',regionalSettings[brand].defaultLocale));
    const names=new Map(Object.entries(baseline).filter(([id])=>id.startsWith('testimonials/'))
      .map(([id,item])=>[item.title,id]));
    const originals=template.find(node=>hasClass(node,'stagger-track'))?.children||[];
    aboutTestimonialIds=originals.filter(node=>node.name==='figure').map(figure=>{
      const caption=figure.children.find(node=>node.name==='figcaption');
      return names.get(plainText(template.inside(caption?.children.find(node=>node.name==='strong'))));
    });
  }
  const rows=track.children.filter(node=>node.name==='figure').map((node,index)=>{
    const id=aboutTestimonialIds[index];
    return {node,patch:patches[id],...baseline[id],...patches[id]};
  }).filter(row=>!row.archived).sort((a,b)=>(a.position??0)-(b.position??0));
  if(rows.length) tree.fill(track,rows.map(item=>testimonialFigure(tree,item,item.node)).join(''));
  else tree.replace(track.parent,'');
}

function renderHome(brand,tree,patches,offices,refreshShowcase) {
  const original=homeNodes(brand,tree);
  const wise=brand==='workwise';
  const base=listedBaseline(brand);
  const changed=kind=>Object.keys(patches).some(id=>id.startsWith(kind+'/'));
  const section=tree.find(node=>hasClass(node,'ceo-client'));
  const logoTrack=section&&tree.find(node=>hasClass(node,'swiper-wrapper')&&within(node,section));
  const stories=tree.find(node=>hasClass(node,'stagger-stories'));
  const storyTrack=stories?.children.find(node=>hasClass(node,'stagger-track'));
  const extra=[];
  if(refreshShowcase||changed('showcase')) {
    const rows=itemsFor(brand,patches,'showcase').filter(item=>offices[item.office]&&!offices[item.office].office.archived);
    const slides=rows.map((item,index)=>{
      const row=offices[item.office], originalOffice=base[item.id]?.office;
      const originalNode=original.showcase[Number(item.id.split('original-')[1])-1];
      const title=item.patch?.title??(originalNode?(wise?plainText(tree.inside(originalNode.children[0])):attributes(originalNode.token,'alt')):item.title);
      const photo=photoFor({...item,originalOffice},row);
      const src=esc(photo.startsWith('/')?photo:localAsset(brand,'index.html',photo));
      const dest='/'+brand+'/'+row.file;
      if(wise) return '<div class="ww-hero-feature"'+(index?' hidden':'')+'><div class="ww-hero-photo"><img src="'+src+
        '" alt="'+esc(title)+'"></div><a class="ww-hero-place" href="'+esc(dest)+'"><span>'+esc(title)+'</span><span aria-hidden="true">↗</span></a></div>';
      return '<img alt="'+esc(title)+'" data-destination="'+esc(dest)+'"'+(index?' hidden loading="lazy"':' fetchpriority="high"')+' src="'+src+'">';
    });
    if(wise) {
      const gallery=tree.find(node=>hasClass(node,'ww-hero-visual'));
      const controls=slides.length>1?'<div class="ww-hero-feature-controls"><button type="button" data-hero-step="-1" aria-label="Previous location">‹</button><button type="button" data-hero-step="1" aria-label="Next location">›</button></div>':'';
      if(slides.length) tree.fill(gallery,slides.join('')+controls);
      else tree.replace(gallery,'');
    } else {
      const track=tree.find(node=>hasClass(node,'concept-photos'));
      const gallery=tree.find(node=>hasClass(node,'workspace-gallery'));
      if(slides.length) {
        tree.fill(track,slides.join(''));
        const caption=gallery.children.find(node=>node.name==='figcaption');
        if(slides.length>1&&caption) tree.replace({start:caption.closeStart,end:caption.closeStart},
          '<div class="gallery-navigation"><button type="button" data-gallery-step="-1" aria-label="Previous location">‹</button>'+
          '<button type="button" data-gallery-step="1" aria-label="Next location">›</button></div>');
      }
      else tree.replace(tree.find(node=>hasClass(node,'workspace-gallery')),'');
    }
  }
  if(changed('clients')) {
    const logos=itemsFor(brand,patches,'clients').map(item=>'<img alt="'+esc(item.title)+'" loading="lazy" src="'+esc(photoFor(item))+'">');
    if(wise&&logos.length) extra.push('<section class="ww-section ww-wrap ww-cms-clients"><h2>Our Clients</h2><div tabindex="0" aria-label="Client logos">'+logos.join('')+'</div></section>');
    else if(logoTrack) tree.fill(logoTrack,logos.map(logo=>'<div class="swiper-slide aspect-[200/136]"><div>'+
      logo.replace('<img ','<img class="mx-auto aspect-[200/136] object-contain w-full" ')+'</div></div>').join(''));
  }
  if(changed('testimonials')) {
    const figures=itemsFor(brand,patches,'testimonials').map(item=>
      testimonialFigure(tree,item,original.testimonials[Number(item.id.split('original-')[1])-1]));
    if(wise&&figures.length) extra.push('<section class="ww-section ww-wrap ww-cms-testimonials"><h2>Testimonials</h2><div tabindex="0" aria-label="Client testimonials">'+figures.join('')+'</div></section>');
    else if(figures.length) tree.fill(storyTrack,figures.join(''));
    else if(stories) tree.replace(stories,'');
  }
  if(extra.length) {
    const main=tree.find(node=>node.name==='main');
    tree.replace({start:main.closeStart,end:main.closeStart},extra.join(''));
  }
}

function renderArticle(brand,tree,item,kind,locale,fresh) {
  const main=tree.find(node=>node.name==='main');
  const body=tree.find(node=>within(node,main)&&hasClass(node,'blog-content'));
  const oldTitle=tree.find(node=>within(node,main)&&/^h[15]$/.test(node.name));
  const oldPhoto=tree.find(node=>within(node,main)&&node.name==='img'&&
    (hasClass(node.parent,'mb-5')||node.token.includes('fetchpriority="high"')));
  const title=item.patch.title??(oldTitle&&!fresh?plainText(tree.inside(oldTitle)):item.title);
  const copy=Object.hasOwn(item.patch,'body')?articleBody(item):body?tree.inside(body):item.baselineBody;
  const photo=item.patch.photo?photoUrl(item.patch.photo):oldPhoto&&!fresh?
    localAsset(brand,articleFile(kind,item.slug),attributes(oldPhoto.token,'src')):item.originalPhoto;
  if(fresh) {
    tree.fill(main,'<section class="ceo-blog-detail article-detail"><div class="container"><div class="container-sm"><a data-article-back href="/'+brand+'/'+listPage(brand,kind)+
      '">Back</a><h1 data-cms-copy>'+esc(title)+'</h1><p><time datetime="'+esc(item.date)+'">'+esc(item.date)+'</time></p>'+
      (photo?'<img class="article__hero" src="'+esc(photo)+'" alt="'+esc(title)+'">':'')+
      '<div class="blog-content" data-cms-copy>'+copy+'</div></div></div></section>');
  } else {
    if(item.patch.title) tree.fill(oldTitle,'<span data-cms-copy>'+esc(title)+'</span>');
    if(item.patch.photo) {
      const image='<img class="'+esc(attributes(oldPhoto?.token||'','class')||'article__hero')+'" src="'+esc(photo)+'" alt="'+esc(title)+'">';
      if(oldPhoto) tree.replace(oldPhoto,image);
      else if(oldTitle) tree.replace({start:oldTitle.end,end:oldTitle.end},image);
    }
    if(Object.hasOwn(item.patch,'body')) {
      const target=body||oldPhoto?.parent?.parent?.children.find(node=>node.children.some(child=>child.name==='p')&&node.start>oldPhoto.start);
      if(target) tree.fill(target,'<div data-cms-copy>'+copy+'</div>');
      else {
        const container=oldPhoto?.parent?.parent||main;
        tree.replace({start:container.closeStart,end:container.closeStart},'<div class="blog-content" data-cms-copy>'+copy+'</div>');
      }
    }
    if(item.patch.date) {
      const date=tree.find(node=>within(node,main)&&hasClass(node,'text-eyebrow')&&/\d{4}/.test(tree.inside(node)));
      tree.fill(date,esc(new Intl.DateTimeFormat(locale||'en',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(item.date))));
    }
  }
  const canonical=prefix(brand,locale)+kind+'/'+item.slug+'/';
  updateArticleMeta(tree,{
    title:fresh||item.patch.title?title:undefined,
    description:fresh?item.summary||item.body.slice(0,155):item.patch.summary,
    image:fresh||item.patch.photo?photo||'':undefined,
    canonical:fresh?canonical:undefined,
  });
}

function updateArticleMeta(tree,{title,description,image,canonical}) {
  const head=tree.find(node=>node.name==='head');
  if(description&&head&&!head.children.some(node=>node.name==='meta'&&attributes(node.token,'name')==='description')) {
    tree.replace({start:head.closeStart,end:head.closeStart},'<meta name="description" content="'+esc(description)+'">');
  }
  if(title!==undefined) tree.fill(tree.find(node=>node.name==='title'),esc(title));
  for(const node of tree.nodes) {
    if(canonical&&node.name==='script'&&attributes(node.token,'type')==='application/ld+json') tree.replace(node,'');
    if(canonical&&node.name==='link'&&attributes(node.token,'rel')==='canonical') {
      tree.replace(node,'<link rel="canonical" href="'+esc(canonical)+'">');
    }
    if(node.name!=='meta') continue;
    const property=attributes(node.token,'property');
    const key=property||attributes(node.token,'name');
    const value=key.endsWith('title')?title:key.endsWith('description')?description:
      key.endsWith('image')||key==='og:image:secure_url'?image:key==='og:url'||key==='twitter:url'?canonical:undefined;
    if(value!==undefined) tree.replace(node,value?'<meta '+(property?'property':'name')+'="'+esc(key)+'" content="'+esc(value)+'">':'');
    else if(canonical&&/^og:image:/.test(key)) tree.replace(node,'');
  }
}

function renderArticleCards(brand,tree,kind,rows) {
  const main=tree.find(node=>node.name==='main');
  const cards=tree.nodes.filter(node=>node.name==='a'&&hasClass(node,'group')&&within(node,main)&&
    tree.nodes.some(child=>child.name==='h6'&&within(child,node)));
  const sample=cards[0];
  if(!sample) return;
  const cardFor=row=>{
    const copy=markup(tree.full(sample));
    const link=copy.nodes[0], image=copy.find(node=>node.name==='img');
    const heading=copy.find(node=>node.name==='h6');
    const description=heading?.parent.children.find(node=>node.start>heading.end&&node.name==='div');
    copy.replace({start:0,end:link.openEnd},link.token.replace(/\shref=(["'])(.*?)\1/i,'').replace(/>$/,
      ' href="/'+brand+'/'+articleFile(kind,row.slug)+'" data-cms-copy>'));
    if(image) {
      const src=row.image?(row.image.startsWith('/')?row.image:localAsset(brand,listPage(brand,kind),row.image)):'';
      copy.replace(image,src?'<img class="'+esc(attributes(image.token,'class'))+'" src="'+esc(src)+'" alt="'+esc(row.title)+'" loading="lazy">':'');
    }
    copy.fill(heading,esc(row.title));
    copy.fill(copy.find(node=>node.name==='p'),esc(row.date.split('-').reverse().join('/')));
    copy.fill(description,esc(row.excerpt));
    return copy.finish();
  };
  const prototypes=tree.full(sample).replace(/\shref=(["'])(.*?)\1/i,' href="#"');
  const grid=sample.parent;
  const inserted=new Set();
  const lookup=new Map(rows.map(row=>[row.slug,row]));
  for(const card of cards) {
    const href=attributes(card.token,'href');
    const slug=href.split('/').filter(Boolean).at(-1)?.replace(/\.html$/,'');
    const row=lookup.get(slug);
    if(!row&&brand==='workwise'&&kind==='news') tree.replace(card,'');
    else if(row?.managed) {
      tree.replace(card,cardFor(row));
      inserted.add(slug);
    }
  }
  const added=rows.filter(row=>row.managed&&!inserted.has(row.slug));
  tree.replace({start:grid.closeStart,end:grid.closeStart},added.map(cardFor).join('')+
    '<template data-cms-article-sample>'+prototypes+'</template>');
}

function renderListingPages(tree,brand,file,locale,listings) {
  const main=tree.find(node=>node.name==='main');
  if(!main) return;
  const current=listings[file];
  const pathFor=path=>'/'+brand+'/'+path;
  const summary=item=>item.summary?'<p>'+esc(item.summary)+'</p>':'';
  const area=item=>item.area?'<p>'+esc(item.area)+'</p>':'';
  const price=item=>item.price?'<p><strong>'+esc(item.price)+'</strong></p>':'';
  const photo=item=>item.photo?'<img class="article__hero" src="'+esc(photoUrl(item.photo))+'" alt="'+esc(item.title)+'">':'';
  const layout=brand==='workwise'?'ww-section ww-wrap':'container py-10';
  if(current) {
    const item=localizedPatch(current.patch,locale,true);
    const index=listingTypes[current.kind].index;
    const href=current.kind==='career'?articleLink(item.applicationLink):
      pathFor('get-in-touch.html')+'?'+new URLSearchParams({type:'booking',space:workspaceTypes[item.workspaceType]})+'#workspace-booking';
    const action=current.kind==='career'?'Apply':'Enquire Now';
    const description=articleBody(item);
    tree.fill(main,'<section class="'+layout+'" data-cms-copy><p><a href="'+esc(pathFor(index))+'">'+
      (current.kind==='career'?'Careers':'Our Spaces')+'</a></p><h1>'+esc(item.title)+'</h1>'+
      area(item)+summary(item)+photo(item)+price(item)+
      '<div class="blog-content">'+description+'</div><p><a href="'+esc(href)+'">'+action+'</a></p></section>');
    updateArticleMeta(tree,{title:item.title,description:item.summary||plainText(description).slice(0,155),image:item.photo?photoUrl(item.photo):'',
      canonical:prefix(brand,locale)+file.slice(0,-5)+'/'});
    return;
  }
  const rows=Object.entries(listings).filter(([,row])=>listingTypes[row.kind].index===file);
  if(!rows.length) return;
  const cards=rows.map(([path,{patch}])=>{
    const item=localizedPatch(patch,locale,true);
    return '<article data-cms-copy>'+photo(item)+'<h3><a href="'+esc(pathFor(path))+'">'+esc(item.title)+'</a></h3>'+
      area(item)+summary(item)+price(item)+'</article>';
  });
  const title=brand==='workwise'?'Workspace Listings':'Open Positions';
  const indexSection='<section class="'+layout+'" aria-label="'+title+'"><div class="article-grid">'+cards.join('')+'</div></section>';
  tree.replace({start:main.closeStart,end:main.closeStart},indexSection);
}

export function renderLists(source,brand,file,locale,lists,offices) {
  const homePage=file==='index.html'||routeCatalog[brand][file]?.contentAlias==='index.html';
  const refreshShowcase=homePage&&Object.values(offices).some(row=>row.office.archived)&&
    Object.entries(listedBaseline(brand)).some(([id,item])=>id.startsWith('showcase/')&&offices[item.office]?.office.archived);
  if(!lists&&!refreshShowcase) return source;
  const {patches:allPatches={},articles={},listings={},owners}=lists||{};
  const listingPage=Object.hasOwn(listings,file)||Object.values(listings).some(row=>listingTypes[row.kind].index===file);
  const patches=Object.fromEntries(Object.entries(allPatches).map(([id,patch])=>
    [id,localizedPatch(patch,locale,isArticle(id.split('/')[0])||Object.hasOwn(listingTypes,id.split('/')[0]))]));
  const faqChanges=Object.keys(patches).some(id=>id.startsWith('faq/'));
  const isFaq=file===listPage(brand,'faq')&&faqChanges;
  const homeFaq=brand==='workwise'&&homePage&&faqChanges;
  const home=refreshShowcase||homePage&&Object.keys(patches).some(id=>isHome(id.split('/')[0]));
  const about=brand==='ceosuite'&&file==='about-us.html'&&Object.keys(patches).some(id=>id.startsWith('testimonials/'));
  const kind=file.split('/')[0];
  const id=owners?.get(file)||file.replace(/\.html$/,'');
  const listingKind=['blog','news'].find(k=>articles[k]&&file===listPage(brand,k));
  const detail=isArticle(kind)&&patches[id]&&!patches[id].archived;
  if(!home&&!about&&!isFaq&&!homeFaq&&!detail&&!listingKind&&!listingPage) return source;
  const tree=markup(source);
  if(listingPage) renderListingPages(tree,brand,file,locale,listings);
  if(isFaq) renderFaq(brand,tree,patches);
  if(homeFaq) renderHomeFaq(brand,tree,patches);
  if(about) renderAboutTestimonials(tree,patches);
  if(home) renderHome(brand,tree,patches,offices,refreshShowcase);
  if(detail) {
    const article=articles[kind].find(row=>articleFile(kind,row.slug)===id+'.html');
    const baseline=listedBaseline(brand)[id];
    renderArticle(brand,tree,{...baseline,...patches[id],patch:patches[id],slug:article.slug,
      baselineBody:articleSources(brand,kind).find(row=>row.slug===article.slug)?.body},kind,locale,!Object.hasOwn(routeCatalog[brand],file));
  }
  if(listingKind) renderArticleCards(brand,tree,listingKind,articles[listingKind].map(row=>{
    const patch=patches[listingKind+'/'+row.slug];
    return patch?{...row,title:patch.title??row.title,excerpt:patch.summary??row.excerpt}:row;
  }));
  if(listingKind&&brand==='workwise'&&listingKind==='news') {
    const main=tree.find(node=>node.name==='main');
    const heading=tree.find(node=>within(node,main)&&/^h[1-6]$/.test(node.name));
    const settings=patches['news-settings/archive'];
    const title=settings?.title||(locale==='zh-hans'?'新闻':locale.startsWith('zh')?'新聞':'News');
    tree.fill(heading,'<span data-cms-copy>'+esc(title)+'</span>');
    updateArticleMeta(tree,{title:title+' | Work Wise',description:settings?.summary||title,image:'',canonical:prefix(brand,locale)+'news/'});
  }
  return tree.finish();
}

export function articleDataOutputs(brand,lists) {
  return Object.entries(lists?.articles||{}).flatMap(([kind,rows])=>{
    const config=articleFiles[brand][kind];
    return config?[[brand+'/data/'+config[0]+'.js',config[1],rows]]:[];
  });
}
