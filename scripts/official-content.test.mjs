import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {ROOT,regionalSettings,resolveLocaleRoute,renderLocalePage} from './locale-routes.mjs';
import {officialContent,renderOfficialContent} from './official-content.mjs';

const plain=value=>value.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();

test('official page packs match the current templates and contain escaped text only',()=>{
  const index=JSON.parse(fs.readFileSync(path.join(ROOT,'shared/data/official-content/index.json'),'utf8'));
  assert.ok(Object.keys(index).length>150);
  for(const [page,row] of Object.entries(index)){
    const source=fs.readFileSync(path.join(ROOT,page),'utf8');
    assert.equal(createHash('sha256').update(source.replace(/\r\n?/g,'\n')).digest('hex'),row.sourceSha256,page);
    const pack=JSON.parse(fs.readFileSync(path.join(ROOT,row.file),'utf8'));
    assert.ok(Object.keys(pack.variants).length,page);
    for(const variant of Object.values(pack.variants)){
      assert.equal(new URL(variant.url).hostname,'www.ceosuite.com');
      assert.match(variant.sha256,/^[a-f0-9]{64}$/);
      for(const [,text] of variant.patches)assert.doesNotMatch(text,/[<>]/,page);
    }
  }
});

test('localized heroes wrap naturally and the homepage keeps one Work Wise description',()=>{
  for(const page of ['careers.html','our-brands.html','index.html']){
    const pack=officialContent('ceosuite',page);
    const source=fs.readFileSync(path.join(ROOT,'ceosuite',page),'utf8');
    for(const locale of Object.keys(pack.variants)){
      const html=renderOfficialContent(source,'ceosuite',page,locale);
      if(page==='index.html'){
        const panel=html.match(/<div class="flow-workwise">([\s\S]*?)<\/div>/)[1];
        assert.doesNotMatch(panel,/flow-eyebrow/,locale);
        assert.equal((panel.match(/<p[ >]/g)||[]).length,1,locale);
      }else{
        const title=html.match(/<h1 id="(?:careers|brands)-title">([\s\S]*?)<\/h1>/)[1];
        assert.doesNotMatch(title,/<br\b/i,locale);
        const expected=pack.variants[locale].rules.find(rule=>['#careers-title','main h1'].includes(rule.target)).text;
        assert.equal(plain(title),expected,locale);
        if(page==='our-brands.html')assert.doesNotMatch(html,/<p class="brands-eyebrow">/,locale);
      }
    }
  }
});

test('country prices come from their actual official page without currency conversion',()=>{
  const observed=[];
  for(const locale of ['en-sg','en-hk','en-my','zh-sg','ko-kr']){
    const html=renderLocalePage({brand:'ceosuite',locale,internal:'index.html',slug:''});
    const card=html.match(/<a\b[^>]*aria-labelledby="workspace-serviced-office"[\s\S]*?<\/a>/)?.[0];
    assert.ok(card,locale);
    const price=plain(card.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)[1]);
    const expected=officialContent('ceosuite','index.html').variants[locale].rules.find(rule=>rule.format==='price'&&rule.target.includes('workspace-serviced-office')).text;
    assert.equal(price,expected,locale);
    observed.push(price);
  }
  assert.notEqual(observed[0],observed[1]);
  assert.notEqual(observed[0],observed[2]);
});

test('native Work Wise slugs and historical source URLs resolve to the retained components',()=>{
  assert.equal(resolveLocaleRoute('/workwise/zh-hans/space/flexible-space-on-your-terms/').internal,'coworking.html');
  assert.equal(resolveLocaleRoute('/workwise/en-hk/space/coworking/').internal,'coworking.html');
  assert.equal(resolveLocaleRoute('/en-sg/home/').internal,'index.html');
});

test('compatibility Chinese routes use an actual official regional language edition',()=>{
  const html=renderLocalePage({brand:'ceosuite',locale:'zh-hans-sg',internal:'index.html',slug:''});
  assert.match(html,/data-locale="zh-sg"/);
  assert.match(html,/rel="canonical" href="\/zh-sg\/"/);
  assert.doesNotMatch(html,/hreflang="zh-hans-sg"/);
});

test('Singapore Traditional Chinese has a distinct published edition and retains the Singapore source fallback',()=>{
  const html=renderLocalePage({brand:'ceosuite',locale:'zh-hant-sg',internal:'index.html',slug:''});
  assert.match(html,/data-locale="zh-hant-sg"/);
  assert.match(html,/rel="canonical" href="\/zh-hant-sg\/"/);
  assert.match(html,/hreflang="zh-hant-sg"/);
  assert.equal(regionalSettings.ceosuite.locales['zh-hant-sg'].contentLocale,'zh-sg');
});

test('text patches reject a template changed since synchronization',()=>{
  const source=fs.readFileSync(path.join(ROOT,'ceosuite/index.html'),'utf8');
  assert.throws(()=>renderOfficialContent(source+' ','ceosuite','index.html','en-sg'),/content is stale/);
});

test('official copy retains the decorative career and Work Wise action arrows',()=>{
  const careers=renderLocalePage({brand:'ceosuite',locale:'en-sg',internal:'careers.html',slug:'careers'});
  assert.match(careers,/<span aria-hidden="true">↓<\/span>/);
  const wise=renderLocalePage({brand:'workwise',locale:'en-hk',internal:'index.html',slug:''});
  const actions=wise.match(/<div class="ww-hero-actions">([\s\S]*?)<\/div>/)[1];
  assert.equal((actions.match(/<span class="ww-arrow" aria-hidden="true">↗<\/span>/g)||[]).length,2);
});

test('official content guards survive Windows and hosting line-ending differences',()=>{
  const source=fs.readFileSync(path.join(ROOT,'ceosuite/index.html'),'utf8').replace(/\r\n?/g,'\n');
  const lf=renderOfficialContent(source,'ceosuite','index.html','en-hk');
  const crlf=renderOfficialContent(source.replaceAll('\n','\r\n'),'ceosuite','index.html','en-hk');
  assert.equal(lf.replace(/\r\n?/g,'\n'),crlf.replace(/\r\n?/g,'\n'));
});

test('official native search placeholders are rendered without translating field identities',()=>{
  const pack=officialContent('ceosuite','frequently-asked-questions.html');
  const value=pack.variants['zh-sg'].attributes.find(row=>row.identity==='faqSearch'&&row.attribute==='placeholder').value;
  const html=renderLocalePage({brand:'ceosuite',locale:'zh-sg',internal:'frequently-asked-questions.html',slug:'frequently-asked-questions'});
  const input=html.match(/<input\b[^>]*id="faqSearch"[^>]*>/)?.[0];
  assert.ok(input);
  assert.ok(input.includes(`placeholder="${value}"`));
  assert.match(input,/id="faqSearch"/);
});
