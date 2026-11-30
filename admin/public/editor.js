import {translateOfficeTexts} from './mymemory.js';
import {mountListingFlow,openListingAt,resetListing,hasListingForm,summarize} from './listing-flow.js';
import {bindVisualPage} from './visual-page.js';
const get=id=>document.getElementById(id);
const login=get('login'), editor=get('editor'), panel=get('content'), brandSelect=get('brand');
const categories={pages:'Website pages',offices:'Building listings',markets:'Countries',media:'Other photos',contact:'Contact & social',history:'Version history'};
const brands={ceosuite:'CEO SUITE',workwise:'Work Wise'};
const officeNames={name:'Building name',market:'Country',city:'City',address:'Complete address',headline:'Showcase headline',
  description:'Description',info:'Building details',hours:'Opening hours',phone:'Phone',
  email:'Email',lat:'Latitude',lon:'Longitude',archived:'Archive this office',redirect:'Redirect old URL to an active office'};
const contactNames={phone:'Main phone',email:'Email',address:'Address',whatsapp:'WhatsApp number (country code and digits)',facebook:'Facebook URL',
  linkedin:'LinkedIn URL',instagram:'Instagram URL'};
const mediaNames={'centennial-tower-exterior':'Centennial Tower globe exterior'};
const recordLabels={pages:'Page',offices:'Office',markets:'Market',media:'Photo slot',contact:'Contact set'};
const maxPhotoBytes=8*1024*1024;
let csrf='', state, screen='home', operation='', category='', selected='', locale='', busy=false, dirty=false, editable=false, hintId=0;
let activeForm, collectEdit, visiblePageFields={};
let afterQueue;
const queues=new Map();
const queueVersions=new Map();
const savedDrafts=new Map();
const pageCatalogs=new Map();
const make=(tag,text,parent)=>{
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  parent?.append(element);
  return element;
};
const option=(value,label=value)=>new Option(label,value);
const endpoint=path=>'/api/brands/'+brandSelect.value+path;
const queue=()=>queues.get(brandSelect.value);
const record=(type,id)=>{
  const pending=queue()?.get(type+':'+id);
  return pending?pending.value??undefined:state.draft.content[type][id];
};
const difference=(type,id)=>!equal(record(type,id),state.published[type][id]);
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
  syncActions();
}
function syncActions() {
  const building=state?.status.publication?.state==='building';
  const publish=get('request-review');
  const total=allChanges().length;
  if(publish) publish.disabled=busy||(!total&&!savedDrafts.size)||building;
  get('change-count').hidden=!total;
  get('change-count').textContent=total;
  get('unsaved').hidden=!total&&!dirty;
  get('unsaved').textContent=total?total+(total===1?' staged change':' staged changes'):'Unstaged edits on this page';
}
// Plain-language progress for each server action, shown while it runs.
function activityLabel(url,method) {
  if(method==='GET') return 'Loading…';
  if(url.endsWith('/login')) return 'Signing in…';
  if(url.endsWith('/logout')) return 'Signing out…';
  if(url.endsWith('/draft')) return 'Saving draft…';
  if(url.endsWith('/apply')||url.endsWith('/prepare-publish')) return 'Saving your changes…';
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
    if(!response.ok) throw Object.assign(new Error(body.error||'Request failed. Try again.'),{location:body.location});
    return body;
  } finally {
    if(!quiet) trackActivity(id);
  }
}
function fieldProblem(input,message) {
  return Object.assign(new Error(message),{input});
}
function highlight(input,message) {
  if(!input) return;
  if(input.type==='hidden') input=input.closest('fieldset')?.querySelector('input:not([type=hidden]),button');
  if(!input) return;
  for(let node=input.parentElement;node;node=node.parentElement) if(node.tagName==='DETAILS') node.open=true;
  input.setAttribute('aria-invalid','true');
  let note=document.getElementById(input.dataset.errorNote);
  if(!note) {
    note=make('span');note.className='field-error';note.id='field-error-'+(++hintId);
    input.after(note);input.dataset.errorNote=note.id;
    const previous=input.getAttribute('aria-describedby')||'';
    input.setAttribute('aria-describedby',(previous+' '+note.id).trim());
    input.addEventListener('input',()=>{
      input.removeAttribute('aria-invalid');input.setAttribute('aria-describedby',previous);note.remove();
      delete input.dataset.errorNote;
    },{once:true});
  }
  note.textContent=message;
  return input;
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
    let target;
    try {await fn(event);} catch(error) {
      if(['offices','markets','pages','contact','media'].includes(error.location?.category)&&error.location.brand===brandSelect.value) {
        screen='action';operation='edit';category=error.location.category;selected=error.location.id;locale=error.location.edition||'';
        if(category==='offices') openListingAt(error.location);
        await render();
        error.input=category==='offices'?panel.querySelector('[data-field="'+CSS.escape(error.location.field||'')+'"]'):
          activeForm?.elements.namedItem(error.location.field);
        if(category==='pages') activeForm?.showField?.(error.location.field);
      }
      target=highlight(error.input,error.message);
      show(error.message,true);
    }
    finally {
      busy=false;
      editor.inert=false;
      editor.removeAttribute('aria-busy');
      if(button?.tagName==='BUTTON') button.disabled=false;
      syncActions();
      target??=activeForm?.querySelector('[aria-invalid=true]:invalid');
      if(target) {target.focus({preventScroll:true});target.scrollIntoView({block:'center'});}
      else if(button===get('login-submit')&&!login.hidden) (login.elements.password.disabled?login.elements.email:login.elements.password).focus();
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
function selectRecord(items, defaultId, parent=panel) {
  if(!items.some(([id])=>id===selected)) selected=defaultId??items[0]?.[0]??'';
  const select=field(parent,'record',recordLabels[category]||'Item',selected,{choices:items});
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
    highlight(event.target,event.target.validationMessage);
    const section=event.target.closest('details');
    if(section) section.open=true;
  },true);
  return form;
}
function submit(form, collect, afterSave) {
  if(!editable) return;
  collectEdit=collect;
  afterQueue=afterSave;
  const actions=make('div',null,form);
  actions.className='actions form-actions';
  const stageButton=make('button','Stage Changes',actions);
  stageButton.type='submit';
  form.onsubmit=task(async ()=>{
    if(!dirty||!await keepEdits()) return;
    await staged('Your changes are ready to review.');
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

function allChanges() {
  return [...queues].flatMap(([owner,items])=>[...items.values()].map(change=>({brand:owner,change})));
}
// Discarding a new country also discards the buildings staged inside it.
function discardChange(owner,change) {
  const items=queues.get(owner);
  items?.delete(change.category+':'+change.id);
  if(change.category==='markets') for(const [key,other] of [...items||[]]) if(other.category==='offices'&&other.value?.market===change.id&&summarize(other).action==='added') items.delete(key);
  if(!items?.size) queueVersions.delete(owner);
  if(owner===brandSelect.value&&change.category==='markets') updateLocales();
  syncActions();
}
function queueChange(change) {queueRecords([change]);}
function queueRecords(changes) {
  const pending=new Map(queue());
  for(const change of changes) {
    const key=change.category+':'+change.id;
    if(equal(state.draft.content[change.category][change.id],change.value??undefined)) pending.delete(key);
    else pending.set(key,change);
  }
  if(pending.size>100) throw Error('Publish some staged changes before adding more.');
  if(!queue().size&&pending.size) queueVersions.set(brandSelect.value,state.draft.version);
  if(!pending.size) queueVersions.delete(brandSelect.value);
  queues.set(brandSelect.value,pending);
  if(changes.some(change=>change.category==='markets')) updateLocales();
  syncActions();
}
async function keepEdits() {
  if(!dirty||!collectEdit) return true;
  if(activeForm?.checkValidity()) {
    const change=collectEdit();
    queueChange(change);
    markDirty(false);
    afterQueue?.(change);
    return true;
  }
  editor.inert=false;
  activeForm?.reportValidity();
  const first=activeForm?.querySelector(':invalid');
  const label=first?.labels?.[0]?.querySelector('.field-label')?.textContent||'the highlighted field';
  show('Check '+label+' before continuing.',true);
  first?.scrollIntoView({block:'center'});
  return false;
}
async function mayDiscard() {
  if(screen==='action'&&category==='offices'&&hasListingForm(brandSelect.value))
    return ask({title:'Leave this building form?',description:'Unstaged edits to this building will be cleared.',accept:'Leave',cancel:'Keep editing'});
  return await keepEdits()||ask({title:'Leave this unfinished item?',description:'Your other changes will stay ready to save.',
    accept:'Discard this item',cancel:'Keep editing'});
}

function readable(value) {
  return value.replaceAll(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,letter=>letter.toUpperCase());
}

function fieldLabel(type,path,id) {
  const key=path.at(-1);
  const label=type==='pages'?(pageCatalogs.get([brandSelect.value,id,path[0]].join(':'))?.[key]?.label||
    (key?.startsWith('photo-')?'Page photo':'Page text')):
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
    const photo=type==='media'||path.at(-1)==='photo'||type==='pages'&&path.at(-1)?.startsWith('photo-');
    const before=left??fallback,after=right??fallback;
    const title=type==='pages'&&id==='index.html'?'Home':readable(id.replace(/\.html$/,''));
    if(!equal(before,after)) rows.push({group:categories[type]+' · '+title,label:fieldLabel(type,path,id),before,after,photo});
  }
  walk(before,after,[]);
  return rows;
}

function draftDiff(before,after) {
  return Object.keys(before).flatMap(type=>[...new Set([...Object.keys(before[type]),...Object.keys(after[type])])]
    .flatMap(id=>recordDiff(type,id,before[type][id],after[type][id])));
}

function pendingDiff() {
  const current=structuredClone(state.draft.content);
  for(const {category,id,value} of queue()?.values()||[]) {
    if(value===null) delete current[category][id];
    else current[category][id]=value;
  }
  const rows=draftDiff(state.published,current);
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
  return label+(difference(type,id)?' · Changed':Object.hasOwn(state.published[type],id)?' · Published':'');
}
const photoTypes=['image/jpeg','image/png','image/webp'];
async function uploadPhoto(file) {
  if(!photoTypes.includes(file.type)) throw Error('Choose a JPEG, PNG or WebP photo.');
  if(file.size>maxPhotoBytes) throw Error('Choose a photo up to 8 MB.');
  return (await api(endpoint('/media'),{method:'POST',bytes:file})).key;
}
function photoPanel(parent,original,existing,afterUpload) {
  const img=make('img',null,parent);
  img.alt=existing?'Draft photo':'Current photo';
  img.hidden=!existing&&!original;
  if(existing||original) img.src=existing?uploadUrl(existing):original;
  if(!editable) return img;
  const input=field(parent,'upload','Replacement photo',null,{type:'file',
    hint:'JPEG, PNG or WebP, up to 8 MB.'});
  input.accept=photoTypes.join(',');
  // Upload on choice: no separate button to miss.
  input.addEventListener('change',task(async()=>{
    const bytes=input.files[0];
    if(!bytes) return;
    try {
      const key=await uploadPhoto(bytes);
      img.hidden=false;
      img.alt='Draft photo';
      img.src=uploadUrl(key);
      await afterUpload(key);
    } catch(error) {throw Object.assign(error,{input});} finally {
      input.value='';
    }
  }));
  return img;
}
async function pages() {
  const controls=make('div',null,panel);controls.className='page-controls';
  selectRecord(state.pages.map(id=>[id,selectionLabel('pages',id,id==='index.html'?'Home':readable(id.replace(/\.html$/,'').replaceAll('/',' · ')))]),'index.html',controls);
  const regionOf=code=>state.localeRegions?.[code]||code.split('-').at(-1);
  const countries=[...new Set(state.locales.map(regionOf))];
  const marketNames=effective('markets');
  const regionNames=new Intl.DisplayNames(['en'],{type:'region'});
  const country=field(controls,'pageCountry','Country',regionOf(locale||state.defaultLocale),
    {choices:countries.map(code=>[code,marketNames[code]?.name||regionNames.of(code.toUpperCase())])});
  country.onchange=task(async()=>{
    if(!await mayDiscard()) {country.value=regionOf(locale);return;}
    locale=state.locales.find(code=>regionOf(code)===country.value);
    await render();
  });
  const editions=state.locales.filter(code=>regionOf(code)===country.value);
  const languageNames=new Intl.DisplayNames(['en'],{type:'language'});
  const lang=field(controls,'locale','Language edition',locale,{choices:editions.map(code=>{
    const suffix='-'+regionOf(code);
    return [code,languageNames.of(code.endsWith(suffix)?code.slice(0,-suffix.length):code)];
  })});
  if(!lang.value) lang.value=state.locales.includes(state.defaultLocale)?state.defaultLocale:state.locales[0];
  locale=lang.value;
  lang.onchange=task(async()=>{
    if(!await mayDiscard()) {lang.value=locale;return;}
    locale=lang.value;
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
  pageCatalogs.set([brandSelect.value,selected,locale].join(':'),fields);
  const views=make('div',null,panel);views.className='actions';
  const visual=make('section',null,panel);visual.className='visual-page';
  const inspector=make('aside',null,visual);inspector.className='page-inspector';
  make('h3','Edit this page',inspector);
  const selection=make('div',null,inspector);
  make('p',editable?'Select highlighted text to type on the page. Select a photo to replace it.':'Browse the current page and its settings.',selection);
  const frame=make('iframe',null,visual);frame.title='Edit website text';
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  inspector.addEventListener('focusin',()=>frame.setAttribute('data-cms-editing',''));
  inspector.addEventListener('focusout',event=>{
    if(!inspector.contains(event.relatedTarget)) frame.removeAttribute('data-cms-editing');
  });
  const form=beginForm();
  const switchView=(fields)=>{
    form.querySelectorAll('details').forEach(section=>section.hidden=!fields);
    visual.hidden=fields;
    visualButton.setAttribute('aria-pressed',String(!fields));fieldsButton.setAttribute('aria-pressed',String(fields));
  };
  form.showField=id=>{if(form.elements.namedItem(id)?.type==='hidden') {switchView(false);selectField(id);} else switchView(true);};
  const visualButton=action(views,'Edit page visually',()=>switchView(false));
  const fieldsButton=action(views,'Search settings and text list',()=>switchView(true));
  const groups=new Map();
  for(const [id,item] of Object.entries(fields)) {
    if(item.kind==='photo'||item.kind==='alt') {
      const input=make('input',null,form);input.type='hidden';input.name=id;input.value=changes[id]||'';
      if(item.kind==='alt') input.value=changes[id]??item.value;
      continue;
    }
    const sectionName=['Browser title','Search description'].includes(item.label)?'Search settings':item.section;
    if(!groups.has(sectionName)) {
      const section=make('details',null,form);
      const summary=make('summary',null,section);
      make('span',sectionName,summary);
      const badge=make('span',null,summary);
      badge.className='badge';
      groups.set(sectionName,{section,badge,inputs:[]});
    }
    const group=groups.get(sectionName);
    const value=changes[id]??item.value;
    const input=field(group.section,id,item.label,value,{type:item.value.length>65||value.includes('\n')?'textarea':'text',
      hint:item.label==='Search description'?'A short summary that can appear below the title in search results.':undefined});
    if(item.label!=='Browser title'&&item.label!=='Search description'&&item.value)
      make('p','Original: '+item.value.slice(0,140),input.parentElement).className='hint field-example';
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
  const first=groups.get('Search settings')?.section||form.querySelector('details');
  if(first&&!withEdits.length) first.open=true;
  submit(form,()=>{
    const patch=Object.fromEntries([...new FormData(form)].filter(([key,value])=>value!==fields[key].value));
    const next={...locales,[locale]:patch};
    if(!Object.keys(patch).length) delete next[locale];
    return edit('pages',selected,Object.keys(next).length?next:null);
  });
  switchView(false);
  let updateSelection=()=>{};
  function selectField(id) {
    const item=fields[id], input=form.elements[id];
    if(!input) return;
    updateSelection();
    selection.replaceChildren();
    make('strong',item.section+' · '+item.label,selection);
    if(item.kind==='photo') {
      if(!editable) return;
      const alt=form.elements[item.altId];
      const altText=field(selection,'photo-description','Alternative text',alt.value,{hint:'Describe the image for people who cannot see it.'});
      altText.oninput=()=>{
        alt.value=altText.value;
        alt.dispatchEvent(new Event('input',{bubbles:true}));
      };
      const picker=field(selection,'replace-photo','Choose a replacement photo',null,{type:'file',hint:'JPEG, PNG or WebP, up to 8 MB.'});
      picker.accept=photoTypes.join(',');
      const apply=key=>{
        input.value=key;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        reset.hidden=!key;
      };
      const reset=action(selection,'Restore original photo',()=>apply(''));
      reset.hidden=!input.value;
      picker.onchange=task(async()=>{if(picker.files[0]) apply(await uploadPhoto(picker.files[0]));});
      return;
    }
    const copy=field(selection,'selected-copy','Text on the page',input.value,{type:'textarea',readOnly:!editable});
    const sync=()=>{if(document.activeElement!==copy) copy.value=input.value;};
    input.addEventListener('input',sync);
    updateSelection=()=>input.removeEventListener('input',sync);
    copy.oninput=()=>{
      input.value=copy.value;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    };
  }
  frame.addEventListener('load',()=>bindVisualPage(frame,fields,form,editable,selectField,uploadUrl));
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
  const queued=[...queue()?.values()||[]].filter(row=>row.category===type).map(row=>row.id);
  return Object.fromEntries([...new Set([...Object.keys(state[type]),...Object.keys(state.draft.content[type]),...queued])]
    .filter(id=>state[type][id]||record(type,id)).map(id=>[id,{...state[type][id],...record(type,id)}]));
}
async function translateTexts(language,texts) {
  if(!state.cloudTranslation&&window.Translator) {
    let model;
    try {
      const pair={sourceLanguage:'en',targetLanguage:language==='zh-Hans'?'zh':language};
      if(!window.Translator.availability||await window.Translator.availability(pair)==='available') {
        model=await window.Translator.create(pair);
        const results=[];
        for(const text of texts) results.push(await model.translate(text));
        return results;
      }
    } catch { /* Use the server when a local pack cannot translate this language. */ }
    finally {model?.destroy();}
  }
  if(!state.cloudTranslation) return translateOfficeTexts(language,texts);
  return (await api(endpoint('/translate'),{method:'POST',json:{language,texts},quiet:true})).texts;
}
async function offices() {
  return mountListingFlow({make,panel,show,ask,api,endpoint,uploadPhoto,uploadUrl,task,queueChange,queueRecords,effective,record,
    state:()=>state,brand:()=>brandSelect.value,editable:()=>editable,translate:translateTexts,
    screen,operation,allChanges,discard:discardChange,rerender:render,staged,back:openAction,editOffice:id=>{
      openListingAt({id});
      return openAction('edit','offices');
    }});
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
  const regionNames=new Intl.DisplayNames(['en'],{type:'region',fallback:'none'});
  if(selected==='new') {
    const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const regions=[...letters].flatMap(first=>[...letters].map(last=>first+last))
      .filter(code=>!Object.hasOwn(all,code.toLowerCase())&&!['AC','CP','DG','EA','EU','EZ','IC','QO','TA','UN','XA','XB','XK','ZZ'].includes(code))
      .map(code=>[code.toLowerCase(),regionNames.of(code)]).filter(([,name])=>name)
      .sort((a,b)=>a[1].localeCompare(b[1]));
    const country=field(grid,'slug','Choose a country','',{required:true,choices:[['','Select a country'],...regions]});
    country.onchange=()=>{form.elements.name.value=country.selectedOptions[0]?.text||'';};
  }
  const countryActions=make('div',null,panel);countryActions.className='actions';
  action(countryActions,'Country contact details',async()=>{if(!await mayDiscard())return;category='contact';await render();});
  field(grid,'name','Name shown on the website',current.name,{required:true});
  field(grid,'order','Display order',current.order??Object.keys(all).length,{type:'number',required:true});
  const currencyNames=new Intl.DisplayNames(['en'],{type:'currency'});
  const currencies=[...new Set([...Object.values(all).map(row=>row.currency),...(Intl.supportedValuesOf?.('currency')||[])])]
    .filter(Boolean).map(code=>[code,currencyNames.of(code)+' ('+code+')']).sort((a,b)=>a[1].localeCompare(b[1]));
  field(grid,'currency','Currency',current.currency||'',{required:true,choices:[['','Select a currency'],...currencies]});
  const displayLanguages=new Intl.DisplayNames(['en'],{type:'language'});
  let listed=[...(current.languages||['en'])];
  const defaultLanguage=field(grid,'defaultLanguage','Language visitors see first',current.defaultLanguage||'en',
    {required:true,choices:listed.map(code=>[code,displayLanguages.of(code)])});
  field(grid,'archived','Archive this market',current.archived,{type:'checkbox'});
  field(grid,'redirect','Redirect old market homepage',[current.redirect].filter(Boolean)[0]||'',{choices:[['','Show the site 404 page'],
    ...Object.entries(all).filter(([id,row])=>id!==selected&&!row.archived).map(([id,row])=>[id,row.name])]});
  redirectWhenArchived(form);
  const languageChoices=make('fieldset',null,form);
  make('legend','Languages included in this country',languageChoices);
  const candidates=[...new Set([...state.locales.map(code=>code.slice(0,code.lastIndexOf('-'))),...listed,
    'en','zh','zh-hans','zh-hant','ko','ms','id','fil','th','vi','ja','fr','de','es','pt','it','ar','hi'])];
  for(const code of candidates) {
    const checkbox=field(languageChoices,'include-'+code,displayLanguages.of(code),listed.includes(code),{type:'checkbox'});
    checkbox.onchange=()=>{
      const previous=defaultLanguage.value;
      listed=checkbox.checked?[...listed,code]:listed.filter(value=>value!==code);
      defaultLanguage.replaceChildren(...listed.map(value=>option(value,displayLanguages.of(value))));
      if(listed.includes(previous)) defaultLanguage.value=previous;
    };
  }
  submit(form,()=>{
    const id=selected==='new'?form.elements.slug.value.trim().toLowerCase():selected;
    if(selected==='new'&&Object.hasOwn(all,id)) throw fieldProblem(form.elements.slug,'This country is already listed.');
    const values=Object.fromEntries(['name','currency','defaultLanguage','redirect'].map(key=>[key,form.elements[key].value.trim()]));
    if(!form.elements.archived.checked) delete values.redirect;
    values.currency=values.currency.toUpperCase();
    values.defaultLanguage=values.defaultLanguage.toLowerCase();
    if(!listed.includes(values.defaultLanguage)) throw fieldProblem(form.elements['include-en'],'Choose at least one language for this country.');
    Object.assign(values,{order:Number(form.elements.order.value),archived:form.elements.archived.checked,
      languages:listed});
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
  const img=photoPanel(form,original,picked,async key=>{picked=key;markDirty(true);show('Photo ready. Select Stage Changes to review it.');});
  if(editable) action(form,'Use original photo',async ()=>{
    if(!picked) {show('The original photo is already selected.');return;}
    if(!await ask({title:'Use the original photo?',description:'It is staged and goes live when you publish.',accept:'Use original'})) return;
    picked=null;
    img.src=original;
    img.alt='Original photo';
    markDirty(true);
    show('Original selected. Publish to restore it on the website.');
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
        const description=item.hidden?'The version will return to active history.':'The commit stays in Git. You can show it again from Hidden versions.';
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

function openAction(nextOperation='', nextCategory='') {
  screen='action';
  operation=nextOperation;
  category=nextCategory;
  selected='';locale='';
  resetListing(brandSelect.value);
  return render();
}

async function staged(message) {
  const more=await ask({title:'Make another change?',description:message,accept:'Yes, make another',cancel:'No, review changes'});
  if(more) await openAction();
  else {
    screen='changes';
    await render();
    get('workspace-tabs').querySelector('[data-tab=changes]').focus();
  }
  show(message);
}

function workspacePreview(parent,kind) {
  const stagedPreview=kind==='changes';
  const box=make('section',null,parent);
  box.className='workspace-preview';
  const tools=make('div',null,box);
  tools.className='actions preview-tools';
  const pages=[...new Map([
    ...state.pages.map(id=>[id,id==='index.html'?'Home page':readable(id.replace(/\.html$/,''))]),
    ...(stagedPreview?[...queue().values()].filter(change=>change.category==='offices'&&!change.value?.archived)
      .map(change=>[state.officeRoutes[change.id]||'location/'+change.id+'.html',summarize(change).label]):[])
  ])];
  const page=field(tools,'preview-page','Page','index.html',{choices:pages});
  const display=new Intl.DisplayNames(['en'],{type:'language'});
  const publishedLocales=brandSelect.value==='workwise'?state.baselineLocales:[...new Set([
    ...state.baselineLocales.filter(id=>!state.published.markets[id.split('-').at(-1)]?.archived),
    ...Object.entries(state.published.markets).filter(([,market])=>!market.archived&&market.languages)
      .flatMap(([id,market])=>market.languages.map(language=>language+'-'+id))
  ])];
  const editions=stagedPreview?state.supportedLocales:publishedLocales;
  const edition=field(tools,'preview-edition','Language edition','',{choices:[['','Default'],...editions.map(id=>[id,display.of(id)])]});
  const status=make('p','',box);
  status.className='note';
  status.setAttribute('role','status');
  const frame=make('iframe',null,box);
  frame.title=stagedPreview?'Website preview with staged changes':'Current website preview';
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  frame.hidden=true;
  const full=make('a','Open full preview',tools);
  full.target='_blank';
  full.rel='noopener noreferrer';
  full.hidden=true;
  const refresh=action(tools,'Refresh preview',load);
  page.onchange=edition.onchange=load;
  let loading=false;
  async function load() {
    if(loading||!frame.isConnected) return;
    loading=true;
    refresh.disabled=page.disabled=edition.disabled=true;
    status.textContent='Preparing preview…';
    const changes=stagedPreview?[...queue().values()]:[];
    try {
      const result=await api(endpoint('/preview'),{method:'POST',quiet:true,json:{
        page:page.value,locale:edition.value,review:true,workspace:kind,
        ...(changes.length?{changes,version:queueVersions.get(brandSelect.value)}:{})
      }});
      status.textContent='Loading website…';
      frame.onload=()=>{status.textContent='';};
      frame.src=result.url;
      full.href='/admin/review.html?'+new URLSearchParams({page:result.url});
      frame.hidden=full.hidden=false;
    } catch(error) {
      status.textContent=error.message;
    } finally {
      loading=false;
      refresh.disabled=page.disabled=edition.disabled=false;
    }
  }
  return load();
}

async function actionScreen() {
  if(!operation) {
    make('h2','Action',panel);
    const grid=make('div',null,panel);
    grid.className='lf-choices action-choices';
    for(const [key,label,description] of [['edit','Edit','Update a building or website content.'],['add','Add','Add a building in a new or existing location.'],['delete','Delete','Remove a building from the website.']]) {
      const button=action(grid,'',()=>key==='edit'?openAction(key):openAction(key,'offices'));
      button.className='lf-choice';
      make('strong',label,button);
      make('span',description,button);
      button.disabled=!editable&&key!=='edit';
    }
    return;
  }
  if(!category) {
    make('h2','Edit',panel);
    action(panel,'All actions',()=>openAction()).className='quiet';
    const grid=make('div',null,panel);
    grid.className='lf-choices action-choices';
    for(const [key,name] of Object.entries(categories)) {
      if((key==='markets'&&brandSelect.value==='workwise')||(key==='history'&&state.mode==='disk')) continue;
      action(grid,name,()=>openAction('edit',key)).className='lf-choice';
    }
    return;
  }
  if(category==='offices') return offices();
  action(panel,'Edit options',async()=>{if(await mayDiscard()) await openAction('edit');}).className='quiet back-to-actions';
  make('h2',categories[category],panel);
  await ({pages,markets,media,contact,history})[category]();
}

async function changesScreen() {
  make('h2','Changes',panel);
  await offices();
  if(savedDrafts.size) {
    const saved=make('p','Saved changes awaiting publication in '+[...savedDrafts.keys()].map(brand=>brands[brand]).join(' and ')+'.',panel);
    saved.className='note';
  }
  const controls=make('div',null,panel);
  controls.className='actions changes-publish';
  if(state.status.changed||queue().size) {
    action(controls,'View change details',async()=>{
      await ask({title:'Changes to the website',content:diffView(pendingDiff(),'On the website','With your changes'),cancel:'Close'});
    }).className='quiet';
  }
  const hasChanges=savedDrafts.size||allChanges().length;
  if(editable&&hasChanges) {
    const publish=action(controls,'Publish To Website',publishAll);
    publish.id='request-review';
    publish.className='';
  }
  if(state.status.changed||queue().size) {
    make('h3','Website with changes',panel);
    await workspacePreview(panel,'changes');
  } else if(allChanges().length) {
    make('p','Choose the website with staged changes to preview them.',panel).className='note';
  }
}

async function render() {
  activeForm=null;
  collectEdit=null;
  afterQueue=null;
  visiblePageFields={};
  markDirty(false);
  panel.getAnimations().forEach(animation=>animation.cancel());
  panel.replaceChildren();
  for(const button of get('workspace-tabs').querySelectorAll('button')) {
    if(button.dataset.tab===screen) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!keyboardNavigation) panel.animate(reduced?[{opacity:.65},{opacity:1}]:
    [{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:180,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});
  if(screen==='home') {
    make('h2','Current website',panel);
    await workspacePreview(panel,'home');
  } else if(screen==='changes') await changesScreen();
  else await actionScreen();
  syncActions();
}

let keyboardNavigation=false;
for(const button of get('workspace-tabs').querySelectorAll('button')) {
  button.onclick=task(async event=>{
    const next=button.dataset.tab;
    if(next===screen||!await mayDiscard()) return;
    keyboardNavigation=event.detail===0;
    try {
      if(next==='action') await openAction();
      else {
        screen=next;
        await render();
      }
    } finally {keyboardNavigation=false;}
    window.scrollTo({top:0,behavior:'instant'});
  });
}

function updateLocales() {
  state.locales=[...new Set([...state.baselineLocales,...Object.entries(effective('markets')).filter(([,market])=>!market.archived)
    .flatMap(([id,market])=>market.languages.map(lang=>lang+'-'+id))])];
}
function status(info) {
  state.status=info;
  if(info.changed) savedDrafts.set(brandSelect.value,state.draft.version);
  else savedDrafts.delete(brandSelect.value);
  const disk=state.mode==='disk';
  get('review-status').textContent=disk&&info.publication?.state==='building'?'Updating website…':
    disk&&info.publication?.state==='failed'?'Publish failed':
    info.review?'Awaiting approval':info.changed?'Saved changes are waiting to go live':'Up to date';
  const review=get('review-link');
  review.hidden=!info.review;
  if(info.review) review.href=info.review.url;
  syncActions();
}
async function loadBrand() {
  if(!queue()) queues.set(brandSelect.value,new Map());
  document.documentElement.dataset.brand=brandSelect.value;
  stopDelivery();
  state=null;
  panel.replaceChildren();
  get('review-status').textContent='Loading…';
  get('review-link').hidden=true;
  state=await api(endpoint('/editor'));
  state.baselineLocales=state.supportedLocales;
  updateLocales();
  status(state.status);
  if(state.mode==='github'&&state.liveRevision) {
    const stored=readDelivery(brandSelect.value);
    const pending=stored?.revision===state.liveRevision;
    watchDelivery(brandSelect.value,pending?stored:{revision:state.liveRevision},pending);
  }
  if(state.mode==='disk'&&state.status.publication?.state==='building') watchPublication(brandSelect.value,state.status.publication);
  if(state.mode==='disk'&&state.status.publication?.state==='failed') show(state.status.publication.message,true);
  await render();
}

let deliveryRun=0;
let deliveryTimer;
function stopDelivery() {
  deliveryRun++;
  clearTimeout(deliveryTimer);
  get('delivery').hidden=true;
}
function deliveryStep(step,text) {
  const box=get('delivery');
  box.hidden=false;
  box.querySelector('progress').value=step;
  box.querySelector('span').textContent=text;
  const link=box.querySelector('a');
  link.hidden=step!==2||!state?.status?.checksUrl;
  if(!link.hidden) link.href=state.status.checksUrl;
}
function readDelivery(brand) {
  try {return JSON.parse(localStorage.getItem('cms-delivery-'+brand));} catch {return null;}
}
function watchDelivery(brand,entry,pending=true) {
  stopDelivery();
  const run=deliveryRun;
  if(pending) {
    try {localStorage.setItem('cms-delivery-'+brand,JSON.stringify(entry));} catch {}
    deliveryStep(2,'Changes saved. Waiting for website checks and deployment.');
  }
  const poll=async()=>{
    if(run!==deliveryRun)return;
    try {
      const response=await fetch('/cms-revision.json',{cache:'no-store',signal:AbortSignal.timeout(8000)});
      const marker=response.ok?await response.json():null;
      if(run!==deliveryRun)return;
      if(marker?.brands?.[brand]===entry.revision) {
        deliveryStep(3,'Live on the website');
        if(readDelivery(brand)?.revision===entry.revision) {
          try {localStorage.removeItem('cms-delivery-'+brand);} catch {}
        }
        return;
      }
    } catch { /* A restarting frontend can briefly be unreachable. */ }
    if(run!==deliveryRun)return;
    if(!pending) {
      deliveryStep(2,'Checking which version is live on the website…');
      deliveryTimer=setTimeout(poll,30000);
      return;
    }
    const delayed=Date.now()-entry.started>15*60000;
    if(delayed) deliveryStep(2,'Saved. The website has not confirmed this update yet. Check the deployment status.');
    deliveryTimer=setTimeout(poll,delayed?30000:8000);
  };
  poll();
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
      for(const owner of result?.brands||[result?.brand]) if(owner&&owner!==brand&&result.state==='published') savedDrafts.delete(owner);
      if(brandSelect.value!==brand||state?.mode!=='disk') return;
      state.published=latest.published;
      const sameDraft=equal(latest.draft.content,state.draft.content);
      if(sameDraft) {
        if(queueVersions.get(brand)===state.draft.version) queueVersions.set(brand,latest.draft.version);
        state.draft.version=latest.draft.version;
      }
      status({...latest.status,changed:!equal(state.draft.content,state.published)});
      if(screen==='changes'&&!busy) await render();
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
    brandSelect.replaceChildren(...staff.brands.map(brand=>option(brand,brands[brand])));
    brandSelect.dataset.last=brandSelect.value;
    login.hidden=true;
    document.body.dataset.view='editor';
    get('delivery').after(get('message'));
    brandSelect.disabled=true;
    editor.hidden=false;
    get('logout').hidden=false;
    try {await loadBrand();} finally {brandSelect.disabled=false;}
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
  if((dirty||hasListingForm(brandSelect.value)||[...queues.values()].some(items=>items.size))&&
    !await ask({title:'Sign out without saving?',description:'Changes that are ready to save will be cleared.',accept:'Sign out'})) return;
  await api('/api/logout',{method:'POST'});
  queues.clear();
  queueVersions.clear();
  dirty=false;
  location.reload();
});
brandSelect.onchange=task(async()=>{
  const next=brandSelect.value;
  brandSelect.value=brandSelect.dataset.last;
  if(!await mayDiscard()) return;
  brandSelect.value=next;
  brandSelect.dataset.last=next;
  if(screen==='action') {
    operation=category='';
    selected='';locale='';
    resetListing(next);
  }
  await loadBrand();
});
// Save each authorized draft before starting a single publication.
async function publishAll() {
  if(!await ask({title:'Publish changes to the website?',description:'The staged changes shown here will be sent for deployment.',
    accept:'Publish To Website',cancel:'Keep editing'})) return;
  const current=brandSelect.value;
  const targets=new Set([...savedDrafts.keys(),...allChanges().map(({brand})=>brand)]);
  const priceNotes=new Set();
  if(state.mode==='github') {stopDelivery();deliveryStep(1,'Saving your edits…');}
  try {
    for(const owner of targets) {
      const items=queues.get(owner);
      const {draft,priceNote}=await api('/api/brands/'+owner+'/prepare-publish',{method:'POST',json:{
        version:items?.size?queueVersions.get(owner):savedDrafts.get(owner),changes:[...items?.values()||[]]
      }});
      items?.clear();
      queueVersions.delete(owner);
      if(draft.changed) savedDrafts.set(owner,draft.version);
      else savedDrafts.delete(owner);
      if(owner===current) applyDraft(draft);
      if(priceNote) priceNotes.add(priceNote);
    }
    if(!savedDrafts.size) {
      stopDelivery();
      await render();
      show('The website is already up to date.');
      return;
    }
    const result=await api('/api/publish',{method:'POST',json:{versions:Object.fromEntries(savedDrafts)}});
    if(result.publication) {
      const job=result.publication;
      const belongs=job.brand===current||job.brands?.includes(current);
      if(belongs) {
        status({...state.status,publication:job});
        watchPublication(current,job);
      }
      await render();
      show('The website build has started.');
    } else {
      if(!result.drafts[current]) {
        // The base commit advances even when this brand had no changes.
        await loadBrand();
      } else {
        const {content,hiddenVersions}=result.drafts[current];
        state.published=structuredClone(content);
        state.publishedHiddenVersions=[...hiddenVersions];
        state.liveRevision=result.liveRevisions[current];
        applyDraft(result.drafts[current]);
        status({...state.status,checksUrl:result.checksUrl,review:null});
      }
      for(const [brand,revision] of Object.entries(result.liveRevisions)) {
        savedDrafts.delete(brand);
        const entry={revision,started:Date.now()};
        if(brand===current) watchDelivery(brand,entry);
        else try {localStorage.setItem('cms-delivery-'+brand,JSON.stringify(entry));} catch {}
      }
      if(!result.liveRevisions[current]) stopDelivery();
      await render();
      show(priceNotes.size?[...priceNotes].join(' '):'Changes saved. The website updates after deployment.',Boolean(priceNotes.size));
    }
  } catch(error) {
    stopDelivery();
    if(error.location?.brand!==current) await render();
    throw error;
  }
}
window.addEventListener('beforeunload',event=>{if(dirty||(screen==='action'&&category==='offices'&&hasListingForm(brandSelect.value))||[...queues.values()].some(items=>items.size)) event.preventDefault();});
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
    'Publish To Website publishes every staged change. The website updates after deployment.',
    'Do not upload malicious content, attempt to bypass access controls or interfere with the service. Administrators may suspend access to protect the system. Contact your administrator for support or clarification.'
  ]}
};
for(const button of document.querySelectorAll('[data-policy]')) button.onclick=()=>{
  const policy=policies[button.dataset.policy],content=make('div');
  for(const paragraph of policy.paragraphs) make('p',paragraph,content);
  ask({title:policy.title,content,cancel:'Close'});
};
