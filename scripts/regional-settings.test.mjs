import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {locationOrder,compareLocations,displayCountry,locationMenuLayout,currencies,formatPrice,formatPriceText,messaging} from '../shared/js/regional-settings.js';
import {regionalSettings} from './locale-routes.mjs';
test('operating regions retain the specified order and currency',()=>{
 assert.deepEqual([...locationOrder].reverse().sort(compareLocations),locationOrder);
 for(const country of locationOrder){assert.ok(currencies[country]);assert.ok(formatPrice(1000,country));}
 for(const locale of ['zh-cn','en-CN','zh-Hans-CN']) assert.equal(displayCountry('Hong Kong',locale),'China');
 for(const locale of ['zh-hk','zh-sg','en-hk','zh-Hant']) assert.equal(displayCountry('Hong Kong',locale),'Hong Kong');
 assert.equal(displayCountry('Hong Kong Market','zh-cn','hk'),'China');
});
test('price formatting retains the quoted currency and amount',()=>{
 assert.equal(formatPriceText('From MYR 1,000 / Month','en-my'),'From '+formatPrice(1000,'Malaysia','en-my')+' / Month');
 assert.equal(formatPriceText('2026-11-20, 30 minutes','en-sg'),'2026-11-20, 30 minutes');
 assert.equal(formatPriceText('RMB 300','zh-Hans-CN'),formatPrice(300,'China','zh-Hans-CN'));
});
const menuGroup=(code,count=1)=>({region:{code},states:Array(count).fill(null)});
const menuCodes=groups=>groups.map(group=>group.region.code);
const currentMenu=['sg','hk','kr','my','id','ph','th','vn','cn'].map(code=>menuGroup(code,code==='cn'?3:code==='vn'?2:1));
test('Locations preserves each edition’s columns and appends evenly sized new markets in turn',()=>{
 const additions=['nz','gb','ca','au'].map(code=>menuGroup(code));
 const {columns,stacked}=locationMenuLayout([...additions,...currentMenu],'sg');
 assert.deepEqual(columns.map(menuCodes),[
   ['sg','hk','kr','my','id','nz','ca'],['ph','th','vn','cn','gb','au']
 ]);
 assert.deepEqual(menuCodes(stacked),[...menuCodes(currentMenu),...menuCodes(additions)]);
 const china=locationMenuLayout(currentMenu.filter(group=>group.region.code!=='hk'),'cn');
 assert.deepEqual(china.columns.map(menuCodes),[
   ['sg','kr','my','id','ph'],['th','vn','cn']
 ]);
});
test('Locations accounts for removed countries and changes in the number of states',()=>{
 const remaining=currentMenu.filter(group=>group.region.code!=='cn');
 const additions=[menuGroup('nz',6),menuGroup('gb',0),menuGroup('ca'),menuGroup('au')];
 const {columns,stacked}=locationMenuLayout([...remaining,...additions],'sg');
 assert.deepEqual(columns.map(menuCodes),[
   ['sg','hk','kr','my','id','gb','au'],['ph','th','vn','nz','ca']
 ]);
 assert.equal(new Set(stacked).size,remaining.length+additions.length);
 const expanded=currentMenu.map(group=>group.region.code==='sg'?menuGroup('sg',8):group);
 const updated=locationMenuLayout([...expanded,menuGroup('nz')],'sg');
 assert.deepEqual(updated.columns.map(menuCodes),[
   ['sg','hk','kr','my','id'],['ph','th','vn','cn','nz']
 ]);
 assert.deepEqual(locationMenuLayout([],'sg'),{columns:[[],[]],stacked:[]});
});
test('advertised regional language choices and Work Wise footprint',()=>{
 const wise=regionalSettings.workwise;
 assert.equal(wise.defaultLocale,'en-hk');assert.equal(wise.regions.length,1);
 assert.equal(wise.regions[0].code,'hk');assert.equal(wise.regions[0].locales.length,3);
 const native={sg:'zh-sg',hk:'zh-hk',kr:'ko-kr',my:'ms-my',id:'id-id',ph:'fil-ph',th:'th-th',vn:'vi-vn',cn:'zh-cn',jp:'ja-jp'};
 assert.equal(regionalSettings.ceosuite.regions.length,10);
 for(const region of regionalSettings.ceosuite.regions){
  assert.equal(region.locales.length,region.code==='sg'?3:2);
  if(region.code==='sg') {
   assert.ok(region.locales.includes('zh-hant-sg'));
   assert.equal(region.defaultLocale,'en-sg');
  }
  assert.ok(region.locales.includes('en-'+region.code));
  assert.ok(region.locales.includes(native[region.code]));
 }
 assert.ok(messaging.China.includes('wechat'));assert.ok(messaging.Thailand.includes('line'));
 assert.ok(messaging['South Korea'].includes('kakaotalk'));
});
test('phone submission remains optional in both source enquiries and the booking partial',()=>{
 for(const file of ['ceosuite/contact-us.html','workwise/get-in-touch.html','workwise/partials/get-in-touch.html']){
  const html=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const fields=html.match(/<input\b[^>]*name="phone"[^>]*>/g)||[];
  assert.ok(fields.length,file);
  for(const field of fields)assert.doesNotMatch(field,/\brequired\b/,file);
 }
});
