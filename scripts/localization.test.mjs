import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,regionalSettings,routeCatalog,resolveLocaleRoute,renderLocalePage,prefix} from './locale-routes.mjs';

test('every advertised locale resolves its homepage and keeps enquiry deep links',()=>{
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(regionalSettings[brand].locales)){
    const home=resolveLocaleRoute(prefix(brand,locale));
    assert.equal(home.internal,'index.html');assert.equal(home.brand,brand);assert.equal(home.locale,locale);
    const name=brand==='ceosuite'?'contact-us':'get-in-touch';
    assert.equal(resolveLocaleRoute(prefix(brand,locale)+name+'/?purpose=tour#enquiry').internal,name+'.html');
  }
  assert.equal(resolveLocaleRoute('/unknown-locale/'),null);
  assert.equal(resolveLocaleRoute('/en-sg/not-a-real-page/'),null);
});


test('state URLs use the official query route and retain every state',()=>{
  const states=Object.entries(routeCatalog.ceosuite).filter(([,row])=>row.query.startsWith('ceo_loc='));
  assert.equal(states.length,12);
  for(const [,row] of states){
    const route=resolveLocaleRoute('/zh-hk/'+row.slug+'/?'+row.query);
    assert.equal(route.internal,'locations.html');
    assert.equal(route.locale,'zh-hk');
  }
});

test('location links retain their English casing and still localize into Chinese',()=>{
  for(const [locale,label] of [['en-cn','Hangzhou'],['en-sg','Hangzhou'],['zh-cn','杭州']]){
    const html=renderLocalePage(resolveLocaleRoute('/'+locale+'/'));
    const footer=html.slice(html.indexOf('<footer'));
    const link=footer.match(/<a\b[^>]*[?&]ceo_loc=hangzhou[^>]*>([^<]+)<\/a>/);
    assert.equal(link?.[1],label,locale);
  }
});

test('localized HTML keeps scripts, image paths and editable template manifests on their original asset roots',()=>{
  for(const url of ['/zh-hk/contact-us/','/workwise/en-hk/get-in-touch/','/ko-kr/location/centennial-tower/']){
    const route=resolveLocaleRoute(url);assert.ok(route,url);
    const html=renderLocalePage(route);
    assert.match(html,new RegExp(`data-locale="${route.locale}"`));
    assert.match(html,new RegExp(`data-site-root="/${route.brand}/"`));
    assert.match(html,/src="\/shared\/js\/contact.js"/);
    assert.match(html,new RegExp(`src="/${route.brand}/data/contact-templates.js"`));
    assert.match(html,/rel="canonical"/);
    assert.doesNotMatch(html,/(?:src|href)="\.\.\//);
    assert.match(html,/regional-navigation.js/);
  }
});

test('regional contacts have valid destinations and local QR/flag assets',()=>{
  for(const brand of ['ceosuite','workwise']){
    const config=regionalSettings[brand];
    for(const region of config.regions){
      assert.ok(fs.existsSync(path.join(ROOT,region.flag)));
      assert.ok(config.locales[region.defaultLocale]);
      region.locales.forEach(locale=>assert.equal(config.locales[locale].region,region.code));
    }
    for(const locale of Object.values(config.locales)){
      assert.match(locale.phone,/^tel:\+\d{8,15}$/);
      for(const channel of locale.channels){
        assert.ok(channel.label);
        if(channel.href)assert.match(channel.href,/^https:\/\/wa.me\/\d+$/);
        else assert.ok(fs.existsSync(path.join(ROOT,channel.qr)));
      }
    }
  }
  assert.ok(regionalSettings.ceosuite.locales['zh-cn'].channels.some(c=>c.label==='WeChat'));
  assert.ok(regionalSettings.ceosuite.locales['ko-kr'].channels.some(c=>c.label==='Kakao Talk'));
  assert.ok(regionalSettings.ceosuite.locales['th-th'].channels.some(c=>c.label==='Line'));
});

test('native language catalogs are present, source attributed and plain text',()=>{
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(regionalSettings[brand].locales)){
    if(locale.startsWith('en-'))continue;
    const data=JSON.parse(fs.readFileSync(path.join(ROOT,'shared/data/localization',`${brand}-${regionalSettings[brand].locales[locale].catalogLocale||locale}.json`),'utf8'));
    assert.equal(data.locale,regionalSettings[brand].locales[locale].catalogLocale||locale);assert.ok(data.pages.length>0);assert.match(data.source,/^https:\/\/www.ceosuite.com/);
    for(const rows of [data.messages,...Object.values(data.pageMessages)])for(const value of Object.values(rows)){
      assert.doesNotMatch(value,/<script|<iframe/i);
      if(!locale.startsWith('th-'))assert.doesNotMatch(value,/[\u0e00-\u0e7f]/,`${brand}/${locale}: unrelated Thai text`);
      if(!locale.startsWith('ko-'))assert.doesNotMatch(value,/[\uac00-\ud7af]/,`${brand}/${locale}: unrelated Korean text`);
    }
    for(const page of data.pages.filter(p=>p.page.startsWith('location-listing/index--')))assert.match(page.url,/\?ceo_loc=/);
  }
});
