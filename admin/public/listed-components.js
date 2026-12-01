export const listNames={
  blog:'Blog Posts',news:'News Articles',faq:'FAQs',showcase:'Home Showcase',clients:'Client Logos',testimonials:'Testimonials',
  career:'Career Vacancies',workspace:'Workspace Listings',
};
const config={
  blog:{name:'Blog Post',title:'Title',summary:'Short Summary',body:'Article',photo:'Cover Photo'},
  news:{name:'News Article',title:'Title',summary:'Short Summary',body:'Article',photo:'Cover Photo'},
  career:{name:'Vacancy',title:'Position Title',summary:'Summary',body:'Job Description',area:'Location',photo:'Photo'},
  workspace:{name:'Workspace',title:'Workspace Name',summary:'Summary',body:'Description',area:'Location',price:'Display Price',photo:'Photo'},
  faq:{name:'Question',title:'Question',body:'Answer'},
  showcase:{name:'Showcase Slide',title:'Caption',photo:'Slide Photo'},
  clients:{name:'Client Logo',title:'Client Name',photo:'Logo'},
  testimonials:{name:'Testimonial',title:'Name',byline:'Role or Company',body:'Quote',photo:'Portrait or Logo'},
};
const isArticle=kind=>kind==='blog'||kind==='news';
const isListing=kind=>kind==='career'||kind==='workspace';
const formatted=kind=>isArticle(kind)||isListing(kind);
export const listPreviewPage=(brand,kind,id)=>formatted(kind)&&id?
  (kind==='workspace'?id.replace(/^workspace\//,'product/'):id)+'.html':({
  blog:brand==='workwise'?'blogs.html':'blog.html',news:'news.html',career:'careers.html',workspace:'spaces.html',
  faq:brand==='workwise'?'faqs.html':'frequently-asked-questions.html',
})[kind]||'index.html';
export const listItemLabel=(change,baseline)=>change.id==='news-settings/archive'?'News Page Settings':
  change.value?.title||baseline?.title||change.id.split('/').at(-1).replaceAll('-',' ');
const slugify=text=>text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,95).replace(/^-|-$/g,'');
const rank=(items,index)=>{
  const before=items[index-1]?.[1].position, after=items[index]?.[1].position;
  if(before===undefined) return (after??100)-100;
  if(after===undefined) return before+100;
  return (before+after)/2;
};

export function listTranslations(ctx,form,current,keyLabels,editorValues) {
  const {state,make,field,editable}=ctx;
  const details=make('details',null,form);
  make('summary','Language Editions',details);
  const editions=structuredClone(current.translations||{});
  const choices=state.locales.filter(locale=>locale!==state.defaultLocale);
  const names=new Intl.DisplayNames(['en'],{type:'language'});
  const select=field(details,'list-locale','Language edition','',
    {choices:[['','Select an edition'],...choices.map(locale=>[locale,names.of(locale)])]});
  const fields=make('div',null,details);
  fields.className='fields listed-fields';
  function showFields() {
    fields.replaceChildren();
    const locale=select.value;
    if(!locale) return;
    for(const [key,label] of Object.entries(keyLabels)) {
      const options={type:['summary','body'].includes(key)?'textarea':'text',
      maxLength:{title:180,summary:700,body:50000,byline:240,area:160,price:160}[key]};
      const input=field(fields,'translated-'+key,label,editions[locale]?.[key]||'',options);
      input.placeholder=editorValues?.[key]?.value||'Uses the default copy';
      input.readOnly=!editable;
      input.oninput=()=>{
        const values=editions[locale]||{};
        if(input.value.trim()) values[key]=input.value.trim();
        else delete values[key];
        if(Object.keys(values).length) editions[locale]=values;
        else delete editions[locale];
      };
    }
  }
  select.disabled=false;
  select.oninput=event=>event.stopPropagation();
  select.onchange=event=>{event.stopPropagation();showFields();};
  return {editions,locale:()=>select.value};
}

export async function showListed(ctx) {
  const {kind,operation,state,brand,panel,make,editable,field,selectRecord,effective,beginForm,
    photoPanel,markDirty,action,ask,staged,queueChange,submit,loadActionPreview,setSelected,originalPhoto,uploadUrl,fieldProblem}=ctx;
  const format=config[kind];
  const ordered=Object.hasOwn(format,'photo')&&!formatted(kind);
  const items=Object.entries(effective('lists')).filter(([id,item])=>id.startsWith(kind+'/')&&!item.archived&&(operation!=='edit'||!item.fixed))
    .sort(([,a],[,b])=>ordered?a.position-b.position:a.title.localeCompare(b.title));
  const adding=operation==='add';
  const deleting=operation==='delete';
  if(!adding&&!items.length) {
    make('p','There are no '+listNames[kind].toLowerCase()+' yet.',panel);
    return;
  }
  let id=adding?'':selectRecord(items.map(([key,item])=>[key,item.title]));
  const current=items.find(([key])=>key===id)?.[1]||{};
  const baseline=state.lists[id]||{};
  const region=make('section',null,panel);
  region.className='action-preview';
  make('h3',adding?'New Item Preview':'Selected Item Preview',region);
  const card=make('article',null,region);
  card.className='action-preview-card';
  const image=make('img',null,card);
  const titlePreview=make('h4',null,card);
  const details=make('p',null,card);
  const text=make('p',null,card);
  const sitePreview=make('section',null,panel);
  sitePreview.className='action-preview';
  const siteHeading=make('h3',listNames[kind]+' on the Website',sitePreview);
  const tools=make('div',null,sitePreview);tools.className='actions';
  const status=make('p',null,sitePreview);status.setAttribute('role','status');
  const frame=make('iframe',null,sitePreview);
  frame.title='Preview Change';
  frame.className='listed-preview';
  frame.hidden=true;
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');

  function showItem(item,photoUrl) {
    titlePreview.textContent=item.title||'Enter '+format.title.toLowerCase()+' to see it here.';
    details.textContent=[item.date,item.byline,item.topic,item.area,item.price,item.summary].filter(Boolean).join(' · ');
    details.hidden=!details.textContent;
    const copy=item.body||'';
    text.textContent=copy.length>450?copy.slice(0,447).trimEnd()+'…':copy;
    text.hidden=!text.textContent;
    image.alt=item.title||format.photo||'';
    image.hidden=!photoUrl;
    if(photoUrl&&image.getAttribute('src')!==photoUrl) image.src=photoUrl;
    if(!photoUrl) image.removeAttribute('src');
  }
  const buildingPhoto=office=>{
    const row=effective('offices')[office];
    const key=row?.exterior?.[0]||row?.photo;
    return key?uploadUrl(key):row?.originalPhoto?'/api/brands/'+brand+'/office-photo/'+encodeURIComponent(office):'';
  };
  function photoFor(item) {
    return item.photo?uploadUrl(item.photo):item.originalPhoto&&!item.useBuildingPhoto?originalPhoto(id):
      kind==='showcase'&&item.office?buildingPhoto(item.office):'';
  }
  function sectionPage(topic) {
    return kind==='faq'&&topic==='Home'?'index.html':listPreviewPage(brand,kind);
  }
  function sectionTarget(topic) {
    return ({
      showcase:brand==='workwise'?'.ww-hero':'.workspace-gallery',
      clients:brand==='workwise'?'.ww-cms-clients':'.ceo-client',
      testimonials:brand==='workwise'?'.ww-cms-testimonials':'.stagger-stories',
      faq:topic==='Home'?'.ww-faqs':'main',
    })[kind]||'main';
  }
  let translations;
  const website=(options={})=>{
    const {change,article=false,topic=current.topic}=options;
    siteHeading.textContent=article?(isListing(kind)?'Listing Page Preview':'Full Article Preview'):listNames[kind]+' on the Website';
    if(!article&&kind==='news'&&brand==='workwise'&&(!items.length||deleting&&change&&items.length===1)) {
      status.textContent='The News page appears when it has an article.';
      frame.hidden=true;
      return;
    }
    const page=article?listPreviewPage(brand,kind,change?.id||id):sectionPage(topic);
    return loadActionPreview(frame,{page,records:change?[change]:[],locale:translations?.locale()||undefined,
      selector:article?'main':sectionTarget(topic),status});
  };
  action(tools,'Show Website Section',()=>website()).className='quiet';
  if(formatted(kind)&&!adding) action(tools,isListing(kind)?'View Listing Page':'Read Full Article',()=>website({article:true})).className='quiet';

  if(deleting) {
    showItem(current,photoFor(current));
    const removal=()=>({category:'lists',id,value:baseline.title||state.published.lists[id]?{archived:true}:null,
      summary:{label:current.title,action:'deleted',kind:listNames[kind]}});
    action(tools,'Preview Removal',()=>website({change:removal()})).className='quiet';
    action(panel,'Stage Removal',async()=>{
      if(!await ask({title:'Remove '+current.title+'?',description:'You can undo this in Changes.',accept:'Stage Removal'})) return;
      queueChange(removal());
      await staged('Removal staged.');
    }).className='danger';
    return website();
  }

  const form=beginForm();
  sitePreview.before(form);
  const fields=make('div',null,form);fields.className='fields listed-fields';
  const inputs={};
  const input=(name,label,options={})=>{
    inputs[name]=field(fields,name,label,current[name]??'',options);
    return inputs[name];
  };
  const title=input('title',format.title,{required:true,maxLength:180});
  if(format.summary) input('summary',format.summary,{type:'textarea',maxLength:700});
  if(format.byline) input('byline',format.byline,{maxLength:240});
  if(isArticle(kind)) input('date','Display Date',{type:'date',required:true});
  if(format.area) input('area',format.area,{maxLength:160});
  if(format.price) input('price',format.price,{maxLength:160,hint:'Shown on the listing page. Enquiries use the booking category.'});
  if(kind==='career') input('applicationLink','Application Link',{required:true,maxLength:600,hint:'Enter an HTTPS link or a mailto link.'});
  if(kind==='workspace') input('workspaceType','Booking Category',{required:true,choices:[['','Choose a category'],
    ['coworking','Coworking'],['private-offices','Private Offices'],['meeting-room','Meeting Room'],['virtual-office','Virtual Office']]});
  if(kind==='faq') {
    const topics=state.faqTopics.map(topic=>[topic,topic.replaceAll('_',' ')]);
    const choice=input('topic','Topic',{required:true,choices:topics});
    if(adding) choice.value=topics[0][0];
  }
  let offices;
  if(kind==='showcase') {
    offices=Object.entries(effective('offices')).filter(([,office])=>!office.archived)
      .sort(([,a],[,b])=>a.name.localeCompare(b.name));
    input('office','Building',{required:true,choices:[['','Select a Building'],...offices.map(([key,office])=>[key,office.name])]});
    inputs.office.addEventListener('change',()=>{
      if(!title.value.trim()||adding) title.value=offices.find(([key])=>key===inputs.office.value)?.[1].name||'';
    });
  }
  const otherItems=items.filter(([key])=>key!==id);
  let placement;
  if(ordered) {
    const index=adding?otherItems.length:items.findIndex(([key])=>key===id);
    placement=field(fields,'position','Position',String(index),{choices:Array.from({length:otherItems.length+1},(_,i)=>
      [String(i),i===0?'1 · First':i===otherItems.length?(i+1)+' · Last':String(i+1)])});
  }
  if(format.body) input('body',format.body,{type:'textarea',required:!isArticle(kind)||adding||Boolean(current.body),maxLength:50000,
    ...(formatted(kind)?{hint:'Use ## for headings, - or 1. for lists, and [label](link) for links.'}:{})}).rows=formatted(kind)?12:5;
  translations=listTranslations(ctx,form,current,Object.fromEntries(Object.entries(format)
    .filter(([key])=>['title','summary','body','byline','area','price'].includes(key))),inputs);
  let photo=current.photo;
  let useBuildingPhoto=current.useBuildingPhoto===true;
  let photoInput;
  if(format.photo) {
    const section=make('section',null,form);section.className='photo-preview listed-photo';
    make('h3',format.photo,section);
    if(kind==='showcase'&&!current.originalPhoto&&!photo) make('p','The building photo is used by default.',section);
    photoPanel(section,current.originalPhoto&&!useBuildingPhoto?originalPhoto(id):'',photo,key=>{
      photo=key;useBuildingPhoto=false;markDirty(true);
      if(remove) remove.hidden=false;
      paintItem();
    },'Choose '+format.photo);
    photoInput=section.querySelector('input[type=file]');
    let remove;
    if(kind==='showcase') {
      remove=action(section,'Use Building Photo',()=>{
        photo=undefined;
        useBuildingPhoto=true;
        section.querySelector('img').hidden=true;
        remove.hidden=true;
        markDirty(true);
        paintItem();
      });
      remove.className='quiet';
      remove.hidden=!editable||useBuildingPhoto||!(current.photo||current.originalPhoto);
    }
  }
  function paintItem() {
    const item={...current,...Object.fromEntries(Object.entries(inputs).map(([name,control])=>[name,control.value.trim()])),
      photo,useBuildingPhoto:useBuildingPhoto||kind==='showcase'&&inputs.office.value!==current.office};
    showItem(item,photoFor(item));
  }
  form.addEventListener('input',paintItem);
  form.addEventListener('change',paintItem);
  paintItem();
  if(!editable) return website();
  function collect() {
    const values=Object.fromEntries(Object.entries(inputs).map(([key,control])=>[key,control.value.trim()]));
    if(!values.title) throw fieldProblem(title,'Enter '+format.title.toLowerCase()+'.');
    if(inputs.body?.required&&!values.body) throw fieldProblem(inputs.body,'Enter '+format.body.toLowerCase()+' text.');
    if(kind==='clients'&&!photo&&!baseline.originalPhoto) throw fieldProblem(photoInput,'Choose a logo.');
    if(!id) {
      const base=slugify(values.title)||kind;
      id=kind+'/'+base;
      const used=new Set([...Object.keys(state.lists),...Object.keys(state.draft.content.lists),...Object.keys(state.published.lists),...items.map(([key])=>key)]);
      let i=2;
      while(used.has(id)) id=kind+'/'+base+'-'+i++;
    }
    if(ordered) {
      const next=Number(placement.value);
      values.position=next===items.findIndex(([key])=>key===id)?current.position:rank(otherItems,next);
    }
    if(photo) values.photo=photo;
    if(formatted(kind)&&values.body!==baseline.body&&(current.bodyFormat==='markdown'||values.body!==current.body))
      values.bodyFormat='markdown';
    if(Object.keys(translations.editions).length) values.translations=translations.editions;
    if(useBuildingPhoto&&!photo) values.useBuildingPhoto=true;
    for(const key of Object.keys(values)) if(values[key]===(baseline[key]??'')&&key!=='useBuildingPhoto') delete values[key];
    const value=Object.keys(values).length?values:null;
    return {category:'lists',id,value,summary:{label:title.value.trim(),action:adding?'added':'edited',kind:listNames[kind]}};
  }
  const previewButton=action(form,'Preview Change',async()=>{
    if(!form.reportValidity()) return;
    const change=collect();
    await website({change,article:formatted(kind),topic:inputs.topic?.value||current.topic});
    sitePreview.scrollIntoView({block:'nearest'});
  });
  previewButton.className='quiet';
  submit(form,collect,change=>setSelected(change.id));
  return website();
}
