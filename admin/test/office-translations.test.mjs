import test from 'node:test';
import assert from 'node:assert/strict';
import {fillOfficeEditions} from '../public/office-translations.js';

test('office editions preserve hand edits, prices and list rows while sharing language requests',async()=>{
  const translations={'zh-hk':{name:'手工名稱'}};
  const source={name:'Office',services:'Meeting rooms | SGD 50/hr\nPrivate office | On request',address:'Street\n12345'};
  const calls=[];
  const result=await fillOfficeEditions({editions:['en-sg','zh-hk','zh-hant-sg','zh-sg','ms-my'],translations,source,keepPrices:true,
    translate:async(language,texts)=>{
      calls.push(language);
      if(language==='ms') throw Error('Unavailable language');
      return texts.map(text=>language+' '+text);
    }});
  assert.deepEqual(result,{filled:4,failed:['ms-my']});
  assert.deepEqual(calls.sort(),['ms','zh-Hans','zh-Hant']);
  assert.deepEqual(translations['en-sg'],source);
  assert.equal(translations['zh-hk'].name,'手工名稱');
  assert.equal(translations['zh-hk'].services,'zh-Hant Meeting rooms | SGD 50/hr\nzh-Hant Private office | On request');
  assert.equal(translations['zh-sg'].address,'zh-Hans Street\n12345');
  assert.equal(translations['ms-my'],undefined);
});
