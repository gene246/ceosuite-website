import test from 'node:test';
import assert from 'node:assert/strict';
import {scheduleTimes,timeAvailable,scheduleValid} from '../shared/js/enquiry-schedule.js';
const now=Date.parse('2026-11-18T00:00:00Z'),zone='Asia/Singapore',dates=['2026-11-18'];
test('half-hour office slots include both boundaries',()=>{
  assert.equal(scheduleTimes.length,17);assert.equal(scheduleTimes[0],'09:00');assert.equal(scheduleTimes.at(-1),'17:00');
});
test('two-hour cutoff is exact and office-local',()=>{
  assert.equal(timeAvailable(dates,'09:30',zone,now),false);
  assert.equal(timeAvailable(dates,'10:00',zone,now),true);
  assert.equal(timeAvailable(dates,'10:00',zone,now+1),false);
  assert.equal(timeAvailable(dates,'10:30',zone,now+1),true);
  assert.equal(timeAvailable(dates,'10:00','Asia/Seoul',now),false);
  assert.equal(timeAvailable(dates,'09:00','Asia/Bangkok',now),true);
  assert.equal(timeAvailable(dates,'17:00',zone,Date.parse('2026-11-18T07:00:01Z')),false);
});
test('ranges, multiple dates, past dates and weekdays validate',()=>{
  const base={dates,zone,time:'10:00',withEnd:true,endTime:'10:30'};
  assert.equal(scheduleValid(base,now),true);
  assert.equal(scheduleValid({...base,endTime:'10:00'},now),false);
  assert.equal(scheduleValid({...base,dates:['2026-11-17',...dates]},now),false);
  assert.equal(scheduleValid({...base,dates:[...dates,'2026-11-19']},now),true);
  assert.equal(scheduleValid({dates:['2026-11-21'],zone,withTime:false,weekdays:true},now),false);
  assert.equal(scheduleValid({dates,zone,withTime:false},now),true);
  assert.equal(scheduleValid({dates:[],zone,withTime:false,required:false},now),true);
});
