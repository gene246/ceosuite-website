// All stored values use the office's calendar date and wall-clock time.
export function zonedParts(instant,zone) {
  return Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'}).formatToParts(instant).map(p=>[p.type,p.value]));
}
export function officeInstant(date,time,zone) {
  const target=Date.parse(date+'T'+time+':00Z');
  let instant=target;
  for(let i=0;i<3;i++) {
    const p=zonedParts(new Date(instant),zone);
    const wall=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
    instant+=target-wall;
  }
  return new Date(instant);
}
export function timeParts(instant,zone) {
  const p=zonedParts(instant,zone),hour=Number(p.hour);
  return {hour:String(hour%12||12).padStart(2,'0'),minute:p.minute,period:hour<12?'AM':'PM',date:`${p.year}-${p.month}-${p.day}`,offset:p.timeZoneName};
}
export const zoneName=zone=>zone.split('/').at(-1).replaceAll('_',' ');
