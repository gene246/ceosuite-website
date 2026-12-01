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
import {translateOfficeTexts} from '../public/mymemory.js';

test('remote translation maps the language codes and keeps requests within the provider segment limit',async()=>{
  const languages=['fil','id','ja','ko','ms','th','vi','zh-Hans','zh-Hant'];
  const targets=['tl','id','ja','ko','ms','th','vi','zh-CN','zh-TW'];
  for(const [index,language] of languages.entries()) {
    const chunks=[];
    const result=await translateOfficeTexts(language,['Office '.repeat(120).trim()],async url=>{
      assert.equal(url.searchParams.get('langpair'),'en|'+targets[index]);
      const chunk=url.searchParams.get('q');
      assert(Buffer.byteLength(chunk)<=500);
      chunks.push(chunk);
      return Response.json({responseStatus:200,responseData:{translatedText:'translation'}});
    });
    assert.equal(chunks.join(' '),'Office '.repeat(120).trim());
    assert.equal(result.length,1);
    assert(result[0].startsWith('translation'));
  }
  const boundaryCases=['x'.repeat(501),'字'.repeat(180),('😀'.repeat(126))+'\n  Meeting room'];
  for(const source of boundaryCases) {
    const chunks=[];
    const result=await translateOfficeTexts('zh-Hans',[source],async url=>{
      const chunk=url.searchParams.get('q');
      assert(Buffer.byteLength(chunk)<=500);
      assert(!chunk.includes('\uFFFD'));
      chunks.push(chunk);
      return Response.json({responseStatus:200,responseData:{translatedText:chunk}});
    });
    assert.equal(chunks.length,2);
    assert.deepEqual(result,[source]);
  }
  await assert.rejects(translateOfficeTexts('vi',['Office'],async()=>Response.json({quotaFinished:true,responseStatus:429})));
});
