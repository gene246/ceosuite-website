import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderLocalePage,regionalSettings} from './locale-routes.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const write=(dir,name,text)=>{const file=path.join(dir,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);};
const run=(dir,name)=>spawnSync(process.execPath,[path.join(dir,'scripts',name)],{cwd:dir,encoding:'utf8',timeout:30000});

test('actual asset checker rejects missing brand scripts, styles and module imports',()=>{
  const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'va-brand-check-'));
  try{
    for(const name of ['check.mjs','check-public.mjs'])write(fixture,'scripts/'+name,read('scripts/'+name));
    write(fixture,'index.html','<p>Root</p>');
    fs.mkdirSync(path.join(fixture,'shared'));fs.mkdirSync(path.join(fixture,'workwise'));
    write(fixture,'ceosuite/index.html','<base href="/ceosuite/"><script src="js/entry.js"></script><link rel="stylesheet" href="css/site.css">');
    write(fixture,'ceosuite/js/feature.mjs',"import './missing-module.mjs'; import '/shared/missing-absolute.mjs'; const url=new URL('missing-url.mjs',import.meta.url);");
    const missing=run(fixture,'check.mjs');
    assert.equal(missing.status,1,missing.stderr);
    for(const ref of ['js/entry.js','css/site.css','missing-module.mjs','missing-absolute.mjs','missing-url.mjs'])assert.ok(missing.stdout.includes(ref),missing.stdout);
    for(const name of ['ceosuite/js/entry.js','ceosuite/css/site.css','ceosuite/js/missing-module.mjs','shared/missing-absolute.mjs','ceosuite/js/missing-url.mjs'])write(fixture,name,'');
    const complete=run(fixture,'check.mjs');assert.equal(complete.status,0,complete.stdout+complete.stderr);
  }finally{fs.rmSync(fixture,{recursive:true,force:true});}
});

test('actual vendor gate rejects unreviewed additions and recorded removals',()=>{
  const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'va-vendor-check-'));
  try{
    write(fixture,'scripts/check-dependencies.mjs',read('scripts/check-dependencies.mjs'));
    const inventory=JSON.parse(read('shared/js/vendor/asset-inventory.json'));
    const metadata=['swiper-version.json','security-inventory.json','asset-inventory.json'].map(name=>'shared/js/vendor/'+name);
    for(const name of [...inventory.assets.map(row=>row.path),...metadata]){
      const target=path.join(fixture,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,name),target);
    }
    const clean=run(fixture,'check-dependencies.mjs');assert.equal(clean.status,0,clean.stderr);
    for(const name of ['shared/js/vendor/unreviewed.mjs','shared/site-assets/unreviewed.css']){
      write(fixture,name,'/* harmless fixture */');
      const added=run(fixture,'check-dependencies.mjs');assert.equal(added.status,1,added.stderr);assert.match(added.stderr,/Unreviewed vendor asset/);
      fs.unlinkSync(path.join(fixture,name));
    }
    const manifest=JSON.parse(read('shared/js/vendor/swiper-version.json'));
    const bundles=JSON.parse(read('shared/js/vendor/security-inventory.json'));
    const reserved=new Set([...manifest.cssCompatibility,...bundles].map(row=>row.path));
    const removed=inventory.assets.find(row=>!reserved.has(row.path));assert.ok(removed);
    fs.unlinkSync(path.join(fixture,removed.path));
    const missing=run(fixture,'check-dependencies.mjs');assert.equal(missing.status,1,missing.stderr);assert.match(missing.stderr,/Inventoried vendor asset is missing/);
  }finally{fs.rmSync(fixture,{recursive:true,force:true});}
});

test('Work Wise query prefill handles inherited names and preserves supported choices',()=>{
  for(const value of ['coworking','PRIVATE OFFICES','meeting-room','Coworking Space','constructor','__proto__','toString','hasOwnProperty','unknown']){
    const interest={options:['Private Office','Coworking Space','Executive Meeting Room'].map(value=>({value})),value:''};
    const context={WW:{esc:String,qs:name=>name==='space'?value:null},window:{WW_SPACES:{}},document:{querySelectorAll:()=>[],querySelector:()=>interest}};
    vm.runInNewContext(read('workwise/js/pages/forms.js'),context);
    const expected={'coworking':'Coworking Space','PRIVATE OFFICES':'Private Office','meeting-room':'Executive Meeting Room','Coworking Space':'Coworking Space'};
    assert.equal(interest.value,Object.hasOwn(expected,value)?expected[value]:'',value);
  }
});

test('legacy location filters ignore unknown service keys and preserve valid filtering',()=>{
  for(const value of ['virtual-offices','private-offices','not-a-service','constructor','__proto__','toString']){
    const node=()=>({innerHTML:'',children:[],classList:{toggle(){}},addEventListener(){}});
    const elements=Object.fromEntries(['f-city','f-service','grid','count'].map(key=>[key,node()]));
    const context={CEO:{esc:String,locations:()=>[{city:'Singapore',prices:[{service:'Virtual Office'}]}],qs:name=>name==='service'?value:null,cityOptions:()=>'',locationCard:()=>'<p>Office</p>'},CEO_SITE:{services:[]},document:{getElementById:key=>elements[key]}};
    vm.runInNewContext(read('ceosuite/js/pages/locations.js'),context);
    assert.match(elements.count.textContent,value==='private-offices'?/Showing 0/:/Showing 1/,value);
  }
});

test('published legal editions and legacy fallback data omit reported template claims',()=>{
  const bad=/Month date, year|\bABC(?: Company)?\b|abc\.com|process your payments|email us at (?:prelive\.)?(?:www\.)?ceosuite\.com|\+852\s+x{4}\s+x{4}/i;
  for(const brand of ['ceosuite','workwise']){
    assert.doesNotMatch(read(brand+'/data/legal.js'),bad,brand+' fallback');
    for(const internal of ['privacy-policy.html','terms-of-use.html']){
      for(const locale of Object.keys(regionalSettings[brand].locales)){
        const html=renderLocalePage({brand,internal,locale,slug:internal.replace(/\.html$/,'')});
        assert.equal(bad.test(html),false,brand+'/'+locale+'/'+internal+': '+html.match(bad)?.[0]);
      }
    }
  }
});
