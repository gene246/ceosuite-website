// Building listings as a guided flow: a home screen with three tasks, then one
// short step at a time. The finished listing joins the editor's existing change
// queue, so Save changes, version history and restore work as before.
import {fillOfficeEditions} from './office-translations.js';

const STEP_NAMES={basics:'Basic details',photos:'Photos',services:'Services',prices:'Prices',contact:'Contact',languages:'Languages',preview:'Preview'};
const LANGUAGES={en:'English',zh:'Chinese (Simplified)','zh-hant':'Chinese (Traditional)',ms:'Malay',id:'Indonesian',fil:'Filipino',th:'Thai',vi:'Vietnamese',ko:'Korean',ja:'Japanese'};
const EXTRA_CURRENCIES=['USD','EUR','GBP','AUD'];
const MAX_EXTERIOR=8, MAX_INTERIOR=12;
let flow=null, pendingOpen=null;

const lines=text=>String(text||'').split('\n').map(line=>line.trim()).filter(Boolean);
const pairs=text=>lines(text).map(line=>{const [name,...rest]=line.split('|');return {name:name.trim(),detail:rest.join('|').trim()};});
const priceText=(currency,amount)=>currency+' '+new Intl.NumberFormat('en',{maximumFractionDigits:amount<100?2:0}).format(amount);
const mapEmbed=(lat,lon)=>'https://maps.google.com/maps?q='+lat+','+lon+'&z=16&output=embed';

export function mountListingFlow(ctx) {
  const {make,panel,show,ask,api,endpoint,uploadPhoto,uploadUrl,queueChange,task}=ctx;
  const state=ctx.state(), brand=ctx.brand(), wise=brand==='workwise', editable=ctx.editable();
  const offices=ctx.effective('offices');
  const markets=wise?{hk:{name:'Hong Kong',currency:'HKD',languages:[]}}:ctx.effective('markets');
  if(flow?.brand!==brand) flow={brand,step:'home'};
  const el=(tag,parent,text,cls)=>{const node=make(tag,text,parent);if(cls)node.className=cls;return node;};
  const button=(parent,text,fn,cls='lf-button')=>{
    const node=el('button',parent,text,cls);node.type='button';
    node.addEventListener('click',task(async()=>{await fn();}));
    return node;
  };
  const go=step=>{flow.step=step;flow.visited=new Set([...(flow.visited||[]),step]);ctx.rerender();};
  const marketOf=id=>markets[id]||flow?.newMarket&&flow.newMarket.code===id&&flow.newMarket;
  const countryName=id=>marketOf(id)?.name||id.toUpperCase();
  const isBaseline=id=>Object.hasOwn(state.offices,id);
  const steps=()=>['basics','photos',...(flow.baseline?[]:['services',...(wise?[]:['prices'])]),'contact','languages','preview'];

  // A rejected save opens the building at the field the server named.
  if(pendingOpen) {
    const at=pendingOpen;pendingOpen=null;
    if(offices[at.id]) {
      prepareEdit(at.id);
      const field=String(at.field||'');
      flow.step=field.startsWith('language-')?'languages':['exterior','interior','upload','photo'].includes(field)?'photos':
        field==='services'||field==='amenities'?'services':field==='pricing'?'prices':['phone','email','hours'].includes(field)?'contact':'basics';
      if(!steps().includes(flow.step)) flow.step='basics';
      if(at.edition) {flow.data.reviewLocale=at.edition;flow.reviewOpen=true;}
    }
  }

  const root=el('div',panel,'','lf');
  // Home stays one click away from every step.
  const bar=el('div',root,'','lf-bar');
  if(flow.step!=='home') button(bar,'← Home',async()=>{
    if(flow.data&&!await ask({title:'Leave this listing?',description:'What you entered here is discarded. Changes already added stay ready to save.',accept:'Leave',cancel:'Keep editing'})) return;
    flow={brand,step:'home'};ctx.rerender();
  },'lf-home');
  if(flow.data&&steps().includes(flow.step)) stepper(bar);

  const body=el('section',root,'','lf-body');
  ({home,pick:pickBuilding,country:countryKind,countryPick,countryNew,basics,photos,services,prices,contact,languages,preview,remove:removeConfirm})[flow.step]?.(body);

  function stepper(parent) {
    const list=el('ol',parent,'','lf-steps');
    steps().forEach((step,i)=>{
      const item=el('li',list);
      const reachable=flow.mode==='edit'||flow.visited?.has(step);
      const node=el('button',item,(i+1)+'. '+STEP_NAMES[step],'lf-step');
      node.type='button';node.disabled=!reachable;
      if(step===flow.step) node.setAttribute('aria-current','step');
      node.addEventListener('click',task(async()=>{if(step===flow.step) return;await leaveStep(step);}));
    });
  }
  async function leaveStep(target) {
    const index=steps().indexOf(flow.step), next=steps().indexOf(target);
    if(next>index) {
      for(const step of steps().slice(index,next)) {
        const problem=check(step);
        if(problem) {if(step!==flow.step) go(step);throw Error(problem);}
      }
    }
    go(target);
  }
  function nav(parent,{back=true,next='Continue'}={}) {
    const row=el('div',parent,'','lf-nav');
    const order=steps(), index=order.indexOf(flow.step);
    if(back&&index>0) button(row,'Back',()=>go(order[index-1]),'lf-button quiet');
    if(next&&index<order.length-1) button(row,next,()=>leaveStep(order[index+1]));
    return row;
  }
  function heading(parent,title,text) {
    el('h3',parent,title,'lf-title');
    if(text) el('p',parent,text,'lf-lead');
  }
  function choice(parent,label,detail,fn,{disabled=false}={}) {
    const node=button(parent,'',fn,'lf-choice');
    el('strong',node,label);if(detail) el('span',node,detail);
    node.disabled=disabled;
    return node;
  }

  // ---------- Home ----------
  function home(parent) {
    heading(parent,'What do you want to do?',wise?'Work Wise buildings are in Hong Kong.':'Buildings appear on the globe, the location menus and the directory once published.');
    const grid=el('div',parent,'','lf-choices');
    choice(grid,'Add a new building','Create a listing with photos, services, prices and contacts.',()=>{
      flow={brand,mode:'add',step:wise?'basics':'country',visited:new Set(),data:blank()};
      if(wise) flow.data.market='hk';
      go(flow.step);
    },{disabled:!editable});
    choice(grid,'Edit a building','Change details, photos, prices or languages of a listing.',()=>{flow={brand,mode:'edit',step:'pick'};go('pick');});
    choice(grid,'Remove a building','Take a listing off the website and send its visitors elsewhere.',()=>{flow={brand,mode:'remove',step:'pick'};go('pick');},{disabled:!editable});
    const queued=ctx.queued().filter(change=>change.category==='offices');
    if(queued.length) {
      el('h4',parent,'Ready to save','lf-subtitle');
      const list=el('ul',parent,'','lf-queued');
      for(const change of queued) {
        const item=el('li',list);
        el('span',item,(change.value?.name||offices[change.id]?.name||change.id)+(change.value?.archived?' · removal':''));
        if(editable&&!change.value?.archived) button(item,'Edit again',()=>startEdit(change.id),'lf-link');
        button(item,'Undo',()=>{ctx.unqueue(change);ctx.rerender();},'lf-link');
      }
      el('p',parent,'Select Save changes at the top to publish everything ready to save.','lf-note');
    }
  }
  function blank() {
    return {name:'',city:wise?'Hong Kong':'',address:'',headline:'',description:'',info:'',lat:'',lon:'',hours:'',phone:'',email:'',
      exterior:[],interior:[],services:[],amenities:[],currency:'',priceMode:'auto',translations:{},locales:null,market:''};
  }

  // ---------- Pick a building (edit / remove) ----------
  function pickBuilding(parent) {
    const removing=flow.mode==='remove';
    heading(parent,removing?'Which building do you want to remove?':'Which building do you want to edit?');
    const search=el('input',el('label',parent,'','lf-search'));
    search.type='search';search.placeholder='Search by building or city';search.setAttribute('aria-label','Search buildings');
    const results=el('div',parent);
    const byCountry=new Map();
    for(const [id,row] of Object.entries(offices)) {
      if(removing&&row.archived) continue;
      const key=row.archived?'Removed buildings':countryName(row.market);
      if(!byCountry.has(key)) byCountry.set(key,[]);
      byCountry.get(key).push([id,row]);
    }
    function paint() {
      results.replaceChildren();
      const term=search.value.trim().toLowerCase();
      for(const [country,rows] of [...byCountry].sort(([a],[b])=>(a==='Removed buildings')-(b==='Removed buildings')||a.localeCompare(b))) {
        const shown=rows.filter(([,row])=>!term||(row.name+' '+row.city).toLowerCase().includes(term));
        if(!shown.length) continue;
        el('h4',results,country,'lf-subtitle');
        const grid=el('div',results,'','lf-choices compact');
        for(const [id,row] of shown.sort((a,b)=>a[1].name.localeCompare(b[1].name))) {
          choice(grid,row.name,row.city,()=>row.archived?restore(id,row):removing?(flow.id=id,go('remove')):startEdit(id));
        }
      }
      if(!results.children.length) el('p',results,'No building matches that search.','lf-note');
    }
    search.oninput=paint;paint();
  }
  async function restore(id,row) {
    if(!editable) return;
    if(!await ask({title:'Bring this building back?',description:row.name+' returns to the website after you save.',accept:'Bring back'})) return;
    const {redirect,...rest}=ctx.record('offices',id)||{};
    queueChange({category:'offices',id,value:{...rest,archived:false}});
    flow={brand,step:'home'};ctx.rerender();show(row.name+' is ready to save.');
  }
  function startEdit(id) {prepareEdit(id);go('basics');}
  function prepareEdit(id) {
    const row=offices[id];
    const baseline=isBaseline(id);
    const services=pairs(row.services);
    flow={brand,mode:'edit',id,baseline,step:'basics',visited:new Set(),
      data:{...blank(),...Object.fromEntries(['name','city','address','headline','description','info','hours','phone','email','market'].map(key=>[key,row[key]??''])),
        lat:row.lat??'',lon:row.lon??'',exterior:[...(row.exterior||(row.photo?[row.photo]:[]))],interior:[...(row.interior||[])],
        services:services.map((service,i)=>({name:service.name,detail:service.detail,amount:row.pricing?.amounts?.[i]??''})),
        amenities:lines(row.amenities),currency:row.pricing?.currency||'',priceMode:row.pricing?.mode||'auto',
        translations:structuredClone(row.translations||{}),locales:row.translations?Object.keys(row.translations):null,
        original:baseline&&row.originalPhoto?endpoint('/office-photo/'+id):null}};
  }

  // ---------- Country ----------
  function countryKind(parent) {
    heading(parent,'Is the building in a country already on the website?');
    const grid=el('div',parent,'','lf-choices');
    choice(grid,'Existing country','Choose from the countries on the website.',()=>go('countryPick'));
    choice(grid,'New country','Add the country, its currency and languages first.',()=>{flow.newMarket??={name:'',code:'',currency:'',languages:['en'],defaultLanguage:'en'};go('countryNew');});
  }
  function countryPick(parent) {
    heading(parent,'Which country is the building in?');
    const grid=el('div',parent,'','lf-choices compact');
    for(const [id,market] of Object.entries(markets).filter(([,market])=>!market.archived).sort((a,b)=>a[1].name.localeCompare(b[1].name))) {
      choice(grid,market.name,market.currency,()=>{flow.data.market=id;flow.newMarket=null;flow.data.currency||=market.currency;go('basics');});
    }
    button(el('div',parent,'','lf-nav'),'Back',()=>go('country'),'lf-button quiet');
  }
  function countryNew(parent) {
    const market=flow.newMarket;
    heading(parent,'Add the new country','It is published together with the building.');
    const form=el('div',parent,'','lf-fields');
    const name=input(form,'Country name',market.name,value=>market.name=value,{required:true});
    const code=input(form,'Two-letter country code (e.g. au for Australia)',market.code,value=>market.code=value.toLowerCase(),{maxLength:2});
    const currency=input(form,'Currency code (e.g. AUD)',market.currency,value=>market.currency=value.toUpperCase(),{maxLength:3});
    const set=el('fieldset',parent,'','lf-fieldset');el('legend',set,'Languages for this country');
    const boxes=el('div',set,'','lf-checks');
    for(const [lang,label] of Object.entries(LANGUAGES)) tick(boxes,label,market.languages.includes(lang),on=>{
      market.languages=on?[...new Set([...market.languages,lang])]:market.languages.filter(value=>value!==lang);
      if(!market.languages.includes(market.defaultLanguage)) market.defaultLanguage=market.languages[0]||'';
    });
    const row=el('div',parent,'','lf-nav');
    button(row,'Back',()=>go('country'),'lf-button quiet');
    button(row,'Continue',()=>{
      if(!market.name.trim()) throw problem(name,'Enter the country name.');
      if(!/^[a-z]{2}$/.test(market.code)) throw problem(code,'Enter a two-letter code.');
      if(markets[market.code]) throw problem(code,'This country is already listed. Choose Existing country instead.');
      if(Object.values(markets).some(row=>!row.archived&&row.name.toLowerCase()===market.name.trim().toLowerCase())) throw problem(name,'This country is already listed.');
      if(!/^[A-Z]{3}$/.test(market.currency)) throw problem(currency,'Enter a three-letter currency code.');
      if(!market.languages.length) throw Error('Choose at least one language for this country.');
      flow.data.market=market.code;flow.data.currency||=market.currency;
      go('basics');
    });
  }

  // ---------- Step 1: basics and map pin ----------
  function basics(parent) {
    const d=flow.data;
    heading(parent,'Basic details',(wise?'':countryName(d.market)+' · ')+'The map pin is placed from the address.');
    const form=el('div',parent,'','lf-fields');
    input(form,'Building name',d.name,value=>d.name=value,{required:true,field:'name'});
    const city=input(form,'City or area',d.city,value=>d.city=value,{required:true,readOnly:wise,field:'city'});
    const cities=[...new Set(Object.values(offices).filter(row=>row.market===d.market&&!row.archived).map(row=>row.city))];
    if(cities.length) {const list=el('datalist',form);list.id='lf-cities';cities.forEach(name=>list.append(new Option(name)));city.setAttribute('list',list.id);}
    const address=input(form,'Full address',d.address,value=>d.address=value,{required:true,wide:true,field:'address'});
    if(!wise) input(form,'Short headline',d.headline,value=>d.headline=value,{wide:true,field:'headline',hint:'One line shown above the description, e.g. Grade A offices in the CBD.'});
    input(form,'Description',d.description,value=>d.description=value,{type:'textarea',wide:true,field:'description'});
    input(form,'Building details (one per line)',d.info,value=>d.info=value,{type:'textarea',wide:true,field:'info',hint:'Floors, access, parking and similar facts.'});

    const pin=el('div',parent,'','lf-pin');
    const status=el('p',pin,'','lf-note');
    const matches=el('div',pin,'','lf-matches');
    const frame=el('div',pin,'','lf-map');
    const coords=el('details',pin);el('summary',coords,'Adjust coordinates by hand');
    const grid=el('div',coords,'','lf-fields');
    const lat=input(grid,'Latitude',d.lat,value=>{d.lat=value;paintMap();},{type:'number',field:'lat'});
    const lon=input(grid,'Longitude',d.lon,value=>{d.lon=value;paintMap();},{type:'number',field:'lon'});
    lat.step=lon.step='any';
    function paintMap() {
      frame.replaceChildren();
      const ok=d.lat!==''&&d.lon!==''&&Math.abs(d.lat)<=90&&Math.abs(d.lon)<=180;
      if(!ok) {status.textContent=d.address?'No pin yet. Select Find the map pin.':'Enter the address to place the map pin.';return;}
      const map=el('iframe',frame);
      map.src=mapEmbed(d.lat,d.lon);map.title='Map pin for '+(d.name||'the building');map.loading='lazy';map.referrerPolicy='no-referrer-when-downgrade';
      status.textContent='Pin at '+Number(d.lat).toFixed(5)+', '+Number(d.lon).toFixed(5)+'. Check it is on the building.';
    }
    async function locate() {
      matches.replaceChildren();
      if(d.address.trim().length<3) throw problem(address,'Enter the street address first.');
      status.textContent='Finding the address on the map…';
      const result=await api(endpoint('/map-matches'),{method:'POST',json:{address:d.address,market:marketOf(d.market)?.code||d.market},quiet:true});
      if(!result.matches.length) {status.textContent='No match for that address. Try the building name and street, or adjust the coordinates by hand.';return;}
      const choose=place=>{d.lat=place.lat;d.lon=place.lon;lat.value=place.lat;lon.value=place.lon;paintMap();};
      choose(result.matches[0]);
      if(result.matches.length>1) {
        el('p',matches,'Wrong place? Choose another match:','lf-note');
        for(const place of result.matches.slice(1)) button(matches,place.label,()=>{choose(place);matches.replaceChildren();},'lf-link');
      }
    }
    if(editable) {
      const find=button(pin,'Find the map pin',locate,'lf-button quiet');
      pin.prepend(find);
      // Place the pin as soon as a new address is entered.
      address.addEventListener('change',()=>find.click());
    }
    paintMap();
    nav(parent);
  }

  // ---------- Step 2: photos ----------
  function photos(parent) {
    const d=flow.data;
    heading(parent,'Photos','Exterior photos show on the globe, cards and menus. Interior photos appear on the building’s own page.');
    gallery(parent,'Exterior photos','exterior',MAX_EXTERIOR,'The first exterior photo is the main photo.');
    gallery(parent,'Interior photos','interior',MAX_INTERIOR,'Optional. Offices, lounges, meeting rooms.');
    if(flow.baseline&&!d.exterior.length&&d.original) {
      const keep=el('div',parent,'','lf-note');
      keep.textContent='No new exterior photo yet: the current photo stays.';
    }
    nav(parent);
  }
  function gallery(parent,title,key,max,hint) {
    const d=flow.data, section=el('fieldset',parent,'','lf-fieldset');
    el('legend',section,title);
    el('p',section,hint+' JPEG, PNG or WebP up to 8 MB each, '+max+' at most.','lf-note');
    const grid=el('div',section,'','lf-photos');
    if(key==='exterior'&&!d.exterior.length&&d.original) {
      const figure=el('figure',grid,'','lf-photo');const img=el('img',figure);img.src=d.original;img.alt='Current photo';
      el('figcaption',figure,'Current photo');
    }
    d[key].forEach((photo,i)=>{
      const figure=el('figure',grid,'','lf-photo');
      const img=el('img',figure);img.src=uploadUrl(photo);img.alt=title+' '+(i+1);
      if(key==='exterior'&&i===0) el('figcaption',figure,'Main photo');
      if(!editable) return;
      const tools=el('div',figure,'','lf-photo-tools');
      if(i>0) button(tools,key==='exterior'?'Make main':'Move first',()=>{d[key].splice(i,1);d[key].unshift(photo);ctx.rerender();},'lf-link');
      button(tools,'Remove',()=>{d[key].splice(i,1);ctx.rerender();},'lf-link');
    });
    if(!editable||d[key].length>=max) return;
    const label=el('label',section,'','lf-upload');
    el('span',label,'Add '+title.toLowerCase());
    const file=el('input',label);file.type='file';file.multiple=true;file.accept='image/jpeg,image/png,image/webp';
    file.addEventListener('change',task(async()=>{
      const chosen=[...file.files].slice(0,max-d[key].length);
      for(const [i,photo] of chosen.entries()) {
        show('Uploading photo '+(i+1)+' of '+chosen.length+'…');
        d[key].push(await uploadPhoto(photo));
      }
      show(chosen.length+(chosen.length===1?' photo':' photos')+' added.');
      ctx.rerender();
    }));
  }

  // ---------- Step 3: services and facilities ----------
  function services(parent) {
    const d=flow.data;
    heading(parent,'Services and facilities',wise?'Add each service with a short description.':'Add each service you offer here. Prices come next.');
    rows(parent,'Services',d.services,()=>({name:'',detail:'',amount:''}),(row,item)=>{
      input(row,'Service',item.name,value=>item.name=value,{required:true});
      if(wise) input(row,'Description',item.detail,value=>item.detail=value,{required:true});
    });
    rows(parent,'Facilities',d.amenities,()=> '',(row,item,i)=>{
      input(row,'Facility',item,value=>d.amenities[i]=value);
    });
    nav(parent);
  }
  function rows(parent,title,list,create,paint) {
    const section=el('fieldset',parent,'','lf-fieldset');
    el('legend',section,title);
    const holder=el('div',section,'','lf-rows');
    list.forEach((item,i)=>{
      const row=el('div',holder,'','lf-row');
      paint(row,item,i);
      if(editable) button(row,'Remove',()=>{list.splice(i,1);ctx.rerender();},'lf-link');
    });
    if(editable) button(section,'+ Add '+title.toLowerCase().replace(/s$/,''),()=>{list.push(create());ctx.rerender();},'lf-button quiet');
  }

  // ---------- Step 4: prices (CEO SUITE) ----------
  function prices(parent) {
    const d=flow.data;
    heading(parent,'Prices','Enter each price once. Choose whether other countries see it converted.');
    if(!d.services.length) el('p',parent,'No services yet. Go back to add services, or continue without prices.','lf-note');
    const currencies=[...new Set([...Object.values(markets).map(market=>market.currency),flow.newMarket?.currency,...EXTRA_CURRENCIES].filter(Boolean))].sort();
    d.currency||=marketOf(d.market)?.currency||currencies[0];
    const form=el('div',parent,'','lf-fields');
    const currency=input(form,'Currency of these prices',d.currency,value=>d.currency=value,{choices:currencies,field:'pricing'});
    currency.addEventListener('change',()=>ctx.rerender());
    const list=el('div',parent,'','lf-rows');
    for(const item of d.services) {
      const row=el('div',list,'','lf-row');
      el('span',row,item.name||'Unnamed service','lf-row-name');
      const amount=input(row,'Price in '+d.currency,item.amount,value=>item.amount=value===''?'':Number(value),{type:'number'});
      amount.min='0';amount.step='any';
    }
    const set=el('fieldset',parent,'','lf-fieldset');el('legend',set,'Other countries');
    radio(set,'price-mode','Convert automatically','Each language edition shows the price in its country’s currency, re-converted with that day’s rate every time you publish.',d.priceMode==='auto',()=>d.priceMode='auto');
    radio(set,'price-mode','Enter each country’s price myself','You type the price for every language edition in the Languages step.',d.priceMode==='manual',()=>d.priceMode='manual');
    nav(parent);
  }

  // ---------- Step 5: contact ----------
  function contact(parent) {
    const d=flow.data;
    heading(parent,'Contact for this building','Visitors use these to reach the building directly.');
    const form=el('div',parent,'','lf-fields');
    input(form,'Phone',d.phone,value=>d.phone=value,{type:'tel',field:'phone',hint:'Include the country code, e.g. +65 6123 4567.'});
    input(form,'Email',d.email,value=>d.email=value,{type:'email',field:'email'});
    input(form,'Opening hours',d.hours,value=>d.hours=value,{field:'hours',hint:'e.g. Mon–Fri 9:00–18:00'});
    nav(parent);
  }

  // ---------- Step 6: languages and translation ----------
  function editions() {
    if(wise) return state.supportedLocales.map(locale=>({locale,country:'Hong Kong',label:localeLabel(locale)}));
    const all=Object.entries(markets).filter(([,market])=>!market.archived).map(([code,market])=>[code,market]);
    if(flow.newMarket) all.push([flow.newMarket.code,flow.newMarket]);
    return all.flatMap(([code,market])=>market.languages.map(lang=>({locale:lang+'-'+code,country:market.name,
      label:lang==='zh'&&['hk','mo','tw'].includes(code)?LANGUAGES['zh-hant']:LANGUAGES[lang]||lang})));
  }
  function localeLabel(locale) {
    const edition=wise?null:editions().find(row=>row.locale===locale);
    if(edition) return edition.label+' ('+edition.country+')';
    const [lang,region]=locale.split('-');
    if(lang==='zh') return region==='hans'?'Chinese (Simplified)':'Chinese (Traditional)';
    return LANGUAGES[lang]||locale;
  }
  function languages(parent) {
    const d=flow.data, all=editions();
    d.locales??=all.filter(edition=>edition.locale.endsWith('-'+d.market)||wise).map(edition=>edition.locale);
    heading(parent,'Languages','Every building shows on all country websites. Choose the language editions that get this building’s text; the others show the English text.');
    const tools=el('div',parent,'','lf-tools');
    const selectAll=tick(tools,'Select all languages',d.locales.length===all.length,on=>{d.locales=on?all.map(edition=>edition.locale):[];ctx.rerender();});
    selectAll.closest('label').classList.add('lf-strong');
    const groups=Map.groupBy?Map.groupBy(all,edition=>edition.country):all.reduce((map,edition)=>map.set(edition.country,[...(map.get(edition.country)||[]),edition]),new Map());
    const grid=el('div',parent,'','lf-language-grid');
    for(const [country,list] of groups) {
      const box=el('fieldset',grid,'','lf-fieldset');el('legend',box,country);
      for(const edition of list) tick(box,edition.label,d.locales.includes(edition.locale),on=>{
        d.locales=on?[...new Set([...d.locales,edition.locale])]:d.locales.filter(locale=>locale!==edition.locale);
        selectAll.checked=d.locales.length===all.length;
      });
    }
    const actions=el('div',parent,'','lf-tools');
    if(editable) button(actions,'Auto translate everything',()=>translateAll(),'lf-button');
    el('p',actions,(state.cloudTranslation?'Azure':'Browser language packs and MyMemory')+' translate the text. '+
      (!wise&&d.priceMode==='auto'?'Prices convert to each country’s currency when you publish.':''),'lf-note');
    reviewEditions(parent);
    nav(parent,{next:'Preview'});
  }
  function source() {
    const d=flow.data;
    return {name:d.name,city:d.city,address:d.address,headline:wise?'':d.headline,description:d.description,info:d.info,hours:d.hours,
      amenities:d.amenities.filter(Boolean).join('\n'),services:serviceLines()};
  }
  function serviceLines(currency=flow.data.currency) {
    const d=flow.data;
    return d.services.filter(item=>item.name.trim()).map(item=>item.name.trim()+' | '+
      (wise?item.detail.trim():Number(item.amount)>0?priceText(currency,Number(item.amount)):'')).join('\n');
  }
  async function translateAll() {
    const d=flow.data;
    if(!d.locales.length) throw Error('Choose at least one language first.');
    if(!d.name.trim()) throw Error('Enter the building name in Basic details first.');
    // Re-translate everything so edits made since the last run reach every edition.
    for(const locale of d.locales) delete d.translations[locale];
    show('Translating every field for '+d.locales.length+' language editions…');
    const failures=new Set();
    const {failed}=await fillOfficeEditions({editions:d.locales,translations:d.translations,source:source(),
      keepPrices:!wise,translate:ctx.translate,onError:error=>failures.add(error.message)});
    ctx.rerender();
    show(failed.length?'Translation unavailable for '+failed.join(', ')+'. '+[...failures].join(' ')+' Retry, or type those editions yourself.':
      'All '+d.locales.length+' editions are translated. Review them below, then open the preview.',Boolean(failed.length));
  }
  function reviewEditions(parent) {
    const d=flow.data;
    if(!d.locales.length) return;
    const details=el('details',parent,'','lf-review');
    details.open=Boolean(flow.reviewOpen);details.ontoggle=()=>{flow.reviewOpen=details.open;};
    el('summary',details,'Review or edit the text of each language');
    const pick=input(details,'Language edition',d.reviewLocale&&d.locales.includes(d.reviewLocale)?d.reviewLocale:d.locales[0],
      value=>{d.reviewLocale=value;paint();},{choices:d.locales.map(locale=>[locale,localeLabel(locale)])});
    const fields=el('div',details,'','lf-fields');
    const keys=[['name','Building name'],['city','City or area'],['address','Full address'],...(wise?[]:[['headline','Short headline']]),
      ['description','Description'],['info','Building details'],['hours','Opening hours'],['amenities','Facilities (one per line)'],
      ['services',wise||d.priceMode==='manual'?'Services (name | price per line)':'Services (prices convert when you publish)']];
    function paint() {
      fields.replaceChildren();
      const copy=d.translations[pick.value]||={};
      for(const [key,label] of keys) input(fields,label,copy[key]??'',value=>{if(value.trim()) copy[key]=value;else delete copy[key];},
        {field:'language-'+key,type:['description','info','amenities','services'].includes(key)?'textarea':'text',wide:['description','info','amenities','services','address'].includes(key)});
    }
    paint();
  }

  // ---------- Step 7: preview ----------
  function preview(parent) {
    const d=flow.data;
    heading(parent,'Preview','Check every part. Select Edit on a section to change it; nothing is published until you save.');
    const options=[['','Main text ('+(wise?'English':'English')+')'],...(d.locales||[]).filter(locale=>d.translations[locale]).map(locale=>[locale,localeLabel(locale)])];
    const pick=input(el('div',parent,'','lf-tools'),'Preview language',d.previewLocale||'',value=>{d.previewLocale=value;paint();},{choices:options});
    const card=el('article',parent,'','lf-preview');
    function section(title,step,fill) {
      const box=el('section',card,'','lf-preview-section');
      const head=el('header',box);el('h4',head,title);
      if(editable) button(head,'Edit',()=>go(step),'lf-link');
      fill(box);
    }
    function paint() {
      card.replaceChildren();
      const copy={...source(),...(pick.value?d.translations[pick.value]:{})};
      section('Photos','photos',box=>{
        const grid=el('div',box,'','lf-photos');
        const all=[...d.exterior.map(key=>[key,'Exterior']),...d.interior.map(key=>[key,'Interior'])];
        if(!all.length&&d.original) {const img=el('img',el('figure',grid,'','lf-photo'));img.src=d.original;img.alt='Current photo';}
        for(const [key,kind] of all) {const figure=el('figure',grid,'','lf-photo');const img=el('img',figure);img.src=uploadUrl(key);img.alt=kind+' photo';el('figcaption',figure,kind);}
      });
      section('Basic details','basics',box=>{
        el('h3',box,copy.name||'Building name missing');
        el('p',box,[copy.city,countryName(d.market)].filter(Boolean).join(', '),'lf-note');
        el('p',box,copy.address);
        if(copy.headline) el('strong',box,copy.headline);
        for(const text of String(copy.description||'').split(/\n\s*\n/).filter(Boolean)) el('p',box,text);
        const info=lines(copy.info);if(info.length) {const list=el('ul',box);info.forEach(text=>el('li',list,text));}
        if(d.lat!==''&&d.lon!=='') {const map=el('iframe',el('div',box,'','lf-map'));map.src=mapEmbed(d.lat,d.lon);map.title='Map pin';map.loading='lazy';}
      });
      if(!flow.baseline) section(wise?'Services':'Services and prices',wise?'services':'prices',box=>{
        const list=el('ul',box,'','lf-price-list');
        for(const item of pairs(copy.services)) {const li=el('li',list);el('span',li,item.name);el('strong',li,item.detail);}
        if(!wise&&d.priceMode==='auto'&&pick.value) el('p',box,'Converted to this country’s currency when you publish.','lf-note');
        const facilities=lines(copy.amenities);
        if(facilities.length) {el('h5',box,'Facilities');const ul=el('ul',box);facilities.forEach(text=>el('li',ul,text));}
      });
      section('Contact','contact',box=>{
        for(const [label,value] of [['Phone',d.phone],['Email',d.email],['Opening hours',copy.hours]]) if(value) el('p',box,label+': '+value);
        if(!d.phone&&!d.email) el('p',box,'No building contact. Visitors use the country contact details.','lf-note');
      });
      section('Languages','languages',box=>{
        el('p',box,d.locales?.length?d.locales.map(localeLabel).join(', '):'English text on every country website.');
      });
    }
    paint();
    const row=el('div',parent,'','lf-nav');
    button(row,'Back',()=>go(steps().at(-2)),'lf-button quiet');
    if(editable) {
      button(row,'Add to changes',()=>finish(false),'lf-button quiet');
      button(row,'Save and publish now',()=>finish(true));
    }
  }

  // ---------- Remove ----------
  function removeConfirm(parent) {
    const row=offices[flow.id];
    heading(parent,'Remove '+row.name+'?','It disappears from the globe, menus and directory. You can bring it back later from Edit a building.');
    const targets=Object.entries(offices).filter(([id,other])=>id!==flow.id&&!other.archived);
    const form=el('div',parent,'','lf-fields');
    const redirect=input(form,'Send visitors of the old page to',targets.find(([,other])=>other.city===row.city)?.[0]||'',()=>{},
      {choices:[['','Show the “page not found” page'],...targets.map(([id,other])=>[id,other.name+' · '+other.city])],wide:true});
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Back',()=>go('pick'),'lf-button quiet');
    button(actions,'Remove building',()=>{
      const current=ctx.record('offices',flow.id)||{};
      queueChange({category:'offices',id:flow.id,value:{...current,archived:true,...(redirect.value?{redirect:redirect.value}:{})}});
      flow={brand,step:'home'};ctx.rerender();
      show(row.name+' will be removed when you select Save changes.');
    },'lf-button danger');
  }

  // ---------- Validation and saving ----------
  function check(step) {
    const d=flow.data;
    if(step==='basics') {
      if(!d.name.trim()) return 'Enter the building name.';
      if(!d.city.trim()) return 'Enter the city or area.';
      if(!d.address.trim()) return 'Enter the full address.';
      if(!flow.baseline&&!wise&&!d.headline.trim()) return 'Enter a short headline.';
      if(!flow.baseline&&!d.description.trim()) return 'Enter a description.';
      if(flow.mode==='add'&&(d.lat===''||d.lon==='')) return 'Place the map pin: select Find the map pin.';
    }
    if(step==='photos'&&!flow.baseline&&!d.exterior.length) return 'Add at least one exterior photo.';
    if(step==='services') {
      if(d.services.some(item=>!item.name.trim())) return 'Name every service, or remove the empty row.';
      if(wise&&d.services.some(item=>!item.detail.trim())) return 'Describe every service.';
    }
    if(step==='prices'&&d.services.some(item=>!(Number(item.amount)>0))) return 'Enter a price above zero for every service.';
    if(step==='contact'&&d.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return 'Enter a valid email address.';
    return '';
  }
  function buildRecord() {
    const d=flow.data, base=flow.baseline?state.offices[flow.id]:{}, current=flow.mode==='edit'?ctx.record('offices',flow.id)||{}:{};
    const value={...current};
    for(const key of ['name','city','address','description','info','hours','phone','email',...(wise?[]:['headline'])]) {
      const text=String(d[key]??'').trim();
      if(flow.baseline&&text===(base[key]??'')) delete value[key]; else if(text||Object.hasOwn(base,key)) value[key]=text; else delete value[key];
    }
    value.market=d.market;
    if(flow.baseline&&d.market===base.market) delete value.market;
    for(const key of ['lat','lon']) {
      if(d[key]==='') continue;
      const number=Number(d[key]);
      if(flow.baseline&&number===base[key]) delete value[key]; else value[key]=number;
    }
    if(d.exterior.length) {value.exterior=[...d.exterior];value.photo=d.exterior[0];}
    else {delete value.exterior;}
    if(d.interior.length) value.interior=[...d.interior]; else delete value.interior;
    if(!flow.baseline) {
      value.services=serviceLines();
      if(!value.services) delete value.services;
      const amenities=d.amenities.map(text=>text.trim()).filter(Boolean).join('\n');
      if(amenities) value.amenities=amenities; else delete value.amenities;
      if(!wise&&d.services.length) value.pricing={currency:d.currency,mode:d.priceMode,amounts:d.services.filter(item=>item.name.trim()).map(item=>Number(item.amount))};
      else delete value.pricing;
    }
    const translations=Object.fromEntries((d.locales||[]).filter(locale=>d.translations[locale]&&Object.keys(d.translations[locale]).length)
      .map(locale=>[locale,Object.fromEntries(Object.entries(d.translations[locale]).filter(([,text])=>String(text).trim()))]));
    if(Object.keys(translations).length) value.translations=translations; else delete value.translations;
    delete value.archived;delete value.redirect;
    if(current.archived) value.archived=false;
    return value;
  }
  function slugFor(name) {
    const base=name.normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80).replace(/-$/,'')||'building';
    let slug=base, n=2;
    while(Object.hasOwn(offices,slug)||Object.hasOwn(state.offices,slug)) slug=base+'-'+n++;
    return slug;
  }
  async function finish(publish) {
    for(const step of steps().slice(0,-1)) {
      const problem=check(step);
      if(problem) {go(step);throw Error(problem);}
    }
    const id=flow.mode==='add'?slugFor(flow.data.name):flow.id;
    if(flow.newMarket&&flow.data.market===flow.newMarket.code) {
      const market=flow.newMarket;
      queueChange({category:'markets',id:market.code,value:{name:market.name.trim(),order:Object.keys(markets).length,
        currency:market.currency,languages:market.languages,defaultLanguage:market.defaultLanguage}});
    }
    queueChange({category:'offices',id,value:buildRecord()});
    const name=flow.data.name;
    flow={brand,step:'home'};
    if(publish) await ctx.saveChanges();
    else {ctx.rerender();show(name+' is ready to save. Select Save changes to publish.');}
  }

  // ---------- Small form helpers ----------
  function input(parent,label,value,onChange,{type='text',choices,required,readOnly,hint,wide,maxLength,field}={}) {
    const wrapper=el('label',parent,'','lf-field'+(wide?' wide':''));
    el('span',wrapper,label,'field-label');
    const node=el(choices?'select':type==='textarea'?'textarea':'input',wrapper);
    if(choices) node.append(...choices.map(choice=>Array.isArray(choice)?new Option(choice[1],choice[0]):new Option(choice)));
    else if(type!=='textarea') node.type=type;
    node.value=value??'';
    node.required=Boolean(required);node.readOnly=Boolean(readOnly)||!editable;
    if(choices&&!editable&&label!=='Preview language'&&label!=='Language edition') node.disabled=true;
    if(maxLength) node.maxLength=maxLength;
    if(field) node.dataset.field=field;
    if(hint) el('span',wrapper,hint,'hint');
    node.addEventListener(choices?'change':'input',()=>onChange(node.value));
    return node;
  }
  function tick(parent,label,checked,onChange) {
    const wrapper=el('label',parent,'','lf-check');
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
  function problem(node,message) {return Object.assign(Error(message),{input:node});}
}

export function openListingAt(location) {pendingOpen=location;}
