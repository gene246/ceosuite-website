export const listNames={
  blog:'Blog Posts',news:'News Articles',faq:'FAQs',showcase:'Home Showcase',clients:'Client Logos',testimonials:'Testimonials',
};
const config={
  blog:{name:'Blog Post',title:'Title',summary:'Short Summary',body:'Article',photo:'Cover Photo'},
  news:{name:'News Article',title:'Title',summary:'Short Summary',body:'Article',photo:'Cover Photo'},
  faq:{name:'Question',title:'Question',body:'Answer'},
  showcase:{name:'Showcase Slide',title:'Caption',photo:'Slide Photo'},
  clients:{name:'Client Logo',title:'Client Name',photo:'Logo'},
  testimonials:{name:'Testimonial',title:'Name',byline:'Role or Company',body:'Quote',photo:'Portrait or Logo'},
};
const isArticle=kind=>kind==='blog'||kind==='news';
export const listPreviewPage=(brand,kind,id)=>isArticle(kind)&&id? id+'.html':({
  blog:brand==='workwise'?'blogs.html':'blog.html',news:'news.html',
  faq:brand==='workwise'?'faqs.html':'frequently-asked-questions.html',
})[kind]||'index.html';
export const listItemLabel=(change,baseline)=>change.value?.title||baseline?.title||change.id.split('/').at(-1).replaceAll('-',' ');
const slugify=text=>text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,95).replace(/^-|-$/g,'');
const rank=(items,index)=>{
  const before=items[index-1]?.[1].position, after=items[index]?.[1].position;
  if(before===undefined) return (after??100)-100;
  if(after===undefined) return before+100;
  return (before+after)/2;
};

export function showListed(ctx) {
  const {kind,operation,state,brand,panel,make,editable,field,selectRecord,effective,beginForm,
    photoPanel,markDirty,action,ask,staged,queueChange,submit,preview,setSelected,originalPhoto,fieldProblem}=ctx;
  const format=config[kind];
  const ordered=Object.hasOwn(format,'photo')&&!isArticle(kind);
  const items=Object.entries(effective('lists')).filter(([id,item])=>id.startsWith(kind+'/')&&!item.archived)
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
  if(deleting) {
    action(panel,'Stage Removal',async()=>{
      if(!await ask({title:'Remove '+current.title+'?',description:'You can undo this in Changes.',accept:'Stage Removal'})) return;
      const value=baseline.title||state.published.lists[id]?{archived:true}:null;
      queueChange({category:'lists',id,value,summary:{label:current.title,action:'deleted',kind:listNames[kind]}});
      await staged('Removal staged.');
    }).className='danger';
    return;
  }

  const form=beginForm();
  const fields=make('div',null,form);fields.className='fields listed-fields';
  const inputs={};
  const input=(name,label,options={})=>{
    inputs[name]=field(fields,name,label,current[name]??'',options);
    return inputs[name];
  };
  const title=input('title',format.title,{required:true,maxLength:180});
  if(format.summary) input('summary',format.summary,{type:'textarea',maxLength:700});
  if(format.byline) input('byline',format.byline,{maxLength:240});
  if(isArticle(kind)) input('date','Publish Date',{type:'date',required:true});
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
  if(format.body) input('body',format.body,{type:'textarea',required:!isArticle(kind)||adding||Boolean(current.body),maxLength:50000}).rows=isArticle(kind)?12:5;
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
      });
      remove.className='quiet';
      remove.hidden=!editable||useBuildingPhoto||!(current.photo||current.originalPhoto);
    }
  }
  if(!editable) return;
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
    if(useBuildingPhoto&&!photo) values.useBuildingPhoto=true;
    for(const key of Object.keys(values)) if(values[key]===(baseline[key]??'')&&key!=='useBuildingPhoto') delete values[key];
    const value=Object.keys(values).length?values:null;
    return {category:'lists',id,value,summary:{label:title.value.trim(),action:adding?'added':'edited',kind:listNames[kind]}};
  }
  const previewButton=action(form,'Preview Change',async()=>{
    if(!form.reportValidity()) return;
    const change=collect();
    const page=kind==='faq'&&(inputs.topic.value||current.topic)==='Home'?'index.html':
      listPreviewPage(brand,kind,isArticle(kind)?change.id:null);
    await preview(page,change);
  });
  previewButton.className='quiet';
  submit(form,collect,change=>setSelected(change.id));
}
