import {officeInstant,timeParts,zoneName} from './enquiry-time.js';
const minutes=value=>{
  const match=String(value||'').match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if(!match)return NaN;
  let hour=Number(match[1]);
  if(match[3])hour=hour%12+(/pm/i.test(match[3])?12:0);
  return hour*60+Number(match[2]);
};
const time=value=>String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');

export function mountClock(parent,{label,value,min='00:00',max='23:30',after,emitInitial=false,onChange,date,officeZone,preferences,allowFlexible=true}) {
  const lower=Math.max(Number.isFinite(minutes(min))?minutes(min):0,after?minutes(after)+30:0);
  return mountTimeSelect(parent,{label,value,min:time(lower),max,onChange,date,officeZone,preferences,emitInitial,allowFlexible});
}

// Select-10 by Shadcn Space: adapted to native controls without React dependencies.
// https://shadcnspace.com/r/select-10.json
function mountTimeSelect(parent,{label,value,min,max,onChange,date,officeZone='Asia/Singapore',preferences={view:'office',flexible:false},emitInitial=false,allowFlexible=true}) {
  const localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||officeZone;
  const hasDate=Boolean(date);
  date||=timeParts(new Date(),officeZone).date;
  const slots=Array.from({length:48},(_,i)=>i*30).filter(n=>n>=minutes(min)&&n<=minutes(max)).map(n=>({value:time(n),instant:officeInstant(date,time(n),officeZone)}));
  const host=document.createElement('div');host.className='ef-clock ef-time-select';parent.append(host);
  if (!slots.length) { host.textContent='No available times. Choose an earlier start time.'; onChange(''); return; }
  const make=(tag,cls,text,parent=host)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;parent.append(e);return e;};
  const zoneRow=make('div','ef-zone-switch');
  zoneRow.setAttribute('role','group');zoneRow.setAttribute('aria-label','Time display zone');
  const zoneButtons=[];
  for(const [key,text] of [['office','Office · '+zoneName(officeZone)],['local','Your time · '+zoneName(localZone)]]) {
    const b=make('button','',text,zoneRow);b.type='button';b.dataset.zone=key;zoneButtons.push(b);
    b.onclick=()=>{preferences.view=key;populate();paint();};
  }
  const panel=make('div','ef-time-panel'),row=make('div','ef-time-controls','',panel),controls={};
  for(const key of ['hour','minute','period']) {
    const select=make('select','','',row);select.setAttribute('aria-label',label+' '+key);controls[key]=select;
    select.addEventListener('change',()=>chooseControl(key));
    if(key==='hour')make('span','ef-time-colon',':',row).setAttribute('aria-hidden','true');
  }
  const output=make('output','ef-clock-value','',panel);output.setAttribute('aria-live','polite');
  const conversion=make('p','ef-time-conversion','',panel);
  const hint=document.documentElement.dataset.site==='workwise'?null:make('p','ef-help','Office hours '+min+'–'+max+' · 30-minute intervals');
  const options=make('div','ef-time-options'),presets=make('div','ef-time-presets','',options);
  presets.setAttribute('role','group');presets.setAttribute('aria-label','Office time presets');
  const indicator=make('span','ef-preset-indicator','',presets);indicator.setAttribute('aria-hidden','true');
  const buttons=[];
  let selected=slots.find(s=>s.value===value),displaySlots=[],animation;
  const activeZone=()=>preferences.view==='local'?localZone:officeZone;
  const describe=(slot,zone)=>{const p=timeParts(slot.instant,zone);const day=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric'}).format(slot.instant);return p.hour+':'+p.minute+' '+p.period+' · '+day+' · '+p.offset;};
  function populate() {
    displaySlots=slots.map(s=>{const p=timeParts(s.instant,activeZone());return {...s,...p,hourKey:p.hour+'|'+p.date+'|'+p.offset};});
    for(const [key,control] of Object.entries(controls)) {
      control.replaceChildren(new Option(key==='period'?'AM/PM':'--',''));
      const entries=new Map();
      for(const s of displaySlots) {
        const v=key==='hour'?s.hourKey:s[key];
        const duplicate=key==='hour'&&displaySlots.some(other=>other.hour===s.hour&&other.period===s.period&&other.hourKey!==s.hourKey);
        entries.set(v,key==='hour'?s.hour+(duplicate?' '+s.offset:''):s[key]);
      }
      for(const [v,text] of entries)control.add(new Option(text,v));
    }
  }
  function set(slot) {selected=slot;preferences.flexible=false;onChange(slot.value);paint();}
  function chooseControl(key) {
    const raw=controls[key].value;
    if(!raw){selected=null;preferences.flexible=false;onChange('');paint();return;}
    let matches=displaySlots.filter(s=>(key==='hour'?s.hourKey:s[key])===raw);
    if(key!=='period'&&controls.period.value)matches=matches.filter(s=>s.period===controls.period.value);
    if(!matches.length)return;
    const exact=matches.find(s=>Object.entries(controls).every(([k,c])=>!c.value||(k==='hour'?s.hourKey:s[k])===c.value));
    const nearest=matches.reduce((best,s)=>Math.abs(minutes(s.value)-minutes(selected?.value||'09:00'))<Math.abs(minutes(best.value)-minutes(selected?.value||'09:00'))?s:best,matches[0]);
    set(exact||nearest);
  }
  function paint() {
    const s=selected&&displaySlots.find(s=>s.value===selected.value);
    for(const [key,control] of Object.entries(controls)) {
      control.value=s?(key==='hour'?s.hourKey:s[key]):'';
      for(const option of control.options) {
        option.disabled=!!option.value&&!displaySlots.some(d=>{
          if((key==='hour'?d.hourKey:d[key])!==option.value)return false;
          if(key==='hour')return !s||d.period===s.period;
          if(key==='minute')return !s||(d.hourKey===s.hourKey&&d.period===s.period);
          return true;
        });
      }
      // Keep the existing accessible dropdown wrapper in sync after presets.
      const wrapper=control.closest('.workspace-picker');
      if(wrapper)wrapper.querySelector('.picker-value').textContent=control.selectedOptions[0]?.label||'';
    }
    zoneButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.zone===(preferences.view||'office'))));
    output.textContent=preferences.flexible?'Any available time':s?s.hour+':'+s.minute+' '+s.period:'Choose Time';
    if(s) {
      conversion.textContent='Office: '+describe(selected,officeZone)+'\nYour time: '+describe(selected,localZone);
    } else {
      const office=timeParts(slots[0].instant,officeZone),local=timeParts(slots[0].instant,localZone);
      conversion.textContent=preferences.flexible?'We’ll arrange a suitable time with you.':office.offset===local.offset?'Your local time and the office time are the same.':'Choose a time in either view. Your enquiry uses office time.';
    }
    if(hint)hint.textContent='Quick picks use office time · 30-minute intervals'+(hasDate?'':' · Preview for today; choose an appointment date');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(!preferences.flexible&&selected?.value===b.dataset.time)));
    flexible.setAttribute('aria-pressed',String(preferences.flexible));
    moveIndicator();
    animation?.cancel();
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)animation=output.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  function moveIndicator() {
    const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
    indicator.style.opacity=active?'1':'0';
    if(active){indicator.style.width=active.offsetWidth+'px';indicator.style.transform='translateX('+active.offsetLeft+'px)';}
  }
  for(const [name,n] of [['Morning',540],['Midday',720],['Afternoon',900]]) {
    const slot=slots.find(s=>s.value===time(n));if(!slot)continue;
    const b=make('button','',name,presets);b.type='button';b.dataset.time=slot.value;b.onclick=()=>set(slot);buttons.push(b);
  }
  const flexible=make('button','ef-time-flexible','I’m Flexible',options);flexible.type='button';
  flexible.hidden=!allowFlexible;
  flexible.onclick=()=>{preferences.flexible=true;selected=null;onChange('');paint();};
  presets.addEventListener('keydown',event=>{
    const i=buttons.indexOf(event.target);
    if(i<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
    buttons[next].focus();buttons[next].click();
  });
  populate();
  if(emitInitial&&!selected&&!preferences.flexible)set(slots.find(s=>s.value==='09:00')||slots[0]);
  else paint();
  requestAnimationFrame(moveIndicator);
  // Observe only while this step is connected; no persistent resize listeners.
  const observer=new ResizeObserver(()=>{if(!host.isConnected){observer.disconnect();return;}moveIndicator();});
  observer.observe(presets);
}
