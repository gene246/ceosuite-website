import assert from 'node:assert/strict';
import test from 'node:test';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcrypt';
import sharp from 'sharp';
import {createApp} from '../app.mjs';
import {createPool,one} from '../database.mjs';
import {createStorage,validateImage} from '../storage.mjs';
import {loadPublished,prepareSnapshot,writeManaged} from '../../scripts/cms/managed.mjs';
import {exteriorSlot} from '../../scripts/cms/snapshot.mjs';
import {originalExterior} from '../../scripts/cms/baseline.mjs';
import {regionalSettings} from '../../scripts/locale-routes.mjs';

const label='MySQL staff → draft → publish → build → preview verification';
const edition=(locale,office)=>({name:locale==='zh-hk'&&office.market==='hk'?'香港測試辦公室':office.name,
  city:office.city,address:office.address,headline:office.headline,
  description:office.description,hours:office.hours||'9am to 5pm'});
const editions=(locales,office)=>Object.fromEntries(locales.map(locale=>[locale,edition(locale,office)]));
const image=background=>sharp({create:{width:12,height:12,channels:3,background}}).png().toBuffer();
const close=server=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));

test('photo validation decodes supported formats and rejects disguised or truncated files',async()=>{
  const valid=await image('#ffffff');
  assert.match((await validateImage('workwise',valid)).key,/^workwise\/.+\.png$/);
  await assert.rejects(validateImage('ceosuite',Buffer.from('<svg/>')),/valid JPEG/);
  await assert.rejects(validateImage('ceosuite',valid.subarray(0,30)),/valid JPEG/);
});

test(label,{skip:process.env.CMS_TEST_MYSQL!=='1',timeout:900000},async t=>{
  const pool=createPool();
  const migration=createPool(process.env,{migrate:true});
  const name=(await one(pool,'SELECT DATABASE() AS name')).name;
  assert.match(name,/^cms_test_[a-z0-9]+$/,'Use a disposable migrated MySQL database.');
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-cms-test-'));
  const uploadDir=path.join(dir,'uploads');
  let mockFailure=true, mockMarker=null, hookCalls=0;
  const render=createServer((req,res)=>{
    if(req.url.startsWith('/hook')) {hookCalls++;res.writeHead(mockFailure?503:200).end();return;}
    if(mockMarker) res.setHeader('content-type','application/json');
    res.writeHead(mockMarker?200:404).end(mockMarker?JSON.stringify(mockMarker):'');
  }).listen(0,'127.0.0.1');
  await once(render,'listening');
  const renderUrl='http://127.0.0.1:'+render.address().port;
  const token=randomBytes(32).toString('hex');
  const password=randomBytes(20).toString('hex');
  const hash=await bcrypt.hash(password,12);
  for(const brand of ['ceosuite','workwise']) {
    const email=brand+'@test.invalid';
    const [result]=await migration.execute('INSERT INTO cms_staff (email,password_hash) VALUES (?,?)',[email,hash]);
    await migration.execute('INSERT INTO cms_staff_brands (staff_id,brand) VALUES (?,?)',[result.insertId,brand]);
  }
  await migration.end();
  const http=createServer().listen(0,'127.0.0.1');
  await once(http,'listening');
  const origin='http://127.0.0.1:'+http.address().port;
  const app=createApp({pool,storage:createStorage({CMS_MEDIA_DIR:uploadDir}),env:{
    CMS_SESSION_SECRET:randomBytes(32).toString('hex'),CMS_BUILD_TOKEN:token,CMS_ORIGIN:origin,
    CMS_PREVIEW_SITE_URL:renderUrl,CMS_PREVIEW_DEPLOY_HOOK:renderUrl+'/hook',
  }});
  http.on('request',app);
  t.after(async()=>{
    await close(http);
    await close(render);
    await app.locals.close();
    await pool.end();
    await fs.rm(dir,{recursive:true,force:true});
  });

  function visitor() {
    let cookie='',csrf='';
    return async (url,{method='GET',body,expected=200,bytes,forged=false,raw=false}={})=>{
      const headers={cookie,origin};
      if(!forged) headers['x-cms-csrf']=csrf;
      if(body) headers['content-type']='application/json';
      if(bytes) headers['content-type']='application/octet-stream';
      const res=await fetch(origin+url,{headers,method,body:bytes||JSON.stringify(body),redirect:'manual'});
      cookie=res.headers.get('set-cookie')?.split(';')[0]||cookie;
      const data=res.headers.get('content-type')?.includes('json')?await res.json():await res.text();
      assert.equal(res.status,expected,url+' '+JSON.stringify(data).slice(0,250));
      if(data.csrf) csrf=data.csrf;
      return raw?{data,cookie}:data;
    };
  }
  const staff=visitor(), wise=visitor(), outside=visitor();
  const ceo='/api/brands/ceosuite', ww='/api/brands/workwise';
  const published=()=>loadPublished({CMS_BUILD_URL:origin,CMS_BUILD_TOKEN:token});
  const save=(actor,base,version,category,id,value,expected=200)=>actor(base+'/draft',{method:'PUT',body:{version,category,id,value},expected});
  const publish=(actor,base,version,restoreId,expected=201)=>actor(base+'/publish',{method:'POST',body:{version,restoreId},expected});
  const upload=async (actor,base,color)=>(await actor(base+'/media',{method:'POST',bytes:await image(color),expected:201})).key;
  const checkPhotos=async (photo,label)=>{
    if(process.env.CMS_TEST_BROWSER!=='1') return;
    await staff(ceo+'/preview',{method:'POST',body:{page:'index.html',locale:'en-sg'}});
    const {cookie}=await staff('/api/session',{raw:true});
    await promisify(execFile)('python',[fileURLToPath(new URL('./photos.py',import.meta.url))],{
      timeout:45000,env:{...process.env,CMS_BROWSER_ORIGIN:origin,CMS_BROWSER_COOKIE:cookie,CMS_BROWSER_PHOTO:photo},
    });
    t.diagnostic('Singapore globe photo verified in both states and languages: '+label);
  };
  assert.equal((await published()).snapshot.revision,'0');
  await outside(ceo+'/editor',{expected:401});
  await outside('/api/build/snapshot',{expected:401});
  await staff('/api/session');
  await staff('/api/login',{method:'POST',body:{email:'ceosuite@test.invalid',password},forged:true,expected:403});
  await staff('/api/login',{method:'POST',body:{email:'ceosuite@test.invalid',password}});
  await checkPhotos(originalExterior,'original');
  await wise('/api/session');
  await wise('/api/login',{method:'POST',body:{email:'workwise@test.invalid',password}});
  await staff(ww+'/editor',{expected:403});
  await save(staff,ww,'0','contact','main',{email:'wrong@test.invalid'},403);
  await save(wise,ww,'0','markets','nz',{},422);
  await save(wise,ww,'0','offices','wrong-market',{market:'nz',city:'Auckland'},422);
  await staff(ceo+'/media',{method:'POST',bytes:Buffer.from('fake image'),expected:422});
  const slotA=await upload(staff,ceo,'#eeeeee');
  const slotB=await upload(staff,ceo,'#cc0000');
  const wisePhoto=await upload(wise,ww,'#0000cc');

  let v=(await save(staff,ceo,'0','media',exteriorSlot,slotA)).version;
  assert.equal((await published()).snapshot.brands.ceosuite.media[exteriorSlot],undefined);
  await save(wise,ww,'0','offices','brand-photo',{name:'Brand photo',market:'hk',city:'Hong Kong',photo:slotA},422);
  const a=await publish(staff,ceo,v);
  assert.match(a.status.message,/deploy request failed/);
  assert.equal(hookCalls,1);
  mockFailure=false;
  const retry=await staff(ceo+'/retry',{method:'POST'});
  assert.equal(retry.message,'Saved, waiting for website');
  const aInput=await published();
  assert.equal(aInput.snapshot.brands.ceosuite.media[exteriorSlot],slotA);
  const [slotBrand,slotFile]=slotB.split('/');
  const unreleased=await fetch(origin+'/api/build/revisions/'+a.revision+'/media/'+slotBrand+'/'+slotFile,{headers:{authorization:'Bearer '+token}});
  assert.equal(unreleased.status,404);
  mockMarker={schema:1,revision:a.revision,release:'old-release'};
  assert.notEqual((await staff(ceo+'/status')).state,'live');
  mockMarker={...mockMarker,release:aInput.snapshot.release};
  assert.equal((await staff(ceo+'/status')).state,'live');
  await checkPhotos('/shared/cms-media/'+slotA,'A');

  v=(await save(staff,ceo,v,'media',exteriorSlot,slotB)).version;
  await publish(staff,ceo,v);
  assert.equal((await published()).snapshot.brands.ceosuite.media[exteriorSlot],slotB);
  assert.equal((await aInput.readMedia(slotA)).length>0,true);
  await checkPhotos('/shared/cms-media/'+slotB,'B');
  v=(await save(staff,ceo,v,'media',exteriorSlot,null)).version;
  await publish(staff,ceo,v);
  assert.equal((await published()).snapshot.brands.ceosuite.media[exteriorSlot],undefined);
  await checkPhotos(originalExterior,'restored');

  v=(await save(staff,ceo,v,'markets','nz',{name:'New Zealand',order:10,currency:'NZD',languages:['en'],defaultLanguage:'en'})).version;
  const officeBase={name:'Fixture Office',market:'nz',city:'Auckland',address:'1 Test Street, Auckland',
    headline:'Auckland workspace',description:'A test building.',lat:-36.85,lon:174.76,photo:slotA};
  const office={...officeBase,translations:editions([...regionalSettings.ceosuite.regions.flatMap(region=>region.locales),'en-nz'],officeBase)};
  v=(await save(staff,ceo,v,'offices','fixture-office',office)).version;
  await save(staff,ceo,'0','contact','main',{email:'stale@test.invalid'},409);
  const ceoOfficeRevision=await publish(staff,ceo,v);
  const wiseOfficeBase={...officeBase,market:'hk',city:'Hong Kong',name:'Hong Kong Fixture',address:'1 Test Street, Hong Kong',
    photo:wisePhoto};
  const wiseOffice={...wiseOfficeBase,translations:editions(regionalSettings.workwise.regions[0].locales,wiseOfficeBase)};
  let w=(await save(wise,ww,'0','offices','only-hong-kong',wiseOffice)).version;
  v=(await save(staff,ceo,v,'offices','fixture-office',{...office,name:'Fixture Renamed',address:'2 Test Street, Auckland'})).version;
  await Promise.all([publish(staff,ceo,v),publish(wise,ww,w)]);
  let snapshot=(await published()).snapshot;
  assert.equal(snapshot.brands.ceosuite.offices['fixture-office'].name,'Fixture Renamed');
  assert.equal(snapshot.brands.workwise.offices['only-hong-kong'].name,'Hong Kong Fixture');

  v=(await save(staff,ceo,v,'offices','fixture-office',{...office,archived:true})).version;
  const archived=await publish(staff,ceo,v);
  assert.equal(prepareSnapshot((await published()).snapshot).routes.ceosuite['location/fixture-office.html'],undefined);
  await staff(ceo+'/preview',{method:'POST',body:{page:'locations.html',locale:'en-sg'}});
  await staff('/en-nz/location/fixture-office/',{expected:404});
  await publish(wise,ww,w,archived.revision,404);
  w=(await save(wise,ww,w,'offices','only-hong-kong',{...wiseOffice,hours:'9am to 5pm'})).version;
  await Promise.all([publish(staff,ceo,v,ceoOfficeRevision.revision),publish(wise,ww,w)]);
  snapshot=(await published()).snapshot;
  assert.equal(snapshot.brands.ceosuite.offices['fixture-office'].address,office.address);
  assert.equal(snapshot.brands.workwise.offices['only-hong-kong'].market,'hk');
  assert.equal(snapshot.brands.workwise.offices['only-hong-kong'].hours,'9am to 5pm');
  v=(await staff(ceo+'/editor')).draft.version;

  const editedCopy={english:'Test Workspace Heading',chinese:'测试办公室标题'};
  const pageFields={};
  for (const [locale,text] of [['en-sg',editedCopy.english],['zh-sg',editedCopy.chinese]]) {
    const fields=await staff(ceo+'/fields?'+new URLSearchParams({page:'index.html',locale}));
    const field=Object.entries(fields).find(([,item])=>item.label==='Heading')[0];
    pageFields[locale]={[field]:text};
  }
  v=(await save(staff,ceo,v,'pages','index.html',pageFields)).version;
  v=(await save(staff,ceo,v,'contact','main',{instagram:'https://www.instagram.com/cms-test/'})).version;
  v=(await save(staff,ceo,v,'contact','nz',{email:'nz@test.invalid'})).version;
  v=(await save(staff,ceo,v,'media',exteriorSlot,slotB)).version;
  await publish(staff,ceo,v);
  const preview=await staff(ceo+'/preview',{method:'POST',body:{page:'location/fixture-office.html',locale:'en-nz'}});
  assert.equal(preview.url,'/en-nz/location/fixture-office/');
  await outside(preview.url,{expected:404});
  assert.match(await staff(preview.url),/data-cms-office="fixture-office"/);
  if(process.env.CMS_TEST_BROWSER==='1') {
    const {cookie}=await staff('/api/session',{raw:true});
    const {stdout}=await promisify(execFile)('python',[fileURLToPath(new URL('./browser.py',import.meta.url))],{
      timeout:120000,env:{...process.env,CMS_BROWSER_ORIGIN:origin,CMS_BROWSER_PASSWORD:password,CMS_BROWSER_COOKIE:cookie,
        CMS_BROWSER_EXPECTED:JSON.stringify({...editedCopy,photo:'/shared/cms-media/'+slotB})},
    });
    t.diagnostic(stdout.trim());
  }
  const before=(await published()).snapshot;
  const testBuild=process.env.CMS_TEST_BUILD==='1';
  const dist=new URL('../../dist/',import.meta.url);
  const revisionFile=new URL('cms-revision.json',dist);
  const websiteRunner=mode=>promisify(execFile)(process.execPath,['scripts/build.mjs'],{
    cwd:fileURLToPath(new URL('../../',import.meta.url)),timeout:300000,
    env:{...process.env,CMS_MODE:mode,CMS_BUILD_URL:origin,CMS_BUILD_TOKEN:token,SITE_URL:'https://preview.example'},
  }).then(({stdout})=>t.diagnostic(stdout.trim()),error=>{
    if(error.stdout) t.diagnostic(error.stdout.trim());
    throw error;
  });
  if(testBuild) {
    await assert.rejects(fs.access(revisionFile),{code:'ENOENT'});
    await websiteRunner('managed');
    assert.equal(JSON.parse(await fs.readFile(revisionFile,'utf8')).release,before.release);
    assert.match(await fs.readFile(new URL('sitemap.xml',dist),'utf8'),/https:\/\/preview.example\/en-nz\/location\/fixture-office\//);
    assert.match(await fs.readFile(new URL('en-nz/location/fixture-office/index.html',dist),'utf8'),/data-cms-office="fixture-office"/);
    const assets=await fs.readdir(new URL('shared/cms-media/ceosuite/',dist));
    assert.deepEqual(assets.sort(),[slotA,slotB].map(key=>key.split('/').at(-1)).sort());
    assert.equal((await fs.readFile(new URL('shared/js/env.generated.js',dist),'utf8')).includes(token),false);
  }
  await fs.rename(path.join(uploadDir,slotA),path.join(dir,'temporarily-missing.png'));
  await assert.rejects((await published()).readMedia(slotA),/HTTP 503/);
  await assert.rejects(writeManaged(dir,before,{},()=>Promise.reject(new Error('Required image missing'))),/Required image missing/);
  await publish(staff,ceo,v,ceoOfficeRevision.revision,503);
  assert.equal((await published()).snapshot.revision,before.revision);
  if(testBuild) {
    await assert.rejects(websiteRunner('managed'),/CMS request returned HTTP 503/);
    assert.equal(JSON.parse(await fs.readFile(revisionFile,'utf8')).release,before.release);
  }
  await fs.rename(path.join(dir,'temporarily-missing.png'),path.join(uploadDir,slotA));
  if(testBuild) {
    await websiteRunner('default');
    await assert.rejects(fs.access(revisionFile),{code:'ENOENT'});
    await assert.rejects(fs.access(new URL('en-nz/',dist)),{code:'ENOENT'});
    assert.equal((await published()).snapshot.revision,before.revision);
  }
  await staff('/api/logout',{method:'POST',expected:204});
  await staff(preview.url,{expected:404});
});
