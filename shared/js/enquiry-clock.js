const minutes=value=>{
  const match=String(value||'').match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if(!match)return NaN;
  let hour=Number(match[1]);
  if(match[3])hour=hour%12+(/pm/i.test(match[3])?12:0);
  return hour*60+Number(match[2]);
};
const time=value=>String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');

export function mountClock(parent,{label,value,min='00:00',max='23:30',after,emitInitial=true,onChange}) {
  if(document.documentElement.dataset.site==='ceosuite')return mountTimeSelect(parent,{label,value,min,max,onChange});
  const lower=Math.max(Number.isFinite(minutes(min))?minutes(min):0,after?minutes(after)+30:0);
  const upper=Number.isFinite(minutes(max))?minutes(max):1410;
  const slots=Array.from({length:48},(_,i)=>i*30).filter(n=>n>=lower&&n<=upper);
  const host=document.createElement('div');host.className='ef-clock';parent.append(host);
  const output=document.createElement('output');output.className='ef-clock-value';host.append(output);
  const dial=document.createElement('div');dial.className='ef-clock-dial';dial.tabIndex=0;dial.setAttribute('role','slider');dial.setAttribute('aria-label',label+' (24-Hour Clock)');
  dial.setAttribute('aria-valuemin',slots[0]);dial.setAttribute('aria-valuemax',slots.at(-1));host.append(dial);
  const hand=document.createElement('span');hand.className='ef-clock-hand';dial.append(hand);
  for(let i=0;i<48;i++) {
    const tick=document.createElement('span');tick.className='ef-clock-tick';tick.style.setProperty('--angle',i*7.5+'deg');
    tick.classList.toggle('unavailable',!slots.includes(i*30));dial.append(tick);
    if(i%4===0) {
      const text=document.createElement('span');text.className='ef-clock-hour';text.textContent=String(i/2).padStart(2,'0');
      text.style.left=50+Math.sin(i*Math.PI/24)*38+'%';text.style.top=50-Math.cos(i*Math.PI/24)*38+'%';dial.append(text);
    }
  }
  const hint=document.createElement('p');hint.className='ef-help';hint.textContent='24-Hour Clock · Drag In 30-Minute Steps';host.append(hint);
  let selected;
  function set(raw) {
    hand.hidden=false;
    selected=slots.reduce((best,n)=>Math.abs(n-raw)<Math.abs(best-raw)?n:best,slots[0]);
    output.value=time(selected);output.textContent=time(selected);
    dial.setAttribute('aria-valuenow',selected);dial.setAttribute('aria-valuetext',time(selected));
    hand.style.transform='rotate('+selected/4+'deg)';onChange(time(selected));
  }
  function point(event) {
    const box=dial.getBoundingClientRect();
    const angle=(Math.atan2(event.clientX-box.left-box.width/2,-(event.clientY-box.top-box.height/2))+Math.PI*2)%(Math.PI*2);
    set((Math.round(angle/(Math.PI*2)*48)%48)*30);
  }
  dial.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();dial.focus();dial.setPointerCapture(e.pointerId);point(e);});
  dial.addEventListener('pointermove',e=>{if(dial.hasPointerCapture(e.pointerId))point(e);});
  dial.addEventListener('pointerup',e=>{if(dial.hasPointerCapture(e.pointerId))dial.releasePointerCapture(e.pointerId);});
  dial.addEventListener('keydown',e=>{
    const next={ArrowRight:selected+30,ArrowUp:selected+30,ArrowLeft:selected-30,ArrowDown:selected-30,Home:slots[0],End:slots.at(-1)}[e.key];
    if(next!==undefined){e.preventDefault();set(next);}
  });
  if(emitInitial||Number.isFinite(minutes(value)))set(Number.isFinite(minutes(value))?minutes(value):Math.max(lower,540));
  else {selected=Math.max(lower,540);output.textContent='Choose Time';hand.hidden=true;dial.setAttribute('aria-valuenow',selected);dial.setAttribute('aria-valuetext','No preferred time selected');}
}

// Select-10 by Shadcn Space: adapted to native controls without React dependencies.
// https://shadcnspace.com/r/select-10.json
function mountTimeSelect(parent,{label,value,min,max,onChange}) {
  const slots=Array.from({length:48},(_,i)=>i*30).filter(n=>n>=minutes(min)&&n<=minutes(max));
  const host=document.createElement('div');host.className='ef-clock ef-time-select';parent.append(host);
  const panel=document.createElement('div');panel.className='ef-time-panel';host.append(panel);
  const row=document.createElement('div');row.className='ef-time-controls';panel.append(row);
  const controls={};
  for(const [key,items] of [['hour',Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'))],['minute',['00','30']],['period',['AM','PM']]]) {
    const select=document.createElement('select');select.setAttribute('aria-label',label+' '+key);controls[key]=select;
    select.add(new Option(key==='period'?'AM/PM':'--',''));
    for(const item of items)select.add(new Option(item,item));
    row.append(select);
    if(key==='hour'){const colon=document.createElement('span');colon.textContent=':';colon.setAttribute('aria-hidden','true');row.append(colon);}
    select.addEventListener('change',update);
  }
  const output=document.createElement('output');output.className='ef-clock-value';output.setAttribute('aria-live','polite');panel.append(output);
  const hint=document.createElement('p');hint.className='ef-help';hint.textContent='Office local time · '+min+'–'+max+' · 30-minute intervals';host.append(hint);
  const presets=document.createElement('div');presets.className='ef-time-presets';host.append(presets);
  function parts(n){return {hour:String(Math.floor(n/60)%12||12).padStart(2,'0'),minute:String(n%60).padStart(2,'0'),period:n<720?'AM':'PM'};}
  function update(event){
    if(event?.target&&Object.values(controls).every(s=>s.value)) {
      const raw=minutes(controls.hour.value+':'+controls.minute.value+' '+controls.period.value);
      if(!slots.includes(raw)){
        const changed=Object.keys(controls).find(key=>controls[key]===event.target);
        const available=slots.filter(n=>parts(n).period===controls.period.value&&parts(n)[changed]===event.target.value);
        const nearest=available.reduce((best,n)=>Math.abs(n-raw)<Math.abs(best-raw)?n:best,available[0]);
        for(const [key,v] of Object.entries(parts(nearest)))controls[key].value=v;
      }
    }
    const selected=Object.fromEntries(Object.entries(controls).map(([k,s])=>[k,s.value]));
    for(const [key,select] of Object.entries(controls))for(const option of select.options){
      option.disabled=!!option.value&&!slots.some(n=>{const p=parts(n);const dependencies=key==='period'?[]:key==='hour'?['period']:['hour','period'];return p[key]===option.value&&dependencies.every(k=>!selected[k]||p[k]===selected[k]);});
    }
    const complete=Object.values(selected).every(Boolean);
    const n=complete?minutes(selected.hour+':'+selected.minute+' '+selected.period):NaN;
    const valid=slots.includes(n);
    output.textContent=valid?selected.hour+':'+selected.minute+' '+selected.period:'Choose Time';
    onChange(valid?time(n):'');
    for(const b of presets.children)b.setAttribute('aria-pressed',String(valid&&Number(b.dataset.time)===n));
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)output.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  }
  function set(n){for(const [key,v] of Object.entries(parts(n)))controls[key].value=v;update();}
  for(const [name,n] of [['Morning',540],['Midday',720],['Afternoon',900]])if(slots.includes(n)){
    const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.time=n;b.addEventListener('click',()=>set(n));presets.append(b);
  }
  if(slots.includes(minutes(value)))set(minutes(value));else update();
}
