// Building listings. Every change (add a country, state or building, edit or
// delete a building) is one short path ending in a preview, then joins the
// staged changes. Nothing reaches the website until Publish To Website.
import {fillOfficeEditions} from './office-translations.js';

const MAX_EXTERIOR=8, MAX_INTERIOR=12;
const TASKS={add:'Add a building',edit:'Edit a building',delete:'Delete a building'};
let world=null, views=new Map(), pendingOpen=null;
export async function countryCatalog(api) {
  world??=await api('/admin/world-data.json');
  return world;
}

const lines=text=>String(text||'').split('\n').map(line=>line.trim()).filter(Boolean);
const pairs=text=>lines(text).map(line=>{const [name,...rest]=line.split('|');return {name:name.trim(),detail:rest.join('|').trim()};});
const detailRows=text=>lines(text).map(line=>{
  const split=line.indexOf(': ');
  return split<0?{name:'',detail:line,legacy:true}:{name:line.slice(0,split),detail:line.slice(split+2)};
});
const detailLines=rows=>rows.map(({name,detail})=>[name.trim(),detail.trim()].filter(Boolean).join(': ')).filter(Boolean).join('\n');
const facilityLines=rows=>rows.map(item=>item.name.trim()).filter(Boolean).join('\n');
const currencyName=new Intl.DisplayNames(['en'],{type:'currency'});
const currencyLabel=code=>/^[A-Z]{3}$/.test(code||'')?code+' · '+currencyName.of(code):'Choose a Currency';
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
  if(change.category==='pages') return {label:change.id==='index.html'?'Home page':change.id.replace(/\.html$/,'').replace(/[-/]/g,' '),action:'edited',kind:'Page text'};
  if(change.category==='media') return {label:'Website photo',action:'replaced',kind:'Photo'};
  return {label:'Contact details',action:'edited',kind:'Contact'};
}

export async function mountListingFlow(ctx) {
  const {make,panel,show,ask,api,endpoint,uploadPhoto,uploadUrl,queueChange,task}=ctx;
  const state=ctx.state(), brand=ctx.brand(), wise=brand==='workwise', editable=ctx.editable();
  const offices=ctx.effective('offices');
  const markets=wise?{hk:{name:'Hong Kong',currency:'HKD',languages:[]}}:ctx.effective('markets');
  if(!views.has(brand)) {
    const task=ctx.operation;
    const direct=wise&&['add','delete'].includes(task);
    const pick=direct?{country:{code:'hk',name:'Hong Kong'},state:{name:'Hong Kong'}}:{};
    const screen=direct?(task==='add'?'form':'building'):'country';
    views.set(brand,{screen,task,pick,...(screen==='form'?{data:{...blank(),currency:'HKD'}}:{})});
  }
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
  if(!wise&&['country','state','form'].includes(view.screen)&&!world) await countryCatalog(api);

  const root=el('div',panel,'','lf');
  trail(root);
  const body=el('section',root,'','lf-body');
  ({country:pickCountry,state:pickState,building:pickBuilding,form,delete:confirmDelete})[view.screen]?.(body);

  // ---------- Breadcrumb trail ----------
  function trail(parent) {
    const nav=el('nav',parent,'','lf-trail');nav.setAttribute('aria-label','Change progress');
    const crumbs=[['Action',()=>leave()],[TASKS[view.task],null]];
    const {country,state:place}=view.pick||{};
    const direct=wise&&['add','delete'].includes(view.task);
    if(country&&!direct) crumbs.push([country.name,()=>go('country',{pick:{},data:null,id:null})]);
    if(place&&!direct) crumbs.push([place.name,()=>go('state',{pick:{country},data:null,id:null})]);
    if(view.id&&['form','delete'].includes(view.screen)) crumbs.push([offices[view.id]?.name||'Building',null]);
    else if(view.screen==='form') crumbs.push(['New building',null]);
    crumbs.forEach(([label,fn],i)=>{
      if(i) el('span',nav,'›','lf-sep');
      if(fn&&i<crumbs.length-1) button(nav,label,async()=>{
        if(i>0&&i<4&&view.screen==='form'&&view.data&&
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
    const deleting=view.task==='delete';
    const rows=wise&&deleting
      ?Object.entries(offices).filter(([id,row])=>!row.archived&&!state.published.offices[id]?.archived&&
        (isBaseline(id)||Object.hasOwn(state.published.offices,id))).sort((a,b)=>a[1].name.localeCompare(b[1].name))
      :buildingsIn(country.code,place.name).filter(([,row])=>!deleting||!row.archived);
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
    return {name:'',address:'',headline:'',description:'',details:[],lat:'',lon:'',hours:'',phone:'',email:'',
      exterior:[],interior:[],services:[],amenities:[],currency:'',priceMode:'auto',translations:{},locales:null};
  }
  function openForm() {
    view.id=null;view.baseline=false;view.data=blank();
    view.data.currency=view.pick.country.currency||markets[view.pick.country.code]?.currency||world?.countries[view.pick.country.code.toUpperCase()]?.currency||'';
    return go('form');
  }
  function startEdit(id,render=true) {
    const row=offices[id];
    const services=pairs(row.services);
    set({task:'edit',screen:'form',id,baseline:isBaseline(id),
      pick:{country:{code:row.market,name:markets[row.market]?.name||row.market},state:{name:row.city}},
      data:{...blank(),...Object.fromEntries(['name','address','headline','description','hours','phone','email'].map(key=>[key,row[key]??''])),
        details:detailRows(row.info),
        lat:row.lat??'',lon:row.lon??'',exterior:[...(row.exterior||(row.photo?[row.photo]:[]))],interior:[...(row.interior||[])],
        services:services.map((service,i)=>({name:service.name,detail:service.detail,amount:row.pricing?.amounts?.[i]??''})),
        amenities:lines(row.amenities).map(name=>({name})),currency:row.pricing?.currency||markets[row.market]?.currency||world?.countries[row.market.toUpperCase()]?.currency||'',priceMode:row.pricing?.mode||'auto',
        translations:structuredClone(row.translations||{}),locales:Object.keys(row.translations||{}),
        original:isBaseline(id)&&row.originalPhoto?endpoint('/office-photo/'+id):null}});
    if(render) return ctx.rerender();
  }
  function form(parent) {
    const d=view.data, {country,state:place}=view.pick, adding=!view.id;
    heading(parent,adding?'New building in '+place.name:'Edit '+(offices[view.id]?.name||'building'),
      adding?'Everything about the building is on this page.':'Change anything on this page, then preview.');
    el('p',parent,'Fields marked with * are required. You can leave unused rows blank.','lf-note');
    let languageSection;
    if(country.isNew) countrySettings(parent,()=>{languageSection.replaceChildren(languageSection.firstChild);languages(languageSection);});
    section(parent,'Location',box=>{
      const grid=el('div',box,'','lf-fields');
      const fixed=el('p',grid,'','lf-fixed wide');fixed.textContent=(wise?'':country.name+' · ')+place.name;
      const address=field(grid,'Full Address',d.address,value=>d.address=value,{wide:true,key:'address',required:true});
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
      const lat=field(coords,'Latitude',d.lat,value=>changeCoordinate('lat',value),{type:'number',key:'lat',required:true});
      const lon=field(coords,'Longitude',d.lon,value=>changeCoordinate('lon',value),{type:'number',key:'lon',required:true});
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
            const result=await api(endpoint('/map-matches'),{method:'POST',json:{address:query,market:country.code}});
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
      field(grid,'Building Name',d.name,value=>d.name=value,{key:'name',required:true});
      if(!wise) field(grid,'Short Headline',d.headline,value=>d.headline=value,{key:'headline',required:!view.baseline,placeholder:'e.g. Grade A offices in the CBD'});
      field(grid,'Description',d.description,value=>d.description=value,{type:'textarea',wide:true,key:'description',required:!view.baseline});
      rowFields(box,'Building Details',d.details,[
        ['name','Detail Name','detail-name',{required:true}],['detail','Detail Description','detail-text',{required:true}]
      ]);
    });
    section(parent,'Photos',box=>{
      gallery(box,'Exterior','exterior',MAX_EXTERIOR,'Shown on the globe, cards and menus. The first is the main photo.');
      gallery(box,'Interior','interior',MAX_INTERIOR,'Shown on the building’s own page.');
    });
    if(!view.baseline) section(parent,wise?'Services':'Services and prices',box=>services(box));
    else section(parent,'Services and prices',box=>{
      el('p',box,'Use the building page to edit its services, prices and other page text.','lf-note');
      if(state.pages.includes(state.officeRoutes[view.id])) button(box,'Edit Building Page',
        ()=>ctx.openBuildingPage(view.id,country.code,d.reviewLocale,JSON.stringify(d)!==view.initialData),'lf-button quiet');
    });
    section(parent,'Contact',box=>{
      const grid=el('div',box,'','lf-fields');
      field(grid,'Phone',d.phone,value=>d.phone=value,{type:'tel',key:'phone',placeholder:'+65 6123 4567'});
      field(grid,'Email',d.email,value=>d.email=value,{type:'email',key:'email'});
      field(grid,'Opening hours',d.hours,value=>d.hours=value,{key:'hours',placeholder:'Mon–Fri 9:00–18:00'});
    });
    section(parent,'Languages',box=>{languageSection=box;languages(box);});
    if(view.baseline) view.initialData??=JSON.stringify(d);
    const actions=el('div',parent,'','lf-nav');
    const inlinePreview=el('section',parent,'','action-preview');
    inlinePreview.hidden=true;
    button(actions,'Cancel',()=>leave(),'lf-button quiet');
    button(actions,'Preview change',async()=>{
      const problem=check();
      if(problem) {
        if(problem.key==='review-locale') await ctx.rerender();
        throw Object.assign(Error(problem.message),{input:ctx.panel.querySelector('[data-field="'+problem.key+'"]')});
      }
      inlinePreview.replaceChildren();
      inlinePreview.hidden=false;
      preview(inlinePreview,()=>parent.scrollIntoView({block:'start'}));
      inlinePreview.scrollIntoView({block:'start'});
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
      if(world.countries[country.code.toUpperCase()]?.currency) el('p',grid,currencyLabel(country.currency),'lf-fixed');
      else {
        const currency=field(grid,'Currency Code',country.currency,value=>{country.currency=value.toUpperCase();},{key:'currency',maxLength:3,required:true});
        currency.onchange=task(async()=>{view.data.currency=country.currency;await ctx.rerender();});
        el('p',grid,'This territory has no official currency. Enter the code you will use for prices.','lf-note');
      }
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
    const heading=el('h5',box,title);
    if(key==='exterior'&&!view.baseline) heading.className='required-label';
    el('p',box,hint,'lf-note');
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
  function rowFields(box,title,items,columns,onUpdate=()=>{}) {
    const group=el('fieldset',box,'','lf-row-group');
    el('legend',group,title);
    const blankRow=()=>Object.fromEntries(columns.map(([key])=>[key,'']));
    if(!items.length) items.push(blankRow());
    const holder=el('div',group,'','lf-rows');
    function paint() {
      holder.replaceChildren();
      items.forEach((item,index)=>{
        const row=el('div',holder,'','lf-row');
        for(const [key,label,id,options={}] of columns) {
          const {kind,...settings}=options;
          const input=field(row,label,item[key],value=>{
            item[key]=value;
            onUpdate();
          },{...settings,key:id+'-'+index,required:options.required&&!item.legacy});
          if(kind==='money') {
            const prefix=el('span',null,currencyLabel(view.data.currency),'currency-prefix');
            prefix.setAttribute('aria-hidden','true');
            input.setAttribute('aria-label',label);
            input.setAttribute('aria-description',prefix.textContent);
            const amount=el('span',null,'','currency-input');
            input.before(amount);
            amount.append(prefix,input);
            input.min='0';input.step='any';
          }
        }
        if(editable) {
          const remove=button(row,'Remove',()=>{
            items.splice(index,1);
            if(!items.length) items.push(blankRow());
            onUpdate();paint();
            requestAnimationFrame(()=>holder.querySelectorAll('.lf-row')[Math.min(index,items.length-1)]?.querySelector('input')?.focus());
          },'lf-link');
          remove.setAttribute('aria-label','Remove '+title+' Row '+(index+1));
        }
      });
    }
    paint();
    if(editable) button(group,'+ Add Row',()=>{
      items.push(blankRow());paint();
      requestAnimationFrame(()=>holder.lastElementChild?.querySelector('input')?.focus());
    },'lf-button quiet').setAttribute('aria-label','Add '+title+' Row');
  }
  function services(box) {
    const d=view.data;
    rowFields(box,'Services',d.services,[
      ['name','Service Name','service',{required:true}],
      wise?['detail','Service Description','detail',{required:true}]:['amount','Price','amount',{type:'number',kind:'money',required:true}]
    ]);
    if(!wise) {
      const modes=el('div',box,'','lf-modes');
      radio(modes,'price-mode','Convert for Each Country','Other language editions show this price in their own currency, updated every time you publish.',d.priceMode==='auto',()=>{d.priceMode='auto';});
      radio(modes,'price-mode','Set Prices by Country','Enter the price for each language under Languages.',d.priceMode==='manual',()=>{d.priceMode='manual';});
    }
    rowFields(box,'Facilities',d.amenities,[['name','Facility','facility']]);
  }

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
    return {name:d.name,city:view.pick.state.name,address:d.address,headline:wise?'':d.headline,description:d.description,info:detailLines(d.details),hours:d.hours,
      amenities:facilityLines(d.amenities),services:serviceLines()};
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
    const {filled,failed}=await ctx.loadingWhile(()=>fillOfficeEditions({editions:d.locales,translations,source:source(),
      keepPrices:!wise,translate:ctx.translate,onError:error=>failures.add(error.message)}));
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
      ['description','Translated description'],['hours','Translated opening hours']];
    function paint() {
      fields.replaceChildren();
      const copy=d.translations[pick.value]||={};
      const update=(key,value)=>{if(value.trim()) copy[key]=value;else delete copy[key];};
      for(const [key,label] of keys) field(fields,label,copy[key]??'',value=>update(key,value),
        {key:'language-'+key,type:key==='description'?'textarea':'text',wide:['description','address'].includes(key)});
      const rows=el('div',fields,'','wide');
      const info=detailRows(copy.info);
      rowFields(rows,'Translated Building Details',info,[['name','Detail Name','language-info-name'],
        ['detail','Detail Description','language-info-description']],()=>update('info',detailLines(info)));
      const facilities=lines(copy.amenities).map(name=>({name}));
      rowFields(rows,'Translated Facilities',facilities,[['name','Facility','language-facility']],()=>update('amenities',facilityLines(facilities)));
      const services=pairs(copy.services);
      rowFields(rows,'Translated Services',services,[['name','Service Name','language-service'],
        ['detail',wise?'Service Description':'Price','language-service-detail']],()=>update('services',
        services.filter(item=>item.name.trim()||item.detail.trim()).map(item=>item.name.trim()+' | '+item.detail.trim()).join('\n')));
    }
    paint();
  }

  // ---------- Preview of one change ----------
  function preview(parent,backToForm) {
    const d=view.data, copyOf=locale=>({...source(),...(locale?d.translations[locale]:{})});
    heading(parent,'Building Preview','Review the building before staging it.');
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
    button(actions,'Back to editing',backToForm,'lf-button quiet');
    const openWebsite=ctx.websitePreview(parent,'Building on the Website');
    button(actions,'View Building Page',async()=>{
      const problem=check();
      if(problem) throw Error(problem.message);
      const records=editable?buildingChanges():[];
      const id=view.id||records.find(row=>row.category==='offices')?.id;
      if(!id) return;
      const locale=pick.value||d.locales?.find(code=>code.startsWith('en-'))||d.locales?.[0];
      await openWebsite({page:state.officeRoutes[id]||'location/'+id+'.html',records,locale});
    },'lf-button quiet');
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
    const incomplete=d.details.findIndex(item=>(item.name.trim()||item.detail.trim())&&(!item.detail.trim()||(!item.legacy&&!item.name.trim())));
    if(incomplete>=0) return {key:(!d.details[incomplete].name.trim()?'detail-name-':'detail-text-')+incomplete,message:'Enter a name and description for this detail, or clear the row.'};
    const used=item=>item.name.trim()||String(item.amount??'').trim()||item.detail?.trim();
    const unnamed=d.services.findIndex(item=>used(item)&&!item.name.trim());
    if(unnamed>=0) return {key:'service-'+unnamed,message:'Name every service, or remove the empty row.'};
    if(wise) {const missing=d.services.findIndex(item=>used(item)&&!item.detail?.trim());if(missing>=0) return {key:'detail-'+missing,message:'Describe every service.'};}
    else {const missing=d.services.findIndex(item=>used(item)&&!(Number(item.amount)>0));if(missing>=0) return {key:'amount-'+missing,message:'Enter a price above zero for every service.'};}
    if(d.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return {key:'email',message:'Enter a valid email address.'};
    return null;
  }
  function record() {
    const d=view.data, base=view.baseline?state.offices[view.id]:{}, current=view.id?ctx.record('offices',view.id)||{}:{};
    const value={...current};
    const text={name:d.name,city:view.pick.state.name,address:d.address,description:d.description,info:detailLines(d.details),hours:d.hours,phone:d.phone,email:d.email,...(wise?{}:{headline:d.headline})};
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
      const amenities=facilityLines(d.amenities);if(amenities) value.amenities=amenities; else delete value.amenities;
      if(!wise&&value.services) value.pricing={currency:d.currency,mode:d.priceMode,amounts:d.services.filter(item=>item.name.trim()).map(item=>Number(item.amount))};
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
  function buildingChanges() {
    const {country,state:place}=view.pick, name=view.data.name.trim();
    const id=view.id||slugFor(name);
    const kind=place.isNew?'Building · new state '+place.name:'Building';
    const records=[{category:'offices',id,value:record(),summary:{label:name,action:view.id?'edited':'added',kind}}];
    if(country.isNew) records.unshift({category:'markets',id:country.code,value:{name:country.name,order:Object.keys(markets).length,
      currency:country.currency,languages:country.languages,defaultLanguage:country.defaultLanguage||country.languages[0]},
      summary:{label:country.name,action:'added',kind:'Country'}});
    return records;
  }
  async function stage() {
    const problem=check();
    if(problem) {await go('form');throw Error(problem.message);}
    ctx.queueRecords(buildingChanges());
    await finish(view.data.name.trim()+' is staged.');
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
    const openWebsite=ctx.websitePreview(parent,'Building on the Website');
    button(actions,'View Building Page',()=>openWebsite({page:state.officeRoutes[view.id]||'location/'+view.id+'.html'}),'lf-button quiet');
    button(actions,'Preview Removal',()=>openWebsite({page:'locations.html',records:[removal()]}),'lf-button quiet');
    button(actions,'Cancel',()=>leave(),'lf-button quiet');
    function removal() {
      const {redirect:previousRedirect,...current}=ctx.record('offices',view.id)||{};
      return {category:'offices',id:view.id,value:{...current,archived:true,...(redirect.value?{redirect:redirect.value}:{})},
        summary:{label:row.name,action:'deleted',kind:'Building'}};
    }
    button(actions,'Stage Changes',async()=>{
      queueChange(removal());
      await finish(row.name+' is staged for deletion.');
    },'lf-button danger');
  }
  async function finish(message) {
    resetListing(brand);
    await ctx.staged(message);
  }

  // ---------- Small controls ----------
  function field(parent,label,value,onChange,{type='text',choices,hint,wide,maxLength,key,placeholder,always,required}={}) {
    const wrapper=el('label',parent,'','lf-field'+(wide?' wide':''));
    el('span',wrapper,label,required?'field-label required-label':'field-label');
    const node=el(choices?'select':type==='textarea'?'textarea':'input',wrapper);
    if(choices) node.append(...choices.map(choice=>Array.isArray(choice)?new Option(choice[1],choice[0]):new Option(choice)));
    else if(type!=='textarea') node.type=type;
    node.value=value??'';
    if(!editable&&!always) {if(choices) node.disabled=true; else node.readOnly=true;}
    if(required) node.required=true;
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
