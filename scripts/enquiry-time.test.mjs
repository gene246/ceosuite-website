import test from 'node:test';
import assert from 'node:assert/strict';
import {officeInstant,timeParts} from '../shared/js/enquiry-time.js';
test('Singapore and Manila share the same wall time',()=>{
 const instant=officeInstant('2027-01-18','09:00','Asia/Manila');
 assert.equal(instant.toISOString(),'2027-01-18T01:00:00.000Z');
 assert.equal(timeParts(instant,'Asia/Singapore').hour,'09');
});
test('Seoul converts to Singapore without changing the office date',()=>{
 const instant=officeInstant('2027-01-18','09:00','Asia/Seoul');
 assert.equal(timeParts(instant,'Asia/Singapore').hour,'08');
});
test('Visitor date rollover and seasonal DST use the selected appointment date',()=>{
 const winter=timeParts(officeInstant('2027-01-18','09:00','Asia/Manila'),'America/New_York');
 assert.deepEqual([winter.hour,winter.period,winter.date,winter.offset],['08','PM','2027-01-17','GMT-5']);
 const summer=timeParts(officeInstant('2027-07-19','09:00','Asia/Manila'),'America/New_York');
 assert.deepEqual([summer.hour,summer.period,summer.date,summer.offset],['09','PM','2027-07-18','GMT-4']);
});
test('Fractional offsets and repeated local hours remain distinguishable',()=>{
 const india=timeParts(officeInstant('2027-01-18','09:00','Asia/Manila'),'Asia/Kolkata');
 assert.deepEqual([india.hour,india.minute],['06','30']);
 const first=timeParts(officeInstant('2026-11-01','13:00','Asia/Manila'),'America/New_York');
 const second=timeParts(officeInstant('2026-11-01','14:00','Asia/Manila'),'America/New_York');
 assert.equal(first.hour,second.hour);
 assert.notEqual(first.offset,second.offset);
});
