// Building listings. Every change (add a country, state or building, edit or
// delete a building) is one short path ending in a preview, then joins the
// staged changes. Nothing reaches the website until Publish To Website.
import {fillOfficeEditions} from './office-translations.js';

const MAX_EXTERIOR=8, MAX_INTERIOR=12, EXTRA_CURRENCIES=['USD','EUR','GBP','AUD'];
const TASKS={add:'Add a building',edit:'Edit a building',delete:'Delete a building'};
let world=null, views=new Map(), pendingOpen=null;

const lines=text=>String(text||'').split('\n').map(line=>line.trim()).filter(Boolean);
const pairs=text=>lines(text).map(line=>{const [name,...rest]=line.split('|');return {name:name.trim(),detail:rest.join('|').trim()};});
const priceText=(currency,amount)=>currency+' '+new Intl.NumberFormat('en',{maximumFractionDigits:amount<100?2:0}).format(amount);
const validCoordinates=({lat,lon})=>Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
const mapEmbed=(lat,lon)=>'https://maps.google.com/maps?q='+lat+','+lon+'&z=16&output=embed';
const languageName=new Intl.DisplayNames(['en'],{type:'language'});
const fold=text=>String(text).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();

export function openListingAt(location) {pendingOpen=location;}
export function resetListing(brand) {views.delete(brand);}
export function hasListingForm(brand) {return ['form','preview'].includes(views.get(brand)?.screen);}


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
  if(!views.has(brand)) views.set(brand,{screen:'country',task:ctx.operation,pick:{}});
  let view=views.get(brand);
  const set=next=>{view=next;views.set(brand,view);};
  const go=(screen,changes={})=>{Object.assign(view,changes,{screen});return ctx.rerender();};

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
  if(ctx.screen!=='changes'&&view.task==='add'&&['country','state'].includes(view.screen)) await loadWorld();

  const root=el('div',panel,'','lf');
  if(ctx.screen==='changes') changes(root);
  else {
    trail(root);
    const body=el('section',root,'','lf-body');
    ({country:pickCountry,state:pickState,building:pickBuilding,form,preview,delete:confirmDelete})[view.screen]?.(body);
  }

  function changes(parent) {
    const rows=ctx.allChanges();
    el('h3',parent,rows.length?'Staged changes':'No staged changes in this session','lf-title');
    el('p',parent,rows.length?'These go to the website together when you select Publish To Website.':'Changes you stage appear here until you publish them.','lf-lead');
    if(rows.length) {
      const list=el('ul',parent,'','lf-changes');
      for(const {brand:owner,change} of rows) {
        const info=summarize(change);
        const item=el('li',list,'','lf-change');
        el('span',item,info.action,'lf-badge '+info.action);
        const text=el('span',item,'','lf-change-text');
        el('strong',text,info.label);el('small',text,info.kind+' · '+(owner==='workwise'?'Work Wise':'CEO SUITE'));
        if(owner===brand&&change.category==='offices'&&!change.value?.archived&&offices[change.id]&&editable) button(item,'Edit',()=>ctx.editOffice(change.id),'lf-link');
        if(editable) button(item,'Discard',async()=>{
          if(!await ask({title:'Discard this change?',description:info.label+' '+info.action+'. This cannot be undone.',accept:'Discard',cancel:'Keep it'})) return;
          ctx.discard(owner,change);
          await ctx.rerender();
        },'lf-link danger');
      }
    }
  }
  // ---------- Breadcrumb trail ----------
  function trail(parent) {
    const nav=el('nav',parent,'','lf-trail');nav.setAttribute('aria-label','Change progress');
    const crumbs=[['Action',()=>leave()],[TASKS[view.task],null]];
    const {country,state:place}=view.pick||{};
    if(country) crumbs.push([country.name,()=>go('country',{pick:{},data:null,id:null})]);
    if(place) crumbs.push([place.name,()=>go('state',{pick:{country},data:null,id:null})]);
    if(view.id&&['form','preview','delete'].includes(view.screen)) crumbs.push([offices[view.id]?.name||'Building',()=>go(view.task==='delete'?'delete':'form')]);
    else if(view.screen==='form'||view.screen==='preview') crumbs.push(['New building',view.screen==='preview'?()=>go('form'):null]);
    if(view.screen==='preview') crumbs.push(['Preview',null]);
    crumbs.forEach(([label,fn],i)=>{
      if(i) el('span',nav,'›','lf-sep');
      if(fn&&i<crumbs.length-1) button(nav,label,async()=>{
        if(i>0&&i<4&&['form','preview'].includes(view.screen)&&view.data&&
          !await ask({title:'Leave this form?',description:'Unstaged edits to this building will be cleared.',accept:'Leave',cancel:'Keep editing'})) return;
        await fn();
      },'lf-crumb');
      else el('span',nav,label,'lf-crumb current');
    });
  }
  async function leave() {
    if(view.data&&!await ask({title:'Leave this change?',description:'What you entered here is discarded. Staged changes stay.',accept:'Leave',cancel:'Keep editing'})) return;
    await ctx.back();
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
      const shown=items.filter(item=>!term||fold(item.label).includes(term)||item.code===term);
      for(const item of shown) {
        const row=button(list,'',()=>choose(item),'lf-option');
        if(item.icon) el('span',row,item.icon,'lf-flag');
        el('strong',row,item.label);if(item.detail) el('small',row,item.detail);
      }
      if(!shown.length) el('p',list,empty,'lf-note');
      if(other&&term&&!shown.some(item=>fold(item.label)===term)) button(list,'Use “'+search.value.trim()+'”',()=>other(search.value.trim()),'lf-option add');
    }
    search.oninput=paint;paint();
    requestAnimationFrame(()=>search.focus({preventScroll:true}));
  }
  function pickCountry(parent) {
    heading(parent,'Choose a country');
    const adding=view.task==='add';
    const existing=activeMarkets().filter(([code])=>adding||statesOn(code,view.task==='edit').length);
    const items=existing.map(([code,market])=>({code,label:market.name,detail:market.currency}));
    if(adding&&!wise) for(const [code,row] of Object.entries(world.countries)) {
      if(markets[code.toLowerCase()]&&!markets[code.toLowerCase()].archived) continue;
      items.push({code:code.toLowerCase(),label:row.name,detail:row.currency,row});
    }
    searchList(parent,'Search countries',items.sort((a,b)=>a.label.localeCompare(b.label,'en')),item=>{
      const country={code:item.code,name:item.label};
      if(item.row) Object.assign(country,{isNew:true,currency:item.row.currency,languages:[...item.row.languages],suggestedLanguages:item.row.languages,defaultLanguage:item.row.languages[0]});
      return go('state',{pick:{country}});
    });
  }
  function pickState(parent) {
    const {country}=view.pick;
    heading(parent,'Choose a state in '+country.name);
    const adding=view.task==='add';
    const existing=statesOn(country.code,view.task==='edit');
    const known=adding?world.countries[country.code.toUpperCase()]?.states||[]:[];
    const names=new Map(known.map(name=>[fold(name),name]));
    for(const name of existing) names.set(fold(name),name);
    if(wise) names.set('hong kong','Hong Kong');
    const items=[...names.values()].sort((a,b)=>a.localeCompare(b,'en')).map(name=>{
      const count=buildingsIn(country.code,name).filter(([,row])=>!row.archived).length;
      return {label:name,detail:count?count+(count===1?' building':' buildings'):''};
    });
    searchList(parent,'Search states',items,item=>pickPlace(item.label),adding&&!wise?
      {other:pickPlace,empty:'No matching state. You can use the name you typed.'}:{});
  }
  function pickPlace(name) {
    view.pick.state={name,isNew:!statesOn(view.pick.country.code,true).includes(name)};
    if(view.task!=='add') return go('building');
    return openForm();
  }
  function pickBuilding(parent) {
    const {country,state:place}=view.pick;
    heading(parent,view.task==='delete'?'Which building do you want to delete?':'Which building do you want to edit?');
    const rows=buildingsIn(country.code,place.name).filter(([,row])=>view.task==='edit'||!row.archived);
    const items=rows.map(([id,row])=>({id,label:row.name,detail:row.archived?'Deleted · select to bring back':row.address}));
    searchList(parent,'Search buildings',items,item=>{
      if(offices[item.id].archived) return restore(item.id);
      if(view.task==='delete') {view.id=item.id;return go('delete');}
      return startEdit(item.id);
    });
  }
  async function restore(id) {
    const row=offices[id];
    if(!await ask({title:'Bring '+row.name+' back?',description:'It is staged and returns to the website when you publish.',accept:'Bring back'})) return;
    const {redirect,...rest}=ctx.record('offices',id)||{};
    queueChange({category:'offices',id,value:{...rest,archived:false},summary:{label:row.name,action:'restored',kind:'Building'}});
    await finish(row.name+' is staged to come back.');
  }

  // ---------- One-page building form ----------
  function blank() {
    return {name:'',address:'',headline:'',description:'',info:'',lat:'',lon:'',hours:'',phone:'',email:'',
      exterior:[],interior:[],services:[],amenities:[],currency:'',priceMode:'auto',translations:{},locales:null};
  }
  function openForm() {
    view.id=null;view.baseline=false;view.data=blank();
    view.data.currency=view.pick.country.currency||markets[view.pick.country.code]?.currency||'';
    return go('form');
  }
  function startEdit(id,render=true) {
    const row=offices[id];
    const services=pairs(row.services);
    set({task:'edit',screen:'form',id,baseline:isBaseline(id),
      pick:{country:{code:row.market,name:markets[row.market]?.name||row.market},state:{name:row.city}},
      data:{...blank(),...Object.fromEntries(['name','address','headline','description','info','hours','phone','email'].map(key=>[key,row[key]??''])),
        lat:row.lat??'',lon:row.lon??'',exterior:[...(row.exterior||(row.photo?[row.photo]:[]))],interior:[...(row.interior||[])],
        services:services.map((service,i)=>({name:service.name,detail:service.detail,amount:row.pricing?.amounts?.[i]??''})),
        amenities:lines(row.amenities),currency:row.pricing?.currency||markets[row.market]?.currency||'',priceMode:row.pricing?.mode||'auto',
        translations:structuredClone(row.translations||{}),locales:Object.keys(row.translations||{}),
        original:isBaseline(id)&&row.originalPhoto?endpoint('/office-photo/'+id):null}});
    if(render) return ctx.rerender();
  }
  function form(parent) {
    const d=view.data, {country,state:place}=view.pick, adding=!view.id;
    heading(parent,adding?'New building in '+place.name:'Edit '+(offices[view.id]?.name||'building'),
      adding?'Everything about the building is on this page.':'Change anything on this page, then preview.');
    let languageSection;
    if(country.isNew) countrySettings(parent,()=>{languageSection.replaceChildren(languageSection.firstChild);languages(languageSection);});
    section(parent,'Location',box=>{
      const grid=el('div',box,'','lf-fields');
      const fixed=el('p',grid,'','lf-fixed wide');fixed.textContent=(wise?'':country.name+' · ')+place.name;
      const address=field(grid,'Full address',d.address,value=>d.address=value,{wide:true,key:'address'});
      const pin=el('div',box,'','lf-pin');
      const tools=el('div',pin,'','actions');
      const status=el('p',pin,'','lf-note');status.setAttribute('aria-live','polite');
      const matches=el('div',pin,'','lf-matches');
      const frame=el('div',pin,'','lf-map');
      const adjust=el('details',pin);el('summary',adjust,'Enter coordinates manually');
      const coords=el('div',adjust,'','lf-fields');
      let lookup=0;
      const changeCoordinate=(key,value)=>{
        lookup++;
        d[key]=value===''?'':Number(value);
        matches.replaceChildren();
        paint();
      };
      const lat=field(coords,'Latitude',d.lat,value=>changeCoordinate('lat',value),{type:'number',key:'lat'});
      const lon=field(coords,'Longitude',d.lon,value=>changeCoordinate('lon',value),{type:'number',key:'lon'});
      lat.step=lon.step='any';
      lat.min=-90;lat.max=90;lon.min=-180;lon.max=180;
      function paint() {
        frame.replaceChildren();
        if(!validCoordinates(d)) {
          status.textContent='Search for the address or enter latitude and longitude.';
          return;
        }
        const map=el('iframe',frame);map.src=mapEmbed(d.lat,d.lon);map.title='Map pin for '+(d.name||'the building');
        const link=el('a',status);
        status.replaceChildren('Pin at '+d.lat+', '+d.lon+'. Check it against the address. ',link);
        link.textContent='Open in Google Maps';
        link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.lat+','+d.lon);
        link.target='_blank';link.rel='noopener noreferrer';
      }
      if(editable) {
        const locate=button(tools,'Find on map',async()=>{
          const query=d.address.trim();
          if(query.length<3) throw Object.assign(Error('Enter a full address first.'),{input:address});
          const id=++lookup;
          status.textContent='Finding the address…';matches.replaceChildren();
          try {
            const result=await api(endpoint('/map-matches'),{method:'POST',json:{address:query,market:country.code},quiet:true});
            if(id!==lookup||!pin.isConnected) return;
            if(!result.matches.length) {status.textContent='Address not found. Try including the city or enter coordinates manually.';return;}
            const choose=spot=>{d.lat=spot.lat;d.lon=spot.lon;lat.value=spot.lat;lon.value=spot.lon;paint();};
            choose(result.matches[0]);
            el('p',matches,'Matched '+result.matches[0].label,'lf-note');
            for(const spot of result.matches.slice(1)) button(matches,spot.label,()=>{
              choose(spot);
              matches.replaceChildren();
              el('p',matches,'Matched '+spot.label,'lf-note');
            },'lf-link');
          } catch(error) {if(id===lookup) status.textContent=error.message;}
        },'lf-button quiet');
        locate.disabled=d.address.trim().length<3;
        const credit=el('a',tools,'© OpenStreetMap contributors','lf-note');
        credit.href='https://www.openstreetmap.org/copyright';credit.target='_blank';credit.rel='noopener noreferrer';
        address.addEventListener('input',()=>{
          lookup++;
          d.lat=d.lon=lat.value=lon.value='';
          locate.disabled=d.address.trim().length<3;
          matches.replaceChildren();
          paint();
        });
      }
      paint();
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
    section(parent,'Languages',box=>{languageSection=box;languages(box);});
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Cancel',()=>leave(),'lf-button quiet');
    button(actions,'Preview change',async()=>{
      const problem=check();
      if(problem) {
        if(problem.key==='review-locale') await ctx.rerender();
        throw Object.assign(Error(problem.message),{input:ctx.panel.querySelector('[data-field="'+problem.key+'"]')});
      }
      await go('preview');
    });
  }
  function section(parent,title,fill) {
    const box=el('section',parent,'','lf-section');
    el('h4',box,title);
    fill(box);
  }
  function countrySettings(parent,updateLanguages) {
    const country=view.pick.country;
    section(parent,'New country settings',box=>{
      const grid=el('div',box,'','lf-fields');
      field(grid,'Currency',country.currency,value=>country.currency=value.toUpperCase().slice(0,3),{key:'currency',maxLength:3});
      const langs=el('div',box,'','lf-chips');
      el('span',langs,'Languages of the '+country.name+' website','field-label');
      const known=[...new Set([...country.suggestedLanguages,'en','zh','ms','id','th','vi','ko','ja','fil','fr','de','es','ar','hi'])];
      for(const lang of known) chip(langs,languageName.of(lang)||lang,country.languages.includes(lang),on=>{
        country.languages=on?[...new Set([...country.languages,lang])]:country.languages.filter(value=>value!==lang);
        if(!country.languages.includes(country.defaultLanguage)) country.defaultLanguage=country.languages[0]||'';
        updateLanguages();
      });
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
    d.locales??=all.filter(edition=>edition.locale==='en-'+code).map(edition=>edition.locale);
    el('p',box,'The building shows on every country website. Ticked languages get its text; the rest show English.','lf-note');
    const tools=el('div',box,'','lf-tools');
    d.locales=d.locales.filter(id=>all.some(edition=>edition.locale===id));
    const selectAll=chip(tools,'Select all',d.locales.length===all.length,on=>{d.locales=on?all.map(edition=>edition.locale):[];ctx.rerender();});
    selectAll.closest('label').classList.add('strong');
    if(editable) button(tools,'Auto translate everything',()=>translateAll(),'lf-button');
    const groups=new Map();
    for(const edition of all) groups.set(edition.country,[...(groups.get(edition.country)||[]),edition]);
    const grid=el('div',box,'','lf-language-grid');
    const review=el('div',box);
    for(const [country,list] of groups) {
      const group=el('fieldset',grid,'','lf-language');el('legend',group,country);
      for(const edition of list) chip(group,edition.label,d.locales.includes(edition.locale),on=>{
        d.locales=on?[...new Set([...d.locales,edition.locale])]:d.locales.filter(locale=>locale!==edition.locale);
        selectAll.checked=d.locales.length===all.length;
        review.replaceChildren();
        reviewEditions(review);
      });
    }
    reviewEditions(review);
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
  async function translateAll(replace=false) {
    const d=view.data;
    if(!d.locales.length) throw Error('Tick at least one language first.');
    if(!d.name.trim()) throw Error('Enter the building name first.');
    if(replace&&!await ask({title:'Retranslate selected editions?',
      description:'Successful translations will replace the existing text for these editions.',
      accept:'Retranslate',cancel:'Keep existing translations'})) return;
    show(replace?'Retranslating selected editions…':'Filling missing translations…');
    const translations=replace?{}:d.translations;
    const failures=new Set();
    const {filled,failed}=await fillOfficeEditions({editions:d.locales,translations,source:source(),
      keepPrices:!wise,translate:ctx.translate,onError:error=>failures.add(error.message)});
    if(replace) for(const [edition,copy] of Object.entries(translations)) {
      const prices=pairs(d.translations[edition]?.services);
      if(!wise&&d.priceMode==='manual'&&prices.length&&copy.services) {
        copy.services=pairs(copy.services).map((row,index)=>row.name+' | '+(prices[index]?.detail||row.detail)).join('\n');
      }
      d.translations[edition]=copy;
    }
    view.reviewOpen=true;
    await ctx.rerender();
    show(failed.length?'Translation unavailable for '+failed.join(', ')+'. '+[...failures].join(' ')+' Retry, or type those languages yourself.':
      filled?'Translations are ready to review.':'The selected editions already have translations for these fields.',Boolean(failed.length));
  }
  function reviewEditions(box) {
    const d=view.data;
    if(!d.locales.length) return;
    const details=el('details',box,'','lf-review');
    details.open=Boolean(view.reviewOpen);details.ontoggle=()=>{if(details.isConnected) view.reviewOpen=details.open;};
    el('summary',details,'Check or edit each language');
    const pick=field(details,'Language',d.reviewLocale&&d.locales.includes(d.reviewLocale)?d.reviewLocale:d.locales[0],
      value=>{d.reviewLocale=value;paint();},{choices:d.locales.map(locale=>[locale,localeLabel(locale)]),always:true,key:'review-locale'});
    if(editable&&d.locales.some(edition=>Object.values(d.translations[edition]||{}).some(Boolean)))
      button(details,'Retranslate selected editions',()=>translateAll(true),'lf-button quiet');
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
      if(validCoordinates(d)) {const map=el('iframe',el('div',body,'','lf-map'));map.src=mapEmbed(d.lat,d.lon);map.title='Map pin';map.loading='lazy';}
    }
    paint();
    const actions=el('div',parent,'','lf-nav');
    button(actions,'Back to editing',()=>go('form'),'lf-button quiet');
    if(editable) button(actions,'Stage Changes',()=>stage());
  }
  function check() {
    const d=view.data;
    if(view.pick.country.isNew) {
      if(!/^[A-Z]{3}$/.test(view.pick.country.currency)) return {key:'currency',message:'Enter the country’s three-letter currency code.'};
      if(view.pick.country.languages.length>8) return {key:'currency',message:'Choose up to eight languages for the new country.'};
      if(!view.pick.country.languages.length) return {key:'currency',message:'Choose at least one language for the new country.'};
    }
    if(!d.address.trim()) return {key:'address',message:'Enter the full address.'};
    if(!validCoordinates(d)) return {key:'address',message:'Find the address on the map or enter latitude (−90 to 90) and longitude (−180 to 180).'};
    if(!d.name.trim()) return {key:'name',message:'Enter the building name.'};
    if(!view.baseline&&!wise&&!d.headline.trim()) return {key:'headline',message:'Enter a short headline.'};
    if(!view.baseline&&!d.description.trim()) return {key:'description',message:'Enter a description.'};
    if(!view.baseline&&!d.exterior.length) return {key:'exterior',message:'Add at least one exterior photo.'};
    const translationSource=source();
    const translatedFields=Object.keys(translationSource).filter(key=>translationSource[key].trim());
    for(const edition of d.locales||[]) {
      const copy=d.translations[edition];
      if(edition.startsWith('en-')&&!Object.values(copy||{}).some(value=>value.trim())) continue;
      const missing=translatedFields.find(key=>!copy?.[key]?.trim());
      if(missing) {
        view.reviewOpen=true;
        d.reviewLocale=edition;
        return {key:'review-locale',message:'Fill the missing '+missing+' translation for '+localeLabel(edition)+', or clear that edition.'};
      }
    }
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
  async function stage() {
    const problem=check();
    if(problem) {await go('form');throw Error(problem.message);}
    const {country,state:place}=view.pick, name=view.data.name.trim();
    const id=view.id||slugFor(name);
    const kind=place.isNew?'Building · new state '+place.name:'Building';
    const records=[{category:'offices',id,value:record(),summary:{label:name,action:view.id?'edited':'added',kind}}];
    if(country.isNew) records.unshift({category:'markets',id:country.code,value:{name:country.name,order:Object.keys(markets).length,
      currency:country.currency,languages:country.languages,defaultLanguage:country.defaultLanguage||country.languages[0]},
      summary:{label:country.name,action:'added',kind:'Country'}});
    ctx.queueRecords(records);
    await finish(name+' is staged.');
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
    button(actions,'Stage Changes',async()=>{
      const {redirect:previousRedirect,...current}=ctx.record('offices',view.id)||{};
      queueChange({category:'offices',id:view.id,value:{...current,archived:true,...(redirect.value?{redirect:redirect.value}:{})},
        summary:{label:row.name,action:'deleted',kind:'Building'}});
      await finish(row.name+' is staged for deletion.');
    },'lf-button danger');
  }
  async function finish(message) {
    resetListing(brand);
    await ctx.staged(message);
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
  if(world) return;
  const response=await fetch('/admin/world-data.json');
  if(!response.ok) throw Error('The country and state list could not load. Open Action and try again.');
  world=await response.json();
  return world;
}
