import {bindVisualPage} from './visual-page.js';
const get=id=>document.getElementById(id);
const login=get('login'), editor=get('editor'), panel=get('content'), brandSelect=get('brand');
const categories={pages:'Pages',offices:'Office Buildings',markets:'Countries & Markets',media:'Media',contact:'Contact & Social',history:'Version history'};
const brands={ceosuite:'CEO SUITE',workwise:'Work Wise'};
const officeNames={name:'Building name',market:'Market',city:'City',address:'Complete address',headline:'Showcase headline',
  description:'Description',info:'Building information or accessibility (one item per line)',hours:'Opening hours',phone:'Phone',
  email:'Email',lat:'Latitude',lon:'Longitude',archived:'Archive this office',redirect:'Redirect old URL to an active office'};
const contactNames={phone:'Main phone',email:'Email',address:'Address',whatsapp:'WhatsApp number (country code and digits)',facebook:'Facebook URL',
  linkedin:'LinkedIn URL',instagram:'Instagram URL'};
const mediaNames={'centennial-tower-exterior':'Centennial Tower globe exterior'};
const recordLabels={pages:'Page',offices:'Office',markets:'Market',media:'Photo slot',contact:'Contact set'};
const slugHint='Lowercase letters, numbers and single hyphens. This becomes part of the public web address and cannot be changed later.';
const maxPhotoBytes=8*1024*1024;
let csrf='', state, category='pages', selected='', locale='', busy=false, dirty=false, editable=false, hintId=0;
let activeForm, collectEdit, visiblePageFields={};
const make=(tag,text,parent)=>{
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  parent?.append(element);
  return element;
};
const option=(value,label=value)=>new Option(label,value);
const endpoint=path=>'/api/brands/'+brandSelect.value+path;
const record=(type,id)=>state.draft.content[type][id];
const difference=(type,id)=>JSON.stringify(state.draft.content[type][id])!==JSON.stringify(state.published[type][id]);
const labelBrand=()=>brands[brandSelect.value];
const uploadUrl=(key,revision)=>endpoint((revision?'/history/'+revision:'')+'/media/'+key.split('/').at(-1));
const equal=(left,right)=>JSON.stringify(left)===JSON.stringify(right);
function show(text,error=false) {
  const node=get('message');
  node.hidden=!text;
  node.classList.toggle('error',error);
  node.textContent=text||'';
}
function markDirty(value) {
  dirty=value;
  get('unsaved').hidden=!value;
  syncActions();
}
function syncActions() {
  const building=state?.status.publication?.state==='building';
  const publish=get('request-review');
  publish.disabled=dirty||busy||!state?.status.changed||building;
  get('preview').disabled=busy||!state;
  get('view-changes').disabled=busy||!state?.status.changed;
  const disk=state?.mode==='disk';
  const reason=!editable||!state||busy?'':
    dirty?'Save your edits first: use “Review changes” at the bottom of the form.':
    building?'Publishing is in progress. You can publish again when it finishes.':
    !state.status.changed?'No saved draft changes to '+(disk?'publish':'send for review')+' yet.':'';
  const hint=get('action-hint');
  hint.textContent=reason;
  hint.hidden=!reason;
}
// Plain-language progress for each server action, shown while it runs.
function activityLabel(url,method) {
  if(method==='GET') return 'Loading…';
  if(url.endsWith('/login')) return 'Signing in…';
  if(url.endsWith('/logout')) return 'Signing out…';
  if(url.endsWith('/draft')) return 'Saving draft…';
  if(url.endsWith('/review')) return 'Requesting review…';
  if(url.endsWith('/publish')) return 'Starting publish…';
  if(url.endsWith('/preview')) return 'Generating preview…';
  if(url.endsWith('/media')) return 'Uploading photo…';
  if(url.includes('/history/')) return 'Updating history…';
  return 'Working…';
}
const running=new Map();
function trackActivity(id,label) {
  if(label) running.set(id,label); else running.delete(id);
  const node=get('activity');
  node.textContent=[...running.values()].at(-1)||'';
  node.hidden=!running.size;
}
async function api(url, {method='GET',json,bytes,quiet=false}={}) {
  const headers={};
  if(method!=='GET') headers['X-CMS-CSRF']=csrf;
  if(json!==undefined) headers['Content-Type']='application/json';
  if(bytes) headers['Content-Type']='application/octet-stream';
  const id=Symbol();
  if(!quiet) trackActivity(id,activityLabel(url,method));
  try {
    const response=await fetch(url,{method,headers,body:bytes||(json===undefined?undefined:JSON.stringify(json)),cache:'no-store'});
    const body=response.status===204?{}:await response.json().catch(()=>({}));
    if(!response.ok) throw Error(body.error||'Request failed. Try again.');
    return body;
  } finally {
    if(!quiet) trackActivity(id);
  }
}
function task(fn) {
  return async event=>{
    event?.preventDefault();
    if(busy) return;
    show('');
    const button=event?.submitter||event?.currentTarget;
    if(button?.tagName==='BUTTON') button.disabled=true;
    busy=true;
    editor.inert=true;
    editor.setAttribute('aria-busy','true');
    syncActions();
    try {await fn(event);} catch(error) {show(error.message,true);}
    finally {
      busy=false;
      editor.inert=false;
      editor.removeAttribute('aria-busy');
      if(button?.tagName==='BUTTON') button.disabled=false;
      syncActions();
      if(button===get('login-submit')&&!login.hidden) (login.elements.password.disabled?login.elements.email:login.elements.password).focus();
      else if(button?.isConnected&&button.tagName==='BUTTON'&&!button.disabled&&!button.hidden) button.focus();
    }
  };
}
function action(parent,text,fn) {
  const button=make('button',text,parent);
  button.type='button';
  button.className='quiet';
  button.addEventListener('click',task(fn));
  return button;
}
function field(parent,name,label,value,{type='text',choices,required=false,readOnly=false,hint,pattern,maxLength}={}) {
  const wrapper=make('label',null,parent);
  make('span',label,wrapper).className='field-label';
  const input=make(choices?'select':type==='textarea'?'textarea':'input',null,wrapper);
  input.name=name;
  input.required=required;
  if(pattern) input.pattern=pattern;
  if(maxLength) input.maxLength=maxLength;
  if(hint) {
    const note=make('span',hint,wrapper);
    note.className='hint';
    note.id='field-hint-'+(++hintId);
    input.setAttribute('aria-describedby',note.id);
    if(pattern) input.title=hint;
  }
  if(choices) input.append(...choices.map(choice=>Array.isArray(choice)?option(...choice):option(choice)));
  else if(type!=='textarea') input.type=type;
  if(type==='number') input.step=['lat','lon'].includes(name)?'any':'1';
  if(type==='checkbox') input.checked=Boolean(value);
  else input.value=value??'';
  input.readOnly=readOnly;
  if(!editable&&input.closest('form')&&name!=='translationLocale') {
    if(choices||type==='checkbox') input.disabled=true;
    else input.readOnly=true;
  }
  return input;
}
function selectRecord(items, defaultId) {
  if(!items.some(([id])=>id===selected)) selected=defaultId??items[0]?.[0]??'';
  const select=field(panel,'record',recordLabels[category]||'Item',selected,{choices:items});
  select.onchange=task(async()=>{
    if(!await mayDiscard()) {select.value=selected;return;}
    selected=select.value;
    await render();
  });
}
function beginForm() {
  const form=make('form',null,panel);
  activeForm=form;
  form.oninput=event=>{if(editable&&event.target.type!=='file') markDirty(true);};
  form.addEventListener('invalid',event=>{
    const section=event.target.closest('details');
    if(section) section.open=true;
  },true);
  return form;
}
function submit(form, collect, afterSave) {
  if(!editable) return;
  collectEdit=collect;
  const actions=make('div',null,form);
  actions.className='actions form-actions';
  make('button','Review changes',actions);
  form.onsubmit=task(async ()=>{
    const change=collect();
    const rows=recordDiff(change.category,change.id,record(change.category,change.id),change.value??undefined);
    if(!rows.length) {markDirty(false);show('No changes to save.');return;}
    const archiving=rows.some(row=>row.after===true&&['Archive this office','Archive this market'].includes(row.label));
    const disk=state.mode==='disk';
    const next=disk?'Saving keeps this in the draft. The public site updates when you publish.':
      'This pushes the draft to GitHub. The public site updates after approval and merge.';
    if(!await confirmDiff('Review changes',rows,(archiving?'This archives the item in the draft. ':'')+next,
      disk?'Save draft':'Push draft')) return;
    applyDraft(await api(endpoint('/draft'),{method:'PUT',json:{...change,version:state.draft.version}}));
    afterSave?.(change);
    await render();
    show(disk?'Draft saved.':'Draft pushed to GitHub.');
  });
}
function applyDraft(draft) {
  state.draft=draft;
  status({...state.status,changed:draft.changed});
}
const edit=(category,id,value)=>({category,id,value});
const dialog=get('confirm-dialog');

function ask({title,description='',content,accept,cancel='Cancel'}) {
  get('dialog-title').textContent=title;
  const hint=get('dialog-description');
  hint.textContent=description;
  hint.hidden=!description;
  const body=get('dialog-content');
  body.replaceChildren(...(content?[content]:[]));
  body.hidden=!content;
  const button=get('dialog-confirm');
  button.textContent=accept||'';
  button.hidden=!accept;
  get('dialog-cancel').textContent=cancel;
  dialog.returnValue='cancel';
  return new Promise(resolve=>{
    dialog.addEventListener('close',()=>{
      body.replaceChildren();
      resolve(dialog.returnValue==='confirm');
    },{once:true});
    dialog.showModal();
  });
}

function mayDiscard() {
  return !dirty||ask({title:'Discard unsaved changes?',accept:'Discard changes'});
}

function readable(value) {
  return value.replaceAll(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,letter=>letter.toUpperCase());
}

function fieldLabel(type,path) {
  const key=path.at(-1);
  const label=type==='pages'?(visiblePageFields[key]?.label||readable(key?.replace(/-\d+$/,'')||'Page copy')):
    (type==='offices'?officeNames[key]:type==='contact'?contactNames[key]:null)||readable(key||'Photo');
  const edition=type==='pages'?path[0]:path[0]==='translations'?path[1]:null;
  return edition&&path.length>1?label+' ('+edition+')':label;
}

function formBaseline(type,id,path) {
  if(type==='pages'&&category==='pages'&&id===selected&&path[0]===locale) return visiblePageFields[path.at(-1)]?.value;
  if(type==='media') return endpoint('/original-media/'+id);
  if(type==='offices'&&path[0]==='photo'&&state.offices[id]?.originalPhoto) return endpoint('/office-photo/'+id);
  return path.reduce((value,key)=>value?.[key],state[type==='contact'?'contacts':type]?.[id]);
}

function recordDiff(type,id,before,after) {
  const rows=[];
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
  function walk(left,right,path) {
    if(equal(left,right)) return;
    if(object(left)||object(right)) {
      for(const key of new Set([...Object.keys(left||{}),...Object.keys(right||{})])) walk(left?.[key],right?.[key],[...path,key]);
      return;
    }
    const fallback=formBaseline(type,id,path);
    const photo=type==='media'||path.at(-1)==='photo';
    const before=left??fallback,after=right??fallback;
    const title=type==='pages'&&id==='index.html'?'Home':readable(id.replace(/\.html$/,''));
    if(!equal(before,after)) rows.push({group:categories[type]+' · '+title,label:fieldLabel(type,path),before,after,photo});
  }
  walk(before,after,[]);
  return rows;
}

function draftDiff(before,after) {
  return Object.keys(before).flatMap(type=>[...new Set([...Object.keys(before[type]),...Object.keys(after[type])])]
    .flatMap(id=>recordDiff(type,id,before[type][id],after[type][id])));
}

function pendingDiff() {
  const rows=draftDiff(state.published,state.draft.content);
  if(!equal(state.publishedHiddenVersions,state.draft.hiddenVersions)) {
    const short=ids=>ids.map(id=>id.slice(0,8));
    rows.push({group:'Version history',label:'Hidden versions',before:short(state.publishedHiddenVersions),after:short(state.draft.hiddenVersions)});
  }
  return rows;
}

function diffView(rows,before='Before',after='After',revision) {
  const view=make('div');
  if(!rows.length) {make('p','No changes.',view);return view;}
  let group='';
  for(const row of rows) {
    if(group!==row.group) {group=row.group;make('h3',group,view);}
    const section=make('div',null,view);
    section.className='diff-row';
    make('h4',row.label,section);
    const columns=make('div',null,section);
    columns.className='diff-columns';
    [[before,row.before,'before'],[after,row.after,'after']].forEach(([heading,value,side])=>{
      const column=make('div',null,columns);
      column.className='diff-'+side;
      make('strong',heading,column);
      if(row.photo&&typeof value==='string') {
        const image=make('img',null,column);
        image.alt=heading+' photo';
        image.src=value.startsWith('/api/')?value:uploadUrl(value,side==='after'?revision:undefined);
      } else {
        const text=Array.isArray(value)?value.join(', ')||'None':value===true?'Yes':value===false?'No':value??'Site default';
        make('p',String(text)||'Empty',column);
      }
    });
  }
  return view;
}

// Review the diff, then explicitly confirm the write.
async function confirmDiff(title,rows,description,accept,before,after,revision) {
  return await ask({title,description,content:diffView(rows,before,after,revision),accept:'Continue'}) &&
    await ask({title:accept+' these changes?',description,accept});
}
function selectionLabel(type,id,label) {
  return label+(difference(type,id)?' · Draft changed':Object.hasOwn(state.published[type],id)?' · Published':'');
}
function mapUrl(lat,lon) {return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lon);}
function photoPanel(parent,original,existing,afterUpload) {
  const img=make('img',null,parent);
  img.alt=existing?'Draft photo':'Current photo';
  img.hidden=!existing&&!original;
  if(existing||original) img.src=existing?uploadUrl(existing):original;
  if(!editable) return img;
  const types=['image/jpeg','image/png','image/webp'];
  const input=field(parent,'upload','Replacement photo',null,{type:'file',
    hint:'JPEG, PNG or WebP, up to 8 MB. The photo uploads as soon as you choose it.'});
  input.accept=types.join(',');
  // Upload on choice: no separate button to miss.
  input.addEventListener('change',task(async()=>{
    const bytes=input.files[0];
    if(!bytes) return;
    try {
      if(!types.includes(bytes.type)) throw Error('Choose a JPEG, PNG or WebP photo.');
      if(bytes.size>maxPhotoBytes) throw Error('Choose a photo up to 8 MB.');
      const result=await api(endpoint('/media'),{method:'POST',bytes});
      img.hidden=false;
      img.alt='Draft photo';
      img.src=uploadUrl(result.key);
      await afterUpload(result.key);
    } finally {
      input.value='';
    }
  }));
  return img;
}
async function pages() {
  selectRecord(state.pages.map(id=>[id,selectionLabel('pages',id,id==='index.html'?'Home':readable(id.replace(/\.html$/,'').replaceAll('/',' · ')))]),'index.html');
  const countries=[...new Set(state.locales.map(code=>code.split('-').at(-1)))];
  const marketNames=effective('markets');
  const country=field(panel,'pageCountry','Country',locale?locale.split('-').at(-1):state.defaultLocale.split('-').at(-1),
    {choices:countries.map(code=>[code,marketNames[code]?.name||code.toUpperCase()])});
  country.onchange=task(async()=>{
    if(!await mayDiscard()) {country.value=locale.split('-').at(-1);return;}
    locale=state.locales.find(code=>code.endsWith('-'+country.value));
    await render();
  });
  const editions=state.locales.filter(code=>code.endsWith('-'+country.value));
  const lang=field(panel,'locale','Language edition',locale,{choices:editions});
  if(!lang.value) lang.value=state.locales.includes(state.defaultLocale)?state.defaultLocale:state.locales[0];
  locale=lang.value;
  lang.onchange=task(async()=>{
    if(!await mayDiscard()) {lang.value=locale;return;}
    locale=lang.value;
    await render();
  });
  if(editable) action(panel,'Add office showcase',async()=>{
    if(!await mayDiscard()) return;
    category='offices';
    selected='new';
    await render();
  });
  const locales=record('pages',selected)||{};
  const changes=locales[locale]||{};
  const binding=key=>key.slice(0,key.lastIndexOf('-'));
  const missing=state.locales.filter(lang=>lang!==locale&&Object.keys(changes).some(key=>
    !Object.keys(locales[lang]||{}).some(existing=>binding(existing)===binding(key))));
  if(missing.length) make('p',missing.length+' other editions use site copy for these fields.',panel).className='note';
  const fields=await api(endpoint('/fields')+'?'+new URLSearchParams({page:selected,locale}));
  visiblePageFields=fields;
  const views=make('div',null,panel);views.className='actions';
  const visual=make('section',null,panel);visual.className='visual-page';
  const frame=make('iframe',null,visual);frame.title='Edit website text';
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  const form=beginForm();
  const switchView=(fields)=>{
    form.querySelectorAll('details').forEach(section=>section.hidden=!fields);
    visual.hidden=fields;
    visualButton.setAttribute('aria-pressed',String(!fields));fieldsButton.setAttribute('aria-pressed',String(fields));
  };
  const visualButton=action(views,'Edit page visually',()=>switchView(false));
  const fieldsButton=action(views,'Page fields',()=>switchView(true));
  make('p','Click outlined text to edit. Page fields include the browser title and content hidden by the page layout.',visual).className='note';
  const groups=new Map();
  for(const [id,item] of Object.entries(fields)) {
    if(!groups.has(item.section)) {
      const section=make('details',null,form);
      const summary=make('summary',null,section);
      make('span',item.section,summary);
      const badge=make('span',null,summary);
      badge.className='badge';
      groups.set(item.section,{section,badge,inputs:[]});
    }
    const group=groups.get(item.section);
    const value=changes[id]??item.value;
    const input=field(group.section,id,item.label,value,{type:item.value.length>65||value.includes('\n')?'textarea':'text'});
    group.inputs.push(input);
    if(item.label==='Browser title') titleCounter(input);
  }
  if(!Object.keys(fields).length) make('p','This page has no static editable text fields.',form);
  // Each section heading counts fields that differ from site copy, so hidden edits stay visible.
  const countEdits=()=>{
    for(const {badge,inputs} of groups.values()) {
      const edited=inputs.filter(input=>input.value!==fields[input.name].value).length;
      badge.textContent=edited?edited+' edited':'';
      badge.hidden=!edited;
    }
  };
  countEdits();
  form.addEventListener('input',countEdits);
  const withEdits=[...groups.values()].filter(group=>!group.badge.hidden);
  for(const group of withEdits) group.section.open=true;
  const first=form.querySelector('details');
  if(first&&!withEdits.length) first.open=true;
  submit(form,()=>{
    const patch=Object.fromEntries([...new FormData(form)].filter(([key,value])=>value!==fields[key].value));
    const next={...locales,[locale]:patch};
    if(!Object.keys(patch).length) delete next[locale];
    return edit('pages',selected,Object.keys(next).length?next:null);
  });
  switchView(false);
  frame.addEventListener('load',()=>bindVisualPage(frame,fields,form,editable,()=>markDirty(true)));
  try {
    const preview=await api(endpoint('/preview'),{method:'POST',json:{page:selected,locale,visual:true}});
    if(frame.isConnected) frame.src=preview.url;
  } catch(error) {switchView(true);show(error.message,true);}
}
// A redirect only applies to an archived item, so show it only then.
function redirectWhenArchived(form) {
  const archived=form.elements.archived,redirect=form.elements.redirect?.closest('label');
  if(!archived||!redirect) return;
  const sync=()=>{
    redirect.hidden=!archived.checked;
    if(!archived.checked) form.elements.redirect.value='';
  };
  archived.addEventListener('change',sync);
  sync();
}
function titleCounter(input) {
  const counter=make('span',null,input.parentElement);
  counter.className='hint';
  counter.id='field-hint-'+(++hintId);
  input.setAttribute('aria-describedby',counter.id);
  const update=()=>{counter.textContent=input.value.length+' characters. Search results usually show about the first 60.';};
  input.addEventListener('input',update);
  update();
}
function effective(type) {
  return Object.fromEntries([...new Set([...Object.keys(state[type]),...Object.keys(state.draft.content[type])])].map(id=>
    [id,{...state[type][id],...record(type,id)}]));
}
async function offices() {
  const all=effective('offices');
  selectRecord([...Object.entries(all).map(([id,row])=>[id,selectionLabel('offices',id,row.name+(row.archived?' · Archived':''))]),
    ...(editable?[['new','Add office showcase']]:[])]);
  const current=all[selected]||{};
  const form=beginForm();
  const isNew=selected==='new';
  // Grouped so related fields sit together at every width.
  const groupOf={name:'basics',market:'basics',city:'basics',headline:'basics',description:'basics',info:'basics',
    address:'location',lat:'location',lon:'location',hours:'contact',phone:'contact',email:'contact',archived:'status',redirect:'status'};
  const grids={};
  for(const [key,legend] of [['basics','Basics'],['location','Location'],['contact','Opening hours and contact'],['status','Status']]) {
    const set=make('fieldset',null,form);
    make('legend',legend,set);
    grids[key]=make('div',null,set);
    grids[key].className='fields';
  }
  if(isNew) field(grids.basics,'slug','Permanent URL slug','',{required:true,pattern:'[a-z0-9]+(-[a-z0-9]+)*',hint:slugHint});
  else make('p','Permanent URL slug: '+selected,grids.basics);
  const markets=brandSelect.value==='workwise'?{hk:{name:'Hong Kong'}}:effective('markets');
  const officeFields=Object.entries(officeNames).filter(([key])=>brandSelect.value!=='workwise'||key!=='headline');
  for(const [key,name] of officeFields) {
    let choices;
    if(key==='market') choices=Object.entries(markets).filter(([id,row])=>!row.archived||id===current.market).map(([id,row])=>[id,row.name]);
    if(key==='redirect') choices=[['','Show the site 404 page'],...Object.entries(all).filter(([id,row])=>id!==selected&&!row.archived).map(([id,row])=>[id,row.name])];
    field(grids[groupOf[key]],key,name,current[key]??(key==='market'?Object.keys(markets)[0]:key==='city'&&brandSelect.value==='workwise'?'Hong Kong':''),
      {choices,type:['lat','lon'].includes(key)?'number':key==='archived'?'checkbox':['description','info'].includes(key)?'textarea':'text',
        required:['name','city','address'].includes(key),readOnly:key==='city'&&brandSelect.value==='workwise'});
  }
  const customShowcase=!Object.hasOwn(state.offices,selected);
  if(customShowcase) {
    field(grids.basics,'amenities','Amenities, one per line',current.amenities,{type:'textarea'});
    field(grids.basics,'services',brandSelect.value==='ceosuite'?'Available services, one per line (name | approved price)':
      'Office solutions, one per line (name | description)',current.services,{type:'textarea'});
  }
  action(grids.location,'Open pin in Maps',async()=>{
    const lat=form.elements.lat.value,lon=form.elements.lon.value;
    if(!lat||!lon||!form.elements.lat.checkValidity()||!form.elements.lon.checkValidity()) throw Error('Enter valid latitude and longitude.');
    window.open(mapUrl(lat,lon),'_blank','noopener');
  });
  redirectWhenArchived(form);
  const languages=brandSelect.value==='workwise'?state.supportedLocales:state.locales.filter(lang=>
    markets[lang.split('-').at(-1)]&&!markets[lang.split('-').at(-1)].archived);
  const translations=structuredClone(current.translations||{});
  const translated=make('details',null,form);
  make('summary','Content for each language',translated);
  const translationStatus=make('p',null,translated);
  const preferredLocale=languages.find(edition=>edition.endsWith('-'+current.market));
  const language=field(translated,'translationLocale','Language edition',locale&&languages.includes(locale)?locale:preferredLocale||languages[0],{choices:languages});
  const words=make('div',null,translated);
  const localizedKeys=['name','city','address','headline','description','info','hours','amenities','services'];
  const editionNames={name:'Office title in this edition',city:'Locality in this edition',
    address:'Postal location in this edition',headline:'Showcase heading in this edition',
    description:'Showcase body in this edition',info:'Building details in this edition',
    hours:'Opening times in this edition'};
  const translatedFields=[...officeFields.filter(([key])=>localizedKeys.includes(key)),
    ['amenities','Facilities in this edition, one per line'],['services',brandSelect.value==='ceosuite'?
      'Offerings in this edition, one per line (title | approved price)':
      'Offerings in this edition, one per line (title | details)']];
  function renderLanguageContent() {
    locale=language.value;
    const required=brandSelect.value==='ceosuite'?['name','city','address','headline','description']:['name','city','address','description'];
    for(const key of ['info','hours','amenities','services']) if(form.elements[key]?.value.trim()) required.push(key);
    const incomplete=languages.filter(lang=>required.some(key=>!translations[lang]?.[key]?.trim()));
    translationStatus.textContent=isNew?(incomplete.length?'Enter content manually for these language editions before publishing: '+incomplete.join(', ')+'.':
      'All language editions have the required showcase content.'):
      'Existing site content remains in place until you enter content for this language. Each edition is edited separately.';
    words.replaceChildren();
    for(const [key,name] of translatedFields) {
      const base=state.offices[selected]?.[key]||'';
      const input=field(words,'language-'+key,editionNames[key]||name,translations[language.value]?.[key]??base,
        {type:['description','info','amenities','services'].includes(key)?'textarea':'text',required:isNew&&required.includes(key)});
      input.oninput=()=>{
        const copy=translations[language.value]||={};
        if(input.value.trim()) copy[key]=input.value.trim();
        else delete copy[key];
        if(!Object.keys(copy).length) delete translations[language.value];
      };
    }
  }
  language.oninput=event=>event.stopPropagation();
  language.onchange=()=>{locale=language.value;renderLanguageContent();};
  renderLanguageContent();
  let photo=current.photo;
  const original=current.originalPhoto?endpoint('/office-photo/'+selected):null;
  const preview=photoPanel(form,original,photo,async key=>{photo=key;markDirty(true);show('Photo uploaded. Save the draft to attach it.');});
  if(original&&editable) action(form,'Use original photo',async()=>{
    if(!photo) {show('The original photo is already selected.');return;}
    if(!await ask({title:'Use the original photo?',description:'Save the draft to apply this change.',accept:'Use original'})) return;
    photo=null;
    preview.src=original;
    preview.alt='Original photo';
    markDirty(true);
  });
  submit(form,()=>{
    const id=isNew?form.elements.slug.value.trim():selected;
    if(isNew&&Object.hasOwn(all,id)) throw Error('This office URL is already in use.');
    const values={};
    for(const [key] of officeFields) {
      const input=form.elements[key];
      if(key==='archived') {if(input.checked||current.archived) values[key]=input.checked;continue;}
      if(key==='redirect'&&!form.elements.archived.checked) continue;
      const value=input.value.trim();
      if(['lat','lon'].includes(key)) {
        if(value!==''&&Number(value)!==state.offices[id]?.[key]) values[key]=Number(value);
      } else if((value||Object.hasOwn(state.offices[id]||{},key))&&value!==(state.offices[id]?.[key]??'')) values[key]=value;
    }
    if(Object.keys(translations).length) values.translations=translations;
    if(customShowcase) for(const key of ['amenities','services']) {
      const value=form.elements[key].value.trim();
      if(value) values[key]=value;
    }
    if(photo) values.photo=photo;
    return edit('offices',id,Object.keys(values).length?values:null);
  },change=>{selected=change.id;});
}
async function markets() {
  const all=effective('markets');
  selectRecord([...Object.entries(all).map(([id,row])=>[id,selectionLabel('markets',id,row.name+(row.archived?' · Archived':''))]),
    ...(editable?[['new','Add market']]:[])]);
  const current=all[selected]||{};
  const affected=Object.values(effective('offices')).filter(office=>office.market===selected&&!office.archived);
  if(affected.length) {
    const listings=make('details',null,panel);
    make('summary',affected.length+' active '+(affected.length===1?'office':'offices'),listings);
    make('p',affected.map(office=>office.name).join(', '),listings);
  }
  const form=beginForm();
  const grid=make('div',null,form);
  grid.className='fields';
  const language='[a-zA-Z]{2,3}(-[hH][aA]([nN][sS]|[nN][tT]))?';
  const knownLanguages=[...new Set([...state.supportedLocales,...state.locales].map(lang=>lang.split('-')[0]))].sort().join(', ');
  if(selected==='new') field(grid,'slug','Two-letter market slug','',{required:true,pattern:'[a-zA-Z]{2}',maxLength:2,
    hint:'Two letters, such as sg. This becomes part of the public web address.'});
  else make('p','Market slug: '+selected,grid);
  const countryActions=make('div',null,panel);countryActions.className='actions';
  action(countryActions,'Country contact details',async()=>{if(!await mayDiscard())return;category='contact';await render();});
  field(grid,'name','Market name',current.name,{required:true});
  field(grid,'order','Display order',current.order??Object.keys(all).length,{type:'number',required:true});
  field(grid,'currency','Currency code',current.currency,{required:true,pattern:'[a-zA-Z]{3}',maxLength:3,hint:'Three letters, such as SGD.'});
  field(grid,'defaultLanguage','Default language code',current.defaultLanguage||'en',{required:true,pattern:language,maxLength:8,
    hint:'Must also appear in the supported languages below.'});
  field(grid,'archived','Archive this market',current.archived,{type:'checkbox'});
  field(grid,'redirect','Redirect old market homepage',[current.redirect].filter(Boolean)[0]||'',{choices:[['','Show the site 404 page'],
    ...Object.entries(all).filter(([id,row])=>id!==selected&&!row.archived).map(([id,row])=>[id,row.name])]});
  redirectWhenArchived(form);
  const languageInput=field(form,'languages','Supported language codes in display order, e.g. en, zh, fr',(current.languages||['en']).join(', '),{required:true,
    pattern:'\\s*'+language+'(\\s*,\\s*'+language+')*\\s*',hint:'Separate codes with commas. Codes already used on the site: '+knownLanguages+'.'});
  const languageChoices=make('fieldset',null,form);
  make('legend','Languages included in this country',languageChoices);
  const candidates=[...new Set([...state.locales.map(code=>code.slice(0,code.lastIndexOf('-'))),...(current.languages||[]), 'en','zh','zh-hans','zh-hant','ko','ms','id','fil','th','vi','ja'])];
  const displayLanguages=new Intl.DisplayNames(['en'],{type:'language'});
  for(const code of candidates) {
    const checkbox=field(languageChoices,'include-'+code,displayLanguages.of(code)+' ('+code+')',(current.languages||['en']).includes(code),{type:'checkbox'});
    checkbox.onchange=()=>{
      const listed=languageInput.value.split(',').map(value=>value.trim()).filter(Boolean);
      languageInput.value=(checkbox.checked?[...new Set([...listed,code])]:listed.filter(value=>value!==code)).join(', ');
      languageInput.dispatchEvent(new Event('input',{bubbles:true}));
    };
    languageInput.addEventListener('input',()=>{checkbox.checked=languageInput.value.split(',').map(value=>value.trim()).includes(code);});
  }
  submit(form,()=>{
    const id=selected==='new'?form.elements.slug.value.trim().toLowerCase():selected;
    if(selected==='new'&&Object.hasOwn(all,id)) throw Error('This market slug is already in use.');
    const values=Object.fromEntries(['name','currency','defaultLanguage','redirect'].map(key=>[key,form.elements[key].value.trim()]));
    if(!form.elements.archived.checked) delete values.redirect;
    values.currency=values.currency.toUpperCase();
    values.defaultLanguage=values.defaultLanguage.toLowerCase();
    const listed=form.elements.languages.value.toLowerCase().split(',').map(value=>value.trim());
    if(!listed.includes(values.defaultLanguage)) throw Error('Add the default language code to the supported languages.');
    Object.assign(values,{order:Number(form.elements.order.value),archived:form.elements.archived.checked,
      languages:form.elements.languages.value.toLowerCase().split(',').map(value=>value.trim()).filter(Boolean)});
    if(!values.redirect) delete values.redirect;
    const base=state.markets[id]||{};
    for(const key of Object.keys(values)) {
      if(JSON.stringify(values[key])===JSON.stringify(base[key])||key==='archived'&&!values[key]) delete values[key];
    }
    return edit('markets',id,Object.keys(values).length?values:null);
  },change=>{
    selected=change.id;
    updateLocales();
  });
}
async function media() {
  const slots=Object.keys(state.media);
  if(!slots.length) {make('p','Add office photos in Office Buildings.',panel);return;}
  selectRecord(slots.map(id=>[id,selectionLabel('media',id,mediaNames[id]||readable(id))]));
  const form=beginForm();
  let picked=record('media',selected);
  const original=endpoint('/original-media/'+selected);
  const img=photoPanel(form,original,picked,async key=>{picked=key;markDirty(true);show('Photo uploaded. Save the draft to attach it.');});
  if(editable) action(form,'Use original photo',async ()=>{
    if(!picked) {show('The original photo is already selected.');return;}
    if(!await ask({title:'Use the original photo?',description:'Save the draft to apply this change.',accept:'Use original'})) return;
    picked=null;
    img.src=original;
    img.alt='Original photo';
    markDirty(true);
    show('Original selected. Save the draft to restore it.');
  });
  submit(form,()=>edit('media',selected,picked||null));
}
async function contact() {
  const markets=brandSelect.value==='ceosuite'?effective('markets'):{};
  selectRecord([['main',selectionLabel('contact','main',labelBrand()+' main contacts')],
    ...Object.entries(markets).filter(([,row])=>!row.archived).map(([id,row])=>[id,selectionLabel('contact',id,row.name)])]);
  const form=beginForm();
  const fields=selected==='main'?Object.keys(contactNames):['phone','email','address','whatsapp'];
  const baseline=state.contacts[selected]||{};
  const current={...baseline,...record('contact',selected)};
  for(const key of fields) field(form,key,contactNames[key],current[key],{type:key==='address'?'textarea':'text'});
  if(selected!=='main'&&brandSelect.value==='ceosuite') action(panel,'Country languages and settings',async()=>{if(!await mayDiscard())return;category='markets';await render();});
  submit(form,()=>{
    const values=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]).filter(([key,value])=>value!==(baseline[key]||'')));
    return edit('contact',selected,Object.keys(values).length?values:null);
  });
}

async function compareVersion(item,restore=false) {
  const version=await api(endpoint('/history/'+item.id));
  const rows=draftDiff(version.current,version.content);
  const content=diffView(rows,'Current draft','This version',item.id);
  if(!restore) {
    await ask({title:'Compare version',description:dateLabel(item.date),content,cancel:'Close'});
    return;
  }
  if(!rows.length) {show('This version matches the current draft.');return;}
  if(!await ask({title:'Review version to restore',description:dateLabel(item.date)+'. Restoring creates a new draft commit for review.',content,accept:'Continue'})) return;
  if(!await ask({title:'Restore this version to the draft?',description:'This creates a new draft commit for review.',accept:'Restore version'})) return;
  await updateVersion(item.id,version.version,'restore','Version restored to the draft.');
}

async function updateVersion(id,version,action,message) {
  applyDraft(await api(endpoint('/history/'+id),{method:'POST',json:{version,action}}));
  updateLocales();
  await render();
  show(message);
}

const formatDate=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
function dateLabel(date) {return date&&Number.isFinite(Date.parse(date))?formatDate.format(new Date(date)):'Date unavailable';}

async function history() {
  const {entries,version,publishedUrl,draftUrl}=await api(endpoint('/history'));
  const links=make('div',null,panel);
  links.className='actions';
  for(const [label,url] of [['Published history on GitHub',publishedUrl],['Draft history on GitHub',draftUrl]]) {
    if(!url) continue;
    const link=make('a',label,links);
    link.href=url;
    link.target='_blank';
    link.rel='noopener noreferrer';
  }
  function list(items,parent) {
    const list=make('ul',null,parent);
    list.className='version-list';
    for(const item of items) {
      const row=make('li',null,list);
      const summary=make('div',null,row);
      const [first,...rest]=item.title.split(' ');
      const recordName=first==='pages'&&rest[0]==='index.html'?'Home':readable(rest.join(' ').replace(/\.html$/,''));
      make('strong',categories[first]?categories[first]+' · '+recordName:readable(item.title),summary);
      const meta=make('div',null,summary);
      meta.className='version-meta';
      const time=make('time',dateLabel(item.date),meta);
      if(item.date) time.dateTime=item.date;
      if(item.current) make('span','Latest',meta);
      const commit=make('a','Commit '+item.id.slice(0,8),meta);
      commit.className='commit';
      commit.href=item.url;
      commit.target='_blank';
      commit.rel='noopener noreferrer';
      if(item.auditId) make('span',item.auditId,meta).className='commit';
      const actions=make('div',null,row);
      actions.className='actions version-actions';
      action(actions,'Compare',()=>compareVersion(item));
      if(editable&&!item.hidden) action(actions,'Restore',()=>compareVersion(item,true));
      if(editable&&(!item.current||item.hidden)) action(actions,item.hidden?'Show':'Hide',async()=>{
        const title=item.hidden?'Show this version in history?':'Hide this version from the list?';
        const description=item.hidden?'The version will return to active history.':'Nothing is deleted: the commit stays in Git. You can show it again from Hidden versions.';
        if(!await ask({title,description,accept:item.hidden?'Show version':'Hide version'})) return;
        await updateVersion(item.id,version,item.hidden?'show':'hide',item.hidden?'Version is visible again.':'Version hidden from the list.');
      });
    }
  }
  for(const [source,title] of [['draft','Saved drafts'],['published','Published versions']]) {
    const items=entries.filter(item=>item.source===source&&!item.hidden);
    if(items.length) {make('h3',title,panel);list(items,panel);}
  }
  const removed=entries.filter(item=>item.hidden);
  if(removed.length) {
    const section=make('details',null,panel);
    make('summary','Hidden versions · '+removed.length,section);
    list(removed,section);
  }
}

async function render() {
  activeForm=null;
  collectEdit=null;
  visiblePageFields={};
  markDirty(false);
  panel.getAnimations().forEach(animation=>animation.cancel());
  panel.replaceChildren();
  get('workspace-context').textContent=labelBrand()+' / '+categories[category];
  make('h2',categories[category],panel);
  await ({pages,offices,markets,media,contact,history})[category]();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) panel.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
  for(const button of get('categories').querySelectorAll('button')) button.setAttribute('aria-current',String(button.dataset.category===category));
}
function updateLocales() {
  state.locales=[...new Set([...state.baselineLocales,...Object.entries(effective('markets')).filter(([,market])=>!market.archived)
    .flatMap(([id,market])=>market.languages.map(lang=>lang+'-'+id))])];
}
function status(info) {
  state.status=info;
  const disk=state.mode==='disk';
  get('request-review').textContent=disk?'Publish':'Submit for approval';
  get('review-status').textContent=disk&&info.publication?.state==='building'?'Building site…':
    disk&&info.publication?.state==='failed'?'Publish failed':
    info.review?'Pull request #'+info.review.number+' open':info.changed?(disk?'Draft ready to publish':'Draft awaiting review'):'Up to date';
  const review=get('review-link');
  review.hidden=!info.review;
  if(info.review) review.href=info.review.url;
  syncActions();
}
async function loadBrand() {
  document.documentElement.dataset.brand=brandSelect.value;
  state=null;
  panel.replaceChildren();
  get('categories').replaceChildren();
  get('review-status').textContent='Loading…';
  get('review-link').hidden=true;
  state=await api(endpoint('/editor'));
  state.baselineLocales=state.supportedLocales;
  updateLocales();
  const nav=get('categories');
  nav.replaceChildren();
  for(const [key,name] of Object.entries(categories)) {
    if((key==='markets'&&brandSelect.value==='workwise')||(key==='history'&&state.mode==='disk')) continue;
    const button=action(nav,name,async()=>{
      if(category===key||!await mayDiscard()) return;
      category=key;
      selected='';
      await render();
      panel.scrollIntoView({block:'start',behavior:'instant'});
    });
    button.dataset.category=key;
  }
  status(state.status);
  if(state.mode==='disk'&&state.status.publication?.state==='building') watchPublication(brandSelect.value,state.status.publication);
  if(state.mode==='disk'&&state.status.publication?.state==='failed') show(state.status.publication.message,true);
  await render();
}

const watched=new Set();
function watchPublication(brand,job) {
  if(!job||watched.has(brand)) return;
  watched.add(brand);
  const url='/api/brands/'+brand;
  async function poll() {
    try {
      const result=await api(url+'/publication',{quiet:true});
      if(result?.state==='building'&&result.id===job.id) {setTimeout(poll,1500);return;}
      watched.delete(brand);
      if(brandSelect.value!==brand||state?.mode!=='disk') return;
      const latest=await api(url+'/editor',{quiet:true});
      if(brandSelect.value!==brand||state?.mode!=='disk') return;
      state.published=latest.published;
      const sameDraft=equal(latest.draft.content,state.draft.content);
      if(sameDraft) state.draft.version=latest.draft.version;
      status({...latest.status,changed:!equal(state.draft.content,state.published)});
      if(result?.id!==job.id) show('Publication status changed. Check the live site before retrying.',true);
      else if(result.state==='failed') show(result.message,true);
      else if(sameDraft) show('Published.');
      else show('Published. Reload to see the latest saved draft.');
    } catch {
      watched.delete(brand);
      if(brandSelect.value===brand&&state?.mode==='disk') {
        show('Could not check the build. Reload the editor to see its status.',true);
      }
    }
  }
  setTimeout(poll,1500);
}

async function requestReview() {
  if(dirty) throw Error('Save the form before requesting review.');
  if(state.mode==='disk') {
    if(!await confirmDiff('Publish this draft?',pendingDiff(),'This builds both sites and publishes the selected brand’s saved draft.',
      'Publish','Published','Draft')) return;
    const job=await api(endpoint('/publish'),{method:'POST',json:{version:state.draft.version}});
    status({...state.status,publication:job});
    watchPublication(brandSelect.value,job);
    return;
  }
  if(!await confirmDiff('Request GitHub review?',pendingDiff(),'These are the changes in the review branch. GitHub will open or reuse a pull request.',
    'Request review','Published','Draft')) return;
  const review=await api(endpoint('/review'),{method:'POST',json:{version:state.draft.version}});
  status({...state.status,review});
  show('Pull request #'+review.number+' is ready for review.');
}
async function signInView() {
  const session=await api('/api/session');
  if(location.origin!==session.origin) {
    location.replace(new URL('/admin/',session.origin).href);
    return;
  }
  csrf=session.csrf;
  if(!session.signedIn) {login.hidden=false;return;}
  try {
    const staff=await api('/api/me');
    if(!staff.brands.length) throw Error('No brands assigned. Ask your administrator for access.');
    editable=staff.role!=='viewer';
    get('staff-role').textContent={super:'Super',seo:'SEO',viewer:'Viewer · Read only'}[staff.role];
    get('staff-role').hidden=false;
    get('request-review').hidden=!editable;
    brandSelect.replaceChildren(...staff.brands.map(brand=>option(brand,brands[brand])));
    brandSelect.dataset.last=brandSelect.value;
    login.hidden=true;
    document.body.dataset.view='editor';
    editor.hidden=false;
    get('logout').hidden=false;
    await loadBrand();
  } catch(error) {
    show(error.message,true);
  }
}
function loginStep(password) {
  get('account-step').hidden=password;
  get('password-step').hidden=!password;
  login.elements.email.readOnly=password;
  login.elements.password.disabled=!password;
  get('login-back').hidden=!password;
  get('login-submit').textContent=password?'Sign in':'Continue';
  get('login-step').textContent=password?'Step 2 of 2 - Your Password':'Step 1 of 2 - Your Account';
  get('login-account').textContent=password?login.elements.email.value:'';
  (password?login.elements.password:login.elements.email).focus();
}
get('login-back').onclick=()=>{login.elements.password.value='';show('');loginStep(false);};
login.onsubmit=task(async()=>{
  if(login.elements.password.disabled) {loginStep(true);return;}

  const body=await api('/api/login',{method:'POST',json:Object.fromEntries(new FormData(login))});
  csrf=body.csrf;
  login.reset();
  loginStep(false);
  await signInView();
});
get('logout').onclick=task(async()=>{
  if(!await mayDiscard()) return;
  await api('/api/logout',{method:'POST'});
  location.reload();
});
brandSelect.onchange=task(async()=>{
  if(!await mayDiscard()) {brandSelect.value=brandSelect.dataset.last;return;}
  brandSelect.dataset.last=brandSelect.value;
  category='pages';
  selected='';locale='';
  await loadBrand();
});
let reviewWindow;
const openReview=task(async()=>{
  if(dirty&&!activeForm?.checkValidity()) {
    editor.inert=false;
    activeForm?.reportValidity();
    show('Complete the required fields before previewing.',true);
    return;
  }
  const change=dirty?{...collectEdit(),version:state.draft.version}:undefined;
  const office=change?.category==='offices'?change.id:selected;
  const page=category==='offices'&&office!=='new'?state.officeRoutes?.[office]||'location/'+office+'.html':category==='pages'?selected:'index.html';
  const targetLocale=category==='offices'?activeForm?.elements.translationLocale?.value||locale:locale;
  const result=await api(endpoint('/preview'),{method:'POST',json:{page,locale:targetLocale,change,review:true}});
  const review=new URL('/admin/review.html',location.origin);
  review.searchParams.set('page',result.url);
  if(reviewWindow&&!reviewWindow.closed) {reviewWindow.location.href=review.href;reviewWindow.focus();}
  else show('Allow popups for this CMS, then select Preview again.',true);

});
get('preview').onclick=event=>{if(busy)return;reviewWindow=window.open('/admin/review.html','cms-review');openReview(event);};
get('request-review').onclick=task(requestReview);
get('view-changes').onclick=task(()=>ask({title:'Draft changes',content:diffView(pendingDiff(),'Published','Draft'),cancel:'Close'}));
window.addEventListener('beforeunload',event=>{if(dirty) event.preventDefault();});
signInView().catch(error=>show(error.message,true));

const policies={
  privacy:{title:'Privacy Statement',paragraphs:[
    'This Content Management System is for authorised staff managing CEO SUITE and Work Wise website content.',
    'The system processes your account email, role, sign-in session and content changes. Draft history can include your account identifier and action timestamps. Passwords are checked against private password hashes.',
    'A necessary session cookie keeps you signed in. Hosting and repository services process data used to operate the CMS and store drafts. Access is limited by staff permissions.',
    'Avoid entering personal or confidential information in website content unless it is approved for publication. Contact your CMS administrator about account access, corrections, removal requests or retention arrangements. Sign out when using a shared device.'
  ]},
  terms:{title:'Terms & Conditions',paragraphs:[
    'Use this CMS only with an account issued to you and within your assigned permissions. Keep your credentials private and report suspected misuse to your administrator.',
    'You are responsible for checking the accuracy of your edits and having permission to use submitted text and images. Review previews and changes before saving or requesting publication.',
    'Saving a draft and publishing are separate actions. The configured review or publishing process determines when content reaches the public website.',
    'Do not upload malicious content, attempt to bypass access controls or interfere with the service. Administrators may suspend access to protect the system. Contact your administrator for support or clarification.'
  ]}
};
for(const button of document.querySelectorAll('[data-policy]')) button.onclick=()=>{
  const policy=policies[button.dataset.policy],content=make('div');
  for(const paragraph of policy.paragraphs) make('p',paragraph,content);
  ask({title:policy.title,content,cancel:'Close'});
};
