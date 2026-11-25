const get=id=>document.getElementById(id);
const login=get('login'), editor=get('editor'), panel=get('content'), brandSelect=get('brand');
const categories={pages:'Pages',offices:'Office Buildings',markets:'Countries & Markets',media:'Media',contact:'Contact & Social'};
const brands={ceosuite:'CEO SUITE',workwise:'Work Wise'};
const officeNames={name:'Building name',market:'Market',city:'City',address:'Complete address',headline:'Showcase headline',
  description:'Description',info:'Building information or accessibility (one item per line)',hours:'Opening hours',phone:'Phone',
  email:'Email',lat:'Latitude',lon:'Longitude',archived:'Archive this office',redirect:'Redirect old URL to an active office'};
const contactNames={phone:'Main phone',email:'Email',address:'Address',whatsapp:'WhatsApp number (country code and digits)',facebook:'Facebook URL',
  linkedin:'LinkedIn URL',instagram:'Instagram URL'};
let csrf='', state, category='pages', selected='', locale='', busy=false, dirty=false, pollId;
const pending=new Map();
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
const uploadUrl=key=>endpoint('/media/'+key.split('/').at(-1));
function show(text,error=false) {
  const node=get('message');
  node.hidden=!text;
  node.classList.toggle('error',error);
  node.textContent=text||'';
}
function markDirty(value) {
  dirty=value;
  get('preview-link').hidden=true;
  get('publish').disabled=value||busy;
  get('preview').disabled=value||busy;
}
async function api(url, {method='GET',json,bytes}={}) {
  const headers={};
  if(method!=='GET') headers['X-CMS-CSRF']=csrf;
  if(json!==undefined) headers['Content-Type']='application/json';
  if(bytes) headers['Content-Type']='application/octet-stream';
  const response=await fetch(url,{method,headers,body:bytes||(json===undefined?undefined:JSON.stringify(json)),cache:'no-store'});
  const body=response.status===204?{}:await response.json();
  if(!response.ok) throw Error(body.error||'Request failed.');
  return body;
}
function task(fn) {
  return async event=>{
    event?.preventDefault();
    if(busy) return;
    show('');
    const button=event?.submitter||event?.currentTarget;
    if(button?.tagName==='BUTTON') button.disabled=true;
    busy=true;
    try {await fn(event);} catch(error) {show(error.message,true);}
    finally {
      busy=false;
      if(button?.tagName==='BUTTON') button.disabled=false;
      get('publish').disabled=dirty;
      get('preview').disabled=dirty;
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
function field(parent,name,label,value,{type='text',choices,required=false,readOnly=false}={}) {
  const wrapper=make('label',label,parent);
  const input=make(choices?'select':type==='textarea'?'textarea':'input',null,wrapper);
  input.name=name;
  input.required=required;
  if(choices) input.append(...choices.map(choice=>Array.isArray(choice)?option(...choice):option(choice)));
  else if(type!=='textarea') input.type=type;
  if(type==='number') input.step=['lat','lon'].includes(name)?'any':'1';
  if(type==='checkbox') input.checked=Boolean(value);
  else input.value=value??'';
  input.readOnly=readOnly;
  return input;
}
function selectRecord(items, defaultId) {
  if(!items.some(([id])=>id===selected)) selected=defaultId??items[0]?.[0]??'';
  const select=field(panel,'record','Record',selected,{choices:items});
  select.onchange=task(async()=>{
    if(dirty && !confirm('Discard unsaved changes on this form?')) {select.value=selected;return;}
    selected=select.value;
    await render();
  });
}
function beginForm() {
  const form=make('form',null,panel);
  form.oninput=()=>markDirty(true);
  return form;
}
function submit(form, callback) {
  make('button','Save draft',form);
  form.onsubmit=task(async ()=>{
    await callback();
    show('Draft saved for '+labelBrand()+'.');
    markDirty(false);
    await render();
  });
}
async function save(type,id,value) {
  state.draft=await api(endpoint('/draft'),{method:'PUT',json:{category:type,id,value,version:state.draft.version}});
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
  const input=field(parent,'upload','Replacement JPEG, PNG or WebP',null,{type:'file'});
  input.accept='image/jpeg,image/png,image/webp';
  action(parent,'Upload photo',async()=>{
    const bytes=input.files[0];
    if(!bytes) throw Error('Choose a photo to upload.');
    if(bytes.size>8*1024*1024) throw Error('Choose a photo up to 8 MiB.');
    const result=await api(endpoint('/media'),{method:'POST',bytes});
    input.value='';
    img.hidden=false;
    img.alt='Draft photo';
    img.src=uploadUrl(result.key);
    await afterUpload(result.key);
  });
  return img;
}
async function pages() {
  selectRecord(state.pages.map(id=>[id,selectionLabel('pages',id,id.replace(/\.html$/,'').replaceAll('-',' '))]),'index.html');
  const lang=field(panel,'locale','Language edition',locale,{choices:state.locales});
  if(!lang.value) lang.value=state.locales[0];
  locale=lang.value;
  lang.onchange=task(async()=>{
    if(dirty && !confirm('Discard unsaved changes on this form?')) {lang.value=locale;return;}
    locale=lang.value;
    await render();
  });
  action(panel,'Create a page from the office showcase',async()=>{
    category='offices';
    selected='new';
    pending.set('offices','new');
    await render();
  });
  const locales=record('pages',selected)||{};
  const changes=locales[locale]||{};
  const binding=key=>key.slice(0,key.lastIndexOf('-'));
  const missing=state.locales.filter(lang=>lang!==locale&&Object.keys(changes).some(key=>
    !Object.keys(locales[lang]||{}).some(existing=>binding(existing)===binding(key))));
  make('p',missing.length?'Other language editions still use their own existing site content: '+missing.join(', ')+'. Enter changes in each edition manually.':'Each language edition has its own editable site content. No content is generated from another language.',panel);
  const fields=await api(endpoint('/fields')+'?'+new URLSearchParams({page:selected,locale}));
  const form=beginForm();
  const groups=new Map();
  for(const [id,item] of Object.entries(fields)) {
    if(!groups.has(item.section)) {
      const section=make('details',null,form);
      make('summary',item.section,section);
      groups.set(item.section,section);
    }
    field(groups.get(item.section),id,item.label,changes[id]??item.value,{type:item.value.length>65?'textarea':'text'});
  }
  if(!Object.keys(fields).length) make('p','This page has no static editable text fields.',form);
  const first=form.querySelector('details');
  if(first) first.open=true;
  submit(form,async()=>{
    const patch=Object.fromEntries([...new FormData(form)].filter(([key,value])=>value!==fields[key].value));
    const next={...locales,[locale]:patch};
    if(!Object.keys(patch).length) delete next[locale];
    await save('pages',selected,Object.keys(next).length?next:null);
  });
}
function effective(type) {
  return Object.fromEntries([...new Set([...Object.keys(state[type]),...Object.keys(state.draft.content[type])])].map(id=>
    [id,{...state[type][id],...record(type,id)}]));
}
async function offices() {
  const all=effective('offices');
  selectRecord([...Object.entries(all).map(([id,row])=>[id,selectionLabel('offices',id,row.name+(row.archived?' · Archived':''))]),['new','Add office showcase']]);
  const current=all[selected]||{};
  const form=beginForm();
  const grid=make('div',null,form);
  grid.className='fields';
  const isNew=selected==='new';
  if(isNew) field(grid,'slug','Permanent URL slug','',{required:true});
  else make('p','Permanent URL slug: '+selected,grid);
  const markets=brandSelect.value==='workwise'?{hk:{name:'Hong Kong'}}:effective('markets');
  const officeFields=Object.entries(officeNames).filter(([key])=>brandSelect.value!=='workwise'||key!=='headline');
  for(const [key,name] of officeFields) {
    let choices;
    if(key==='market') choices=Object.entries(markets).filter(([id,row])=>!row.archived||id===current.market).map(([id,row])=>[id,row.name]);
    if(key==='redirect') choices=[['','Show the site 404 page'],...Object.entries(all).filter(([id,row])=>id!==selected&&!row.archived).map(([id,row])=>[id,row.name])];
    field(grid,key,name,current[key]??(key==='market'?Object.keys(markets)[0]:key==='city'&&brandSelect.value==='workwise'?'Hong Kong':''),
      {choices,type:['lat','lon'].includes(key)?'number':key==='archived'?'checkbox':['description','info'].includes(key)?'textarea':'text',
        required:['name','city','address'].includes(key),readOnly:key==='city'&&brandSelect.value==='workwise'});
  }
  const customShowcase=!Object.hasOwn(state.offices,selected);
  if(customShowcase) {
    field(grid,'amenities','Amenities, one per line',current.amenities,{type:'textarea'});
    field(grid,'services',brandSelect.value==='ceosuite'?'Available services, one per line (name | approved price)':
      'Office solutions, one per line (name | description)',current.services,{type:'textarea'});
  }
  make('p','Verify the building on the map and enter its latitude and longitude. Changing the name or address keeps the URL.',form);
  action(form,'Open the entered pin in Maps',async()=>{
    const lat=form.elements.lat.value,lon=form.elements.lon.value;
    if(!lat||!lon||!form.elements.lat.checkValidity()||!form.elements.lon.checkValidity()) throw Error('Enter valid latitude and longitude.');
    window.open(mapUrl(lat,lon),'_blank','noopener');
  });
  const languages=brandSelect.value==='workwise'?state.supportedLocales:state.locales.filter(lang=>
    markets[lang.split('-').at(-1)]&&!markets[lang.split('-').at(-1)].archived);
  const translations=structuredClone(current.translations||{});
  const translated=make('details',null,form);
  make('summary','Content for each language',translated);
  const translationStatus=make('p',null,translated);
  const language=field(translated,'translationLocale','Language edition',locale&&languages.includes(locale)?locale:languages[0],{choices:languages});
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
  language.onchange=renderLanguageContent;
  renderLanguageContent();
  let photo=current.photo;
  const original=current.originalPhoto?endpoint('/office-photo/'+selected):null;
  const preview=photoPanel(form,original,photo,async key=>{photo=key;markDirty(true);show('Photo uploaded. Save the draft to attach it.');});
  if(original) action(form,'Restore Default photo',async()=>{
    photo=null;
    preview.src=original;
    preview.alt='Original photo';
    markDirty(true);
  });
  submit(form,async()=>{
    const id=isNew?form.elements.slug.value.trim():selected;
    if(isNew&&Object.hasOwn(all,id)) throw Error('This office URL is already in use.');
    const values={};
    for(const [key] of officeFields) {
      const input=form.elements[key];
      if(key==='archived') {if(input.checked||current.archived) values[key]=input.checked;continue;}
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
    await save('offices',id,Object.keys(values).length?values:null);
    selected=id;
  });
}
async function markets() {
  const all=effective('markets');
  selectRecord([...Object.entries(all).map(([id,row])=>[id,selectionLabel('markets',id,row.name+(row.archived?' · Archived':''))]),['new','Add market']]);
  const current=all[selected]||{};
  const affected=Object.values(effective('offices')).filter(office=>office.market===selected&&!office.archived);
  if(affected.length) make('p','Active offices in this market: '+affected.map(office=>office.name).join(', ')+'. Reassign or archive them before publishing an archive.',panel);
  const form=beginForm();
  const grid=make('div',null,form);
  grid.className='fields';
  if(selected==='new') field(grid,'slug','Two-letter market slug','',{required:true});
  else make('p','Market slug: '+selected,grid);
  field(grid,'name','Market name',current.name,{required:true});
  field(grid,'order','Display order',current.order??Object.keys(all).length,{type:'number',required:true});
  field(grid,'currency','Currency code',current.currency,{required:true});
  field(grid,'defaultLanguage','Default language code',current.defaultLanguage||'en',{required:true});
  field(grid,'archived','Archive this market',current.archived,{type:'checkbox'});
  field(grid,'redirect','Redirect old market homepage',[current.redirect].filter(Boolean)[0]||'',{choices:[['','Show the site 404 page'],
    ...Object.entries(all).filter(([id,row])=>id!==selected&&!row.archived).map(([id,row])=>[id,row.name])]});
  field(form,'languages','Supported language codes in display order, e.g. en, zh, fr',(current.languages||['en']).join(', '),{required:true});
  submit(form,async()=>{
    const id=selected==='new'?form.elements.slug.value.trim().toLowerCase():selected;
    if(selected==='new'&&Object.hasOwn(all,id)) throw Error('This market slug is already in use.');
    const values=Object.fromEntries(['name','currency','defaultLanguage','redirect'].map(key=>[key,form.elements[key].value.trim()]));
    values.defaultLanguage=values.defaultLanguage.toLowerCase();
    Object.assign(values,{order:Number(form.elements.order.value),archived:form.elements.archived.checked,
      languages:form.elements.languages.value.toLowerCase().split(',').map(value=>value.trim()).filter(Boolean)});
    if(!values.redirect) delete values.redirect;
    const base=state.markets[id]||{};
    for(const key of Object.keys(values)) {
      if(JSON.stringify(values[key])===JSON.stringify(base[key])||key==='archived'&&!values[key]) delete values[key];
    }
    await save('markets',id,Object.keys(values).length?values:null);
    selected=id;
    updateLocales();
  });
}
async function media() {
  const slots=Object.keys(state.media);
  if(!slots.length) {make('p','Add office photos in Office Buildings.',panel);return;}
  selectRecord(slots.map(id=>[id,selectionLabel('media',id,'Centennial Tower globe exterior')]));
  make('p','This slot updates the primary exterior and the matching gallery photo in the Singapore globe.',panel);
  const form=beginForm();
  let picked=record('media',selected);
  const original=endpoint('/original-media/'+selected);
  const img=photoPanel(form,original,picked,async key=>{picked=key;markDirty(true);show('Photo uploaded. Save the draft to attach it.');});
  action(form,'Restore Default',async ()=>{
    picked=null;
    img.src=original;
    img.alt='Original photo';
    markDirty(true);
    show('Original selected. Save the draft to restore it.');
  });
  submit(form,()=>save('media',selected,picked||null));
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
  submit(form,async()=>{
    const values=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]).filter(([key,value])=>value!==(baseline[key]||'')));
    await save('contact',selected,Object.keys(values).length?values:null);
  });
}

async function render() {
  markDirty(false);
  panel.replaceChildren();
  make('h2',categories[category],panel);
  await ({pages,offices,markets,media,contact})[category]();
  for(const button of get('categories').querySelectorAll('button')) button.setAttribute('aria-current',String(button.dataset.category===category));
}
function updateLocales() {
  state.locales=[...new Set([...state.baselineLocales,...Object.entries(effective('markets')).filter(([,market])=>!market.archived)
    .flatMap(([id,market])=>market.languages.map(lang=>lang+'-'+id))])];
}
function status(info) {
  get('deployment').textContent=(info.revision?'Revision '+info.revision+' · ':'')+info.message;
  get('retry').hidden=!info.revision||info.state==='live'||info.brand&&info.brand!==brandSelect.value;
}
async function refreshStatus() {
  if(editor.hidden||busy) return;
  try {status(await api(endpoint('/status')));} catch {}
}
async function refreshHistory() {
  const list=get('history');
  const rows=await api(endpoint('/revisions'));
  list.replaceChildren();
  if(!rows.length) make('p','No revisions published for this brand.',list);
  for(const row of rows) {
    const item=make('article',null,list);
    make('span','Revision '+row.id+' · '+new Date(row.created_at).toLocaleString()+' · '+row.actor,item);
    action(item,'Restore',async()=>{
      if(dirty) throw Error('Save or discard unsaved field edits first.');
      if(!confirm('Restore revision '+row.id+' and request a preview deploy? This replaces the current saved draft.')) return;
      await publish(String(row.id));
    });
  }
}
async function loadBrand() {
  state=await api(endpoint('/editor'));
  state.baselineLocales=state.supportedLocales;
  updateLocales();
  const nav=get('categories');
  nav.replaceChildren();
  for(const [key,name] of Object.entries(categories)) {
    if(key==='markets'&&brandSelect.value==='workwise') continue;
    const button=action(nav,name,async()=>{
      if(dirty && !confirm('Discard unsaved changes on this form?')) return;
      category=key;
      selected=pending.get(key)||'';
      pending.delete(key);
      await render();
    });
    button.dataset.category=key;
  }
  status(state.status);
  await render();
  await refreshHistory();
}
async function publish(restoreId) {
  if(dirty) throw Error('Save the form before publishing.');
  const body=await api(endpoint('/publish'),{method:'POST',json:{version:state.draft.version,restoreId}});
  await loadBrand();
  status(body.status);
  show('Revision '+body.revision+' saved. '+body.status.message);
}
async function signInView() {
  const session=await api('/api/session');
  csrf=session.csrf;
  if(!session.signedIn) {login.hidden=false;return;}
  try {
    const staff=await api('/api/me');
    if(!staff.brands.length) throw Error('No brands assigned. Ask your administrator for access.');
    brandSelect.replaceChildren(...staff.brands.map(brand=>option(brand,brands[brand])));
    brandSelect.dataset.last=brandSelect.value;
    login.hidden=true;
    editor.hidden=false;
    get('logout').hidden=false;
    await loadBrand();
    clearInterval(pollId);
    pollId=setInterval(refreshStatus,12000);
  } catch(error) {
    login.hidden=false;
    show(error.message,true);
  }
}
login.onsubmit=task(async()=>{
  const body=await api('/api/login',{method:'POST',json:Object.fromEntries(new FormData(login))});
  csrf=body.csrf;
  login.reset();
  await signInView();
});
get('logout').onclick=task(async()=>{
  await api('/api/logout',{method:'POST'});
  location.reload();
});
brandSelect.onchange=task(async()=>{
  if(dirty && !confirm('Discard unsaved changes on this form?')) {brandSelect.value=brandSelect.dataset.last;return;}
  brandSelect.dataset.last=brandSelect.value;
  category='pages';
  selected='';locale='';
  await loadBrand();
});
get('preview').onclick=task(async()=>{
  if(dirty) throw Error('Save the form before previewing.');
  const page=category==='offices'&&selected!=='new'?state.officeRoutes?.[selected]||'location/'+selected+'.html':category==='pages'?selected:'index.html';
  show('Generating the saved draft preview…');
  const result=await api(endpoint('/preview'),{method:'POST',json:{page,locale}});
  const link=get('preview-link');
  link.href=result.url;
  link.hidden=false;
  show('Draft preview ready for '+labelBrand()+'.');
});
get('publish').onclick=task(async()=>{
  if(confirm('Publish the saved '+labelBrand()+' draft and request a preview deploy?')) await publish();
});
get('retry').onclick=task(async()=>status(await api(endpoint('/retry'),{method:'POST'})));
window.addEventListener('beforeunload',event=>{if(dirty) event.preventDefault();});
signInView().catch(error=>show(error.message,true));
