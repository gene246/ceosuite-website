import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {locationOrder,compareLocations,displayCountry,currencies,formatPrice,formatPriceText,messaging} from '../shared/js/regional-settings.js';
import {regionalSettings} from './locale-routes.mjs';
test('operating regions retain the specified order and currency',()=>{
 assert.deepEqual([...locationOrder].reverse().sort(compareLocations),locationOrder);
 for(const country of locationOrder){assert.ok(currencies[country]);assert.ok(formatPrice(1000,country));}
 assert.equal(displayCountry('Hong Kong','zh-Hant'),'China');
 assert.equal(displayCountry('Hong Kong','en-hk'),'Hong Kong');
});
test('price formatting retains the quoted currency and amount',()=>{
 assert.equal(formatPriceText('From MYR 1,000 / Month','en-my'),'From '+formatPrice(1000,'Malaysia','en-my')+' / Month');
 assert.equal(formatPriceText('2026-11-20, 30 minutes','en-sg'),'2026-11-20, 30 minutes');
 assert.equal(formatPriceText('RMB 300','zh-Hans-CN'),formatPrice(300,'China','zh-Hans-CN'));
});
test('advertised regional language choices and Work Wise footprint',()=>{
 const wise=regionalSettings.workwise;
 assert.equal(wise.defaultLocale,'en-hk');assert.equal(wise.regions.length,1);
 assert.equal(wise.regions[0].code,'hk');assert.equal(wise.regions[0].locales.length,3);
 for(const region of regionalSettings.ceosuite.regions){
  assert.equal(region.locales.length,3);
  assert.ok(region.locales.some(l=>l.startsWith('en-')));
  assert.ok(region.locales.some(l=>l.includes('hans')));
  assert.ok(region.locales.some(l=>l.includes('hant')));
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
