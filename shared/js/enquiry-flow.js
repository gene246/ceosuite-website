/* Progressive enquiry UI. Source forms remain the schema and no-script fallback. */
import {countryGroups, directory} from './location-directory.js';
import {mountClock} from './enquiry-clock.js';
import {officeInstant,zonedParts} from './enquiry-time.js';
const sheet = new URL('../css/enquiry-flow.css', import.meta.url);
if (!document.querySelector(`link[href="${sheet.href}"]`)) {
  const link=document.createElement('link');link.rel='stylesheet';link.href=sheet;document.head.append(link);
}
const node=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e;};
const button=(parent,text,click,cls='ef-button')=>{const e=node('button',parent,text,cls);e.type='button';e.addEventListener('click',click);return e;};
const officeZones={'Singapore':'Asia/Singapore','China':'Asia/Shanghai','Hong Kong':'Asia/Hong_Kong','Indonesia':'Asia/Jakarta','Malaysia':'Asia/Kuala_Lumpur','Philippines':'Asia/Manila','South Korea':'Asia/Seoul','Thailand':'Asia/Bangkok','Vietnam':'Asia/Ho_Chi_Minh'};
const isoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const purposeHints={general:'Find the right workspace or ask us a question.',tour:'Experience an office in person.',meetingRoom:'Plan a meeting or an event.',serviceBooking:'Find a workspace or service for your team.',partner:'Talk to us about your property.',booking:'Choose a workspace and your preferred schedule.'};

function mount() {
  const main=document.querySelector('main'),source=main?.querySelector('[data-enquiry-options]');
  if(!source || main.querySelector('.enquiry-flow'))return;
  const select=source.querySelector('[name=enquiryType]');
  if(!select)return;
  const wise=document.documentElement.dataset.site==='workwise';
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:wise?'Asia/Hong_Kong':officeZones[directory.find(o=>o.name===answers.get(purpose)?.location)?.country]||'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const sources=new Map(), answers=new Map();
  const timePreferences=new Map();
  for(const option of select.options) {
    const form=main.querySelector(`[data-enquiry-panel="${option.value}"] form[data-contact-form]`);
    if(!form)continue;
    const fields=[...form.querySelectorAll('.field input,.field select,.field textarea')].filter(e=>e.name && e.type!=='hidden').map(e=>({
      name:e.name,label:(e.closest('.field').querySelector(':scope > span')?.textContent||e.name).replace(/\s*\*\s*/g,'').trim(),
      type:e.tagName==='SELECT'?'choice':e.tagName==='TEXTAREA'?'textarea':e.type,required:e.required,value:e.value,
      options:e.options?[...e.options].filter(o=>o.value).map(o=>({value:o.value,label:o.label})):null,
      min:e.min,max:e.max,autocomplete:e.autocomplete,fill:e.dataset.fill,placeholder:e.placeholder
    }));
    // The visitor replies through their chosen app; no separate contact or notes screen.
    for(let i=fields.length-1;i>=0;i--) {
      if(['email','phone','contact'].includes(fields[i].name)||fields[i].type==='textarea'||(fields[i].name==='company'&&option.value!=='partner'))fields.splice(i,1);
    }
    if(option.value==='partner'&&!fields.some(f=>f.name==='company'))fields.push({name:'company',label:'Company Name',type:'text',required:true,autocomplete:'organization'});
    for(const f of fields) {
      f.label=f.name==='company'?'Company Name':f.label.replace(/\b\w/g,c=>c.toUpperCase());
      if(f.options)f.options=f.options.filter(o=>!/not sure yet/i.test(o.label));
    }
    const officeField=fields.find(f=>f.name==='location'&&f.fill==='locations');
    if(officeField) {
      officeField.options.forEach(o=>{const office=directory.find(l=>l.name===o.value||l.name.replace(/^Work Wise /,'')===o.value);o.city=office?.city||o.label.split(' – ')[1];});
      if(officeField.options.every(o=>o.city))fields.unshift({name:'cityChoice',label:'State',type:'choice',required:true,
        value:officeField.options.find(o=>o.value===officeField.value)?.city||'',options:[...new Set(officeField.options.map(o=>o.city))].map(c=>({label:c,value:c}))});
    }
    if(!wise) {
      if(option.value==='partner')fields.find(f=>f.name==='location').label='Property Location';
      if(option.value==='meetingRoom')fields.push({name:'duration',label:'Duration',type:'choice',options:['30 Minutes','1 Hour','2 Hours','Half Day','Full Day'].map(value=>({value,label:value})),required:false});
    }
    sources.set(option.value,{title:option.label,template:form.dataset.template,fields,hosted:form.querySelector('.workwise-source-link')?.href});
    answers.set(option.value,Object.fromEntries(fields.map(f=>[f.name,f.value||''])));
  }
  const booking= sources.get('booking');
  let spaceRules=[],officeRules=[];
  if(booking) {
    booking.hosted=main.querySelector('[data-hosted-booking]')?.href;
    spaceRules=[...main.querySelectorAll('#booking-step1 [name="space-type"]')].map(e=>({value:e.value,label:e.value,sku:e.dataset.sku,id:e.id,rate:Number(e.dataset.price)}));
    officeRules=[...main.querySelectorAll('#booking-step1 [name="location"]')].map(e=>({value:e.value,label:e.value,spaces:JSON.parse(e.dataset.spaces||'[]')}));
    booking.fields.find(f=>f.name==='space').options=spaceRules;
    booking.fields.find(f=>f.name==='location').required=true;
    booking.fields.push({name:'endTime',label:'End Time',type:'time',min:'07:00',max:'23:00'});
    answers.get('booking').duration||='Hourly';
  }
  // Snapshot URL-prefilled fields, including room notes, before hiding originals.
  const query=new URLSearchParams(location.search);
  for(const values of answers.values())if(query.has('room'))values.message=query.get('room');
  if(!wise&&query.has('location')) {
    const office=window.CEO_LOCATIONS?.find(o=>o.slug===query.get('location'));
    if(office)for(const [key,schema] of sources)if(schema.fields.some(f=>f.name==='location'&&f.fill==='cities'))answers.get(key).location=office.city;
  }
  const host=node('section',null,'','enquiry-flow');host.id='guided-enquiry';host.setAttribute('aria-label','Guided Enquiry');
  main.firstElementChild.after(host);main.classList.add('has-enquiry-flow');
  source.hidden=true;source.classList.add('ef-source');
  const oldBooking=main.querySelector('#workspace-booking');if(oldBooking){oldBooking.hidden=true;oldBooking.classList.add('ef-source');}
  const oldBlock=source.closest('[block-name]');
  if(oldBlock && oldBlock.parentElement===main){oldBlock.hidden=true;oldBlock.classList.add('ef-source');}
  let purpose=sources.has(query.get('type'))?query.get('type'):null,index=purpose?0:-1;
  let month=new Date();month.setDate(1);
  const top=node('div',host,'','ef-top');
  if(wise)node('span',top,'WORK WISE · ENQUIRE NOW','ef-eyebrow');
  const progress=node('span',top,'','ef-progress');progress.setAttribute('aria-live','polite');
  const track=node('div',host,'','ef-track'),bar=node('span',track);
  const body=node('div',host,'','ef-body');
  const footer=node('div',host,'','ef-footer');
  let currentInputs=[],editingReview=false;
  const val=()=>answers.get(purpose);
  function steps() {
    const fields=sources.get(purpose).fields;
    const identity=['name','firstName','lastName','company'];
    const out=[];
    if(!wise) {
      const add=(title,names,layout='choices')=>{
        const selected=names.map(name=>fields.find(f=>f.name===name)).filter(Boolean);
        if(selected.length)out.push({title,fields:selected,layout});
      };
      if(purpose==='partner') {
        add('Your Property',['property','location','askingRent'],'details');
      } else {
        add(purpose==='general'?'What Are You Interested In?':'Choose A Service',['interest','service']);
        add('Choose A State',fields.some(f=>f.name==='cityChoice')?['cityChoice']:['location']);
        if(fields.some(f=>f.name==='cityChoice'))add('Choose An Office',['location']);
        if(['tour','meetingRoom'].includes(purpose))add('Your Preferred Schedule',['date','time','duration','people'],'schedule');
        if(purpose==='serviceBooking') {
          add('Your Details',[...identity,'startDate'],'start-details');
        }
      }
      if(purpose!=='serviceBooking')add('Your Details',identity,'details');
      out.push({title:'Review Your Enquiry',review:true,fields:[]});
      return out;
    }
    const ordered=[...fields].sort((a,b)=>{
      const priority=f=>['space','interest','service','cityChoice','location','duration','date','startDate','time','endTime','people'].indexOf(f.name);
      return (priority(a)<0?50:priority(a))-(priority(b)<0?50:priority(b));
    });
    for(const f of ordered) {
      if(identity.includes(f.name))continue;
      if(purpose==='booking' && ['time','endTime'].includes(f.name) && val().duration!=='Hourly')continue;
      out.push({title:f.fill==='cities'?'Choose A State':({space:'What Kind of Space Do You Need?',interest:'What Are You Interested In?',service:'How Can We Support You?',cityChoice:'Choose A State',location:'Choose An Office',date:'Choose Your Preferred Date',startDate:'When Would You Like to Start?',time:'Choose a Start Time',endTime:'Choose an End Time',people:'How Many People?',duration:'How Long Do You Need the Space?'})[f.name]||f.label,fields:[f]});
    }
    const names=fields.filter(f=>identity.includes(f.name));
    if(names.length)out.push({title:purpose==='partner'?'Your Name And Company':'What Should We Call You?',fields:names});
    out.push({title:'Ready to Share Your Enquiry?',review:true,fields:[]});
    return out;
  }
  function advance() {
    const complete=sources.get(purpose).fields.every(f=>!f.required||String(val()[f.name]||'').trim());
    if(editingReview&&complete){index=steps().length-1;editingReview=false;}
    else index++;
  }
  function choose(f,value) {
    val()[f.name]=value;
    if(f.name==='cityChoice') {
      const office=sources.get(purpose).fields.find(f=>f.name==='location').options.find(o=>o.value===val().location);
      if(office?.city!==value)val().location='';
    }
    if(purpose==='booking' && f.name==='space') {
      const rule=spaceRules.find(s=>s.value===value),office=officeRules.find(o=>o.value===val().location);
      if(office&&!office.spaces.includes(rule?.sku))val().location='';
    }
    if(f.name==='time')val().endTime='';
    const auto=steps()[index].fields.length===1;
    if(auto)advance();
    render(auto);
  }
  function choices(f,parent,options) {
    const stateField=f.name==='cityChoice'||(f.name==='location'&&f.fill==='cities');
    if(stateField&&!wise)parent.classList.add('ef-state-groups');
    const groups=stateField?countryGroups().map(g=>({country:g.country,options:options.filter(o=>g.states.some(s=>s.name===o.value)).sort((a,b)=>a.label.localeCompare(b.label))})).filter(g=>g.options.length):[{options}];
    const columns=stateField&&!wise?[node('div',parent,'','ef-state-column'),node('div',parent,'','ef-state-column')]:null;
    for(const [groupIndex,group] of groups.entries()) {
      const groupHost=columns?node('section',columns[groupIndex<4?0:1],'','ef-country-group'):parent;
      if(group.country)node('h3',groupHost,group.country,'ef-country-heading');
      const grid=node('div',groupHost,'','ef-choices');grid.setAttribute('role','group');grid.setAttribute('aria-label',group.country||f.label);
      for(const item of group.options) {
        const b=button(grid,item.label,()=>choose(f,item.value),'ef-choice');b.dataset.value=item.value;
        b.setAttribute('aria-pressed',String(val()[f.name]===item.value));b.disabled=!!item.disabled;
        if(!wise) {
          b.addEventListener('pointerenter',event=>{
            const rect=b.getBoundingClientRect();
            b.style.setProperty('--choice-x',`${event.clientX-rect.left}px`);
            b.style.setProperty('--choice-y',`${event.clientY-rect.top}px`);
          });
          b.addEventListener('focus',()=>{b.style.removeProperty('--choice-x');b.style.removeProperty('--choice-y');});
        }
      }
    }
  }
  function calendar(f,parent) {
    const multiple=purpose==='booking'&&f.name==='date'&&['Hourly','Full Day'].includes(val().duration);
    const dates=multiple?(val().dates||val().date||'').split(', ').filter(Boolean):[val()[f.name]].filter(Boolean);
    const cal=node('div',parent,'','ef-calendar'),head=node('div',cal,'','ef-calendar-head');
    button(head,'←',()=>{month.setMonth(month.getMonth()-1);render(false);}).setAttribute('aria-label','Previous Month');
    node('strong',head,month.toLocaleDateString(document.documentElement.lang||'en',{month:'long',year:'numeric'}));
    button(head,'→',()=>{month.setMonth(month.getMonth()+1);render(false);}).setAttribute('aria-label','Next Month');
    const grid=node('div',cal,'','ef-days');
    for(let d=0;d<7;d++)node('span',grid,new Date(2026,0,4+d).toLocaleDateString(document.documentElement.lang||'en',{weekday:'short'}),'ef-weekday');
    for(let i=0;i<month.getDay();i++)node('span',grid);
    const end=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
    for(let n=1;n<=end;n++) {
      const date=new Date(month.getFullYear(),month.getMonth(),n),iso=isoDate(date);
      const b=button(grid,String(n),()=>{
        if(multiple) {
          const next=new Set(dates);next.has(iso)?next.delete(iso):next.add(iso);
          val().dates=[...next].sort().join(', ');val().date=[...next].sort()[0]||'';
        } else {val()[f.name]=iso;if(wise||steps()[index].fields.length===1)index++;}
        render(wise||steps()[index]?.fields.length===1);
      },'ef-day');
      b.dataset.date=iso;b.setAttribute('aria-label',date.toLocaleDateString(document.documentElement.lang||'en',{dateStyle:'full'}));b.setAttribute('aria-pressed',String(dates.includes(iso)));b.disabled=iso<today()||(!wise&&purpose==='tour'&&[0,6].includes(date.getDay()));
      if(!wise&&iso===today()){b.setAttribute('aria-current','date');b.setAttribute('aria-label',b.getAttribute('aria-label')+' · Today');node('span',b,'Today','ef-today-label');}
    }
    if(multiple)node('p',cal,'Select One Or More Dates','ef-help');
    node('p',cal,dates.length?dates.join(' · '):'No Date Selected','ef-selection');
    if(!f.required)button(cal,'I’m Flexible',()=>{val()[f.name]='';if(wise||steps()[index].fields.length===1)index++;render(false);},'ef-text-button');
  }
  function field(f,parent=body) {
    const group=node('div',parent,'','ef-field');group.dataset.field=f.name;
    if(!wise&&['date','time','number','choice'].includes(f.type)&&steps()[index].fields.length>1)node('h3',group,f.label+(f.required||f.type==='time'||f.name==='time'||f.name==='startDate'?'':' · Optional'),'ef-field-title');
    if(!['choice','date','time','number'].includes(f.type)) {
      const label=node('label',group,f.label+(f.required?' *':' · Optional'));label.htmlFor='ef-'+f.name;
    }
    if(f.type==='time'||f.name==='time'||f.name==='endTime') {
      const min=!wise?'08:00':f.min||f.options?.[0]?.value||'00:00',max=!wise?(purpose==='tour'?'17:00':'20:00'):purpose==='booking'&&f.name==='time'?'22:30':f.max||f.options?.at(-1)?.value||'23:30';
      const preferenceKey=purpose+':'+f.name;
      if(!timePreferences.has(preferenceKey))timePreferences.set(preferenceKey,{view:'office',flexible:false});
      const office=directory.find(o=>o.name===val().location);
      mountClock(group,{label:f.label,value:val()[f.name],min,max,date:val().date,officeZone:wise?'Asia/Hong_Kong':officeZones[office?.country]||'Asia/Singapore',preferences:timePreferences.get(preferenceKey),allowFlexible:!(wise&&purpose==='booking'),emitInitial:wise,after:f.name==='endTime'?val().time:null,onChange:value=>{const changed=val()[f.name]!==value;val()[f.name]=value;if(f.name==='time'&&changed)val().endTime='';}});
      return;
    }
    if(f.type==='choice') {
      let options=f.options;
      if(f.name==='location'&&val().cityChoice)options=options.filter(o=>o.city===val().cityChoice);
      if(purpose==='booking'&&f.name==='location') {
        const sku=spaceRules.find(s=>s.value===val().space)?.sku;
        options=officeRules.map(o=>({...o,disabled:!o.spaces.includes(sku)}));
      }
      if(f.name==='time')group.classList.add('ef-time');
      choices(f,group,options);return;
    }
    if(f.type==='date'){calendar(f,group);return;}
    if(f.type==='number'&&!wise) {
      const row=node('div',group,'','ef-stepper');
      const update=amount=>{
        const input=row.querySelector('input');
        input.value=String(Math.max(Number(f.min||1),Number(input.value||0)+amount));
        val()[f.name]=input.value;
      };
      button(row,'−',()=>update(-1)).setAttribute('aria-label','Fewer People');
      const input=node('input',row);input.type='number';input.name=f.name;input.min=f.min||'1';input.step='1';input.value=val()[f.name]||'';input.placeholder='Guests';input.setAttribute('aria-label','Number Of People');
      input.addEventListener('input',()=>val()[f.name]=input.value);currentInputs.push(input);
      button(row,'+',()=>update(1)).setAttribute('aria-label','More People');return;
    }
    if(f.type==='number') {
      choices(f,group,[1,2,4,6,8,10,12,20,50].map(n=>({value:String(n),label:String(n)})));
      const row=node('div',group,'','ef-stepper');
      button(row,'−',()=>choose(f,String(Math.max(Number(f.min||1),Number(val()[f.name]||1)-1)))).setAttribute('aria-label','Fewer People');
      node('output',row,val()[f.name]||'Choose a Number');
      button(row,'+',()=>choose(f,String(Number(val()[f.name]||0)+1))).setAttribute('aria-label','More People');return;
    }
    const input=node(f.type==='textarea'?'textarea':'input',group);input.id='ef-'+f.name;input.name=f.name;
    if(f.type!=='textarea')input.type=f.type||'text';
    input.required=!!f.required;input.placeholder=f.placeholder||f.label;input.value=val()[f.name]||'';if(f.autocomplete)input.autocomplete=f.autocomplete;
    input.addEventListener('input',()=>{val()[f.name]=input.value;});currentInputs.push(input);
  }
  function variables() {
    const values={...val()};
    const office=directory.find(o=>o.name===values.location),state=values.cityChoice||office?.city||values.location;
    values.country=purpose==='partner'?'':directory.find(o=>o.city===state)?.country||'';
    if(!wise&&values.time)values.timeZone=officeZones[office?.country]||'Asia/Singapore';
    if(purpose==='booking') {
      const hourly=values.duration==='Hourly',multi=hourly||values.duration==='Full Day';
      const dates=multi?(values.dates||values.date):values.date;
      values.dates=dates;
      if(!multi&&values.date) {
        const from=new Date(values.date+'T12:00:00'),until=new Date(from);
        if(values.duration==='Weekly'){from.setDate(from.getDate()-from.getDay());until.setTime(from.getTime()+6*86400000);}
        else{from.setDate(1);until.setMonth(until.getMonth()+1,0);}
        values.dates=(isoDate(from)<today()?today():isoDate(from))+' – '+isoDate(until);
      }
      const minutes=time=>{const [h,m]=(time||'00:00').split(':').map(Number);return h*60+m;};
      const hours=(minutes(values.endTime)-minutes(values.time))/60;
      const units=hourly?hours*(dates?.split(', ').length||0):values.duration==='Weekly'?40:values.duration==='Monthly'?176:8*(dates?.split(', ').length||0);
      const rate=spaceRules.find(s=>s.value===values.space)?.rate;
      values.timeRange=hourly?`${values.time} – ${values.endTime}`:'';
      if(!hourly){delete values.time;delete values.endTime;}
      values.estimate=rate&&units>0?'HKD '+(rate*units).toLocaleString('en-HK'):'';
    }
    return values;
  }
  function valid() {
    if(!wise&&steps()[index].fields.some(f=>f.type==='date'&&f.required&&!val()[f.name]))return false;
    for(const input of currentInputs) {
      input.setCustomValidity(input.required&&!input.value.trim()?'Please complete this field.':'');
      if(input.type==='tel'&&input.value.trim()&&(!/^[+0-9() .-]+$/.test(input.value)||input.value.replace(/\D/g,'').length<6||input.value.replace(/\D/g,'').length>15))input.setCustomValidity('Enter a valid phone number with 6 to 15 digits.');
      if(!input.reportValidity())return false;
    }
    return true;
  }
  function render(focus=true) {
    const active=document.activeElement;
    const activeText=host.contains(active)?active.textContent:null;
    const activeLabel=host.contains(active)?active.getAttribute('aria-label'):null;
    body.replaceChildren();footer.replaceChildren();currentInputs=[];
    const sequence=purpose?steps():[],step=sequence[index];
    progress.textContent=index<0?'':`${sources.get(purpose).title} · ${index+1} / ${sequence.length}`;
    bar.style.width=index<0?'0%':((index+1)/sequence.length*100)+'%';
    host.dataset.purpose=purpose||'';host.dataset.step=index<0?'purpose':step.review?'review':step.fields.map(f=>f.name).join(',');
    const title=node('h2',body,index<0?'What Can We Help You With?':step.title);title.tabIndex=-1;
    if(!wise&&step?.review){title.textContent='Enquiry Details';title.classList.add('ef-visually-hidden');}
    if(index<0) {
      const grid=node('div',body,'','ef-purpose-grid');
      for(const [key,schema] of sources) {
        const b=button(grid,'',()=>{purpose=key;index=0;render();},'ef-purpose');b.dataset.purpose=key;
        node('span',b,schema.title);node('small',b,purposeHints[key]);node('b',b,'↗');
      }
    } else {
      if(step.review) {
        const list=node('table',body,'','ef-review'),values=variables();
        const caption=node('caption',list,'Enquiry Details');caption.className='ef-visually-hidden';
        sequence.forEach((s,i)=>{
          if(s.review)return;
          const entries=s.fields.filter(f=>values[f.name]);
          if(!entries.length)entries.push({label:s.fields[0]?.label||s.title,name:null});
          const group=node('tbody',list);
          entries.forEach((f,j)=>{
            const row=node('tr',group);
            const label=node('th',row,f.label);label.scope='row';
            node('td',row,f.name?(f.name==='date'&&purpose==='booking'?values.dates:values[f.name]):'No Preference');
            if(j===0){
              const action=node('td',row,'','ef-review-action');action.rowSpan=entries.length;
              button(action,'Edit',()=>{editingReview=!wise;index=i;render();},'ef-text-button').setAttribute('aria-label','Edit '+s.title);
            }
          });
        });
        if(values.estimate)node('p',body,'Estimated Total: '+values.estimate+' · Subject to Confirmation','ef-estimate');
        const send=node('div',body,'','ef-send');
        for(const channel of ['whatsapp','email'])button(send,channel==='whatsapp'?'Open WhatsApp':'Open Email',async()=>{
          if(await window.Contact.send(channel,sources.get(purpose).template,variables()))window.Contact.toast('Your app opens with the enquiry ready. Press Send there to share it.');
        },'ef-button ef-primary');
        const hosted=sources.get(purpose).hosted;
        if(hosted&&!wise){const link=node('a',body,purpose==='booking'?'Use the Original Online Booking Page ↗':'Use the Original Online Form ↗','ef-text-button');const url=new URL(hosted);if(purpose==='booking'){const id=spaceRules.find(s=>s.value===values.space)?.id;if(id)url.searchParams.set('booking_space',id);}link.href=url;link.target='_blank';link.rel='noopener';}
      } else {
        if(!wise) {
          const context=[val().cityChoice,val().location].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
          if(context.length&&step.layout!=='choices'&&step.layout!=='schedule'&&purpose!=='partner') {
            const locationContext=node('div',body,'','ef-context');
            node('span',locationContext,context[0],'ef-context-city');
            if(context.length>1)node('strong',locationContext,context.slice(1).join(' · '),'ef-context-office');
          }
          if(step.layout==='schedule') {
            const office=directory.find(o=>o.name===val().location),zone=officeZones[office?.country]||'Asia/Singapore';
            const offset=zonedParts(officeInstant(val().date||today(),'12:00',zone),zone).timeZoneName;
            const summary=node('div',body,'','ef-schedule-summary');
            const place=node('div',summary,'','ef-schedule-place');
            node('span',place,office?.city||'Your Office','ef-schedule-city');
            node('strong',place,office?.name||val().location||'Choose an office');
            const info=node('div',summary,'','ef-schedule-badges');
            node('span',info,'Office time · '+offset);
            if(purpose==='tour')node('span',info,'Weekdays · 08:00–17:00');
          }
        }
        const fieldsHost=node('div',body,'',!wise?'ef-fields ef-layout-'+step.layout:'');
        step.fields.forEach(f=>field(f,fieldsHost));
        if(!wise&&step.fields.length===1&&!step.fields[0].required&&step.fields[0].type==='choice')button(body,'No Preference',()=>choose(step.fields[0],''),'ef-text-button ef-no-preference');
      }
      button(footer,'← Back',()=>{editingReview=false;index--;render();},'ef-button');
      const multiDate=purpose==='booking'&&step.fields[0]?.name==='date'&&['Hourly','Full Day'].includes(val().duration);
      if(!step.review&&(currentInputs.length||body.querySelector('.ef-clock')||multiDate)) {
        const next=button(footer,!wise&&(editingReview||sequence[index+1]?.review)?'Review Enquiry →':'Continue →',()=>{if(valid()){advance();render();}},'ef-button ef-primary');
        next.disabled=(multiDate&&!val().date)||(!wise&&step.fields.some(f=>f.type==='date'&&f.required&&!val()[f.name]));
      }
    }
    if(focus){title.focus({preventScroll:true});host.scrollIntoView({block:'start',behavior:'instant'});}
    else if(activeText||activeLabel) {
      const replacement=[...host.querySelectorAll('button,summary')].find(e=>activeLabel?e.getAttribute('aria-label')===activeLabel:e.textContent===activeText);
      replacement?.focus({preventScroll:true});
    }
    if(focus&&!matchMedia('(prefers-reduced-motion:reduce)').matches)body.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  host.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.tagName==='INPUT'&&event.target.type!=='search') {event.preventDefault();if(valid()){advance();render();}}
    if(event.key==='Escape')host.querySelectorAll('details[open]').forEach(d=>d.open=false);
  });
  render(false);
  if(query.has('type')||location.hash==='#enquiry'||location.hash==='#workspace-booking')requestAnimationFrame(()=>host.scrollIntoView({block:'start'}));
}
mount();
window.addEventListener('brand:visit',mount);
