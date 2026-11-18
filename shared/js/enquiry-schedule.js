// Calendar20 (shadcn/ui / 21st calendar-with-time-pressets), adapted to native DOM.
// Keep office-local dates and canonical HH:mm values in the existing enquiry schema.
import {officeInstant,timeParts} from './enquiry-time.js';

export const scheduleTimes=Array.from({length:17},(_,i)=>`${String(9+Math.floor(i/2)).padStart(2,'0')}:${i%2?'30':'00'}`);
export function timeAvailable(dates,time,zone,now=Date.now(),after='') {
  return scheduleTimes.includes(time)&&(!after||time>after)&&dates.length>0&&dates.every(date=>
    /^\d{4}-\d{2}-\d{2}$/.test(date)&&officeInstant(date,time,zone).getTime()>=Number(now)+7200000);
}
export function scheduleValid({dates,time,endTime,zone,withTime=true,withEnd=false,required=true,weekdays=false},now=Date.now()) {
  if(!dates.length)return !required&&!time&&!endTime;
  const today=timeParts(new Date(now),zone).date;
  if(dates.some(d=>d<today||weekdays&&[0,6].includes(new Date(d+'T12:00:00Z').getUTCDay())))return false;
  return !withTime||(timeAvailable(dates,time,zone,now)&&(!withEnd||timeAvailable(dates,endTime,zone,now,time)));
}

export function mountSchedule(parent,{values,dateField='date',zone,withTime=true,withEnd=false,multiple=false,required=true,weekdays=false,onChange}) {
  const locale=document.documentElement.lang||'en';
  const t=text=>window.SiteLocale?.translate?.(text)||text;
  const make=(tag,cls,text,owner)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;owner?.append(e);return e;};
  const dates=()=>multiple?(values.dates||values[dateField]||'').split(', ').filter(Boolean):[values[dateField]].filter(Boolean);
  const today=()=>timeParts(new Date(),zone).date;
  const initial=dates()[0]||today();
  let month=new Date(initial.slice(0,7)+'-01T12:00:00Z'),activeTime='time',destroyed=false;
  const host=make('div','ef-schedule-card'+(!withTime?' ef-schedule-date-only':''),'',parent);
  host.dataset.zone=zone;
  const datePane=make('div','ef-schedule-calendar','',host);
  const timePane=withTime?make('div','ef-schedule-times','',host):null;
  function control(owner,label,action,cls='') {
    const b=make('button','ef-schedule-button ef-motion-button '+cls,'',owner);b.type='button';
    make('span','ef-motion-label',label,b);make('span','ef-motion-fill','',b).setAttribute('aria-hidden','true');
    b.addEventListener('click',action);return b;
  }
  function allowedDate(date){
    return date>=today()&&(!weekdays||![0,6].includes(new Date(date+'T12:00:00Z').getUTCDay()))&&
      (!withTime||scheduleTimes.some(time=>timeAvailable([date],time,zone)&&(!withEnd||time<'17:00')));
  }
  function clearInvalid(){
    let changed=false;
    const remaining=dates().filter(allowedDate);
    if(remaining.length!==dates().length){
      values[dateField]=remaining[0]||'';if(multiple)values.dates=remaining.join(', ');changed=true;
    }
    if(withTime&&values.time&&(!timeAvailable(dates(),values.time,zone)||withEnd&&values.time==='17:00')){values.time='';values.endTime='';changed=true;}
    if(withEnd&&values.endTime&&!timeAvailable(dates(),values.endTime,zone,Date.now(),values.time)){values.endTime='';changed=true;}
    return changed;
  }
  function paint(){
    const focused=host.contains(document.activeElement)?document.activeElement.dataset.focus:null;
    const scroll=timePane?.querySelector('.ef-schedule-slots')?.scrollTop||0;
    datePane.replaceChildren();timePane?.replaceChildren();
    const head=make('div','ef-schedule-month','',datePane);
    const prev=control(head,'‹',()=>{month.setUTCMonth(month.getUTCMonth()-1);paint();},'ef-schedule-month-button');
    prev.setAttribute('aria-label',t('Previous Month'));prev.dataset.focus='previous-month';
    prev.disabled=month.toISOString().slice(0,7)<=today().slice(0,7);
    make('strong','',month.toLocaleDateString(locale,{month:'long',year:'numeric',timeZone:'UTC'}),head).setAttribute('aria-live','polite');
    const next=control(head,'›',()=>{month.setUTCMonth(month.getUTCMonth()+1);paint();},'ef-schedule-month-button');
    next.setAttribute('aria-label',t('Next Month'));next.dataset.focus='next-month';
    const grid=make('div','ef-schedule-days','',datePane);
    for(let i=0;i<7;i++)make('span','ef-schedule-weekday',new Date(Date.UTC(2026,0,4+i)).toLocaleDateString(locale,{weekday:'short',timeZone:'UTC'}),grid);
    for(let i=0;i<month.getUTCDay();i++)make('span','ef-schedule-empty','',grid);
    const end=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
    for(let day=1;day<=end;day++){
      const date=`${month.toISOString().slice(0,7)}-${String(day).padStart(2,'0')}`;
      const b=control(grid,String(day),()=>{
        if(!allowedDate(date))return;
        if(multiple){const selected=new Set(dates());selected.has(date)?selected.delete(date):selected.add(date);values.dates=[...selected].sort().join(', ');values[dateField]=[...selected].sort()[0]||'';}
        else values[dateField]=date;
        clearInvalid();paint();onChange();
      },'ef-schedule-day');
      b.dataset.date=date;b.dataset.focus=date;b.disabled=!allowedDate(date);
      b.setAttribute('aria-label',new Date(date+'T12:00:00Z').toLocaleDateString(locale,{dateStyle:'full',timeZone:'UTC'}));
      b.setAttribute('aria-pressed',String(dates().includes(date)));
      if(date===today())b.setAttribute('aria-current','date');
    }
    if(!required)control(datePane,t('I’m Flexible'),()=>{values[dateField]='';if(multiple)values.dates='';values.time='';values.endTime='';paint();onChange();},'ef-schedule-flexible');
    if(withTime){
      const heading=make('div','ef-schedule-time-heading','',timePane);
      make('strong','',t('Time'),heading);
      make('span','ef-schedule-zone',zone.split('/').at(-1).replaceAll('_',' '),heading);
      if(withEnd){
        const tabs=make('div','ef-schedule-time-tabs','',timePane);
        for(const [key,label] of [['time','Start Time'],['endTime','End Time']]){
          const tab=control(tabs,t(label),()=>{activeTime=key;paint();});tab.setAttribute('aria-pressed',String(activeTime===key));tab.dataset.focus=key;
        }
      }
      const list=make('div','ef-schedule-slots','',timePane);list.setAttribute('role','group');list.setAttribute('aria-label',t(activeTime==='endTime'?'End Time':'Time'));
      for(const time of scheduleTimes){
        const available=()=>timeAvailable(dates(),time,zone,Date.now(),activeTime==='endTime'?values.time:'')&&
          (activeTime!=='endTime'||!!values.time)&&(!withEnd||activeTime==='endTime'||time<'17:00');
        const b=control(list,time,()=>{
          if(!available()){refresh();return;}
          values[activeTime]=time;clearInvalid();paint();onChange();
        },'ef-schedule-slot');
        b.dataset.time=time;b.dataset.focus=activeTime+'-'+time;b.disabled=!available();b.setAttribute('aria-pressed',String(values[activeTime]===time));
      }
      list.scrollTop=scroll;
    }
    if(focused)[...host.querySelectorAll('[data-focus]')].find(e=>e.dataset.focus===focused)?.focus({preventScroll:true});
  }
  function refresh(){if(destroyed)return;const changed=clearInvalid();paint();if(changed)onChange();}
  clearInvalid();paint();
  const timer=setInterval(()=>{if(!host.isConnected){destroy();return;}refresh();},30000);
  const visible=()=>{if(document.visibilityState==='visible'&&host.isConnected)refresh();};
  document.addEventListener('visibilitychange',visible);
  function destroy(){destroyed=true;clearInterval(timer);document.removeEventListener('visibilitychange',visible);}
  return {destroy,refresh,valid:()=>scheduleValid({dates:dates(),time:values.time,endTime:values.endTime,zone,withTime,withEnd,required,weekdays})};
}
