// Building listings. Every change (add a country, state or building, edit or
// delete a building) is one short path ending in a preview, then joins the
// staged changes. Nothing reaches the website until Publish To Website.
import {fillOfficeEditions} from './office-translations.js';

const MAX_EXTERIOR=8, MAX_INTERIOR=12, EXTRA_CURRENCIES=['USD','EUR','GBP','AUD'];
const TASKS={
  'add-country':['Add a country','A new country with its first building.'],
  'add-state':['Add a state','A new state or city in a country already on the website, with its first building.'],
  'add-building':['Add a building','Another building in a state already on the website.'],
  edit:['Edit a building','Change any detail of a building on one page.'],
  delete:['Delete a building','Take a building off the website.'],
};
let world=null, views=new Map(), pendingOpen=null;

const lines=text=>String(text||'').split('\n').map(line=>line.trim()).filter(Boolean);
const pairs=text=>lines(text).map(line=>{const [name,...rest]=line.split('|');return {name:name.trim(),detail:rest.join('|').trim()};});
const priceText=(currency,amount)=>currency+' '+new Intl.NumberFormat('en',{maximumFractionDigits:amount<100?2:0}).format(amount);
const mapEmbed=(lat,lon)=>'https://maps.google.com/maps?q='+lat+','+lon+'&z=16&output=embed';
const languageName=new Intl.DisplayNames(['en'],{type:'language'});
const fold=text=>String(text).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();

export function openListingAt(location) {pendingOpen=location;}

// Describes one staged change in a few words for the Changes list.
export function summarize(change) {
  if(change.summary) return change.summary;
  const name=change.value?.name||change.id;
  if(change.category==='offices') return {label:name,action:change.value?.archived?'deleted':'edited',kind:'Building'};
  if(change.category==='markets') return {label:name,action:'edited',kind:'Country'};
  if(change.category==='pages') return {label:change.id.replace(/\.html$/,'').replace(/[-/]/g,' '),action:'edited',kind:'Page text'};
  if(change.category==='media') return {label:'Website photo',action:'replaced',kind:'Photo'};
  return {label:'Contact details',action:'edited',kind:'Contact'};
}

export async function mountListingFlow(ctx) {
  const {make,panel,show,ask,api,endpoint,uploadPhoto,uploadUrl,queueChange,task}=ctx;
  const state=ctx.state(), brand=ctx.brand(), wise=brand==='workwise', editable=ctx.editable();
  const offices=ctx.effective('offices');
  const markets=wise?{hk:{name:'Hong Kong',currency:'HKD',languages:[]}}:ctx.effective('markets');
  if(!views.has(brand)) views.set(brand,{tab:'make',screen:'home'});
  let view=views.get(brand);
  const set=next=>{view=next;views.set(brand,view);};
  const go=(screen,changes={})=>{Object.assign(view,changes,{screen});ctx.rerender();};

  const el=(tag,parent,text,cls)=>{const node=make(tag,text,parent);if(cls)node.className=cls;return node;};
  const button=(parent,text,fn,cls='lf-button')=>{
    const node=el('button',parent,text,cls);node.type='button';
    node.addEventListener('click',task(async()=>{await fn();}));
    return node;
  };
  const activeMarkets=()=>Object.entries(markets).filter(([,market])=>!market.archived);
  // Edit also lists states whose only buildings were deleted, so they can be brought back.
  const statesOn=(code,withDeleted=false)=>[...new Set(Object.values(offices).filter(row=>row.market===code&&(withDeleted||!row.archived)).map(row=>row.city))].sort((a,b)=>a.localeCompare(b));
  const buildingsIn=(code,city)=>Object.entries(offices).filter(([,row])=>row.market===code&&row.city===city).sort((a,b)=>a[1].name.localeCompare(b[1].name));
  const countryName=code=>view.pick?.country?.code===code?view.pick.country.name:markets[code]?.name||code.toUpperCase();
  const isBaseline=id=>Object.hasOwn(state.offices,id);

  // A rejected publish reopens the building on the field the server named.
  if(pendingOpen) {
    const at=pendingOpen;pendingOpen=null;
    if(offices[at.id]) {startEdit(at.id,false);if(at.edition) {view.data.reviewLocale=at.edition;view.reviewOpen=true;}}
  }
  if(['world-country','state'].includes(view.screen)||view.pick?.country?.isNew) await loadWorld();

  const root=el('div',panel,'','lf');
  if(view.screen==='home') home(root);
  else {
    trail(root);
    const body=el('section',root,'','lf-body');
    ({'world-country':worldCountry,country:pickCountry,state:pickState,building:pickBuilding,form,preview,delete:confirmDelete})[view.screen]?.(body);
  }

  // ---------- Home: make a change / staged changes ----------
  function home(parent) {
    const count=ctx.allChanges().length;
    const tabs=el('div',parent,'','lf-tabs');tabs.setAttribute('role','tablist');
    for(const [key,label] of [['make','Make a change'],['changes','Staged changes'+(count?' ('+count+')':'')]]) {
      const tab=button(tabs,label,()=>go('home',{tab:key}),'lf-tab');
      tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(view.tab===key));
    }
    const body=el('section',parent,'','lf-body');body.setAttribute('role','tabpanel');
    if(view.tab==='changes') return changes(body);
    el('h3',body,'What do you want to change?','lf-title');
    el('p',body,'Each change gets a preview, then waits in Staged changes until you publish everything together.','lf-lead');
    const grid=el('div',body,'','lf-choices');
    for(const [key,[label,detail]] of Object.entries(TASKS)) {
      if(wise&&['add-country','add-state'].includes(key)) continue;
      const card=button(grid,'',()=>start(key),'lf-choice');
      el('strong',card,label);el('span',card,wise&&key==='add-building'?'A new Work Wise building in Hong Kong.':detail);
      card.disabled=!editable&&key!=='edit';
    }
  }
  function start(key) {
    set({tab:'make',screen:'home',task:key,pick:{}});
    if(wise) {
      view.pick.country={code:'hk',name:'Hong Kong'};view.pick.state={name:'Hong Kong'};
      return key==='add-building'?openForm():go('building');
    }
    go(key==='add-country'?'world-country':'country');
  }

  function changes(parent) {
    const rows=ctx.allChanges();
    el('h3',parent,rows.length?'Staged changes':'No staged changes','lf-title');
    el('p',parent,rows.length?'These go to the website together when you select Publish To Website.':'Changes you stage appear here until you publish them.','lf-lead');
    if(rows.length) {
      const list=el('ul',parent,'','lf-changes');
      for(const {brand:owner,change} of rows) {
        const info=summarize(change);
        const item=el('li',list,'','lf-change');
        el('span',item,info.action,'lf-badge '+info.action);
        const text=el('span',item,'','lf-change-text');
        el('strong',text,info.label);el('small',text,info.kind+' · '+(owner==='workwise'?'Work Wise':'CEO SUITE'));
        if(owner===brand&&change.category==='offices'&&!change.value?.archived&&offices[change.id]&&editable) button(item,'Edit',()=>startEdit(change.id),'lf-link');
        if(editable) button(item,'Discard',async()=>{
          if(!await ask({title:'Discard this change?',description:info.label+' '+info.action+'. This cannot be undone.',accept:'Discard',cancel:'Keep it'})) return;
          ctx.discard(owner,change);
          ctx.rerender();
        },'lf-link danger');
      }
    }
    sitePreview(parent);
  }
  // Every staged change of this brand applied to a private copy of the website.
  function sitePreview(parent) {
    const box=el('section',parent,'','lf-site');
    el('h4',box,'Website with staged changes','lf-subtitle');
    const pages=[['index.html','Home page']];
    for(const {brand:owner,change} of ctx.allChanges()) if(owner===brand&&change.category==='offices'&&!change.value?.archived)
      pages.push([state.officeRoutes?.[change.id]||'location/'+change.id+'.html',summarize(change).label]);
    const tools=el('div',box,'','lf-tools');
    const page=field(tools,'Page',view.previewPage&&pages.some(([id])=>id===view.previewPage)?view.previewPage:pages[0][0],value=>{view.previewPage=value;task(load)();},{choices:pages,always:true});
    const frame=el('iframe',box,'','lf-site-frame');frame.title='Website preview with staged changes';
    const status=el('p',box,'','lf-note');status.setAttribute('aria-live','polite');
    button(tools,'Refresh',()=>load(),'lf-button quiet');
    async function load() {
      status.textContent='Building the preview…';
      const result=await ctx.preview(page.value);
      frame.src=result.url;status.textContent='Private preview. It expires after ten minutes.';
    }
    load().catch(error=>{status.textContent=error.message;});
  }

  // ---------- Breadcrumb trail ----------
  function trail(parent) {
    const nav=el('nav',parent,'','lf-trail');nav.setAttribute('aria-label','Change progress');
    const crumbs=[['Home',()=>leave()],[TASKS[view.task][0],null]];
    const {country,state:place}=view.pick||{};
    if(country&&!wise) crumbs.push([country.name,()=>go(country.isNew?'world-country':'country')]);
    if(place&&!wise) crumbs.push([place.name,()=>go('state')]);
    if(view.id&&['form','preview','delete'].includes(view.screen)) crumbs.push([offices[view.id]?.name||'Building',()=>go(view.task==='delete'?'delete':'form')]);
    else if(view.screen==='form'||view.screen==='preview') crumbs.push(['New building',view.screen==='preview'?()=>go('form'):null]);
    if(view.screen==='preview') crumbs.push(['Preview',null]);
    crumbs.forEach(([label,fn],i)=>{
      if(i) el('span',nav,'›','lf-sep');
      if(fn&&i<crumbs.length-1) button(nav,label,fn,'lf-crumb');
      else el('span',nav,label,'lf-crumb current');
    });
  }
  async function leave() {
    if(view.data&&!await ask({title:'Leave this change?',description:'What you entered here is discarded. Staged changes stay.',accept:'Leave',cancel:'Keep editing'})) return;
    set({tab:'make',screen:'home'});ctx.rerender();
  }
  function heading(parent,title,text) {
    el('h3',parent,title,'lf-title');
    if(text) el('p',parent,text,'lf-lead');
  }

  // ---------- Selection screens ----------
  function searchList(parent,placeholder,items,choose,{empty='Nothing matches that search.',other}={}) {
    const label=el('label',parent,'','lf-search');
    const search=el('input',label);search.type='search';search.placeholder=placeholder;search.setAttribute('aria-label',placeholder);
    const list=el('div',parent,'','lf-list');
    function paint() {
      list.replaceChildren();
      const term=fold(search.value.trim());
      const shown=items.filter(item=>!term||fold(item.label).includes(term));
      for(const item of shown.slice(0,80)) {
        const row=button(list,'',()=>choose(item),'lf-option');
        if(item.icon) el('span',row,item.icon,'lf-flag');
        el('strong',row,item.label);if(item.detail) el('small',row,item.detail);
      }
      if(!shown.length) el('p',list,empty,'lf-note');
      if(shown.length>80) el('p',list,'Showing 80 of '+shown.length+'. Type to narrow the list.','lf-note');
      if(other&&term&&!shown.some(item=>fold(item.label)===term)) button(list,'Use “'+search.value.trim()+'”',()=>other(search.value.trim()),'lf-option add');
    }
    search.oninput=paint;paint();
    requestAnimationFrame(()=>search.focus({preventScroll:true}));
  }
  function worldCountry(parent) {
    heading(parent,'Which country?','Countries already on the website are left out.');
    const taken=new Set(activeMarkets().map(([code])=>code.toUpperCase()));
    const items=Object.entries(world.countries).filter(([code])=>!taken.has(code)).map(([code,row])=>({code,label:row.name,detail:row.currency,row}));
    searchList(parent,'Search countries',items,item=>{
      view.pick={country:{code:item.code.toLowerCase(),name:item.row.name,isNew:true,currency:item.row.currency,
        languages:[...item.row.languages],defaultLanguage:item.row.languages[0]}};
      go('state');
    });
  }
  function pickCountry(parent) {
    heading(parent,'Which country?');
    const items=activeMarkets().map(([code,market])=>({code,label:market.name,
      detail:statesOn(code).length+(statesOn(code).length===1?' state':' states')}));
    searchList(parent,'Search countries',items.sort((a,b)=>a.label.localeCompare(b.label)),item=>{
      view.pick={country:{code:item.code,name:item.label}};
      go('state');
    });
  }
  function pickState(parent) {
    const {country}=view.pick;
    const existing=statesOn(country.code,view.task==='edit');
    if(['add-country','add-state'].includes(view.task)) {
      heading(parent,'Which state in '+country.name+'?',view.task==='add-state'?'States already on the website are left out.':'');
      const known=world?.countries[country.code.toUpperCase()]?.states||[];
      const items=known.filter(name=>!existing.includes(name)).map(name=>({label:name}));
      searchList(parent,'Search states',items,item=>pickPlace(item.label),{other:name=>pickPlace(name),empty:'No state matches. Use the typed name instead.'});
      return;
    }
    heading(parent,'Which state in '+country.name+'?');
    const items=existing.map(name=>({label:name,detail:buildingsIn(country.code,name).filter(([,row])=>!row.archived).length+' buildings'}));
    searchList(parent,'Search states',items,item=>pickPlace(item.label));
  }
  function pickPlace(name) {
    view.pick.state={name,isNew:['add-country','add-state'].includes(view.task)};
    if(['edit','delete'].includes(view.task)) return go('building');
    openForm();
  }
  function pickBuilding(parent) {
    const {country,state:place}=view.pick;
    heading(parent,view.task==='delete'?'Which building do you want to delete?':'Which building do you want to edit?');
    const rows=buildingsIn(country.code,place.name).filter(([,row])=>view.task==='edit'||!row.archived);
    const items=rows.map(([id,row])=>({id,label:row.name,detail:row.archived?'Deleted · select to bring back':row.address}));
    searchList(parent,'Search buildings',items,item=>{
      if(offices[item.id].archived) return restore(item.id);
      if(view.task==='delete') {view.id=item.id;return go('delete');}
      startEdit(item.id);
    });
  }
  async function restore(id) {
    const row=offices[id];
    if(!await ask({title:'Bring '+row.name+' back?',description:'It is staged and returns to the website when you publish.',accept:'Bring back'})) return;
    const {redirect,...rest}=ctx.record('offices',id)||{};
    queueChange({category:'offices',id,value:{...rest,archived:false},summary:{label:row.name,action:'restored',kind:'Building'}});
    finish(row.name+' is staged to come back.');
  }

  // ---------- One-page building form ----------
  function blank() {
    return {name:'',address:'',headline:'',description:'',info:'',lat:'',lon:'',hours:'',phone:'',email:'',
      exterior:[],interior:[],services:[],amenities:[],currency:'',priceMode:'auto',translations:{},locales:null};
  }
  function openForm() {
    view.id=null;view.baseline=false;view.data=blank();
    view.data.currency=view.pick.country.currency||markets[view.pick.country.code]?.currency||'';
    go('form');
  }
  function startEdit(id,render=true) {
    const row=offices[id];
    const services=pairs(row.services);
    set({tab:'make',task:'edit',screen:'form',id,baseline:isBaseline(id),
      pick:{country:{code:row.market,name:markets[row.market]?.name||row.market},state:{name:row.city}},
      data:{...blank(),...Object.fromEntries(['name','address','headline','description','info','hours','phone','email'].map(key=>[key,row[key]??''])),
        lat:row.lat??'',lon:row.lon??'',exterior:[...(row.exterior||(row.photo?[row.photo]:[]))],interior:[...(row.interior||[])],
        services:services.map((service,i)=>({name:service.name,detail:service.detail,amount:row.pricing?.amounts?.[i]??''})),
        amenities:lines(row.amenities),currency:row.pricing?.currency||markets[row.market]?.currency||'',priceMode:row.pricing?.mode||'auto',
        translations:structuredClone(row.translations||{}),locales:row.translations?Object.keys(row.translations):null,
        original:isBaseline(id)&&row.originalPhoto?endpoint('/office-photo/'+id):null}});
    if(render) ctx.rerender();
  }
  function form(parent) {
    const d=view.data, {country,state:place}=view.pick, adding=!view.id;
    heading(parent,adding?'New building in '+place.name:'Edit '+(offices[view.id]?.name||'building'),
      adding?'Everything about the building is on this page.':'Change anything on this page, then preview.');
    if(country.isNew) countrySettings(parent);
    section(parent,'Location',box=>{
      const grid=el('div',box,'','lf-fields');
      const fixed=el('p',grid,'','lf-fixed wide');fixed.textContent=(wise?'':country.name+' · ')+place.name;
      const address=field(grid,'Full address',d.address,value=>d.address=value,{wide:true,key:'address'});
      const pin=el('div',box,'','lf-pin');
      const status=el('p',pin,'','lf-note');status.setAttribute('aria-live','polite');
      const matches=el('div',pin,'','lf-matches');
      const frame=el('div',pin,'','lf-map');
      const adjust=el('details',pin);el('summary',adjust,'Adjust the pin by hand');
      const coords=el('div',adjust,'','lf-fields');
      const lat=field(coords,'Latitude',d.lat,value=>{d.lat=value===''?'':Number(value);paint();},{type:'number',key:'lat'});
      const lon=field(coords,'Longitude',d.lon,value=>{d.lon=value===''?'':Number(value);paint();},{type:'number',key:'lon'});
      lat.step=lon.step='any';
      function paint() {
        frame.replaceChildren();
        if(d.lat===''||d.lon==='') {status.textContent=d.address?'The pin appears once the address is found.':'Type the address. The pin is placed automatically.';return;}
        const map=el('iframe',frame);map.src=mapEmbed(d.lat,d.lon);map.title='Map pin for '+(d.name||'the building');map.loading='lazy';
        status.textContent='Pin placed. Check it sits on the building.';
      }
      let lookup=0;
      async function locate() {
        const query=d.address.trim();
        if(query.length<3) return;
        const id=++lookup;
        status.textContent='Finding the address on the map…';matches.replaceChildren();
        try {
          const result=await api(endpoint('/map-matches'),{method:'POST',json:{address:query.toLowerCase().includes(place.name.toLowerCase())?query:query+', '+place.name,market:country.code},quiet:true});
          if(id!==lookup) return;
          if(!result.matches.length) {status.textContent='That address was not found. Add the street or building name, or adjust the pin by hand.';return;}
          const choose=spot=>{d.lat=spot.lat;d.lon=spot.lon;lat.value=spot.lat;lon.value=spot.lon;paint();};
          choose(result.matches[0]);
          if(result.matches.length>1) {
            el('span',matches,'Not this one?','lf-note');
            for(const spot of result.matches.slice(1,4)) button(matches,spot.label,()=>{choose(spot);matches.replaceChildren();},'lf-link');
          }
        } catch(error) {if(id===lookup) status.textContent=error.message;}
      }
      if(editable) {
        let timer;
        address.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>locate(),1200);});
        address.addEventListener('change',()=>{clearTimeout(timer);locate();});
      }
      paint();
      if(editable&&d.address&&d.lat==='') locate();
    });
    section(parent,'Building',box=>{
      const grid=el('div',box,'','lf-fields');
      field(grid,'Building name',d.name,value=>d.name=value,{key:'name'});
      if(!wise) field(grid,'Short headline',d.headline,value=>d.headline=value,{key:'headline',placeholder:'e.g. Grade A offices in the CBD'});
      field(grid,'Description',d.description,value=>d.description=value,{type:'textarea',wide:true,key:'description'});
      field(grid,'Building details, one per line',d.info,value=>d.info=value,{type:'textarea',wide:true,key:'info',placeholder:'Floors, access, parking…'});
    });
    section(parent,'Photos',box=>{
      gallery(box,'Exterior','exterior',MAX_EXTERIOR,'Shown on the globe, cards and menus. The first is the main photo.');
      gallery(box,'Interior','interior',MAX_INTERIOR,'Shown on the building’s own page.');
    });
    if(!view.baseline) section(parent,wise?'Services':'Services and prices',box=>services(box));
    else section(parent,'Services and prices',box=>el('p',box,'This building’s services are part of its page design. Change them in Website pages.','lf-note'));
    section(parent,'Contact',box=>{
      const grid=el('div',box,'','lf-fields');
      field(grid,'Phone',d.phone,value=>d.phone=value,{type:'tel',key:'phone',placeholder:'+65 6123 4567'});
      field(grid,'Email',d.email,value=>d.email=value,{type:'email',key:'email'});
      field(grid,'Opening hours',d.hours,value=>d.hours=value,{key:'hours',placeholder:'Mon–Fri 9:00–18:00'});
    });
    section(parent,'Languages',box=>languages(box));
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Cancel',()=>leave(),'lf-button quiet');
    button(actions,'Preview change',()=>{
      const problem=check();
      if(problem) throw Object.assign(Error(problem.message),{input:parent.querySelector('[data-field="'+problem.key+'"]')});
      go('preview');
    });
  }
  function section(parent,title,fill) {
    const box=el('section',parent,'','lf-section');
    el('h4',box,title);
    fill(box);
  }
  function countrySettings(parent) {
    const country=view.pick.country;
    section(parent,'New country settings',box=>{
      const grid=el('div',box,'','lf-fields');
      field(grid,'Currency',country.currency,value=>country.currency=value.toUpperCase().slice(0,3),{key:'currency',maxLength:3});
      const langs=el('div',box,'','lf-chips');
      el('span',langs,'Languages of the '+country.name+' website','field-label');
      const known=[...new Set([...country.languages,'en','zh','ms','id','th','vi','ko','ja','fil','fr','de','es','ar','hi'])];
      for(const lang of known) chip(langs,languageName.of(lang)||lang,country.languages.includes(lang),on=>{
        country.languages=on?[...new Set([...country.languages,lang])]:country.languages.filter(value=>value!==lang);
        if(!country.languages.includes(country.defaultLanguage)) country.defaultLanguage=country.languages[0]||'';
        view.data.locales=null;
      });
      el('p',box,'Filled in from the country’s official languages and currency.','lf-note');
    });
  }
  function gallery(parent,title,key,max,hint) {
    const d=view.data, box=el('div',parent,'','lf-gallery');
    el('h5',box,title);el('p',box,hint,'lf-note');
    const grid=el('div',box,'','lf-photos');grid.dataset.field=key;grid.tabIndex=-1;
    if(key==='exterior'&&!d.exterior.length&&d.original) {
      const figure=el('figure',grid,'','lf-photo');const img=el('img',figure);img.src=d.original;img.alt='Current photo';
      el('figcaption',figure,'Current photo');
    }
    d[key].forEach((photo,i)=>{
      const figure=el('figure',grid,'','lf-photo');
      const img=el('img',figure);img.src=uploadUrl(photo);img.alt=title+' photo '+(i+1);
      if(key==='exterior'&&i===0) el('figcaption',figure,'Main photo');
      if(!editable) return;
      const tools=el('div',figure,'','lf-photo-tools');
      if(i>0) button(tools,key==='exterior'?'Make main':'Move first',()=>{d[key].splice(i,1);d[key].unshift(photo);ctx.rerender();},'lf-link');
      button(tools,'Remove',()=>{d[key].splice(i,1);ctx.rerender();},'lf-link');
    });
    if(!editable||d[key].length>=max) return;
    const label=el('label',grid,'','lf-upload');
    el('span',label,'+ Add '+title.toLowerCase()+' photos');
    const file=el('input',label);file.type='file';file.multiple=true;file.accept='image/jpeg,image/png,image/webp';
    file.addEventListener('change',task(async()=>{
      const chosen=[...file.files].slice(0,max-d[key].length);
      for(const [i,photo] of chosen.entries()) {
        show('Uploading photo '+(i+1)+' of '+chosen.length+'…');
        d[key].push(await uploadPhoto(photo));
      }
      show('');
      ctx.rerender();
    }));
  }
  function services(box) {
    const d=view.data;
    if(!wise) {
      const currencies=[...new Set([...Object.values(markets).map(market=>market.currency),view.pick.country.currency,...EXTRA_CURRENCIES].filter(Boolean))].sort();
      d.currency||=currencies[0];
      const tools=el('div',box,'','lf-fields');
      field(tools,'Prices are in',d.currency,value=>{d.currency=value;ctx.rerender();},{choices:currencies,key:'pricing'});
    }
    const holder=el('div',box,'','lf-rows');
    d.services.forEach((item,i)=>{
      const row=el('div',holder,'','lf-row');
      field(row,'Service',item.name,value=>item.name=value,{key:'service-'+i});
      if(wise) field(row,'Description',item.detail,value=>item.detail=value,{key:'detail-'+i});
      else {const amount=field(row,'Price ('+d.currency+')',item.amount,value=>item.amount=value===''?'':Number(value),{type:'number',key:'amount-'+i});amount.min='0';amount.step='any';}
      if(editable) button(row,'Remove',()=>{d.services.splice(i,1);ctx.rerender();},'lf-link');
    });
    if(editable) button(box,'+ Add service',()=>{d.services.push({name:'',detail:'',amount:''});ctx.rerender();},'lf-button quiet');
    if(!wise&&d.services.length) {
      const modes=el('div',box,'','lf-modes');
      radio(modes,'price-mode','Convert for each country','Other language editions show this price in their own currency, updated every time you publish.',d.priceMode==='auto',()=>d.priceMode='auto');
      radio(modes,'price-mode','Type each country’s price','Enter the price for each language under Languages.',d.priceMode==='manual',()=>d.priceMode='manual');
    }
    const facilities=el('div',box,'','lf-gallery');
    field(facilities,'Facilities, one per line',d.amenities.join('\n'),value=>d.amenities=lines(value),{type:'textarea',key:'amenities',placeholder:'Lounge\nPantry\nMeeting rooms'});
  }

  // ---------- Languages and translation ----------
  function editions() {
    if(wise) return state.supportedLocales.map(locale=>({locale,country:'Hong Kong',label:wiseLabel(locale)}));
    const all=activeMarkets();
    const country=view.pick?.country;
    if(country?.isNew) all.push([country.code,country]);
    return all.flatMap(([code,market])=>market.languages.map(lang=>({locale:lang+'-'+code,country:market.name,
      label:lang==='zh'&&['hk','mo','tw'].includes(code)?'Chinese (Traditional)':lang==='zh'?'Chinese (Simplified)':languageName.of(lang)||lang})));
  }
  function wiseLabel(locale) {
    const [lang,region]=locale.split('-');
    if(lang==='zh') return region==='hans'?'Chinese (Simplified)':'Chinese (Traditional)';
    return languageName.of(lang)||locale;
  }
  function localeLabel(locale) {
    const edition=editions().find(row=>row.locale===locale);
    return edition?edition.label+(wise?'':' ('+edition.country+')'):locale;
  }
  function languages(box) {
    const d=view.data, all=editions(), code=view.pick.country.code;
    d.locales??=all.filter(edition=>wise||edition.locale.endsWith('-'+code)).map(edition=>edition.locale);
    el('p',box,'The building shows on every country website. Ticked languages get its text; the rest show English.','lf-note');
    const tools=el('div',box,'','lf-tools');
    const selectAll=chip(tools,'Select all',d.locales.length===all.length,on=>{d.locales=on?all.map(edition=>edition.locale):[];ctx.rerender();});
    selectAll.closest('label').classList.add('strong');
    if(editable) button(tools,'Auto translate everything',()=>translateAll(),'lf-button');
    const groups=new Map();
    for(const edition of all) groups.set(edition.country,[...(groups.get(edition.country)||[]),edition]);
    const grid=el('div',box,'','lf-language-grid');
    for(const [country,list] of groups) {
      const group=el('fieldset',grid,'','lf-language');el('legend',group,country);
      for(const edition of list) chip(group,edition.label,d.locales.includes(edition.locale),on=>{
        d.locales=on?[...new Set([...d.locales,edition.locale])]:d.locales.filter(locale=>locale!==edition.locale);
        selectAll.checked=d.locales.length===all.length;
      });
    }
    reviewEditions(box);
  }
  function source() {
    const d=view.data;
    return {name:d.name,city:view.pick.state.name,address:d.address,headline:wise?'':d.headline,description:d.description,info:d.info,hours:d.hours,
      amenities:d.amenities.join('\n'),services:serviceLines()};
  }
  function serviceLines() {
    const d=view.data;
    return d.services.filter(item=>item.name.trim()).map(item=>item.name.trim()+' | '+
      (wise?item.detail.trim():Number(item.amount)>0?priceText(d.currency,Number(item.amount)):'')).join('\n');
  }
  async function translateAll() {
    const d=view.data;
    if(!d.locales.length) throw Error('Tick at least one language first.');
    if(!d.name.trim()) throw Error('Enter the building name first.');
    for(const locale of d.locales) delete d.translations[locale];
    show('Translating every field into '+d.locales.length+' languages…');
    const failures=new Set();
    const {failed}=await fillOfficeEditions({editions:d.locales,translations:d.translations,source:source(),
      keepPrices:!wise,translate:ctx.translate,onError:error=>failures.add(error.message)});
    view.reviewOpen=true;
    ctx.rerender();
    show(failed.length?'Translation unavailable for '+failed.join(', ')+'. '+[...failures].join(' ')+' Retry, or type those languages yourself.':
      'Translated into '+d.locales.length+' languages. Check them below.',Boolean(failed.length));
  }
  function reviewEditions(box) {
    const d=view.data;
    if(!d.locales.length) return;
    const details=el('details',box,'','lf-review');
    details.open=Boolean(view.reviewOpen);details.ontoggle=()=>{view.reviewOpen=details.open;};
    el('summary',details,'Check or edit each language');
    const pick=field(details,'Language',d.reviewLocale&&d.locales.includes(d.reviewLocale)?d.reviewLocale:d.locales[0],
      value=>{d.reviewLocale=value;paint();},{choices:d.locales.map(locale=>[locale,localeLabel(locale)]),always:true,key:'review-locale'});
    const fields=el('div',details,'','lf-fields');
    const keys=[['name','Translated name'],['city','Translated state or city'],['address','Translated address'],...(wise?[]:[['headline','Translated headline']]),
      ['description','Translated description'],['info','Translated building details'],['hours','Translated opening hours'],['amenities','Translated facilities'],
      ['services',wise||d.priceMode==='manual'?'Translated services (name | price)':'Translated services (prices convert when you publish)']];
    function paint() {
      fields.replaceChildren();
      const copy=d.translations[pick.value]||={};
      for(const [key,label] of keys) field(fields,label,copy[key]??'',value=>{if(value.trim()) copy[key]=value;else delete copy[key];},
        {key:'language-'+key,type:['description','info','amenities','services'].includes(key)?'textarea':'text',wide:['description','info','amenities','services','address'].includes(key)});
    }
    paint();
  }

  // ---------- Preview of one change ----------
  function preview(parent) {
    const d=view.data, copyOf=locale=>({...source(),...(locale?d.translations[locale]:{})});
    heading(parent,'Preview this change','This is how the building reads on the website. Stage it when it looks right.');
    const choices=[['','English'],...(d.locales||[]).filter(locale=>d.translations[locale]).map(locale=>[locale,localeLabel(locale)])];
    const pick=field(el('div',parent,'','lf-tools'),'Language',view.previewLocale||'',value=>{view.previewLocale=value;paint();},{choices,always:true});
    const card=el('article',parent,'','lf-card');
    function paint() {
      card.replaceChildren();
      const copy=copyOf(pick.value);
      const photos=[...d.exterior.map(key=>uploadUrl(key)),...(d.exterior.length||!d.original?[]:[d.original])];
      const hero=el('div',card,'','lf-card-hero');
      if(photos[0]) {const img=el('img',hero);img.src=photos[0];img.alt=copy.name+' exterior';}
      const strip=el('div',card,'','lf-card-strip');
      for(const src of [...photos.slice(1),...d.interior.map(key=>uploadUrl(key))]) {const img=el('img',strip);img.src=src;img.alt='Building photo';}
      const body=el('div',card,'','lf-card-body');
      el('small',body,[copy.city,countryName(view.pick.country.code)].filter(Boolean).join(' · ').toUpperCase(),'lf-eyebrow');
      el('h3',body,copy.name);
      if(copy.headline) el('p',body,copy.headline,'lf-card-headline');
      el('p',body,copy.address,'lf-note');
      for(const text of String(copy.description||'').split(/\n\s*\n/).filter(Boolean)) el('p',body,text);
      const info=lines(copy.info);if(info.length) {const ul=el('ul',body);info.forEach(text=>el('li',ul,text));}
      const prices=pairs(copy.services);
      if(prices.length) {
        const list=el('ul',body,'','lf-price-list');
        for(const item of prices) {const li=el('li',list);el('span',li,item.name);el('strong',li,item.detail);}
        if(!wise&&d.priceMode==='auto'&&pick.value) el('p',body,'Shown in this country’s currency after publishing.','lf-note');
      }
      const facilities=lines(copy.amenities);
      if(facilities.length) {const ul=el('ul',body,'','lf-facilities');facilities.forEach(text=>el('li',ul,text));}
      const contact=[d.phone,d.email,copy.hours].filter(Boolean);
      if(contact.length) el('p',body,contact.join(' · '),'lf-note');
      if(d.lat!==''&&d.lon!=='') {const map=el('iframe',el('div',body,'','lf-map'));map.src=mapEmbed(d.lat,d.lon);map.title='Map pin';map.loading='lazy';}
    }
    paint();
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Back to editing',()=>go('form'),'lf-button quiet');
    if(editable) button(actions,'Stage this change',()=>stage());
  }
  function check() {
    const d=view.data;
    if(view.pick.country.isNew) {
      if(!/^[A-Z]{3}$/.test(view.pick.country.currency)) return {key:'currency',message:'Enter the country’s three-letter currency code.'};
      if(!view.pick.country.languages.length) return {key:'currency',message:'Choose at least one language for the new country.'};
    }
    if(!d.address.trim()) return {key:'address',message:'Enter the full address.'};
    if(d.lat===''||d.lon==='') return {key:'address',message:'The map pin is missing. Check the address or adjust the pin by hand.'};
    if(!d.name.trim()) return {key:'name',message:'Enter the building name.'};
    if(!view.baseline&&!wise&&!d.headline.trim()) return {key:'headline',message:'Enter a short headline.'};
    if(!view.baseline&&!d.description.trim()) return {key:'description',message:'Enter a description.'};
    if(!view.baseline&&!d.exterior.length) return {key:'exterior',message:'Add at least one exterior photo.'};
    const unnamed=d.services.findIndex(item=>!item.name.trim());
    if(unnamed>=0) return {key:'service-'+unnamed,message:'Name every service, or remove the empty row.'};
    if(wise) {const missing=d.services.findIndex(item=>!item.detail.trim());if(missing>=0) return {key:'detail-'+missing,message:'Describe every service.'};}
    else {const missing=d.services.findIndex(item=>!(Number(item.amount)>0));if(missing>=0) return {key:'amount-'+missing,message:'Enter a price above zero for every service.'};}
    if(d.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return {key:'email',message:'Enter a valid email address.'};
    return null;
  }
  function record() {
    const d=view.data, base=view.baseline?state.offices[view.id]:{}, current=view.id?ctx.record('offices',view.id)||{}:{};
    const value={...current};
    const text={name:d.name,city:view.pick.state.name,address:d.address,description:d.description,info:d.info,hours:d.hours,phone:d.phone,email:d.email,...(wise?{}:{headline:d.headline})};
    for(const [key,raw] of Object.entries(text)) {
      const clean=String(raw??'').trim();
      if(view.baseline&&clean===(base[key]??'')) delete value[key]; else if(clean||Object.hasOwn(base,key)) value[key]=clean; else delete value[key];
    }
    value.market=view.pick.country.code;
    if(view.baseline&&value.market===base.market) delete value.market;
    for(const key of ['lat','lon']) {
      const number=Number(d[key]);
      if(view.baseline&&number===base[key]) delete value[key]; else value[key]=number;
    }
    if(d.exterior.length) {value.exterior=[...d.exterior];value.photo=d.exterior[0];} else delete value.exterior;
    if(d.interior.length) value.interior=[...d.interior]; else delete value.interior;
    if(!view.baseline) {
      value.services=serviceLines();if(!value.services) delete value.services;
      const amenities=d.amenities.join('\n');if(amenities) value.amenities=amenities; else delete value.amenities;
      if(!wise&&d.services.length) value.pricing={currency:d.currency,mode:d.priceMode,amounts:d.services.filter(item=>item.name.trim()).map(item=>Number(item.amount))};
      else delete value.pricing;
    }
    const translations=Object.fromEntries((d.locales||[]).filter(locale=>d.translations[locale]&&Object.keys(d.translations[locale]).length)
      .map(locale=>[locale,Object.fromEntries(Object.entries(d.translations[locale]).filter(([,content])=>String(content).trim()))]));
    if(Object.keys(translations).length) value.translations=translations; else delete value.translations;
    delete value.redirect;
    // A building deleted in the saved draft stays restored once it is edited.
    if(current.archived||state.draft.content.offices[view.id]?.archived||current.archived===false) value.archived=false; else delete value.archived;
    return value;
  }
  function slugFor(name) {
    const base=fold(name).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80).replace(/-$/,'')||'building';
    let slug=base, n=2;
    while(Object.hasOwn(offices,slug)||Object.hasOwn(state.offices,slug)) slug=base+'-'+n++;
    return slug;
  }
  function stage() {
    const problem=check();
    if(problem) {go('form');throw Error(problem.message);}
    const {country,state:place}=view.pick, name=view.data.name.trim();
    if(country.isNew) queueChange({category:'markets',id:country.code,value:{name:country.name,order:Object.keys(markets).length,
      currency:country.currency,languages:country.languages,defaultLanguage:country.defaultLanguage||country.languages[0]},
      summary:{label:country.name,action:'added',kind:'Country'}});
    const id=view.id||slugFor(name);
    const kind=place.isNew?'Building · new state '+place.name:'Building';
    queueChange({category:'offices',id,value:record(),summary:{label:name,action:view.id?'edited':'added',kind}});
    finish(name+' is staged. Publish To Website sends every staged change.');
  }

  // ---------- Delete ----------
  function confirmDelete(parent) {
    const row=offices[view.id];
    heading(parent,'Delete '+row.name+'?','It leaves the globe, menus and directory after you publish. You can bring it back later from Edit a building.');
    const card=el('div',parent,'','lf-card compact');
    if(row.photo||row.originalPhoto) {const img=el('img',card);img.src=row.photo?uploadUrl(row.photo):endpoint('/office-photo/'+view.id);img.alt=row.name;}
    const text=el('div',card,'','lf-card-body');el('h3',text,row.name);el('p',text,row.address,'lf-note');
    const others=Object.entries(offices).filter(([id,other])=>id!==view.id&&!other.archived);
    const nearby=others.find(([,other])=>other.city===row.city)?.[0]||'';
    const redirect=field(el('div',parent,'','lf-fields'),'Send visitors of its page to',nearby,()=>{},
      {choices:[['','The “page not found” page'],...others.map(([id,other])=>[id,other.name+' · '+other.city])],wide:true});
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Cancel',()=>leave(),'lf-button quiet');
    button(actions,'Stage deletion',()=>{
      const current=ctx.record('offices',view.id)||{};
      queueChange({category:'offices',id:view.id,value:{...current,archived:true,...(redirect.value?{redirect:redirect.value}:{})},
        summary:{label:row.name,action:'deleted',kind:'Building'}});
      finish(row.name+' is staged for deletion.');
    },'lf-button danger');
  }
  function finish(message) {
    set({tab:'make',screen:'home'});
    ctx.rerender();
    show(message);
  }

  // ---------- Small controls ----------
  function field(parent,label,value,onChange,{type='text',choices,hint,wide,maxLength,key,placeholder,always}={}) {
    const wrapper=el('label',parent,'','lf-field'+(wide?' wide':''));
    el('span',wrapper,label,'field-label');
    const node=el(choices?'select':type==='textarea'?'textarea':'input',wrapper);
    if(choices) node.append(...choices.map(choice=>Array.isArray(choice)?new Option(choice[1],choice[0]):new Option(choice)));
    else if(type!=='textarea') node.type=type;
    node.value=value??'';
    if(!editable&&!always) {if(choices) node.disabled=true; else node.readOnly=true;}
    if(maxLength) node.maxLength=maxLength;
    if(placeholder) node.placeholder=placeholder;
    if(key) node.dataset.field=key;
    if(hint) el('span',wrapper,hint,'hint');
    node.addEventListener(choices?'change':'input',()=>onChange(node.value));
    return node;
  }
  function chip(parent,label,checked,onChange) {
    const wrapper=el('label',parent,'','lf-chip');
    const box=el('input',wrapper);box.type='checkbox';box.checked=checked;box.disabled=!editable;
    el('span',wrapper,label);
    box.addEventListener('change',()=>onChange(box.checked));
    return box;
  }
  function radio(parent,name,label,detail,checked,onChange) {
    const wrapper=el('label',parent,'','lf-radio');
    const box=el('input',wrapper);box.type='radio';box.name=name;box.checked=checked;box.disabled=!editable;
    const text=el('span',wrapper);el('strong',text,label);el('small',text,detail);
    box.addEventListener('change',()=>{if(box.checked) onChange();});
  }
}

async function loadWorld() {
  world??=await fetch('/admin/world-data.json',{cache:'force-cache'}).then(response=>response.json());
  return world;
}
