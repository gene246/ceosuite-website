import {translateOfficeTexts} from './mymemory.js';
import {mountListingFlow,openListingAt,resetListing,hasListingForm,summarize,countryCatalog} from './listing-flow.js';
import {bindVisualPage} from './visual-page.js';
import {listTranslations,listItemLabel,listNames,listPreviewPage,showListed} from './listed-components.js';
import {openOnComputer} from './workspace-access.js';
import {listingPageGroup,websitePageGroups} from './page-navigation.js';
const get=id=>document.getElementById(id);
const login=get('login'), editor=get('editor'), panel=get('content'), brandSelect=get('brand');
const categories={pages:'Website Pages',offices:'Building Listings',markets:'Countries',media:'Website Photos',contact:'Contact Details',lists:'Listed Components',landing:'Landing Page'};
const listingEditors={careerPages:'Career Vacancies',workspacePages:'Workspace Listings'};
const brands={ceosuite:'CEO SUITE',workwise:'Work Wise'};
const officeNames={name:'Building name',market:'Country',city:'City',address:'Complete address',headline:'Showcase headline',
  description:'Description',info:'Building details',hours:'Opening hours',phone:'Phone',
  email:'Email',lat:'Latitude',lon:'Longitude',archived:'Archive this office',redirect:'Redirect old URL to an active office'};
const contactNames={phone:'Main phone',email:'Email',address:'Address',whatsapp:'WhatsApp number (country code and digits)',facebook:'Facebook URL',
  linkedin:'LinkedIn URL',instagram:'Instagram URL'};
const mediaNames={'centennial-tower-exterior':'Centennial Tower globe exterior'};
const recordLabels={offices:'Office',markets:'Market',media:'Photo slot',contact:'Contact set'};
const maxPhotoBytes=8*1024*1024;
let csrf='', state, screen='home', operation='', category='', selected='', locale='', busy=false, dirty=false, editable=false, hintId=0;
let activeForm, collectEdit, selectedBrand, superUser=false, visiblePageFields={};
let afterQueue;
let historyPage=1, allHistory=false, selectedVersion;
const queues=new Map();
const queueVersions=new Map();
const savedDrafts=new Map();
const brandStates=new Map();
const pageCatalogs=new Map();
const make=(tag,text,parent)=>{
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  parent?.append(element);
  return element;
};
const option=(value,label=value)=>new Option(label,value);
const endpoint=path=>'/api/brands/'+selectedBrand+path;
const queue=()=>queues.get(selectedBrand);
const record=(type,id)=>{
  const pending=queue()?.get(type+':'+id);
  return pending?pending.value??undefined:state.draft.content[type][id];
};
const difference=(type,id)=>!equal(record(type,id),state.published[type][id]);
const labelBrand=()=>brands[selectedBrand];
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
  const saveDraft=get('save-draft');
  const total=changesForTable().length;
  if(publish) publish.disabled=busy||(!total&&!savedDrafts.size)||building;
  if(saveDraft) saveDraft.disabled=busy||!allChanges().length||building;
  get('change-count').hidden=!total;
  get('change-count').textContent=total;
  get('unsaved').hidden=!total&&!dirty;
  get('unsaved').textContent=total?total+(total===1?' staged change':' staged changes'):'Unstaged edits on this page';
}
const loading=get('activity');
const running=new Set();
loading.oncancel=event=>event.preventDefault();
function trackActivity(id,start=false) {
  if(start) running.add(id); else running.delete(id);
  if(running.size&&!loading.open&&document.body.dataset.access==='ready') loading.showModal();
  else if(!running.size&&loading.open) loading.close();
}
async function loadingWhile(run) {
  const id=Symbol();
  trackActivity(id,true);
  try {return await run();} finally {trackActivity(id);}
}
async function api(url, {method='GET',json,bytes,quiet=false}={}) {
  const headers={};
  if(method!=='GET') headers['X-CMS-CSRF']=csrf;
  if(json!==undefined) headers['Content-Type']='application/json';
  if(bytes) headers['Content-Type']='application/octet-stream';
  const id=Symbol();
  if(!quiet) trackActivity(id,true);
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
      if(['offices','markets','pages','contact','media'].includes(error.location?.category)&&error.location.brand===selectedBrand) {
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
      else if(button===get('login-submit')&&!login.hidden) (login.elements.password.disabled?login.elements.username:login.elements.password).focus();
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
function field(parent,name,label,value,{type='text',choices,required=false,readOnly=false,hint,pattern,maxLength,context}={}) {
  const wrapper=make('label',null,parent);
  const caption=make('span',label,wrapper);
  caption.className='field-label';
  if(context) make('span',' · '+context,caption).className='field-context';
  caption.id='field-label-'+(++hintId);
  const input=make(choices?'select':type==='textarea'?'textarea':'input',null,wrapper);
  input.setAttribute('aria-labelledby',caption.id);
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
  return selected;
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

function optionalDetails(parent) {
  const details=make('details',null,parent);
  details.className='optional-fields';
  make('summary','Add Optional Details',details);
  return details;
}

const unusedText=(baseline,record,id)=>!baseline?.trim()&&!Object.hasOwn(record,id);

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
function changesForTable() {
  const rows=[];
  for(const [brand,snapshot] of brandStates) {
    const items=queues.get(brand);
    const pending=new Map();
    for(const [category,published] of Object.entries(snapshot.published)) {
      const draft=snapshot.draft.content[category];
      for(const id of new Set([...Object.keys(published),...Object.keys(draft)])) {
        if(!equal(published[id],draft[id])) pending.set(category+':'+id,edit(category,id,draft[id]??null));
      }
    }
    for(const [key,change] of items||[]) pending.set(key,change);
    const changes=[...pending.values()].filter(({category,id,value})=>!equal(snapshot.published[category][id],value??undefined));
    const newCountries=new Map(changes.filter(({category,id,value})=>category==='markets'&&value&&!snapshot.markets[id]&&!snapshot.published.markets[id])
      .map(change=>[change.id,change]));
    const officesByCountry=new Map();
    for(const change of changes) if(change.category==='offices'&&!change.value?.archived&&newCountries.has(change.value?.market)) {
      const market=change.value.market;
      officesByCountry.set(market,(officesByCountry.get(market)||0)+1);
    }
    for(const change of changes) {
      if(change.category==='markets'&&officesByCountry.has(change.id)) continue;
      const market=change.category==='offices'&&!change.value?.archived?newCountries.get(change.value?.market):null;
      const record=snapshot[change.category]?.[change.id];
      const described={...change,value:change.value||snapshot.published[change.category][change.id]};
      const info=change.category==='lists'?{label:listItemLabel(described,record),kind:listNames[change.id.split('/')[0]]||'News',
        action:described.value?.archived?'deleted':!record&&!snapshot.published.lists[change.id]?'added':'edited',...change.summary}:
        change.category==='landing'?{label:'Default Landing Page',kind:change.value?'/'+change.value.locale+'/':'Landing Page',action:'edited'}:
        {...summarize(described)};
      if(!change.summary) {
        if(change.category==='offices'&&record?.name&&!described.value?.name) info.label=record.name;
        if(change.value===null) info.action='reset';
        else if(!record&&!snapshot.published[change.category][change.id]&&['offices','markets'].includes(change.category)) info.action='added';
        else if(change.category==='offices'&&snapshot.published.offices[change.id]?.archived&&!change.value.archived) info.action='restored';
      }
      if(market) info.kind+=' · '+market.value.name;
      const related=market&&officesByCountry.get(market.id)===1?[change,market]:[change];
      rows.push({brand,snapshot,change,info,related});
    }
    const publishedHidden=snapshot.publishedHiddenVersions;
    const draftHidden=snapshot.draft.hiddenVersions;
    for(const id of new Set([...publishedHidden,...draftHidden])) {
      if(publishedHidden.includes(id)!==draftHidden.includes(id)) rows.push({brand,snapshot,versionId:id,
        info:{label:'Version '+id.slice(0,8),kind:'Version history',action:draftHidden.includes(id)?'hidden':'restored'}});
    }
  }
  return rows;
}

async function deleteChange({brand,snapshot,versionId,info,related}) {
  if(!await ask({title:'Delete this staged change?',description:info.label,accept:'Delete',cancel:'Keep change'})) return;
  const items=queues.get(brand);
  const version=snapshot.draft.version;
  const url='/api/brands/'+brand;
  let draft;
  if(versionId) {
    const action=snapshot.publishedHiddenVersions.includes(versionId)?'hide':'show';
    draft=await api(url+'/history/'+versionId,{method:'POST',json:{version,action}});
  } else {
    const recorded=related.filter(({category,id})=>!equal(snapshot.published[category][id],snapshot.draft.content[category][id]));
    if(recorded.length) draft=await api(url+'/draft/batch',{method:'PUT',json:{version,
      changes:recorded.map(({category,id})=>edit(category,id,snapshot.published[category][id]??null))}});
    for(const {category,id} of related) items?.delete(category+':'+id);
  }
  if(!items?.size) queueVersions.delete(brand);
  if(draft) {
    if(queueVersions.get(brand)===version) queueVersions.set(brand,draft.version);
    snapshot.draft=draft;
    if(draft.changed) savedDrafts.set(brand,draft.version);
    else savedDrafts.delete(brand);
    snapshot.status.changed=draft.changed;
  }
  if(brand===selectedBrand) {updateLocales();status(snapshot.status);}
  await render();
}

function queueChange(change) {queueRecords([change]);}
function queueRecords(changes) {
  const pending=new Map(queue());
  for(const change of changes) {
    const key=change.category+':'+change.id;
    if(equal(state.draft.content[change.category][change.id],change.value??undefined)) pending.delete(key);
    else pending.set(key,change);
  }
  if(pending.size>100) throw Error('Save your draft before staging more changes.');
  if(!queue().size&&pending.size) queueVersions.set(selectedBrand,state.draft.version);
  if(!pending.size) queueVersions.delete(selectedBrand);
  queues.set(selectedBrand,pending);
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
  if(screen==='action'&&category==='offices'&&hasListingForm(selectedBrand))
    return ask({title:'Leave this building form?',description:'Unstaged edits to this building will be cleared.',accept:'Leave',cancel:'Keep editing'});
  return await keepEdits()||ask({title:'Leave this unfinished item?',description:'Your other changes will stay ready to save.',
    accept:'Discard this item',cancel:'Keep editing'});
}

function readable(value) {
  return value.replaceAll(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,letter=>letter.toUpperCase());
}

function pageLabel(id) {
  if(id==='index.html') return 'Home Page';
  if(['frequently-asked-questions.html','faqs.html'].includes(id)) return 'FAQs';
  if(id==='404.html') return 'Page Not Found (404)';
  const name=id.replace(/\.html$/,'').split('/').at(-1).replaceAll('-amp-','-and-');
  const qualifier=id.startsWith('partials/')?' Form':id.startsWith('product/')?' Product':'';
  return readable(name).replace(/\b[a-z]/g,letter=>letter.toUpperCase()).replace(/\bCeo\b/g,'CEO')+qualifier;
}

function fieldLabel(type,path,id) {
  const key=path.at(-1);
  const label=type==='pages'?(pageCatalogs.get([selectedBrand,id,path[0]].join(':'))?.[key]?.label||
    (key?.startsWith('photo-')?'Page photo':'Page text')):
    (type==='offices'?officeNames[key]:type==='contact'?contactNames[key]:null)||readable(key||'Photo');
  const edition=type==='pages'?path[0]:path[0]==='translations'?path[1]:null;
  return edition&&path.length>1?label+' ('+edition+')':label;
}

function formBaseline(type,id,path) {
  if(type==='pages'&&category==='pages'&&id===selected&&path[0]===locale) return visiblePageFields[path.at(-1)]?.value;
  if(type==='media') return endpoint('/original-media/'+id);
  if(type==='offices'&&path[0]==='photo'&&state.offices[id]?.originalPhoto) return endpoint('/office-photo/'+id);
  if(type==='lists'&&path[0]==='photo') return state.lists[id]?.originalPhoto?endpoint('/list-photo?'+new URLSearchParams({id})):undefined;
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
    const title=type==='landing'?'Default Landing Page':type==='lists'?listItemLabel({id,value:after||before},state.lists[id]):
      type==='pages'&&id==='index.html'?'Home':readable(id.replace(/\.html$/,''));
    if(!equal(before,after)) rows.push({group:categories[type]+' · '+title,label:fieldLabel(type,path,id),before,after,photo});
  }
  walk(before,after,[]);
  return rows;
}

function draftDiff(before,after) {
  return Object.keys(before).flatMap(type=>[...new Set([...Object.keys(before[type]),...Object.keys(after[type])])]
    .flatMap(id=>recordDiff(type,id,before[type][id],after[type][id])));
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
        image.src=value.startsWith('/')?value:uploadUrl(value,side==='after'?revision:undefined);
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
function photoPanel(parent,original,existing,afterUpload,label='Replacement photo') {
  const img=make('img',null,parent);
  img.alt=existing?'Draft photo':'Current photo';
  img.hidden=!existing&&!original;
  if(existing||original) img.src=existing?uploadUrl(existing):original;
  if(!editable) return img;
  const input=field(parent,'upload',label,null,{type:'file',
    hint:'JPEG, PNG or WebP, up to 8 MB.'});
  input.removeAttribute('name');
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
const pageRegion=code=>state.localeRegions?.[code]||code.split('-').at(-1);
const editionLanguage=code=>{
  const configured=state.localeLanguages?.[code];
  if(configured) return configured;
  if(code==='zh-hk') return 'zh-Hant';
  if(code==='zh-cn') return 'zh-Hans';
  const suffix='-'+pageRegion(code);
  const language=code.endsWith(suffix)?code.slice(0,-suffix.length):code;
  return language==='zh'?'zh-Hans':language;
};

function availablePageLocales(file) {
  const allowed=state.pageEditions?.[file];
  return state.locales.filter(code=>{
    const region=pageRegion(code);
    const market=record('markets',region);
    return (!allowed||allowed.includes(code))&&!market?.archived&&
      (!market?.languages||market.languages.some(language=>code===language+'-'+region));
  });
}

async function pages() {
  if(selected==='404.html') make('p','This is the template for the Page Not Found screen.',panel).className='note';
  const pageLocales=availablePageLocales(selected);
  if(!pageLocales.length) {
    make('p','This page has no active language editions.',panel);
    return;
  }
  if(!pageLocales.includes(locale)) locale=pageLocales.includes(state.defaultLocale)?state.defaultLocale:pageLocales[0];
  const controls=make('div',null,panel);controls.className='page-controls';
  const countries=[...new Set(pageLocales.map(pageRegion))];
  const marketNames=effective('markets');
  const regionNames=new Intl.DisplayNames(['en'],{type:'region'});
  const country=field(controls,'pageCountry','Country',pageRegion(locale),
    {choices:countries.map(code=>[code,marketNames[code]?.name||(code==='hk'?'Hong Kong':regionNames.of(code.toUpperCase()))])});
  country.onchange=task(async()=>{
    if(!await mayDiscard()) {country.value=pageRegion(locale);return;}
    const choices=pageLocales.filter(code=>pageRegion(code)===country.value);
    const language=editionLanguage(locale).toLowerCase();
    locale=choices.find(code=>editionLanguage(code).toLowerCase()===language)||
      choices.find(code=>editionLanguage(code).split('-')[0]===language.split('-')[0])||choices[0];
    await render();
  });
  const editions=pageLocales.filter(code=>pageRegion(code)===country.value);
  const languageNames=new Intl.DisplayNames(['en'],{type:'language'});
  const lang=field(controls,'locale','Language edition',locale,{choices:editions.map(code=>[code,languageNames.of(editionLanguage(code))])});
  locale=lang.value;
  lang.onchange=task(async()=>{
    if(!await mayDiscard()) {lang.value=locale;return;}
    locale=lang.value;
    await render();
  });
  const locales=record('pages',selected)||{};
  const changes=locales[locale]||{};
  const binding=key=>key.slice(0,key.lastIndexOf('-'));
  const missing=pageLocales.filter(lang=>lang!==locale&&Object.keys(changes).some(key=>
    !Object.keys(locales[lang]||{}).some(existing=>binding(existing)===binding(key))));
  if(missing.length) make('p',missing.length+' other editions use site copy for these fields.',panel).className='note';
  const fields=await api(endpoint('/fields')+'?'+new URLSearchParams({page:selected,locale,fixed:'1'}));
  visiblePageFields=fields;
  pageCatalogs.set([selectedBrand,selected,locale].join(':'),fields);
  const views=make('div',null,panel);views.className='actions';
  const visual=make('section',null,panel);visual.className='visual-page';
  const inspector=make('aside',null,visual);inspector.className='page-inspector';
  inspector.hidden=true;
  const selection=make('div',null,inspector);
  const frame=make('iframe',null,visual);frame.title='Edit website text';
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  inspector.addEventListener('focusin',()=>frame.setAttribute('data-cms-editing',''));
  inspector.addEventListener('focusout',event=>{
    if(!inspector.contains(event.relatedTarget)) frame.removeAttribute('data-cms-editing');
  });
  const form=beginForm();
  let showingSettings=false;
  const switchView=(fields)=>{
    showingSettings=fields;
    form.querySelectorAll('details').forEach(section=>section.hidden=!fields);
    inspector.hidden=true;
    visualButton.setAttribute('aria-pressed',String(!fields));fieldsButton.setAttribute('aria-pressed',String(fields));
  };
  form.showField=id=>{if(form.elements.namedItem(id)?.type==='hidden'&&!fields[id]?.space) {switchView(false);selectField(id);} else switchView(true);};
  const visualButton=action(views,'Edit page visually',()=>switchView(false));
  const fieldsButton=action(views,'Settings',()=>switchView(true));
  const groups=new Map();
  const searchGroup='Page Title and Search Results';
  const copyContext=item=>{
    if(!item.labelWithCopy) return '';
    const copy=item.value.trim().replace(/\s+/g,' ');
    return copy.length>48?copy.slice(0,47).trimEnd()+'…':copy;
  };
  for(const [id,item] of Object.entries(fields)) {
    if((item.kind==='photo'&&!item.space)||item.kind==='alt') {
      const input=make('input',null,form);input.type='hidden';input.name=id;input.value=changes[id]||'';
      if(item.kind==='alt') input.value=changes[id]??item.value;
      continue;
    }
    const optional=item.kind!=='photo'&&unusedText(item.value,changes,id);
    if(optional&&!editable) continue;
    const browserTitle=item.label==='Browser title';
    const searchDescription=item.label==='Search description';
    const sectionName=browserTitle||searchDescription?searchGroup:item.section==='Page title'?'Page Content':item.section;
    if(!groups.has(sectionName)) {
      const section=make('details',null,form);
      const summary=make('summary',null,section);
      make('span',sectionName,summary);
      const badge=make('span',null,summary);
      badge.className='badge';
      groups.set(sectionName,{section,badge,inputs:[],optional:null});
    }
    const group=groups.get(sectionName);
    const value=changes[id]??item.value;
    if(item.kind==='photo') {
      const input=make('input',null,group.section);input.type='hidden';input.name=id;input.value=value;
      const original=endpoint('/workspace-photo/'+id);
      let reset;
      const apply=key=>{
        input.value=key;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        reset.hidden=!key;
      };
      const image=photoPanel(group.section,original,value,apply,item.label);
      image.classList.add('workspace-photo');
      if(editable) {
        reset=action(group.section,'Restore original photo',()=>{
          image.src=original;
          image.alt='Current photo';
          apply('');
        });
        reset.hidden=!value;
      }
      group.inputs.push(input);
      continue;
    }
    const label=browserTitle?'Browser Tab Title':searchDescription?'Search Results Description':item.editorLabel||item.label;
    if(optional) group.optional??=optionalDetails(group.section);
    const input=field(optional?group.optional:group.section,id,label,value,{
      type:searchDescription||!browserTitle&&(item.value.length>65||value.includes('\n'))?'textarea':'text',
      hint:browserTitle?'Appears in the browser tab and may appear as the search result title.':
        searchDescription?'May appear below the title in search results.':undefined,
      context:copyContext(item),
    });
    group.inputs.push(input);
    if(browserTitle) titleCounter(input);
  }
  for(const {section,optional} of groups.values()) if(optional) section.append(optional);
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
  const first=groups.get(searchGroup)?.section||form.querySelector('details');
  if(first&&!withEdits.length) first.open=true;
  submit(form,()=>{
    const patch={...Object.fromEntries(Object.entries(changes).filter(([key])=>!Object.hasOwn(fields,key))),
      ...Object.fromEntries([...new FormData(form)].filter(([key,value])=>value!==fields[key].value))};
    const next={...locales,[locale]:patch};
    if(!Object.keys(patch).length) delete next[locale];
    return edit('pages',selected,Object.keys(next).length?next:null);
  });
  switchView(false);
  let updateSelection=()=>{};
  function selectField(id) {
    const item=fields[id], input=form.elements[id];
    if(!input||showingSettings) return;
    updateSelection();
    selection.replaceChildren();
    inspector.hidden=false;
    make('strong',item.section+' · '+(item.editorLabel||item.label),selection);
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
  input.setAttribute('aria-describedby',[input.getAttribute('aria-describedby'),counter.id].filter(Boolean).join(' '));
  const update=()=>{counter.textContent=input.value.length+' characters. Aim for about 60.';};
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
    state:()=>state,brand:()=>selectedBrand,editable:()=>editable,translate:translateTexts,loadingWhile,
    operation,rerender:render,staged,back:openAction,websitePreview,
    openBuildingPage:async(id,market,edition,changed)=>{
      if(changed&&!await mayDiscard()) return;
      const file=state.officeRoutes[id];
      const available=availablePageLocales(file);
      const editions=available.filter(code=>pageRegion(code)===market);
      await openListingPage(file,available.includes(edition)?edition:editions.find(code=>editionLanguage(code)==='en')||editions[0]);
    }});
}
async function markets() {
  const all=effective('markets');
  if(operation==='add') selected='new';
  else selectRecord(Object.entries(all).filter(([,row])=>operation!=='delete'||!row.archived)
    .map(([id,row])=>[id,selectionLabel('markets',id,row.name+(row.archived?' · Archived':''))]));
  const current=all[selected]||{};
  const affected=Object.values(effective('offices')).filter(office=>office.market===selected&&!office.archived);
  if(operation==='delete') {
    if(!selected) make('p','There are no countries to remove.',panel);
    else if(affected.length) make('p','Remove the buildings in '+current.name+' before removing the country.',panel);
    function removal() {
      const value=state.markets[selected]||state.published.markets[selected]?{...record('markets',selected),archived:true}:null;
      return edit('markets',selected,value);
    }
    const preview=websitePreview(panel,'Locations on the Website');
    action(panel,'Show Website Section',()=>preview({page:'index.html',selector:'.office-atlas'})).className='quiet';
    if(selected&&!affected.length&&editable) {
      action(panel,'Preview Removal',()=>preview({page:'index.html',selector:'.office-atlas',records:[removal()]})).className='quiet';
      action(panel,'Stage Removal',async()=>{
        if(!await ask({title:'Remove '+current.name+'?',accept:'Stage Removal'})) return;
        queueChange(removal());
        await staged('Removal staged.');
      }).className='danger';
    }
    return;
  }
  if(affected.length) {
    const listings=make('details',null,panel);
    make('summary',affected.length+' active '+(affected.length===1?'office':'offices'),listings);
    make('p',affected.map(office=>office.name).join(', '),listings);
  }
  const form=beginForm();
  const grid=make('div',null,form);
  grid.className='fields';
  const catalog=selected==='new'?(await countryCatalog(api)).countries:null;
  const regions=catalog?Object.entries(catalog).filter(([code])=>!Object.hasOwn(all,code.toLowerCase()))
    .map(([code,row])=>[code.toLowerCase(),row.name]):[];
  const country=catalog?field(grid,'slug','Choose a Country','',{required:true,choices:[['','Select a Country'],...regions]}):null;
  if(operation==='edit') {
    const countryActions=make('div',null,panel);countryActions.className='actions';
    action(countryActions,'Country Contact Details',async()=>{if(!await mayDiscard())return;await openAction('individual','contact');});
  }
  field(grid,'name','Name shown on the website',current.name,{required:true});
  field(grid,'order','Display order',current.order??Object.keys(all).length,{type:'number',required:true});
  const currencyNames=new Intl.DisplayNames(['en'],{type:'currency'});
  const currencies=[...new Set([...Object.values(all).map(row=>row.currency),...Object.values(catalog||{}).map(row=>row.currency),
    ...(Intl.supportedValuesOf?.('currency')||[])])]
    .filter(Boolean).map(code=>[code,currencyNames.of(code)+' ('+code+')']).sort((a,b)=>a[1].localeCompare(b[1]));
  const currency=field(grid,'currency','Currency',current.currency||'',{required:true,choices:[['','Select a Currency'],...currencies]});
  if(country) country.onchange=()=>{
    const choice=catalog[country.value.toUpperCase()];
    form.elements.name.value=choice?.name||'';
    currency.value=choice?.currency||'';
  };
  const displayLanguages=new Intl.DisplayNames(['en'],{type:'language'});
  let listed=[...(current.languages||['en'])];
  const defaultLanguage=field(grid,'defaultLanguage','Language visitors see first',current.defaultLanguage||'en',
    {required:true,choices:listed.map(code=>[code,displayLanguages.of(code)])});
  field(grid,'archived','Hide This Country',current.archived,{type:'checkbox'});
  field(grid,'redirect','Send Visitors To',[current.redirect].filter(Boolean)[0]||'',{choices:[['','No Redirect'],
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
  function collect() {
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
  }
  previewForm(form,'Locations on the Website',{page:'index.html',selector:'.office-atlas'},collect);
  submit(form,collect,change=>{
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
  const collect=()=>edit('media',selected,picked||null);
  previewForm(form,'Photo on the Website',{page:'index.html',selector:'.office-atlas'},collect);
  submit(form,collect);
}
async function contact() {
  const markets=selectedBrand==='ceosuite'?effective('markets'):{};
  selectRecord([['main',selectionLabel('contact','main',labelBrand()+' main contacts')],
    ...Object.entries(markets).filter(([,row])=>!row.archived).map(([id,row])=>[id,selectionLabel('contact',id,row.name)])]);
  const form=beginForm();
  const fields=selected==='main'?Object.keys(contactNames):['phone','email','address','whatsapp'];
  const baseline=state.contacts[selected]||{};
  const saved=record('contact',selected)||{};
  const current={...baseline,...saved};
  const hasDetails=key=>!unusedText(baseline[key],saved,key);
  const existing=fields.filter(hasDetails);
  const blanks=fields.filter(key=>!hasDetails(key));
  const contactField=(parent,key)=>field(parent,key,contactNames[key],current[key],{type:key==='address'?'textarea':'text'});
  for(const key of existing) contactField(form,key);
  if(!existing.length) make('p','No contact details are set for this selection.',form).className='note';
  if(editable&&blanks.length) {
    const optional=optionalDetails(form);
    for(const key of blanks) contactField(optional,key);
  }
  if(selected!=='main'&&selectedBrand==='ceosuite') action(panel,'Country languages and settings',async()=>{if(!await mayDiscard())return;category='markets';await render();});
  function collect() {
    const submitted=new FormData(form);
    const values={...Object.fromEntries(Object.entries(saved).filter(([key])=>!submitted.has(key))),
      ...Object.fromEntries([...submitted].map(([key,value])=>[key,value.trim()]).filter(([key,value])=>value!==(baseline[key]||'')))};
    return edit('contact',selected,Object.keys(values).length?values:null);
  }
  const page=selectedBrand==='workwise'?'get-in-touch.html':'contact-us.html';
  const edition=state.locales.find(code=>state.localeRegions?.[code]===selected);
  previewForm(form,'Contact Page Preview',{page,locale:edition},collect);
  submit(form,collect);
}

const formatDate=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
function dateLabel(date) {return date&&Number.isFinite(Date.parse(date))?formatDate.format(new Date(date)):'Date Unavailable';}

const historyOptions=()=>({page:historyPage,all:allHistory});
const historyParams=({page,all})=>new URLSearchParams({page,...(all?{all:'1'}:{})});

async function deploymentHistory(parent) {
  const section=make('section',null,parent);
  section.className='deployment-history';
  const toolbar=make('div',null,section);
  toolbar.className='actions history-toolbar';
  make('h3','Deployment History',toolbar);
  if(superUser&&state.mode==='github') {
    const scope=field(toolbar,'history-scope','History Source',String(Number(allHistory)),
      {choices:[['0','CMS Publications'],['1','All Git Commits']]});
    scope.onchange=task(async()=>{allHistory=scope.value==='1';historyPage=1;await render();});
  }
  const query=historyOptions();
  try {
    const {entries,more}=await api(endpoint('/deployments?')+historyParams(query));
    const live=state.mode==='github'?await publicRevision():null;
    if(state.mode==='github') make('p','GitHub records each release when it reaches the deployment branch. The live label follows the public website.',section).className='note';
    const list=make('ul',null,section);
    list.className='version-list';
    for(const item of entries) {
      const row=make('li',null,list);
      row.dataset.version=item.id;
      const details=make('div',null,row);
      make('strong',item.title,details);
      const meta=make('div',null,details);
      meta.className='version-meta';
      const date=make('time',dateLabel(item.date),meta);
      if(item.date) date.dateTime=item.date;
      make('span',item.cms?'CMS · '+(item.auditId||'Account Unavailable'):'Git',meta);
      if(live?.commit===item.id) make('span','Live',meta);
      const view=action(row,'View Changes',async()=>{
        const details=await api(endpoint('/deployments/'+item.id+'?')+historyParams(query));
        selectedVersion={...details,query,version:state.draft.version};
        screen='version';
        await render();
        window.scrollTo({top:0,behavior:'instant'});
        requestAnimationFrame(()=>panel.querySelector('.version-title')?.focus({preventScroll:true}));
      });
      view.className='quiet';
    }
    if(!entries.length) make('p',historyPage===1&&!more?'No CMS publications yet.':'No matching entries on this page.',section).className='note';
    if(historyPage>1||more) {
      const nav=make('nav',null,section);
      nav.className='actions';
      nav.setAttribute('aria-label','History Pagination');
      const previous=action(nav,'Previous Page',async()=>{historyPage--;await render();});
      previous.disabled=historyPage===1;
      const next=action(nav,'Next Page',async()=>{historyPage++;await render();});
      next.disabled=!more;
    }
  } catch(error) {make('p',error.message,section).className='note';}
}

function versionTable(caption,labels,rows) {
  const holder=make('div',null,panel);
  holder.className='change-table-scroll';
  const table=make('table',null,holder);
  table.className='change-table version-table';
  table.setAttribute('aria-label',caption);
  const header=table.createTHead().insertRow();
  for(const label of labels) make('th',label,header).scope='col';
  const body=table.createTBody();
  for(const [first,...other] of rows) {
    const row=body.insertRow();
    make('th',first,row).scope='row';
    for(const value of other) make('td',value,row);
  }
}

async function versionScreen() {
  const {entry,before,content,files,query,version}=selectedVersion;
  action(panel,'Back to Changes',async()=>{screen='changes';await render();}).className='quiet';
  const title=make('h2',entry.title,panel);
  title.tabIndex=-1;
  title.className='version-title';
  const meta=make('div',null,panel);
  meta.className='version-meta';
  const date=make('time',dateLabel(entry.date),meta);
  if(entry.date) date.dateTime=entry.date;
  if(entry.cms) make('span','CMS · '+(entry.auditId||'Account Unavailable'),meta);
  if(superUser&&entry.url) {
    const link=make('a','View Git Commit',meta);
    link.href=entry.url;link.rel='noopener noreferrer';link.target='_blank';
  }
  const rows=draftDiff(before,content);
  make('h3','Changes in This Version',panel);
  const text=value=>Array.isArray(value)?value.join(', '):value===true?'Yes':value===false?'No':String(value??'Site Default');
  if(rows.length) versionTable('Version Content Changes',['Field','Before','After'],rows.map(row=>[
    row.group+' · '+row.label,text(row.before),text(row.after)
  ]));
  if(files.length) versionTable('Changed Files',['File','Action'],files.map(file=>[file.filename,readable(file.status)]));
  if(!rows.length&&!files.length) make('p','This commit did not change CMS content for this website.',panel).className='note';
  make('h3','Version Preview',panel);
  if(!entry.cms) make('p','The preview shows this version’s CMS content using the current website design.',panel).className='note';
  await workspacePreview(panel,'history',{id:entry.id,...query},content);
  if(editable) {
    const buttons=make('div',null,panel);
    buttons.className='actions version-actions';
    const revert=action(buttons,'Revert to This Version',async()=>{
      if(!await ask({title:'Revert to this version?',description:'This replaces the saved and staged changes for this website. Publish the new draft to apply it to the live site.',
        accept:'Revert Draft',cancel:'Cancel'})) return;
      const draft=await api(endpoint('/deployments/'+entry.id+'/revert'),{method:'POST',json:{version,...query}});
      queue()?.clear();
      queueVersions.delete(selectedBrand);
      applyDraft(draft);
      updateLocales();
      screen='changes';
      await render();
      show('Version restored to the draft.');
    });
    revert.className='danger';
    revert.disabled=equal(content,state.draft.content)&&!queue()?.size;
  }
}

function openAction(nextOperation='', nextCategory='', nextPage='') {
  screen='action';
  operation=nextOperation;
  category=nextCategory;
  selected=nextPage;locale='';
  resetListing(selectedBrand);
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

function landingPage() {
  const section=make('details',null,panel);
  section.className='landing-settings';
  const summary=make('summary','Default Landing Page',section);
  make('span','/'+state.publishedLanding+'/',summary).className='landing-current';
  const current=make('p','Current destination ',section);
  const urlFor=locale=>(state.siteOrigin||'')+'/'+locale+'/';
  function destination(parent,value) {
    const node=make(state.siteOrigin?'a':'code',value,parent);
    if(state.siteOrigin) {
      node.href=value;node.target='_blank';node.rel='noopener noreferrer';
    }
    return node;
  }
  destination(current,urlFor(state.publishedLanding));
  if(!editable) return;

  const markets=Object.entries(effective('markets')).filter(([,market])=>!market.archived)
    .sort((a,b)=>a[1].order-b[1].order||a[0].localeCompare(b[0]));
  if(!markets.length) return;
  const defaultMarket=markets.find(([code,market])=>market.languages.some(lang=>lang+'-'+code===state.defaultLocale));
  const automatic=defaultMarket?state.defaultLocale:markets[0][1].defaultLanguage+'-'+markets[0][0];
  const saved=record('landing','root')?.locale||automatic;
  const active=markets.find(([code])=>saved.endsWith('-'+code));
  const form=make('form',null,section);
  const fields=make('div',null,form);fields.className='fields';
  const country=field(fields,'landing-country','Landing Country',active?.[0]||markets[0][0],
    {choices:markets.map(([code,market])=>[code,market.name])});
  const language=field(fields,'landing-language','Landing Language','',{choices:[]});
  const actions=make('div',null,form);actions.className='actions landing-actions';
  const target=make('p','Destination ',actions);
  const link=destination(target,'');
  const stageButton=make('button','Stage Landing Page',actions);
  stageButton.type='submit';
  const languageName=new Intl.DisplayNames(['en'],{type:'language'});
  function updateLink() {
    const value=urlFor(language.value);
    link.textContent=value;
    if(state.siteOrigin) link.href=value;
    target.hidden=language.value===state.publishedLanding;
    stageButton.disabled=language.value===saved;
  }
  function setLanguages(preferred) {
    const [code,market]=markets.find(([code])=>code===country.value);
    const choices=market.languages.map(lang=>[lang+'-'+code,languageName.of(lang)]);
    language.replaceChildren(...choices.map(choice=>option(...choice)));
    language.value=choices.some(([id])=>id===preferred)?preferred:market.defaultLanguage+'-'+code;
    updateLink();
  }
  country.onchange=()=>setLanguages();
  language.onchange=updateLink;
  setLanguages(saved);
  form.onsubmit=task(async()=>{
    if(language.value===saved) return;
    queueChange(edit('landing','root',language.value===automatic?null:{locale:language.value}));
    screen='changes';
    await render();
    show('Landing page change staged.');
  });
}

function workspacePreview(parent,kind,historical,versionContent) {
  const stagedPreview=kind==='changes';
  const home=kind==='home';
  const box=make('section',null,parent);
  box.className='workspace-preview';
  const tools=make('div',null,box);
  tools.className=home?'preview-tools home-preview-tools':'actions preview-tools';
  let page,country,edition,full;
  let regions=[];
  if(!home) {
    const pages=[...new Map([
      ...state.pages.map(id=>[id,id==='index.html'?'Home page':readable(id.replace(/\.html$/,''))]),
      ...(stagedPreview?[...queue().values()]:[]).filter(change=>change.category==='offices'&&!change.value?.archived)
        .map(change=>[state.officeRoutes[change.id]||'location/'+change.id+'.html',summarize(change).label]),
      ...Object.entries(versionContent?.lists||effective('lists')).flatMap(([id,item])=>{
        const kind=id.split('/')[0];
        if(!['blog','news'].includes(kind)||item.archived||state.lists[id]) return [];
        return [[listPreviewPage(selectedBrand,kind,id),item.title],
          [listPreviewPage(selectedBrand,kind),listNames[kind]]];
      })
    ])];
    page=field(tools,'preview-page','Page','index.html',{choices:pages});
    page.onchange=load;
    const display=new Intl.DisplayNames(['en'],{type:'language'});
    edition=field(tools,'preview-edition','Language edition','',{choices:[['','Default'],...state.supportedLocales.map(id=>[id,display.of(id)])]});
    full=make('a','Open full preview',tools);
    full.target='_blank';
    full.rel='noopener noreferrer';
    full.hidden=true;
  } else {
    country=field(tools,'preview-country','Country','',{choices:[]});
    edition=field(tools,'preview-edition','Language','',{choices:[]});
    for(const filter of [country,edition]) {
      const label=filter.labels[0].querySelector('.field-label');
      label.id=filter.name+'-label';
      filter.setAttribute('aria-labelledby',label.id);
    }
    country.onchange=()=>{
      setEditions(regions.find(region=>region.code===country.value));
      return load();
    };
  }
  function setEditions(region,current=region.defaultLocale) {
    edition.replaceChildren(...region.editions.map(choice=>option(...choice)));
    edition.value=current;
  }
  const status=make('p','',box);
  status.className='note';
  status.setAttribute('role','status');
  const frame=make('iframe',null,box);
  frame.title=stagedPreview?'Website preview with staged changes':home?'Current website preview':'Historical Website Preview';
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  frame.hidden=true;
  const refresh=action(tools,'Refresh preview',load);
  if(home) {
    refresh.className='preview-reload';
    refresh.title='Refresh preview';
    refresh.setAttribute('aria-label','Refresh preview');
    refresh.replaceChildren();
    make('span','⟳',refresh).setAttribute('aria-hidden','true');
  }
  edition.onchange=load;
  const filters=[page,country,edition].filter(Boolean);
  let loading=false;
  let liveMessage='';
  async function load() {
    if(loading||!frame.isConnected) return;
    loading=true;
    refresh.disabled=true;
    for(const filter of filters) filter.disabled=true;
    status.textContent='Preparing preview…';
    const changes=stagedPreview?[...queue().values()]:[];
    try {
      const marker=home&&state.mode==='github'?await publicRevision():null;
      const result=await api(endpoint('/preview'),{method:'POST',json:{
        ...(page?{page:page.value}:{}),locale:edition.value,review:true,workspace:kind,
        ...(marker?.commit?{liveCommit:marker.commit}:{}),
        ...(historical?{historical}:{}),
        ...(changes.length?{changes,version:queueVersions.get(selectedBrand)}:{})
      }});
      if(country) {
        regions=result.regions;
        const active=regions.find(region=>region.editions.some(([id])=>id===result.locale));
        country.replaceChildren(...regions.map(region=>option(region.code,region.name)));
        country.value=active.code;
        setEditions(active,result.locale);
      }
      status.textContent='Loading website…';
      liveMessage=result.live===false?'Live revision unavailable. Showing the deployment branch.':'';
      frame.onload=()=>{status.textContent=liveMessage;};
      frame.src=result.url;
      if(full) {
        full.href='/admin/review.html?'+new URLSearchParams({page:result.url});
        full.hidden=false;
      }
      frame.hidden=false;
    } catch(error) {
      status.textContent=error.message;
    } finally {
      loading=false;
      refresh.disabled=false;
      for(const filter of filters) filter.disabled=!filter.options.length;
    }
  }
  return load();
}

async function openListingPage(file,edition='') {
  category='pages';
  selected=file;
  locale=edition;
  await render();
  window.scrollTo({top:0,behavior:'instant'});
}

function newsSettings() {
  action(panel,'Back to Lists',()=>openAction('edit')).className='quiet back-to-actions';
  const id='news-settings/archive';
  const current=record('lists',id)||{};
  make('h2','News Page Settings',panel);
  const form=beginForm();
  const title=field(form,'news-title','Page heading',current.title||'');
  title.placeholder='News';
  const summary=field(form,'news-summary','Search results description',current.summary||'',{type:'textarea',maxLength:700});
  const {editions}=listTranslations({state,make,field,editable},form,current,
    {title:'Page heading',summary:'Search results description'},{title,summary});
  submit(form,()=>{
    const value={};
    if(title.value.trim()) value.title=title.value.trim();
    if(summary.value.trim()) value.summary=summary.value.trim();
    if(Object.keys(editions).length) value.translations=editions;
    return {category:'lists',id,value:Object.keys(value).length?value:null,
      summary:{label:'News Page Settings',action:'edited',kind:'News'}};
  });
}

function renderWebsiteGroup(parent,{label,entries,children},level=4) {
  const section=make('section',null,parent);
  section.className='website-page-group';
  const heading=make('h'+level,label,section);
  heading.id='website-page-group-'+(++hintId);
  section.setAttribute('aria-labelledby',heading.id);
  if(entries.length) {
    const grid=make('div',null,section);
    grid.className='lf-choices action-choices individual-choices';
    for(const [id,name] of entries) {
      const page=id.endsWith('.html');
      const button=action(grid,name,async()=>{
        await openAction('individual',page?'pages':id,page?id:'');
        window.scrollTo({top:0,behavior:'instant'});
      });
      button.className='lf-choice';
      const status=page&&(difference('pages',id)?'Changed':Object.hasOwn(state.published.pages,id)?'Published':'');
      if(status) {
        button.setAttribute('aria-label',name);
        button.setAttribute('aria-description',status);
        make('span',status,button).className='individual-status';
      }
    }
  }
  for(const child of children) renderWebsiteGroup(section,child,level+1);
}

async function actionScreen() {
  if(!operation) {
    const listed=make('section',null,panel);
    listed.className='action-section';
    make('h2','Listed Components',listed);
    const grid=make('div',null,listed);
    grid.className='lf-choices action-choices primary-actions';
    for(const [key,label,icon] of [
      ['edit','Edit','✎'],['add','Add','+'],['delete','Delete','−']
    ]) {
      const button=action(grid,'',()=>openAction(key));
      button.className='lf-choice';
      const symbol=make('span',icon,button);
      symbol.className='action-symbol';
      symbol.setAttribute('aria-hidden','true');
      make('strong',label,button);
      button.disabled=!editable&&key!=='edit';
    }
    const fixed=make('section',null,panel);
    fixed.className='action-section';
    const heading=make('h2','Individual Components',fixed);
    heading.id='individual-components';
    fixed.setAttribute('aria-labelledby',heading.id);
    make('h3','Website Sections',fixed);
    for(const group of websitePageGroups(selectedBrand,state.pages,pageLabel)) renderWebsiteGroup(fixed,group);
    renderWebsiteGroup(fixed,{label:'Across the Website',children:[],
      entries:[...(Object.keys(state.media).length?[['media',categories.media]]:[]),['contact',categories.contact]]});
    return;
  }
  if(!category) {
    make('h2',{edit:'What Do You Want To Edit?',add:'What Do You Want To Add?',delete:'What Do You Want To Delete?'}[operation],panel);
    action(panel,'All Actions',()=>openAction()).className='quiet';
    const grid=make('div',null,panel);
    grid.className='lf-choices action-choices';
    const options={offices:categories.offices,...(selectedBrand==='ceosuite'?{markets:categories.markets}:{}),...listNames};
    if(operation==='edit'&&selectedBrand==='workwise') options.newsSettings='News Page Settings';
    if(operation==='edit') for(const [key,name] of Object.entries(listingEditors)) {
      if(state.pages.some(id=>listingPageGroup(id)===key)) options[key]=name;
    }
    for(const [key,name] of Object.entries(options)) {
      action(grid,name,()=>openAction(operation,key)).className='lf-choice';
    }
    return;
  }
  if(category==='offices') return offices();
  if(category==='newsSettings') return newsSettings();
  if(Object.hasOwn(listingEditors,category)) {
    action(panel,'Back to Lists',()=>openAction('edit')).className='quiet back-to-actions';
    make('h2',listingEditors[category],panel);
    const choices=state.pages.filter(id=>listingPageGroup(id)===category).map(id=>[id,pageLabel(id)])
      .sort(([,a],[,b])=>a.localeCompare(b));
    const picker=field(panel,'listingPage',category==='careerPages'?'Vacancy':'Workspace','',
      {choices:[['','Select an Item'],...choices]});
    picker.onchange=task(()=>picker.value&&openListingPage(picker.value));
    return;
  }
  const fixed=['pages','media','contact'].includes(category);
  const source=category==='pages'&&operation==='edit'&&listingPageGroup(selected);
  const listing=source==='offices'||Object.hasOwn(listingEditors,source)?source:null;
  const buildingId=listing==='offices'&&Object.keys(state.officeRoutes).find(id=>state.officeRoutes[id]===selected);
  const back=action(panel,listing==='offices'?'Back to Building Listing':listing?'Back to '+listingEditors[listing]:fixed?'All Actions':'←',async()=>{
    if(!await mayDiscard()) return;
    if(!listing) return openAction(fixed?'':operation);
    if(buildingId) openListingAt({id:buildingId});
    category=listing;
    selected='';
    locale='';
    await render();
  });
  back.className=fixed?'quiet back-to-actions':'back-to-actions back-to-lists';
  if(!fixed) {
    back.setAttribute('aria-label','Back to Lists');
    back.title='Back to Lists';
  }
  if(category==='pages'&&!state.pages.includes(selected)) selected='index.html';
  make('h2',category==='pages'?(buildingId?effective('offices')[buildingId]?.name||pageLabel(selected):pageLabel(selected)):
    categories[category]||listNames[category],panel);
  if(fixed||category==='markets') return ({pages,markets,media,contact})[category]();
  return showListed({kind:category,operation,state,brand:selectedBrand,panel,make,editable,field,selectRecord,effective,beginForm,
    photoPanel,markDirty,action,ask,staged,queueChange,submit,fieldProblem,uploadUrl,loadActionPreview,
    originalPhoto:id=>endpoint('/list-photo?'+new URLSearchParams({id})),setSelected:id=>{selected=id;},
  });
}

async function loadActionPreview(frame,{page,records=[],locale,selector='main',status}) {
  const changes=new Map(editable?queue():undefined);
  for(const record of records) changes.set(record.category+':'+record.id,record);
  status.textContent='Loading preview…';
  try {
    const result=await api(endpoint('/preview'),{method:'POST',json:{
      review:true,workspace:'item',page,locale,
      ...(changes.size?{changes:[...changes.values()],version:queueVersions.get(selectedBrand)||state.draft.version}:{}),
    }});
    frame.onload=()=>{
      frame.onload=null;
      const target=frame.contentDocument?.querySelector(selector);
      status.textContent=target?'':'This section is empty in this preview.';
      if(target) frame.contentWindow.scrollTo(0,frame.contentWindow.scrollY+target.getBoundingClientRect().top-100);
    };
    frame.src=result.url;
    frame.hidden=false;
  } catch(error) {
    status.textContent=error.message;
  }
}

function websitePreview(parent,title) {
  const section=make('section',null,parent);
  section.className='action-preview';
  section.hidden=true;
  make('h3',title,section);
  const status=make('p',null,section);
  status.setAttribute('role','status');
  const frame=make('iframe',null,section);
  frame.title=title;
  frame.className='listed-preview';
  frame.hidden=true;
  frame.setAttribute('sandbox','allow-same-origin allow-scripts');
  return options=>{
    section.hidden=false;
    return loadActionPreview(frame,{...options,status});
  };
}

function previewForm(form,title,options,collect) {
  const controls=make('div',null,form);controls.className='actions';
  const preview=websitePreview(form,title);
  action(controls,editable?'Preview Change':'Show Website Section',async()=>{
    if(editable&&!form.reportValidity()) return;
    await preview(editable?{...options,records:[collect()]}:options);
  }).className='quiet';
}

async function changesScreen() {
  make('h2','Changes',panel);
  const rows=changesForTable();
  if(rows.length) {
    const table=make('table',null,make('div',null,panel));
    table.parentElement.className='change-table-scroll';
    table.className='change-table';
    table.setAttribute('aria-label','Staged changes');
    const header=table.createTHead().insertRow();
    for(const label of ['Change','Website','Action',...(editable?['Delete']:[])]) make('th',label,header).scope='col';
    const body=table.createTBody();
    for(const row of rows) {
      const {brand,change,info}=row;
      const active=brand===selectedBrand;
      const item=body.insertRow();
      const name=make('th',null,item);
      name.scope='row';
      make('strong',info.label,name);
      make('small',info.kind,name);
      if(active&&change) {
        const fields=row.related.flatMap(({category,id,value})=>recordDiff(category,id,state.published[category][id],value));
        if(fields.length) {
          const details=make('details',null,name);
          make('summary',fields.length+(fields.length===1?' field':' fields'),details);
          details.append(diffView(fields,'On the website','Staged'));
        }
      }
      make('td',brands[brand],item);
      make('span',info.action,make('td',null,item)).className='lf-badge '+info.action;
      if(editable&&active&&change?.category==='offices'&&change.value&&!change.value.archived) {
        action(name,'Edit',()=>{
          openListingAt({id:change.id});
          return openAction('edit','offices');
        }).className='lf-link';
      }
      if(editable) {
        const remove=action(make('td',null,item),'Delete',()=>deleteChange(row));
        remove.className='lf-link danger';
        remove.title='Delete staged change for '+info.label;
      }
    }
  } else {
    make('p','No staged changes.',panel).className='note';
  }
  if(editable&&(savedDrafts.size||allChanges().length)) {
    const controls=make('div',null,panel);
    controls.className='actions changes-publish';
    if(allChanges().length) {
      const save=action(controls,'Save Draft',saveStagedDrafts);
      save.id='save-draft';
      save.className='quiet';
    }
    if(state.mode==='github'&&savedDrafts.has(selectedBrand)&&!queue().size&&!state.status.review) {
      action(controls,'Request GitHub Review',requestGitHubReview).className='quiet';
    }
    const publish=action(controls,'Publish To Website',publishAll);
    publish.id='request-review';
    publish.className='';
  }
  if(state.status.changed||queue().size) {
    make('h3','Website with changes',panel);
    await workspacePreview(panel,'changes');
  } else if(rows.length) {
    make('p','Choose the website with staged changes to preview them.',panel).className='note';
  }
  await deploymentHistory(panel);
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
    if(button.dataset.tab===(screen==='version'?'changes':screen)) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!keyboardNavigation) panel.animate(reduced?[{opacity:.65},{opacity:1}]:
    [{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:180,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});
  if(screen==='home') {
    if(selectedBrand==='ceosuite') landingPage();
    make('h2','Current website',panel);
    await workspacePreview(panel,'home');
  } else if(screen==='changes') await changesScreen();
  else if(screen==='version') await versionScreen();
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
  if(info.changed) savedDrafts.set(selectedBrand,state.draft.version);
  else savedDrafts.delete(selectedBrand);
  get('review-status').textContent=info.review?'Awaiting approval':'';
  const review=get('review-link');
  review.hidden=!info.review;
  if(info.review) review.href=info.review.url;
  syncActions();
}
async function loadBrand() {
  if(!queue()) queues.set(selectedBrand,new Map());
  document.documentElement.dataset.brand=selectedBrand;
  stopDelivery();
  state=null;
  panel.replaceChildren();
  get('review-status').textContent='Loading…';
  get('review-link').hidden=true;
  state=await api(endpoint('/editor'));
  brandStates.set(selectedBrand,state);
  state.baselineLocales=state.supportedLocales;
  updateLocales();
  status(state.status);
  const brand=selectedBrand;
  const stored=readDelivery(brand);
  if(state.mode==='github'&&stored&&(stored.commit||stored.revision===state.liveRevision)) watchDelivery(brand,stored);
  const job=state.status.publication;
  if(state.mode==='disk') {
    if(job?.state==='building') watchPublication(brand,job);
    else if(job) finishDiskDelivery(brand,job);
    else if(stored?.completedAt) showDelivery('published',stored);
    else if(stored?.sourceBrand&&!stored.failedAt) watchPublication(stored.sourceBrand,{id:stored.job},brand);
  }
  await render();
}

let deliveryRun=0;
let deliveryPoll;
let deliveryClock;
function stopDelivery() {
  deliveryRun++;
  clearTimeout(deliveryPoll);
  clearInterval(deliveryClock);
  showDelivery('editing');
}

function showDelivery(phase,entry={},message='') {
  const active={editing:0,saving:0,testing:1,failed:1,deploying:2,'deploy-failed':2,published:3}[phase];
  const track=get('delivery-steps');
  for(const [index,step] of [...track.children].entries()) {
    step.classList.toggle('complete',index<active);
    if(index===active) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
  }
  track.dataset.phase=phase;
  const statusNode=get('delivery-status');
  if(statusNode.textContent!==message) statusNode.textContent=message;
  const complete=get('delivery-complete');
  complete.hidden=phase!=='published';
  if(!complete.hidden) {
    const date=complete.querySelector('time');
    date.dateTime=new Date(entry.completedAt).toISOString();
    date.textContent=formatDate.format(new Date(entry.completedAt));
  }
  const checks=get('delivery-checks');
  checks.hidden=!entry.checksUrl||['editing','saving','published'].includes(phase);
  if(!checks.hidden) checks.href=entry.checksUrl;
  const duration=get('delivery-duration-value');
  clearInterval(deliveryClock);
  if(!Number.isFinite(entry.started)) {
    duration.textContent='—';
    duration.removeAttribute('datetime');
    return;
  }
  function updateDuration() {
    const seconds=Math.max(0,Math.floor(((entry.completedAt||entry.failedAt||Date.now())-entry.started)/1000));
    const hours=Math.floor(seconds/3600);
    const minutes=Math.floor(seconds/60)%60;
    const leftover=seconds%60;
    duration.dateTime='PT'+seconds+'S';
    duration.textContent=[...(hours?[hours]:[]),minutes,leftover].map(part=>String(part).padStart(2,'0')).join(':');
  }
  updateDuration();
  if(!entry.completedAt&&!entry.failedAt) deliveryClock=setInterval(updateDuration,1000);
}

function readDelivery(brand) {
  try {return JSON.parse(localStorage.getItem('cms-delivery-'+brand));} catch {return null;}
}
function storeDelivery(brand,entry) {
  try {localStorage.setItem('cms-delivery-'+brand,JSON.stringify(entry));} catch {}
}
async function publicRevision() {
  try {
    const response=await fetch('/cms-revision.json',{cache:'no-store',signal:AbortSignal.timeout(4000)});
    return response.ok?await response.json():null;
  } catch {return null;}
}

function watchDelivery(brand,entry) {
  stopDelivery();
  if(entry.completedAt) {showDelivery('published',entry,entry.superseded?'A newer release is live.':'');return;}
  const run=deliveryRun;
  let phase=entry.failedAt?'failed':'testing';
  showDelivery(phase,entry,'Waiting for GitHub Actions.');
  async function poll() {
    if(run!==deliveryRun) return;
    const marker=await publicRevision();
    if(run!==deliveryRun) return;
    const markLive=(superseded=false)=>{
      entry.completedAt=Date.now();
      delete entry.failedAt;
      entry.superseded=superseded;
      storeDelivery(brand,entry);
      showDelivery('published',entry,superseded?'A newer release is live.':'');
    };
    if(marker?.brands?.[brand]===entry.revision&&(!entry.commit||marker.commit===entry.commit)) {
      markLive();
      return;
    }
    let message='';
    if(entry.commit) {
      try {
        const query=marker?.commit&&marker.commit!==entry.commit?'?'+new URLSearchParams({live:marker.commit}):'';
        const result=await api('/api/brands/'+brand+'/ci-status/'+entry.commit+query,{quiet:true});
        if(run!==deliveryRun) return;
        if(result.state==='included') {
          markLive(marker.brands?.[brand]!==entry.revision);
          return;
        }
        if(result.state==='passed') phase='deploying';
        else if(result.state==='failed') phase='failed';
        else if(result.state==='testing') phase='testing';
        else message='Testing status is unavailable. Waiting for the website to confirm this release.';
      } catch { /* Keep tracking the live website when GitHub is temporarily unavailable. */ }
    }
    if(run!==deliveryRun) return;
    if(phase==='failed'&&!entry.failedAt) {
      entry.failedAt=Date.now();
      storeDelivery(brand,entry);
    } else if(phase!=='failed'&&entry.failedAt) {
      delete entry.failedAt;
      storeDelivery(brand,entry);
    }
    const delayed=Date.now()-entry.started>15*60000;
    message||=phase==='failed'?'Automated testing failed. The website is still on its previous release.':
      delayed?'The website has yet to confirm this release.':
      phase==='deploying'?'GitHub Actions passed. Waiting for the website to go live.':'Running website and CMS checks.';
    showDelivery(phase,entry,message);
    deliveryPoll=setTimeout(poll,delayed||phase==='failed'?30000:8000);
  }
  poll();
}

function finishDiskDelivery(brand,job) {
  const saved=readDelivery(brand);
  const entry=saved?.job===job.id?saved:{job:job.id,started:job.startedAt};
  if(job.state==='published') entry.completedAt=job.finishedAt??Date.now();
  else entry.failedAt=job.finishedAt??Date.now();
  storeDelivery(brand,entry);
  if(brand===selectedBrand) showDelivery(job.state==='published'?'published':'deploy-failed',entry,job.message);
}

const watched=new Set();
function watchPublication(brand,job,displayBrand=brand) {
  const saved=readDelivery(displayBrand);
  const entry=saved?.job===job.id?saved:{job:job.id,started:job.startedAt};
  if(saved?.job!==job.id) storeDelivery(displayBrand,entry);
  if(displayBrand===selectedBrand) showDelivery('deploying',entry,'Building and activating the website.');
  const watchKey=displayBrand+':'+job.id;
  if(watched.has(watchKey)) return;
  watched.add(watchKey);
  const url='/api/brands/'+brand;
  async function poll() {
    try {
      const result=await api(url+'/publication',{quiet:true});
      if(result?.state==='building'&&result.id===job.id) {setTimeout(poll,1500);return;}
      watched.delete(watchKey);
      if(result?.id===job.id) {
        const tracked=new Set([...(result.brands||[result.brand]),displayBrand]);
        for(const owner of tracked) if(owner&&readDelivery(owner)?.job===job.id) finishDiskDelivery(owner,result);
      }
      if(selectedBrand!==displayBrand||state?.mode!=='disk') return;
      const latest=await api('/api/brands/'+displayBrand+'/editor',{quiet:true});
      for(const owner of result?.brands||[result?.brand]) if(owner&&owner!==displayBrand&&result.state==='published') {
        const savedState=brandStates.get(owner);
        if(savedState) {
          savedState.published=structuredClone(savedState.draft.content);
          savedState.publishedHiddenVersions=[...savedState.draft.hiddenVersions];
          savedState.status.changed=false;
        }
        savedDrafts.delete(owner);
      }
      if(selectedBrand!==displayBrand||state?.mode!=='disk') return;
      state.published=latest.published;
      state.publishedHiddenVersions=latest.publishedHiddenVersions;
      const sameDraft=equal(latest.draft.content,state.draft.content)&&equal(latest.draft.hiddenVersions,state.draft.hiddenVersions);
      if(sameDraft) {
        if(queueVersions.get(displayBrand)===state.draft.version) queueVersions.set(displayBrand,latest.draft.version);
        state.draft.version=latest.draft.version;
      }
      const changed=!equal(state.draft.content,state.published)||!equal(state.draft.hiddenVersions,state.publishedHiddenVersions);
      status({...latest.status,changed});
      if(screen==='changes'&&!busy) await render();
      if(result?.id!==job.id) show('Publication status changed. Check the live site before retrying.',true);
      else if(result.state==='failed') show(result.message,true);
      else if(sameDraft) show('Published.');
      else show('Published. Reload to see the latest saved draft.');
    } catch {
      const receipt=readDelivery(displayBrand);
      if(selectedBrand===displayBrand&&state?.mode==='disk'&&receipt?.job===job.id&&!receipt.completedAt&&!receipt.failedAt) {
        showDelivery('deploying',entry,'Waiting for the CMS to confirm the build.');
        setTimeout(poll,5000);
      } else watched.delete(watchKey);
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
    editable=['super','seo','owner'].includes(staff.role);
    superUser=staff.role==='super';
    get('staff-name').textContent=staff.username;
    get('staff-name').hidden=false;
    get('staff-role').textContent={super:'Super',seo:'SEO',owner:'Owner',viewer:'Viewer · Read only'}[staff.role];
    get('staff-role').hidden=false;
    selectedBrand=staff.brands.includes('ceosuite')?'ceosuite':staff.brands[0];
    syncBrand();
    brandSelect.hidden=staff.brands.length===1;
    const single=get('single-brand');
    single.hidden=!brandSelect.hidden;
    single.textContent=brands[selectedBrand];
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
  login.elements.username.readOnly=password;
  login.elements.password.disabled=!password;
  get('login-back').hidden=!password;
  get('login-submit').textContent=password?'Sign in':'Continue';
  get('login-step').textContent=password?'Step 2 of 2':'Step 1 of 2';
  get('login-account').textContent=password?login.elements.username.value:'';
  (password?login.elements.password:login.elements.username).focus();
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
  if((dirty||hasListingForm(selectedBrand)||[...queues.values()].some(items=>items.size))&&
    !await ask({title:'Sign out without saving?',description:'Changes that are ready to save will be cleared.',accept:'Sign out'})) return;
  await api('/api/logout',{method:'POST'});
  queues.clear();
  queueVersions.clear();
  dirty=false;
  location.reload();
});
function syncBrand() {
  for(const input of brandSelect.querySelectorAll('input')) input.checked=input.value===selectedBrand;
}
brandSelect.onchange=task(async event=>{
  const next=event.target.value;
  syncBrand();
  if(next===selectedBrand||!await mayDiscard()) return;
  selectedBrand=next;
  syncBrand();
  if(screen==='version') screen='changes';
  historyPage=1;
  if(screen==='action') {
    operation=category='';
    selected='';locale='';
    resetListing(next);
  }
  await loadBrand();
});
function acceptSavedDraft(brand,draft) {
  queues.get(brand)?.clear();
  queueVersions.delete(brand);
  if(draft.changed) savedDrafts.set(brand,draft.version);
  else savedDrafts.delete(brand);
  if(brand===selectedBrand) applyDraft(draft);
  else {
    const saved=brandStates.get(brand);
    if(saved) {saved.draft=draft;saved.status.changed=draft.changed;}
  }
}

async function saveStagedDrafts() {
  try {
    for(const [brand,items] of queues) {
      if(!items.size) continue;
      const draft=await api('/api/brands/'+brand+'/draft/batch',{method:'PUT',json:{
        version:queueVersions.get(brand),changes:[...items.values()]
      }});
      acceptSavedDraft(brand,draft);
    }
  } finally {
    await render();
  }
  show('Draft saved.');
}

async function requestGitHubReview() {
  const review=await api(endpoint('/review'),{method:'POST',json:{version:state.draft.version}});
  status({...state.status,review});
  await render();
  show('GitHub review requested. The website updates after the approved merge passes its checks.');
}

// Save each authorized draft before starting a single publication.
async function publishAll() {
  if(!await ask({title:'Publish changes to the website?',description:'The staged changes shown here will be sent for deployment.',
    accept:'Publish To Website',cancel:'Keep editing'})) return;
  const current=selectedBrand;
  const targets=new Set([...savedDrafts.keys(),...allChanges().map(({brand})=>brand)]);
  const priceNotes=new Set();
  const started=Date.now();
  stopDelivery();
  showDelivery('saving',{started},'Saving your staged changes.');
  try {
    for(const owner of targets) {
      const items=queues.get(owner);
      const {draft,priceNote}=await api('/api/brands/'+owner+'/prepare-publish',{method:'POST',json:{
        version:items?.size?queueVersions.get(owner):savedDrafts.get(owner),changes:[...items?.values()||[]]
      }});
      acceptSavedDraft(owner,draft);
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
      const owners=job.brands||[job.brand];
      for(const owner of owners) storeDelivery(owner,{job:job.id,started});
      if(owners.includes(current)) {
        status({...state.status,publication:job});
        watchPublication(current,job);
      } else {
        storeDelivery(current,{job:job.id,started,sourceBrand:owners[0]});
        watchPublication(owners[0],job,current);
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
        const saved=brandStates.get(brand);
        if(saved&&brand!==current) {
          saved.draft=result.drafts[brand];
          saved.published=structuredClone(saved.draft.content);
          saved.publishedHiddenVersions=[...saved.draft.hiddenVersions];
          saved.status.changed=false;
        }
        const entry={commit:result.commit,revision,started,checksUrl:result.checksUrl};
        storeDelivery(brand,entry);
        if(brand===current) watchDelivery(brand,entry);
      }
      if(!result.liveRevisions[current]) {
        const entry={commit:result.commit,revision:state.liveRevision,started,checksUrl:result.checksUrl};
        storeDelivery(current,entry);
        watchDelivery(current,entry);
      }
      await render();
      show(priceNotes.size?[...priceNotes].join(' '):'Changes saved. The website updates after deployment.',Boolean(priceNotes.size));
    }
  } catch(error) {
    stopDelivery();
    if(error.location?.brand!==current) await render();
    throw error;
  }
}
window.addEventListener('beforeunload',event=>{if(dirty||(screen==='action'&&category==='offices'&&hasListingForm(selectedBrand))||[...queues.values()].some(items=>items.size)) event.preventDefault();});
openOnComputer(()=>{signInView().catch(error=>show(error.message,true));});

const policies={
  privacy:{title:'Privacy Statement',paragraphs:[
    'This Content Management System is for authorised staff managing CEO SUITE and Work Wise website content.',
    'The system processes your username, role, sign-in session and content changes. Draft history can include your account identifier and action timestamps. Passwords are checked against private password hashes.',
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
