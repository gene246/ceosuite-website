/* Progressive enquiry UI. Source forms remain the schema and no-script fallback. */
const sheet = new URL('../css/enquiry-flow.css', import.meta.url);
if (!document.querySelector(`link[href="${sheet.href}"]`)) {
  const link=document.createElement('link');link.rel='stylesheet';link.href=sheet;document.head.append(link);
}
const node=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e;};
const button=(parent,text,click,cls='ef-button')=>{const e=node('button',parent,text,cls);e.type='button';e.addEventListener('click',click);return e;};
const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const isoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const purposeHints={general:'Find the right workspace or ask us a question.',tour:'Experience an office in person.',meetingRoom:'Plan a meeting or an event.',serviceBooking:'Choose business support for your team.',partner:'Talk to us about your property.',booking:'Choose a workspace and your preferred schedule.'};

function mount() {
  const main=document.querySelector('main'),source=main?.querySelector('[data-enquiry-options]');
  if(!source || main.querySelector('.enquiry-flow'))return;
  const select=source.querySelector('[name=enquiryType]');
  if(!select)return;
  const wise=document.documentElement.dataset.site==='workwise';
  const today=()=>wise?new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()):localDate();
  const sources=new Map(), answers=new Map();
  for(const option of select.options) {
    const form=main.querySelector(`[data-enquiry-panel="${option.value}"] form[data-contact-form]`);
    if(!form)continue;
    const fields=[...form.querySelectorAll('.field input,.field select,.field textarea')].filter(e=>e.name && e.type!=='hidden').map(e=>({
      name:e.name,label:(e.closest('.field').querySelector(':scope > span')?.textContent||e.name).replace(/\s*\*\s*/g,'').trim(),
      type:e.tagName==='SELECT'?'choice':e.tagName==='TEXTAREA'?'textarea':e.type,required:e.required,value:e.value,
      options:e.options?[...e.options].filter(o=>o.value).map(o=>({value:o.value,label:o.label})):null,
      min:e.min,max:e.max,autocomplete:e.autocomplete,fill:e.dataset.fill
    }));
    // Use separate email/phone fields for the original either-channel tour input.
    const contact=fields.findIndex(f=>f.name==='contact');
    if(contact>=0) fields.splice(contact,1,{name:'email',label:'Email',type:'email'}, {name:'phone',label:'Phone Number',type:'tel'});
    const officeField=fields.find(f=>f.name==='location'&&f.fill==='locations'&&f.options?.length>15);
    if(officeField) {
      officeField.options.forEach(o=>{o.city=window.CEO_LOCATIONS?.find(l=>l.name===o.value)?.city||o.label.split(' – ')[1];});
      if(officeField.options.every(o=>o.city))fields.unshift({name:'cityChoice',label:'City',type:'choice',required:true,
        value:officeField.options.find(o=>o.value===officeField.value)?.city||'',options:[...new Set(officeField.options.map(o=>o.city))].map(c=>({label:c,value:c}))});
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
  // Preserve direct office/contact information in a separate, compact disclosure.
  const oldBlock=source.closest('[block-name]');
  if(oldBlock && oldBlock.parentElement===main) {
    const details=node('details',null,'','ef-direct-contact');node('summary',details,'Prefer to Contact an Office Directly?');
    oldBlock.before(details);details.append(oldBlock);
  }
  let purpose=sources.has(query.get('type'))?query.get('type'):null,index=purpose?0:-1;
  let month=new Date();month.setDate(1);
  const top=node('div',host,'','ef-top');node('span',top,wise?'WORK WISE · ENQUIRE NOW':'CEO SUITE · ENQUIRE NOW','ef-eyebrow');
  const progress=node('span',top,'','ef-progress');progress.setAttribute('aria-live','polite');
  const track=node('div',host,'','ef-track'),bar=node('span',track);
  const body=node('div',host,'','ef-body');
  const footer=node('div',host,'','ef-footer');
  let currentInputs=[],currentChecks=[];
  const val=()=>answers.get(purpose);
  function steps() {
    const fields=sources.get(purpose).fields;
    const identity=['name','firstName','lastName','company'],reach=['email','phone'];
    const out=[];
    const ordered=[...fields].sort((a,b)=>{
      const priority=f=>['space','interest','service','cityChoice','location','duration','date','startDate','time','endTime','people'].indexOf(f.name);
      return (priority(a)<0?50:priority(a))-(priority(b)<0?50:priority(b));
    });
    for(const f of ordered) {
      if(identity.includes(f.name)||reach.includes(f.name)||f.type==='textarea')continue;
      if(purpose==='booking' && ['time','endTime'].includes(f.name) && val().duration!=='Hourly')continue;
      out.push({title:({space:'What Kind of Space Do You Need?',interest:'What Are You Interested In?',service:'How Can We Support You?',location:'Where Would You Like to Be?',date:'Choose Your Preferred Date',startDate:'When Would You Like to Start?',time:'Choose a Start Time',endTime:'Choose an End Time',people:'How Many People?',duration:'How Long Do You Need the Space?'})[f.name]||f.label,fields:[f]});
    }
    const names=fields.filter(f=>identity.includes(f.name));
    const company=names.filter(f=>f.name==='company'),personal=names.filter(f=>f.name!=='company');
    if(personal.length)out.push({title:'What Should We Call You?',fields:personal});
    if(company.length)out.push({title:'Which Company Are You With?',fields:company});
    out.push({title:'How Can Our Team Reach You?',fields:fields.filter(f=>reach.includes(f.name))});
    const notes=fields.filter(f=>f.type==='textarea');if(notes.length)out.push({title:'Anything Else We Should Know?',fields:notes});
    out.push({title:'Ready to Share Your Enquiry?',review:true,fields:[]});
    return out;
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
    render(false);
  }
  function choices(f,parent,options) {
    const grid=node('div',parent,'','ef-choices');grid.setAttribute('role','group');grid.setAttribute('aria-label',f.label);
    for(const item of options) {
      const b=button(grid,item.label,()=>choose(f,item.value),'ef-choice');b.dataset.value=item.value;
      b.setAttribute('aria-pressed',String(val()[f.name]===item.value));b.disabled=!!item.disabled;
    }
    if(!f.required) {
      const b=button(grid,'Not Sure Yet',()=>choose(f,''),'ef-choice');b.setAttribute('aria-pressed',String(!val()[f.name]));
    }
    currentChecks.push(()=>!f.required||!!val()[f.name]);
  }
  function calendar(f,parent) {
    const multiple=purpose==='booking'&&f.name==='date'&&['Hourly','Full Day'].includes(val().duration);
    const dates=multiple?(val().dates||val().date||'').split(', ').filter(Boolean):[val()[f.name]].filter(Boolean);
    const cal=node('div',parent,'','ef-calendar'),head=node('div',cal,'','ef-calendar-head');
    button(head,'←',()=>{month.setMonth(month.getMonth()-1);render(false);}).setAttribute('aria-label','Previous Month');
    node('strong',head,month.toLocaleDateString('en',{month:'long',year:'numeric'}));
    button(head,'→',()=>{month.setMonth(month.getMonth()+1);render(false);}).setAttribute('aria-label','Next Month');
    const grid=node('div',cal,'','ef-days');
    for(const d of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])node('span',grid,d,'ef-weekday');
    for(let i=0;i<month.getDay();i++)node('span',grid);
    const end=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
    for(let n=1;n<=end;n++) {
      const date=new Date(month.getFullYear(),month.getMonth(),n),iso=isoDate(date);
      const b=button(grid,String(n),()=>{
        if(multiple) {
          const next=new Set(dates);next.has(iso)?next.delete(iso):next.add(iso);
          val().dates=[...next].sort().join(', ');val().date=[...next].sort()[0]||'';
        } else val()[f.name]=iso;
        render(false);
      },'ef-day');
      b.dataset.date=iso;b.setAttribute('aria-label',date.toLocaleDateString('en',{dateStyle:'full'}));b.setAttribute('aria-pressed',String(dates.includes(iso)));b.disabled=iso<today();
    }
    node('p',cal,multiple?'Select one or more dates. Tap a selected date to remove it.':'Preferred date only — our team will confirm availability.','ef-help');
    node('p',cal,dates.length?dates.join(' · '):'No Date Selected','ef-selection');
    if(!f.required)button(cal,'I’m Flexible',()=>{val()[f.name]='';render(false);},'ef-text-button');
    currentChecks.push(()=>!f.required||!!val()[f.name]);
  }
  function phone(f,parent) {
    const row=node('div',parent,'','ef-phone');
    const countries=window.intlTelInput?.getCountryData?.()||[{iso2:'sg',name:'Singapore',dialCode:'65'},{iso2:'hk',name:'Hong Kong',dialCode:'852'}];
    val().phoneCountry||=wise?'hk':'sg';
    const selected=countries.find(c=>c.iso2===val().phoneCountry)||countries[0];
    const details=node('details',row,'','ef-country'),summary=node('summary',details);
    // Reuse the existing telephone flag sprite for consistent Windows rendering.
    node('span',summary,'','iti__flag iti__'+selected.iso2);node('span',summary,selected.iso2.toUpperCase()+' +'+selected.dialCode);summary.setAttribute('aria-label','Phone Country Code');
    const list=node('div',details,'','ef-country-list'),search=node('input',list);search.type='search';search.placeholder='Find Country';search.setAttribute('aria-label','Find Phone Country');
    const rows=node('div',list);
    for(const country of countries) {
      const b=button(rows,'',()=>{val().phoneCountry=country.iso2;render(false);body.querySelector('[name=phone]')?.focus();},'ef-country-option');
      node('span',b,'','iti__flag iti__'+country.iso2);node('span',b,`${country.name} +${country.dialCode}`);
      b.dataset.search=(country.name+' '+country.dialCode).toLowerCase();
    }
    search.addEventListener('input',()=>{for(const b of rows.children)b.hidden=!b.dataset.search.includes(search.value.toLowerCase());});
    const input=node('input',row);input.id='ef-'+f.name;input.name=f.name;input.type='tel';input.autocomplete='tel-national';input.placeholder='Your Phone Number';input.value=val()[f.name]||'';input.required=!!f.required;
    input.title='Enter a phone number using digits, spaces, +, parentheses or hyphens.';
    input.setAttribute('aria-label',f.label);input.addEventListener('input',()=>val()[f.name]=input.value);currentInputs.push(input);
    node('p',parent,'Choose a country code, then enter your number.','ef-help');
  }
  function field(f) {
    const group=node('div',body,'','ef-field'),label=node('label',group,f.label+(f.required?' *':' · Optional'));
    label.htmlFor='ef-'+f.name;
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
    if(f.type==='time') {
      group.classList.add('ef-time');
      const options=[],from=Number((f.min||'00:00').split(':')[0]),to=Number((f.max||'23:30').split(':')[0]);
      for(let h=from;h<=to;h++)for(const m of purpose==='booking'?[0]:[0,30]) {
        const time=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
        if(f.max&&time>f.max)continue;
        options.push({value:time,label:time,disabled:purpose==='booking'&&f.name==='endTime'&&time<=(val().time||'')});
      }
      const periods=[['Morning',6,12],['Afternoon',12,18],['Evening',18,24],['Overnight',0,6]].filter(([,a,b])=>options.some(o=>Number(o.value.slice(0,2))>=a&&Number(o.value.slice(0,2))<b));
      const key='_period_'+f.name;
      val()[key] ||= periods.find(([,a,b])=>val()[f.name]&&Number(val()[f.name].slice(0,2))>=a&&Number(val()[f.name].slice(0,2))<b)?.[0]||periods[0][0];
      const tabs=node('div',group,'','ef-periods');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Time of Day');
      for(const [name] of periods){const b=button(tabs,name,()=>{val()[key]=name;render(false);},'ef-button');b.setAttribute('aria-pressed',String(val()[key]===name));}
      const [,a,b]=periods.find(p=>p[0]===val()[key])||periods[0];
      choices({...f,required:purpose==='booking'||f.required},group,options.filter(o=>Number(o.value.slice(0,2))>=a&&Number(o.value.slice(0,2))<b));
      node('p',group,'Times are local to your chosen office. Availability will be confirmed.','ef-help');return;
    }
    if(f.type==='tel'){phone(f,group);return;}
    if(f.type==='number') {
      choices(f,group,[1,2,4,6,8,10,12,20,50].map(n=>({value:String(n),label:String(n)})));
      const row=node('div',group,'','ef-stepper');
      button(row,'−',()=>choose(f,String(Math.max(Number(f.min||1),Number(val()[f.name]||1)-1)))).setAttribute('aria-label','Fewer People');
      node('output',row,val()[f.name]||'Choose a Number');
      button(row,'+',()=>choose(f,String(Number(val()[f.name]||0)+1))).setAttribute('aria-label','More People');return;
    }
    const input=node(f.type==='textarea'?'textarea':'input',group);input.id='ef-'+f.name;input.name=f.name;
    if(f.type!=='textarea')input.type=f.type||'text';
    input.required=!!f.required;input.value=val()[f.name]||'';if(f.autocomplete)input.autocomplete=f.autocomplete;
    input.addEventListener('input',()=>{val()[f.name]=input.value;});currentInputs.push(input);
  }
  function variables() {
    const values={...val()};
    if(values.phone?.trim()&&!/^(\+|00)/.test(values.phone.trim())) {
      const country=window.intlTelInput?.getCountryData?.().find(c=>c.iso2===values.phoneCountry);
      values.phone='+'+(country?.dialCode||(wise?'852':'65'))+' '+values.phone.trim();
    }
    if(wise&&purpose==='tour')values.contact=[values.email,values.phone].filter(Boolean).join(' / ');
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
      const hours=(Number(values.endTime?.slice(0,2))-Number(values.time?.slice(0,2)));
      const units=hourly?hours*(dates?.split(', ').length||0):values.duration==='Weekly'?40:values.duration==='Monthly'?176:8*(dates?.split(', ').length||0);
      const rate=spaceRules.find(s=>s.value===values.space)?.rate;
      values.timeRange=hourly?`${values.time} – ${values.endTime}`:'';
      values.estimate=rate&&units>0?'HKD '+(rate*units).toLocaleString('en-HK'):'';
    }
    return values;
  }
  function valid() {
    for(const input of currentInputs) {
      input.setCustomValidity(input.required&&!input.value.trim()?'Please complete this field.':'');
      if(input.type==='tel'&&input.value.trim()&&(!/^[+0-9() .-]+$/.test(input.value)||input.value.replace(/\D/g,'').length<6||input.value.replace(/\D/g,'').length>15))input.setCustomValidity('Enter a valid phone number with 6 to 15 digits.');
      if(!input.reportValidity())return false;
    }
    const reach=steps()[index]?.fields.some(f=>f.name==='email');
    if(wise&&purpose==='tour'&&reach&&!val().email.trim()&&!val().phone.trim()){error('Enter an email address or a phone number.');return false;}
    if(currentChecks.some(check=>!check())){error('Choose an option to continue.');return false;}
    if(purpose==='booking'&&steps()[index]?.fields[0]?.name==='endTime'&&val().endTime<=val().time){error('Choose an end time after your start time.');return false;}
    return true;
  }
  function error(message){const e=body.querySelector('.ef-error')||node('p',body,'','ef-error');e.setAttribute('role','alert');e.textContent=message;}
  function render(focus=true) {
    const active=document.activeElement;
    const activeText=host.contains(active)?active.textContent:null;
    const activeLabel=host.contains(active)?active.getAttribute('aria-label'):null;
    body.replaceChildren();footer.replaceChildren();currentInputs=[];currentChecks=[];
    const sequence=purpose?steps():[],step=sequence[index];
    progress.textContent=index<0?'Start Here':`Step ${index+1} of ${sequence.length}`;
    bar.style.width=index<0?'0%':((index+1)/sequence.length*100)+'%';
    host.dataset.purpose=purpose||'';host.dataset.step=index<0?'purpose':step.review?'review':step.fields.map(f=>f.name).join(',');
    const title=node('h2',body,index<0?'What Can We Help You With?':step.title);title.tabIndex=-1;
    if(index<0) {
      node('p',body,'Choose one to get started. We’ll only ask what’s relevant.','ef-intro');
      const grid=node('div',body,'','ef-purpose-grid');
      for(const [key,schema] of sources) {
        const b=button(grid,'',()=>{purpose=key;index=0;render();},'ef-purpose');b.dataset.purpose=key;
        node('span',b,schema.title);node('small',b,purposeHints[key]);node('b',b,'↗');
      }
    } else {
      if(step.review) {
        node('p',body,'Review your answers. Your chosen app will open with the message ready to send.','ef-intro');
        const list=node('dl',body,'','ef-review'),values=variables();
        sequence.forEach((s,i)=>{if(s.review)return;const entries=s.fields.filter(f=>values[f.name]);if(!entries.length)return;
          const row=node('div',list);for(const f of entries){node('dt',row,f.label);node('dd',row,f.name==='date'&&purpose==='booking'?values.dates:values[f.name]);}
          button(row,'Edit',()=>{index=i;render();},'ef-text-button').setAttribute('aria-label','Edit '+s.title);
        });
        if(values.estimate)node('p',body,'Estimated Total: '+values.estimate+' · Subject to Confirmation','ef-estimate');
        const send=node('div',body,'','ef-send');
        for(const channel of ['whatsapp','email'])button(send,channel==='whatsapp'?'Open WhatsApp':'Open Email',()=>{
          if(window.Contact.send(channel,sources.get(purpose).template,variables()))window.Contact.toast('Your app opens with the enquiry ready. Press Send there to share it.');
        },'ef-button ef-primary');
        node('p',body,'This is an enquiry, not a confirmed booking. Our team will confirm availability and pricing.','ef-help');
        const hosted=sources.get(purpose).hosted;
        if(hosted){const link=node('a',body,purpose==='booking'?'Use the Original Online Booking Page ↗':'Use the Original Online Form ↗','ef-text-button');const url=new URL(hosted);if(purpose==='booking'){const id=spaceRules.find(s=>s.value===values.space)?.id;if(id)url.searchParams.set('booking_space',id);}link.href=url;link.target='_blank';link.rel='noopener';}
      } else step.fields.forEach(field);
      button(footer,'← Back',()=>{index--;render();},'ef-button');
      button(footer,'Change Purpose',()=>{index=-1;render();},'ef-text-button');
      if(!step.review)button(footer,'Continue →',()=>{if(valid()){index++;render();}},'ef-button ef-primary');
    }
    if(focus){title.focus({preventScroll:true});host.scrollIntoView({block:'start',behavior:'instant'});}
    else if(activeText||activeLabel) {
      const replacement=[...host.querySelectorAll('button,summary')].find(e=>activeLabel?e.getAttribute('aria-label')===activeLabel:e.textContent===activeText);
      replacement?.focus({preventScroll:true});
    }
    if(focus&&!matchMedia('(prefers-reduced-motion:reduce)').matches)body.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  host.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.tagName==='INPUT'&&event.target.type!=='search') {event.preventDefault();if(valid()){index++;render();}}
    if(event.key==='Escape')host.querySelectorAll('details[open]').forEach(d=>d.open=false);
  });
  render(false);
  if(query.has('type')||location.hash==='#enquiry'||location.hash==='#workspace-booking')requestAnimationFrame(()=>host.scrollIntoView({block:'start'}));
}
mount();
window.addEventListener('brand:visit',mount);
