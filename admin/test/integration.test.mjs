import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {createServer} from 'node:http';
import {generateKeyPairSync,randomBytes} from 'node:crypto';
import {execFile,spawn} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import bcrypt from 'bcrypt';
import {createApp} from '../app.mjs';
import {createGitHub} from '../github.mjs';
import {connectStaffSessions} from '../session-store.mjs';
import {createRepository} from '../repository.mjs';
import {readStaff} from '../staff-file.mjs';
import {hashPassword} from '../hash-password.mjs';
import {githubFixture} from './github-fixture.mjs';
import {createDiskRepository,diskPaths} from '../disk-repository.mjs';
import {stagePhotos} from '../storage.mjs';
import {createFrontend} from '../../scripts/frontend-server.mjs';
import {regionalSettings,renderLocalePage} from '../../scripts/locale-routes.mjs';
import {copyPublishedMedia,prepareSnapshot,writeManaged} from '../../scripts/cms/managed.mjs';
import {loadRepositoryContent,photoFile} from '../../scripts/cms/content.mjs';
import {exteriorSlot,keysOf} from '../../scripts/cms/snapshot.mjs';

// Fixed exchange rates keep publication tests offline and predictable.
const ratesFetch=async()=>Response.json({result:'success',rates:{USD:1,SGD:1.35,HKD:7.8}});

const password='Fixture passphrase for tests only';
const ceo='/api/brands/ceosuite',wise='/api/brands/workwise';
const editions=(locales,base)=>Object.fromEntries(locales.map(locale=>[locale,
  Object.fromEntries(['name','city','address','headline','description'].map(key=>[key,base[key]])),
]));
const image=color=>sharp({create:{width:20,height:20,channels:3,background:color}}).png().toBuffer();

test('Root mode commands preserve private settings and report environment precedence',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-mode-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  for(const file of ['scripts/cms-mode.mjs','admin/mode.mjs']) {
    const destination=path.join(dir,file);
    await fs.mkdir(path.dirname(destination),{recursive:true});
    await fs.copyFile(fileURLToPath(new URL('../../'+file,import.meta.url)),destination);
  }
  const env={...process.env};
  delete env.CMS_STORAGE_MODE;
  const command=(args,override=env)=>promisify(execFile)(process.execPath,[path.join(dir,'scripts/cms-mode.mjs'),...args],{env:override});
  assert.match((await command(['view'])).stdout,/github \(default\)/);
  assert.match((await command(['switch','disk'])).stdout,/disk \(admin\/.env\)/);
  const settings=path.join(dir,'admin','.env');
  const other='CMS_SESSION_SECRET=fixture-only\r\n# keep this comment\r\n';
  await fs.writeFile(settings,other+'CMS_STORAGE_MODE="disk" # local\r\n');
  const outcome=await command(['switch','github'],{...env,CMS_STORAGE_MODE:'disk'});
  assert.match(outcome.stdout,/disk \(process environment\)/);
  assert.doesNotMatch(outcome.stdout,/fixture-only/);
  assert.equal(await fs.readFile(settings,'utf8'),other+'CMS_STORAGE_MODE=github # local\r\n');
});

test('Disk mode starts without GitHub credentials',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-offline-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const staff=path.join(dir,'staff.json');
  await fs.writeFile(staff,JSON.stringify([{username:'SEO-User01',auditId:'test-seo',role:'seo',
    passwordHash:await hashPassword(password),brands:['ceosuite','workwise']}]));
  // The child uses the OS environment and a disposable directory instead of the local .env.
  const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('CMS_')&&key!=='RENDER'));
  const probe=createServer().listen(0,'127.0.0.1');
  await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(resolve=>probe.close(resolve));
  const child=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{
    env:{...env,NODE_ENV:'development',PORT:String(port),CMS_ORIGIN:'http://127.0.0.1:'+port,
      CMS_STORAGE_MODE:'disk',CMS_DATA_DIR:path.join(dir,'storage'),CMS_STAFF_FILE:staff,
      CMS_SESSION_SECRET:randomBytes(32).toString('hex')},windowsHide:true});
  const exited=once(child,'exit');
  t.after(async()=>{if(child.exitCode===null) child.kill();await exited;});
  const stdout=once(child.stdout,'data');
  await Promise.race([stdout,exited.then(([code])=>{throw new Error('CMS exited during startup: '+code);})]);
  assert.equal((await client('http://127.0.0.1:'+port).expect('/healthz')).toString(),'ok');
});

test('Disk CMS persists photos, isolates same-origin previews and switches live output after a successful publish',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-disk-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const frontendDir=path.join(dir,'frontend');
  await fs.mkdir(frontendDir);
  await fs.writeFile(path.join(frontendDir,'index.html'),'Public frontend');
  const {live,root}=diskPaths(path.join(dir,'storage'));
  let fail=false, pause, buildStarted;
  const builder=async directory=>{
    buildStarted?.();
    if(pause) await pause;
    if(fail) throw new Error('Synthetic build failure');
    if(process.env.CMS_TEST_DISK_BUILD==='1') {
      await promisify(execFile)(process.execPath,[fileURLToPath(new URL('../build-release.mjs',import.meta.url)),directory,path.join(root,'uploads')]);
      return;
    }
    const snapshot=JSON.parse(await fs.readFile(path.join(directory,'content.json'),'utf8'));
    const site=path.join(directory,'site');
    await fs.mkdir(site);
    for(const file of ['index.html','robots.txt','cms-revision.json']) await fs.writeFile(path.join(site,file),snapshot.revision);
  };
  const pointer=()=>process.platform==='win32'?fs.readFile(live,'utf8'):fs.readlink(live);
  const photos=stagePhotos();
  const disk=await createDiskRepository(root,photos,{builder});
  await disk.rebuildPublished();
  const initial=await pointer();
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  const backend='http://127.0.0.1:'+server.address().port;
  const front=createFrontend({directory:frontendDir,backendUrl:backend}).listen(0,'127.0.0.1');
  await once(front,'listening');
  const origin='http://127.0.0.1:'+front.address().port;
  const passwordHash=await hashPassword(password);
  const usernames={super:'S-SuperAdmin01',seo:'SEO-User01',viewer:'V-Viewer01'};
  const accounts=new Map(Object.entries(usernames).map(([role,username])=>[username.toLowerCase(),
    {username,role,auditId:role,brands:['ceosuite','workwise'],passwordHash}]));
  const app=createApp({accounts,disk,photos,ratesFetch,env:{CMS_ORIGIN:origin,CMS_SESSION_SECRET:randomBytes(32).toString('hex')}});
  server.on('request',app);
  t.after(async()=>{
    await Promise.all([front,server].map(service=>new Promise(resolve=>service.close(resolve))));
    await app.locals.close();
  });
  const seo=client(origin),superUser=client(origin),viewer=client(origin);
  for(const [role,staff] of [['seo',seo],['super',superUser],['viewer',viewer]]) {
    await staff.expect('/api/session');
    await staff.expect('/api/login',200,{method:'POST',body:{username:usernames[role],password}});
  }
  assert.match((await seo.expect('/admin/')).toString(),/Content Management System/);
  assert.equal((await seo.expect('/')).toString(),'Public frontend');
  assert.equal((await seo.expect(ceo+'/editor')).mode,'disk');
  const version=async (staff,brand)=>(await staff.expect(brand+'/editor')).draft.version;
  const save=(staff,brand,change,code=200)=>staff.expect(brand+'/draft',code,{method:'PUT',body:change});
  const post=(staff,brand,route,body,code=200)=>staff.expect(brand+route,code,{method:'POST',body});
  const upload=await seo.expect(ceo+'/media',201,{method:'POST',bytes:await image('#aaaaff')});
  const edit={version:await version(seo,ceo),category:'media',id:exteriorSlot,value:upload.key};
  const preview=await post(seo,ceo,'/preview',{locale:'en-sg',change:edit});
  assert.equal(preview.url,'/cms-preview/en-sg/');
  assert.match((await seo.expect(preview.url)).toString(),/\/cms-preview\/shared\/js\/regional-navigation.js/);
  await client(origin).expect(preview.url,404);
  const mediaPath='/cms-preview/shared/cms-media/'+upload.key;
  await seo.expect(mediaPath);
  await viewer.expect(mediaPath,404);
  await save(seo,ceo,edit);
  await save(superUser,ceo,edit,409);
  await save(viewer,ceo,{...edit,version:await version(viewer,ceo)},403);
  await post(viewer,ceo,'/publish',{version:await version(viewer,ceo)},403);
  await seo.expect(ceo+'/history',404);
  await save(superUser,wise,{version:await version(superUser,wise),category:'contact',id:'main',value:{email:'draft@test.invalid'}});
  const recovered=await createDiskRepository(root,undefined,{builder});
  assert.equal((await recovered.readState('ceosuite')).draft.media[exteriorSlot],upload.key);
  assert((await recovered.readMedia('ceosuite',upload.key)).bytes.length>0);
  assert.equal(await pointer(),initial);
  if(process.env.CMS_TEST_BROWSER==='1') {
    await promisify(execFile)('python',[fileURLToPath(new URL('./disk-browser.py',import.meta.url))],{
      timeout:60000,env:{...process.env,CMS_BROWSER_ORIGIN:origin,CMS_BROWSER_PASSWORD:password}});
    assert.equal(disk.publication('ceosuite'),null);
    t.diagnostic('Disk browser passed: same-domain preview navigation and direct-save affordance.');
  }
  let resume;
  pause=new Promise(resolve=>{resume=resolve;});
  const started=new Promise(resolve=>{buildStarted=resolve;});
  const job=await post(seo,ceo,'/publish',{version:await version(seo,ceo)},202);
  try {
    await started;
    assert.equal(job.state,'building');
    assert.equal(await pointer(),initial);
    assert.equal((await seo.expect(ceo+'/publication')).id,job.id);
    assert.deepEqual(await viewer.expect(ceo+'/publication'),job);
    assert.equal(await viewer.expect(wise+'/publication'),null);
    await post(superUser,wise,'/publish',{version:await version(superUser,wise)},409);
    await save(superUser,ceo,{version:await version(superUser,ceo),category:'contact',id:'main',value:{email:'next@test.invalid'}});
  } finally {resume();}
  await disk.waitForPublish();
  const activated=await pointer();
  assert.notEqual(activated,initial);
  assert.equal((await seo.expect(ceo+'/publication')).state,'published');
  const after=await recovered.readState('ceosuite');
  assert.equal(after.published.ceosuite.media[exteriorSlot],upload.key);
  assert.deepEqual(after.published.ceosuite.contact,{});
  assert.deepEqual(after.published.workwise.contact,{});
  assert.equal(after.draft.contact.main.email,'next@test.invalid');
  const diskHistory=await seo.expect(ceo+'/deployments');
  assert.deepEqual(diskHistory.entries.map(({id,auditId})=>[id,auditId]),[[job.id,'seo']]);
  assert.equal((await recovered.deployments('ceosuite')).entries[0].id,job.id);
  assert.equal((await seo.expect(ceo+'/deployments/'+job.id)).content.media[exteriorSlot],upload.key);
  await viewer.expect(ceo+'/deployments/'+job.id+'/revert',403,{method:'POST',body:{version:await version(viewer,ceo)}});
  await seo.expect(wise+'/deployments/'+job.id,404);
  const archived=await post(seo,ceo,'/preview',{locale:'en-sg',review:true,workspace:'history',historical:{id:job.id}});
  await seo.expect(archived.url);
  await viewer.expect(archived.url,404);
  if(process.env.CMS_TEST_DISK_BUILD==='1') {
    const site=path.resolve(root,activated);
    await fs.access(path.join(site,'en-sg','index.html'));
    await fs.access(path.join(site,'workwise','en-hk','index.html'));
    await fs.access(path.join(site,'shared','cms-media',upload.key));
  }
  fail=true;
  await post(superUser,wise,'/publish',{version:await version(superUser,wise)},202);
  await disk.waitForPublish();
  assert.equal((await superUser.expect(wise+'/publication')).state,'failed');
  assert.equal(await pointer(),activated);

  fail=false;
  const versions={ceosuite:await version(superUser,ceo),workwise:await version(superUser,wise)};
  await viewer.expect('/api/publish',403,{method:'POST',body:{versions}});
  const multi=await superUser.expect('/api/publish',202,{method:'POST',body:{versions}});
  assert.deepEqual(multi.publication.brands,['ceosuite','workwise']);
  await disk.waitForPublish();
  assert.equal((await superUser.expect(ceo+'/publication')).id,multi.publication.id);
  assert.equal((await superUser.expect(wise+'/publication')).state,'published');
  const combined=await recovered.readState('ceosuite');
  assert.equal(combined.published.ceosuite.contact.main.email,'next@test.invalid');
  assert.equal(combined.published.workwise.contact.main.email,'draft@test.invalid');
  assert.deepEqual((await seo.expect(ceo+'/deployments')).entries.map(row=>row.id),[multi.publication.id,job.id]);
  const restored=await post(seo,ceo,'/deployments/'+job.id+'/revert',{version:await version(seo,ceo)});
  assert.deepEqual(restored.content.contact,{});
  assert.equal((await disk.readState('ceosuite')).published.ceosuite.contact.main.email,'next@test.invalid');
  await post(seo,ceo,'/deployments/'+multi.publication.id+'/revert',{version:restored.version});

  const combinedPointer=await pointer();
  const fields=await seo.expect(ceo+'/fields?page=index.html&locale=en-sg');
  const photoField=Object.keys(fields).find(id=>fields[id].kind==='photo');
  const heading=Object.keys(fields).find(id=>fields[id].label==='Heading');
  assert(photoField&&heading);
  const markets=[['aa','Fixture Country A'],['ab','Fixture Country B']].map(([id,name],order)=>({
    category:'markets',id,value:{name,order:20+order,currency:'USD',languages:['en'],defaultLanguage:'en'}
  }));
  const editors=await seo.expect(ceo+'/editor');
  const editions=[...editors.supportedLocales,'en-aa','en-ab'];
  const offices=[['batch-city-a','aa','First fixture city'],['batch-city-b','ab','Second fixture city']].map(([id,market,city])=>{
    const copy={name:city+' office',city,address:'1 Example Street',headline:city+' workspace',description:'A fixture office.'};
    const priced=market==='aa'?{services:'Hot desk | USD 1,000',pricing:{currency:'USD',mode:'auto',amounts:[1000]},
      exterior:[upload.key],interior:[upload.key]}:{};
    return {category:'offices',id,value:{...copy,market,lat:1,lon:1,photo:upload.key,...priced,
      // Country B's building has only its own edition; the others show the English text.
      translations:market==='aa'?Object.fromEntries(editions.map(edition=>[edition,{...copy,services:'Hot desk | USD 1,000'}])):{'en-ab':copy}}};
  });
  const newPin={lat:1.301,lon:103.862};
  const batch={version:editors.draft.version,changes:[...markets,...offices,{category:'offices',id:'centennial-tower',value:newPin},{category:'pages',id:'index.html',
    value:{'en-sg':{[photoField]:upload.key,[heading]:'A page updated with the country batch'}}}]};
  await post(viewer,ceo,'/apply',batch,403);
  await post(seo,ceo,'/apply',{...batch,changes:[...batch.changes,batch.changes[0]]},422);
  await post(seo,ceo,'/apply',{...batch,version:'0'.repeat(40)},409);
  assert.equal(await pointer(),combinedPointer);
  const batchPreview=await post(seo,ceo,'/preview',{...batch,page:'index.html',locale:'en-sg',review:true});
  const page=String(await seo.expect(batchPreview.url));
  assert.match(page,/A page updated with the country batch/);
  assert(page.includes('/shared/cms-media/'+upload.key));
  const assetsRoot=batchPreview.url.slice(0,-'en-sg/'.length);
  const globe=String(await seo.expect(assetsRoot+'shared/js/office-globe-data.js'));
  const ceoGroups=JSON.parse(globe.match(/ : (\[.*\]);/)[1]);
  const singapore=ceoGroups.find(row=>row.name==='Singapore');
  for(const pin of [singapore,singapore.offices.find(office=>office.name==='Centennial Tower')])
    assert.deepEqual({lat:pin.lat,lon:pin.lon},newPin);
  const result=await post(seo,ceo,'/apply',batch,202);
  assert.equal(result.publication.state,'building');
  await disk.waitForPublish();
  const published=(await disk.readState('ceosuite')).published.ceosuite;
  assert.equal(published.markets.aa.name,'Fixture Country A');
  assert.equal(published.markets.ab.name,'Fixture Country B');
  assert.equal(published.offices['batch-city-a'].city,'First fixture city');
  assert.equal(published.offices['batch-city-b'].city,'Second fixture city');
  // Auto prices follow each edition's country currency at the publish-time rate.
  assert.equal(published.offices['batch-city-a'].translations['en-sg'].services,'Hot desk | SGD 1,350');
  assert.equal(published.offices['batch-city-a'].translations['en-aa'].services,'Hot desk | USD 1,000');
  assert.deepEqual(published.offices['batch-city-a'].interior,[upload.key]);
  assert.deepEqual(Object.keys(published.offices['batch-city-b'].translations),['en-ab']);
  assert.equal(published.pages['index.html']['en-sg'][photoField],upload.key);

  const saved=await seo.expect(ceo+'/draft/batch',200,{method:'PUT',body:{version:await version(seo,ceo),
    changes:[{category:'contact',id:'main',value:{email:'unpublished@test.invalid'}},{category:'offices',id:'centennial-tower',value:{lat:1.302}}]}});
  const removal={method:'PUT',body:{version:saved.version,changes:[{category:'contact',id:'main',value:published.contact.main}]}};
  await viewer.expect(ceo+'/draft/batch',403,removal);
  const revised=await seo.expect(ceo+'/draft/batch',200,removal);
  assert.deepEqual(revised.content.contact.main,published.contact.main);
  assert.equal(revised.content.offices['centennial-tower'].lat,1.302);
  await seo.expect(ceo+'/draft/batch',409,removal);
});

function client(origin,{publicOrigin=origin,forwardHeaders={}}={}) {
  let cookie='',csrf='';
  async function call(url,{method='GET',body,bytes,forged=false,requestOrigin=publicOrigin}={}) {
    const headers={cookie,...forwardHeaders};
    if(method!=='GET') Object.assign(headers,{Origin:requestOrigin,'X-CMS-CSRF':forged?'invalid':csrf});
    if(body) headers['Content-Type']='application/json';
    if(bytes) headers['Content-Type']='application/octet-stream';
    const response=await fetch(origin+url,{method,headers,body:bytes||(body?JSON.stringify(body):undefined)});
    cookie=response.headers.get('set-cookie')?.split(';')[0]||cookie;
    const data=response.headers.get('content-type')?.includes('application/json')?await response.json():Buffer.from(await response.arrayBuffer());
    if(data?.csrf) csrf=data.csrf;
    return {status:response.status,data,headers:response.headers};
  }
  return Object.assign(call,{
    async expect(url,expected=200,options) {
      const response=await call(url,options);
      assert.equal(response.status,expected,url+' '+String(response.data?.error||''));
      return response.data;
    },
    getCookie:()=>cookie,
  });
}

test('Redis-backed staff sessions survive a CMS restart and respect sign-out, expiry and changed credentials',
  {skip:!process.env.CMS_TEST_REDIS_URL},async t=>{
    const secret=randomBytes(32).toString('hex');
    const redisUrl=process.env.CMS_TEST_REDIS_URL;
    const passwordHash=await hashPassword(password);
    const owner={username:'O-Restart01',role:'owner',brands:['ceosuite'],passwordHash};
    const viewer={username:'V-Restart02',role:'viewer',brands:['ceosuite'],passwordHash};
    const accounts=new Map([['o-restart01',owner],['v-restart02',viewer]]);
    const github={base:'main',owner:'example',repo:'example/site',request:()=>assert.fail('Unexpected GitHub request')};
    let server,app,store,origin;
    async function stop() {
      if(server?.listening) await new Promise(resolve=>server.close(resolve));
      await app?.locals.close();
      app=null;
    }
    t.after(async()=>{
      if(app) await store.clear();
      await stop();
    });
    async function start(port=0) {
      store=await connectStaffSessions(redisUrl,secret);
      server=createServer().listen(port,'127.0.0.1');
      await once(server,'listening');
      origin='http://127.0.0.1:'+server.address().port;
      app=createApp({accounts,github,sessionStore:store,env:{CMS_ORIGIN:origin,CMS_SESSION_SECRET:secret}});
      server.on('request',app);
    }
    await start();
    const port=server.address().port;
    const first=client(origin), second=client(origin);
    for(const [browser,account] of [[first,owner],[second,viewer]]) {
      await browser.expect('/api/session');
      await browser.expect('/api/login',200,{method:'POST',body:{username:account.username,password}});
    }
    assert.notEqual(first.getCookie(),second.getCookie());
    const firstCookie=first.getCookie();

    await stop();
    accounts.set('v-restart02',{...viewer,brands:['workwise']});
    await start(port);
    assert.equal((await first.expect('/api/me')).username,owner.username);
    assert.deepEqual(await second.expect('/api/me'),{username:viewer.username,role:'viewer',brands:['workwise']});
    await second.expect(ceo+'/publication',403);
    await first.expect('/api/logout',204,{method:'POST',body:{}});
    const replay=await fetch(origin+'/api/me',{headers:{cookie:firstCookie}});
    assert.equal(replay.status,401);
    await replay.body.cancel();

    await stop();
    accounts.set('v-restart02',{...viewer,passwordHash:await hashPassword('A different fixture password')});
    await start(port);
    assert.equal((await second.expect('/api/session')).signedIn,false);
    await second.expect('/api/me',401);

    await store.set('expiry-fixture',{cookie:{expires:new Date(Date.now()+750)}});
    assert(await store.get('expiry-fixture'));
    await delay(1200);
    assert.equal(await store.get('expiry-fixture'),null);
  });

test('Staff file accepts only scoped cost-12 hashes and the CLI helper uses a fresh salt',async t=>{
  const working=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-staff-fixture-'));
  t.after(()=>fs.rm(working,{recursive:true,force:true}));
  const hash=await hashPassword(password);
  assert.equal(bcrypt.getRounds(hash),12);
  assert(await bcrypt.compare(password,hash));
  assert.notEqual(await hashPassword(password),hash);
  assert.throws(()=>hashPassword('short'));
  assert.throws(()=>hashPassword('é'.repeat(37)));
  const file=path.join(working,'cms-staff.json');
  const entry={email:'CEO@test.invalid',auditId:'ceo-editor',passwordHash:hash,brands:['ceosuite']};
  await fs.writeFile(file,JSON.stringify([entry]));
  const legacyAccounts=await readStaff(file);
  assert(!legacyAccounts.has('ceo@test.invalid'));
  const legacy=legacyAccounts.get('ceo-editor');
  assert.equal(legacy.username,'ceo-editor');
  assert.deepEqual(legacy.brands,['ceosuite']);
  assert.equal(legacy.role,'seo');
  await fs.writeFile(file,JSON.stringify([entry,{...entry,email:'ceo@test.invalid'}]));
  await assert.rejects(readStaff(file),/unique username/);
  const account={username:'O-Owner01',auditId:'owner-01',role:'owner',passwordHash:hash,brands:['workwise']};
  await fs.writeFile(file,JSON.stringify([account]));
  assert.deepEqual((await readStaff(file)).get('o-owner01'),account);
  const checkStaff=fileURLToPath(new URL('../staff-file.mjs',import.meta.url));
  assert.match((await promisify(execFile)(process.execPath,[checkStaff,file])).stdout,/Accounts: 1/);
  await fs.writeFile(file,JSON.stringify([account,{...account,username:'o-owner01',auditId:'owner-02'}]));
  await assert.rejects(readStaff(file),/unique username/);
  await fs.writeFile(file,JSON.stringify([{...account,role:undefined}]));
  await assert.rejects(readStaff(file),/valid role/);
  await fs.writeFile(file,JSON.stringify([{...entry,passwordHash:password}]));
  await assert.rejects(readStaff(file),/bcrypt/);
  await fs.writeFile(file,JSON.stringify([{...entry,role:'unknown'}]));
  await assert.rejects(readStaff(file),/valid role/);
});

test('Editor previews drafts privately, supports legacy reviews and publishes batches for both brands',async t=>{
  const working=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-git-fixture-'));
  t.after(()=>fs.rm(working,{recursive:true,force:true}));
  const pair=generateKeyPairSync('rsa',{modulusLength:2048});
  const key=path.join(working,'test.pem');
  await fs.writeFile(key,pair.privateKey.export({type:'pkcs8',format:'pem'}));
  const git=githubFixture(pair.privateKey);
  const env={CMS_GITHUB_REPOSITORY:'example/site',CMS_GITHUB_APP_ID:'1',CMS_GITHUB_INSTALLATION_ID:'2',CMS_GITHUB_KEY_FILE:key};
  const existingInstallation=githubFixture(pair.privateKey,{actions:false});
  const legacyGitHub=await createGitHub(env,existingInstallation.fetcher);
  const legacyRepository=createRepository(legacyGitHub,stagePhotos());
  assert.deepEqual(await legacyRepository.workflowProgress(existingInstallation.base()),{state:'unavailable',reason:'access'});
  const publicRepo=async (url,options)=>url.endsWith('/repos/example/site')?Response.json({private:false}):git.fetcher(url,options);
  await assert.rejects(createGitHub(env,publicRepo),/private GitHub repository/);
  const github=await createGitHub(env,git.fetcher);
  const staffFile=path.join(working,'cms-staff.json');
  const passwordHash=await hashPassword(password);
  await fs.writeFile(staffFile,JSON.stringify([{username:'S-SuperAdmin01',auditId:'ceo-editor',role:'super',passwordHash,brands:['ceosuite']},
    {username:'SEO-User01',auditId:'wise-editor',role:'seo',passwordHash,brands:['workwise']},
    {username:'Content_Team-27',auditId:'dual-editor',role:'owner',passwordHash,brands:['ceosuite','workwise']},
    {username:'V-Viewer01',auditId:'boss-viewer',role:'viewer',passwordHash,brands:['ceosuite','workwise']}]));
  const accounts=await readStaff(staffFile);
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  const cmsEnv={CMS_ORIGIN:origin,SITE_URL:'https://workspace.test.invalid',CMS_SESSION_SECRET:randomBytes(32).toString('hex')};
  let mapLookups=0;
  let liveMarker=null;
  const app=createApp({accounts,github,env:cmsEnv,ratesFetch,
    deliveryFetch:async (url,options)=>{
      assert.equal(url.href,'https://workspace.test.invalid/cms-revision.json');
      assert.equal(options.redirect,'error');
      return liveMarker?Response.json(liveMarker):new Response(null,{status:404});
    },
    mapFetch:async url=>{
      mapLookups++;
      assert.equal(url.searchParams.get('countrycodes'),'sg');
      assert.equal(url.searchParams.get('q'),'Centennial Tower, 3 Temasek Avenue, Singapore');
      return Response.json([{display_name:'Missing latitude',lat:'',lon:'103.9'},
        {display_name:'Out of range',lat:'91',lon:'103.9'},
        {display_name:'Centennial Tower',lat:'1.3',lon:'103.9'}]);
    },translatorFetch:async(url,options)=>{
      assert.equal(url.hostname,'api.cognitive.microsofttranslator.com');
      assert.equal(url.searchParams.get('to'),'zh-Hant');
      assert.deepEqual(JSON.parse(options.body),[{Text:'Meeting room'}]);
      return Response.json([{translations:[{to:'zh-Hant',text:'會議室'}]}]);
    }});
  server.on('request',app);
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await app.locals.close();});
  const staff=client(origin),workwise=client(origin),outside=client(origin),viewer=client(origin);
  const login=(user,username,expected=200,options={})=>user.expect('/api/login',expected,{method:'POST',body:{username,password},...options});
  const save=(user,base,version,category,id,value)=>user(base+'/draft',{method:'PUT',body:{version,category,id,value}});
  const draft=async (...args)=>{
    const result=await save(...args);
    assert.equal(result.status,200,result.data.error);
    return result.data.version;
  };
  const submit=(user,base,version,expected=200)=>user.expect(base+'/review',expected,{method:'POST',body:{version}});
  const upload=async (user,base,color)=>(await user.expect(base+'/media',201,{method:'POST',bytes:await image(color)})).key;
  await outside.expect('/healthz');
  await outside.expect(ceo+'/editor',401);
  await outside.expect('/api/build/snapshot',404);
  await staff.expect('/api/session');
  const beforeLogin=staff.getCookie();
  await login(staff,'S-SuperAdmin01',403,{forged:true});
  await login(staff,'unknown@test.invalid',401);
  const unknownUser=await login(staff,'Unknown-Account',401);
  const wrongPassword=await login(staff,'S-SuperAdmin01',401,{body:{username:'S-SuperAdmin01',password:'incorrect passphrase'}});
  assert.deepEqual(unknownUser,wrongPassword);
  for(let attempt=1;attempt<12;attempt++) await login(staff,'unknown-account',401);
  await login(staff,'UNKNOWN-ACCOUNT',429);
  await login(staff,"' OR 1=1 --",401);
  await staff.expect('/api/login',401,{method:'POST',body:{username:{$ne:null},password:{$ne:null}}});
  await login(staff,'s-superadmin01');
  assert.notEqual(staff.getCookie(),beforeLogin);
  await workwise.expect('/api/session');
  await login(workwise,'SEO-User01');
  await viewer.expect('/api/session');
  await login(viewer,'V-Viewer01');
  await staff.expect(wise+'/editor',403);
  await staff.expect(ceo+'/ci-status/invalid',422);
  await staff.expect(wise+'/ci-status/'+git.base(),403);
  assert.deepEqual(await staff.expect(ceo+'/ci-status/'+git.base()),{state:'passed'});
  assert.deepEqual(await staff.expect(ceo+'/ci-status/'+'f'.repeat(40)),{state:'testing'});
  await outside.expect('/admin/cms-staff.json',404);
  assert.deepEqual(await staff.expect('/api/me'),{username:'S-SuperAdmin01',brands:['ceosuite'],role:'super'});
  assert.equal((await workwise.expect('/api/me')).role,'seo');
  assert.equal((await viewer.expect('/api/me')).role,'viewer');
  await viewer.expect(wise+'/editor');
  let version=(await staff.expect(ceo+'/editor')).draft.version;
  const translation={method:'POST',body:{language:'zh-Hant',texts:['Meeting room']}};
  await viewer.expect(ceo+'/translate',403,translation);
  await staff.expect(wise+'/translate',403,translation);
  await staff.expect(ceo+'/translate',403,{...translation,forged:true});
  await staff.expect(ceo+'/translate',422,{method:'POST',body:{language:'zh',texts:[]}});
  cmsEnv.CMS_TRANSLATOR_KEY='fixture-only';
  assert.deepEqual(await staff.expect(ceo+'/translate',200,translation),{texts:['會議室']});
  delete cmsEnv.CMS_TRANSLATOR_KEY;
  const search={method:'POST',body:{market:'sg',address:'Centennial Tower, 21st Floor, 3 Temasek Avenue, Singapore (Testing Edit)'}};
  const pin={matches:[{label:'Centennial Tower',lat:1.3,lon:103.9}]};
  await viewer.expect(ceo+'/map-matches',403,search);
  assert.deepEqual(await staff.expect(ceo+'/map-matches',200,search),pin);
  assert.deepEqual(await staff.expect(ceo+'/map-matches',200,{...search,body:{...search.body,
    address:'Centennial Tower, #21-01, 3 Temasek Avenue, Singapore'}}),pin);
  assert.equal(mapLookups,1);
  const beforeViewerWrites=git.writes.length;
  assert.equal((await save(viewer,ceo,version,'contact','main',null)).status,403);
  await submit(viewer,ceo,version,403);
  await viewer.expect(ceo+'/media',403,{method:'POST',bytes:await image('#000000')});
  await viewer.expect(ceo+'/history/'+git.base(),403,{method:'POST',body:{version,action:'restore'}});
  assert.equal(git.writes.length,beforeViewerWrites);
  await submit(staff,ceo,version,409);
  await staff.expect(ceo+'/media',422,{method:'POST',bytes:Buffer.from('invalid image')});
  const firstPhoto=await upload(staff,ceo,'#eeeeee');
  const wisePhoto=await upload(workwise,wise,'#0000cc');
  const secondPhoto=await upload(staff,ceo,'#cc0000');
  await viewer.expect(ceo+'/media/'+firstPhoto.split('/').at(-1),404);
  const racers=await Promise.all([
    save(staff,ceo,version,'media',exteriorSlot,firstPhoto),
    save(staff,ceo,version,'contact','main',{instagram:'https://www.instagram.com/cms-test/'}),
  ]);
  assert.deepEqual(racers.map(r=>r.status).sort(),[200,409]);
  version=(await staff.expect(ceo+'/editor')).draft.version;
  version=await draft(staff,ceo,version,'media',exteriorSlot,firstPhoto);
  version=await draft(staff,ceo,version,'contact','main',{instagram:'https://www.instagram.com/cms-test/'});
  const review=(await submit(staff,ceo,version));
  assert.equal(new URL(review.url).hostname,'github.com');
  assert.deepEqual(await submit(staff,ceo,version),review);
  assert.equal(git.writes.filter(r=>r.endpoint==='/pulls').length,1);
  assert.equal(git.read('content/ceosuite.json'),undefined);
  assert.equal(git.read(photoFile(firstPhoto)),undefined);
  assert.deepEqual((await staff.expect(ceo+'/editor')).status.review,review);
  const photoRoute=ceo+'/media/'+firstPhoto.split('/')[1];
  const photo=await staff(photoRoute);
  assert.equal(photo.status,200);
  assert.equal(photo.headers.get('content-type'),'image/png');
  await workwise.expect(photoRoute,403);
  git.merge('ceosuite');
  assert(git.read(photoFile(firstPhoto)));
  const merged=await staff.expect(ceo+'/editor');
  assert.equal(merged.status.changed,false);
  assert.equal(merged.status.review,null);
  assert.equal((await save(staff,ceo,version,'media',exteriorSlot,secondPhoto)).status,409);
  version=merged.draft.version;

  version=await draft(staff,ceo,version,'markets','nz',{name:'New Zealand',order:10,currency:'NZD',languages:['en'],defaultLanguage:'en'});
  const office={name:'Fixture Office',market:'nz',city:'Auckland',address:'1 Test Street, Auckland',
    headline:'Auckland workspace',description:'A test building.',lat:-36.85,lon:174.76,photo:firstPhoto};
  // An included edition must be complete; missing editions fall back to English.
  version=await draft(staff,ceo,version,'offices','fixture-office',{...office,translations:{'zh-sg':{name:'测试'}}});
  await submit(staff,ceo,version,422);
  office.translations=editions([...regionalSettings.ceosuite.regions.flatMap(region=>region.locales),'en-nz'],office);
  version=await draft(staff,ceo,version,'offices','fixture-office',office);
  const jurong={...office,name:'Jurong Fixture',market:'sg',city:'Jurong East',address:'1 Fixture Street, Jurong East',lat:1.33,lon:103.74};
  jurong.translations=editions(['en-sg','zh-sg'],jurong);
  jurong.translations['zh-sg'].city='裕廊东';
  version=await draft(staff,ceo,version,'offices','jurong-fixture',jurong);
  const pageFields={};
  const editedCopy={english:'Test Workspace Heading',chinese:'测试办公室标题'};
  for(const [locale,copy] of [['en-sg',editedCopy.english],['zh-sg',editedCopy.chinese]]) {
    const fields=await staff.expect(ceo+'/fields?page=index.html&locale='+locale);
    const heading=Object.keys(fields).find(id=>fields[id].label==='Heading');
    pageFields[locale]={[heading]:copy};
  }
  version=await draft(staff,ceo,version,'pages','index.html',pageFields);
  version=await draft(staff,ceo,version,'contact','nz',{email:'nz@test.invalid'});
  const earlierPhotoVersion=version.split(':').at(-1);
  version=await draft(staff,ceo,version,'media',exteriorSlot,secondPhoto);
  const latestPhotoVersion=version.split(':').at(-1);

  const wiseOffice={...office,market:'hk',city:'Hong Kong',name:'Hong Kong Fixture',address:'1 Test Street, Hong Kong',photo:wisePhoto};
  wiseOffice.translations=editions(regionalSettings.workwise.regions[0].locales,wiseOffice);
  wiseOffice.translations['zh-hk']={...wiseOffice.translations['zh-hk'],name:'香港測試辦公室'};
  let wiseVersion=(await workwise.expect(wise+'/editor')).draft.version;
  assert.equal((await save(workwise,wise,wiseVersion,'offices','outside',{...wiseOffice,photo:firstPhoto})).status,422);
  wiseVersion=await draft(workwise,wise,wiseVersion,'offices','only-hong-kong',wiseOffice);
  await Promise.all([submit(staff,ceo,version),submit(workwise,wise,wiseVersion)]);
  git.merge('workwise',{deleteBranch:true});
  assert.equal((await save(staff,ceo,version,'contact','main',null)).status,409);
  const preview=await staff.expect(ceo+'/preview',200,{method:'POST',body:{page:'location/fixture-office.html',locale:'en-nz'}});
  assert.equal(preview.url,'/en-nz/location/fixture-office/');
  await outside.expect(preview.url,404);
  const rendered=await staff(preview.url);
  assert.equal(rendered.status,200);
  assert.match(rendered.headers.get('cache-control'),/private, no-store/);
  assert.match(rendered.data.toString(),/Auckland workspace/);
  await workwise.expect(preview.url,404);
  assert.equal(JSON.parse(git.read('content/ceosuite.json')).offices['fixture-office'],undefined);

  const unsavedClient=client(origin);
  await unsavedClient.expect('/api/session');
  await login(unsavedClient,'S-SuperAdmin01');
  const change={version:(await unsavedClient.expect(ceo+'/editor')).draft.version,category:'pages',id:'index.html',value:structuredClone(pageFields)};
  Object.assign(change.value['en-sg'],{[Object.keys(pageFields['en-sg'])[0]]:'Unsaved preview test'});
  const previewBody={page:'index.html',locale:'en-sg',change};
  const writesBeforePreview=git.writes.length;
  await viewer.expect(ceo+'/preview',403,{method:'POST',body:previewBody});
  const unsaved=await unsavedClient.expect(ceo+'/preview',200,{method:'POST',body:{...previewBody,review:true}});
  assert.match(unsaved.url,/^\/cms-preview\/[a-f0-9]{32}\/en-sg\/$/);
  const snapshotRoot=unsaved.url.slice(0,-'/en-sg/'.length);
  const reviewHtml=async()=> (await unsavedClient.expect(unsaved.url)).toString();
  assert.match(await reviewHtml(),/Unsaved preview test/);
  assert.match(await reviewHtml(),new RegExp(snapshotRoot+'/shared/js/regional-navigation.js'));
  await unsavedClient.expect(snapshotRoot+'/shared/js/regional-navigation.js');
  await outside.expect(unsaved.url,404);
  await staff.expect(unsaved.url,404);

  const home=await staff.expect(ceo+'/preview',200,{method:'POST',body:{review:true,workspace:'home'}});
  assert.equal(home.locale,'en-sg');
  assert.deepEqual(home.regions.find(region=>region.code==='sg').editions.map(([id])=>id),['zh-sg','zh-hant-sg','en-sg']);
  assert.deepEqual(home.regions.find(region=>region.code==='my').editions.map(([id])=>id),['ms-my','en-my']);
  const sameHome=await staff.expect(ceo+'/preview',200,{method:'POST',body:{page:'index.html',locale:'en-sg',review:true,workspace:'home'}});
  assert.deepEqual(sameHome,home);
  assert.doesNotMatch((await staff.expect(home.url)).toString(),/Unsaved preview test/);
  await outside.expect(home.url,404);
  await staff.expect(ceo+'/preview',422,{method:'POST',body:{...previewBody,review:true,workspace:'home'}});
  const visual=await unsavedClient.expect(ceo+'/preview',200,{method:'POST',body:{page:'compare-plans.html',locale:'en-sg',visual:true}});
  assert.doesNotMatch((await unsavedClient.expect(visual.url)).toString(),/Unsaved preview test/);
  assert.match(await reviewHtml(),/Unsaved preview test/);

  const newer=await unsavedClient.expect(ceo+'/preview',200,{method:'POST',body:{page:'index.html',locale:'en-sg',review:true}});
  assert.notEqual(newer.url,unsaved.url);
  assert.doesNotMatch((await unsavedClient.expect(newer.url)).toString(),/Unsaved preview test/);
  assert.match(await reviewHtml(),/Unsaved preview test/);

  // A removal saved by an older editor must stop serving the page without a redirect.
  const removed=await unsavedClient.expect(ceo+'/preview',200,{method:'POST',body:{review:true,page:'index.html',locale:'en-sg',
    change:{version:change.version,category:'offices',id:'centennial-tower',value:{archived:true,redirect:'menara-maxis-26th'}}}});
  const removedRoot=removed.url.slice(0,-'/en-sg/'.length);
  for (const route of ['/ceosuite/location/centennial-tower.html','/en-sg/location/centennial-tower/']) {
    const response=await fetch(origin+removedRoot+route,{headers:{cookie:unsavedClient.getCookie()},redirect:'manual'});
    assert.equal(response.status,404,route);
    assert.equal(response.headers.get('location'),null,route);
  }
  await unsavedClient.expect(removedRoot+'/ceosuite/404.html');
  await unsavedClient.expect('/api/logout',204,{method:'POST',body:{}});
  await unsavedClient.expect(unsaved.url,404);
  assert.equal(git.writes.length,writesBeforePreview);
  assert.deepEqual((await viewer.expect(ceo+'/editor')).draft.content.pages['index.html'],pageFields);
  await viewer.expect(ceo+'/preview',200,{method:'POST',body:{page:'index.html',locale:'en-sg'}});
  const entries=(await viewer.expect(ceo+'/history')).entries;
  assert(!entries.some(row=>row.source==='published'));
  const baselineCommit=git.base();
  await viewer.expect(ceo+'/deployments?all=1',403);
  await viewer.expect(ceo+'/deployments/'+baselineCommit,404);
  const gitEntry=(await staff.expect(ceo+'/deployments?all=1')).entries.find(item=>item.id===baselineCommit);
  assert.equal(gitEntry.cms,false);
  assert((await staff.expect(ceo+'/deployments/'+baselineCommit+'?all=1')).files.length);
  assert(entries.some(row=>row.id===latestPhotoVersion&&row.auditId==='ceo-editor'&&Date.parse(row.date)>0));
  assert.equal((await viewer.expect(ceo+'/history/'+earlierPhotoVersion)).content.media[exteriorSlot],firstPhoto);

  if(process.env.CMS_TEST_BROWSER==='1') {
    const prior=await staff.expect('/api/publish',200,{method:'POST',body:{versions:{
      ceosuite:(await staff.expect(ceo+'/editor')).draft.version,
    }}});
    const {stdout}=await promisify(execFile)('python',[fileURLToPath(new URL('./browser.py',import.meta.url))],{
      timeout:process.platform==='win32'?480000:240000,env:{...process.env,CMS_BROWSER_ORIGIN:origin,CMS_BROWSER_PASSWORD:password,
        CMS_BROWSER_COOKIE:staff.getCookie(),CMS_BROWSER_EXPECTED:JSON.stringify({...editedCopy,baselineCommit,priorCommit:prior.commit,heading:Object.keys(pageFields['en-sg'])[0],photo:'/shared/cms-media/'+secondPhoto})},
    });
    t.diagnostic(stdout.trim());
  }
  const alterVersion=async (id,action)=>{
    const current=(await staff.expect(ceo+'/history')).version;
    return staff.expect(ceo+'/history/'+id,200,{method:'POST',body:{version:current,action}});
  };
  await alterVersion(earlierPhotoVersion,'hide');
  assert((await viewer.expect(ceo+'/history')).entries.find(row=>row.id===earlierPhotoVersion).hidden);
  const hiddenVersion=(await staff.expect(ceo+'/history')).version;
  await staff.expect(ceo+'/history/'+earlierPhotoVersion,409,{method:'POST',body:{version:hiddenVersion,action:'restore'}});
  await alterVersion(earlierPhotoVersion,'show');
  assert(!(await viewer.expect(ceo+'/history')).entries.find(row=>row.id===earlierPhotoVersion).hidden);
  assert.equal((await alterVersion(earlierPhotoVersion,'restore')).content.media[exteriorSlot],firstPhoto);
  const historicalPhoto=ceo+'/history/'+latestPhotoVersion+'/media/'+secondPhoto.split('/').at(-1);
  assert.equal((await viewer(historicalPhoto)).headers.get('content-type'),'image/png');
  assert.equal((await alterVersion(latestPhotoVersion,'restore')).content.media[exteriorSlot],secondPhoto);
  await alterVersion(earlierPhotoVersion,'hide');
  git.merge('ceosuite');
  assert.deepEqual(JSON.parse(git.read('content/ceosuite.json')).hiddenVersions,[earlierPhotoVersion]);
  const contentPhotos=[firstPhoto,secondPhoto,wisePhoto];
  // Both brands' versions refer to the same base. Publish them in one GitHub update.
  const dual=client(origin);
  await dual.expect('/api/session');
  await login(dual,'content_team-27');
  assert.deepEqual(await dual.expect('/api/me'),{username:'Content_Team-27',brands:['ceosuite','workwise'],role:'owner'});
  await dual.expect(wise+'/deployments?all=1',403);
  const preparedVersions={};
  const expected={};
  for(const [brand,user,route,locale,officeId] of [
    ['ceosuite',staff,ceo,'en-sg','fixture-office'],
    ['workwise',workwise,wise,'en-hk','only-hong-kong'],
  ]) {
    const data=await user.expect(route+'/editor');
    const fields=await user.expect(route+'/fields?page=index.html&locale='+locale);
    const heading=Object.keys(fields).find(id=>fields[id].label==='Heading');
    const picture=Object.keys(fields).find(id=>fields[id].kind==='photo');
    assert(heading&&picture,'Both brands expose a home heading and photo');
    const photo=await upload(user,route,'#117744');
    const pages=structuredClone(data.draft.content.pages['index.html']||{});
    pages[locale]={...pages[locale],[heading]:brand+' published together',[picture]:photo};
    const office=structuredClone(data.draft.content.offices[officeId]);
    office.photo=photo;
    const news={title:brand+' listed update',date:'2026-12-01',summary:'News fixture',body:'Listed news body.',photo};
    const batch={version:data.draft.version,changes:[
      {category:'pages',id:'index.html',value:pages},{category:'offices',id:officeId,value:office},
      {category:'lists',id:'news/listed-update',value:news},
      ...(brand==='ceosuite'?[{category:'landing',id:'root',value:{locale:'zh-hk'}}]:[]),
      ...(brand==='workwise'?[{category:'offices',id:'nan-fung-tower',value:{photo}}]:[])]};
    const result=await user.expect(route+'/prepare-publish',200,{method:'POST',body:batch});
    assert.equal(result.draft.changed,true);
    preparedVersions[brand]=result.draft.version;
    expected[brand]={pages,officeId,office,photo,news};
    contentPhotos.push(photo);
  }
  await staff.expect('/api/publish',403,{method:'POST',body:{versions:preparedVersions}});
  const previouslyLive=git.base();
  git.rejectPublication(true);
  const blocked=await dual.expect('/api/publish',409,{method:'POST',body:{versions:preparedVersions}});
  assert.match(blocked.error,/GitHub blocked publication.*drafts are saved.*branch rules/);
  assert.equal(git.base(),previouslyLive);
  assert.equal((await dual.expect(ceo+'/editor')).draft.version,preparedVersions.ceosuite);
  git.rejectPublication(false);
  const writes=git.writes.length;
  const delivered=await dual.expect('/api/publish',200,{method:'POST',body:{versions:preparedVersions}});
  assert.equal(delivered.commit,git.base());
  assert.deepEqual(Object.keys(delivered.liveRevisions).sort(),['ceosuite','workwise']);
  assert.equal(git.writes.slice(writes).filter(row=>row.endpoint==='/git/refs/heads/main').length,1);

  git.setWorkflow(delivered.commit,'testing',{completed:3,total:14});
  const publicationPath=ceo+'/publication';
  const [authorStatus,viewerStatus]=await Promise.all([dual.expect(publicationPath),viewer.expect(publicationPath)]);
  assert.deepEqual(viewerStatus,authorStatus);
  assert.equal(authorStatus.id,delivered.commit);
  assert.equal(authorStatus.state,'testing');
  assert.deepEqual(authorStatus.testProgress,{completed:3,total:14});
  assert(!authorStatus.checksUrl);
  await outside.expect(publicationPath,401);
  await workwise.expect(publicationPath,403);
  assert.equal((await workwise.expect(wise+'/publication')).id,delivered.commit);

  git.setWorkflow(delivered.commit,'testing',{completed:8,total:14});
  await delay(5100);
  assert.deepEqual((await viewer.expect(publicationPath)).testProgress,{completed:8,total:14});

  git.setWorkflow(delivered.commit,'passed');
  liveMarker={commit:'0'.repeat(40),brands:delivered.liveRevisions};
  await delay(5100);
  assert.equal((await viewer.expect(publicationPath)).state,'deploying');

  liveMarker={...liveMarker,commit:delivered.commit,builtAt:Date.now()};
  await delay(5100);
  const complete=await viewer.expect(publicationPath);
  assert.equal(complete.state,'published');
  assert.equal(complete.finishedAt,liveMarker.builtAt);
  assert.equal(complete.startedAt,authorStatus.startedAt);
  assert.deepEqual(await dual.expect(publicationPath),complete);
  assert(!git.writes.slice(writes).some(row=>row.endpoint==='/pulls'));
  for(const route of [ceo,wise]) {
    const history=await dual.expect(route+'/deployments');
    assert.equal(history.entries[0].id,delivered.commit);
    assert.equal(history.entries[0].auditId,'dual-editor');
    assert(history.entries.every(row=>row.cms&&!row.url));
  }
  const historyPreview=await dual.expect(ceo+'/preview',200,{method:'POST',body:{
    review:true,workspace:'history',historical:{id:delivered.commit},locale:'en-sg',
  }});
  assert.match((await dual.expect(historyPreview.url)).toString(),/ceosuite published together/);
  await viewer.expect(historyPreview.url,404);
  const publicLanding=await dual.expect(ceo+'/editor');
  assert.equal(publicLanding.publishedLanding,'zh-hk');
  const rootPath=historyPreview.url.split('/').slice(0,3).join('/')+'/';
  const response=await fetch(origin+rootPath+'?source=example',{headers:{cookie:dual.getCookie()},redirect:'manual'});
  assert.equal(response.status,302);
  assert.equal(response.headers.get('location'),rootPath+'zh-hk/?source=example');
  assert.deepEqual(JSON.parse(git.read('content/ceosuite.json')).landing.root,{locale:'zh-hk'});
  await workwise.expect(wise+'/draft',422,{method:'PUT',body:{
    version:(await workwise.expect(wise+'/editor')).draft.version,category:'landing',id:'root',value:{locale:'en-hk'},
  }});
  for(const [brand,{pages,officeId,office,photo,news}] of Object.entries(expected)) {
    const live=JSON.parse(git.read('content/'+brand+'.json'));
    assert.deepEqual(live.pages['index.html'],pages);
    assert.deepEqual(live.offices[officeId],office);
    assert.deepEqual(live.lists['news/listed-update'],news);
    assert(git.read(photoFile(photo)));
  }
  const checkout=path.join(working,'checkout');
  const contentFiles=['content/ceosuite.json','content/workwise.json',...contentPhotos.map(photoFile)];
  for(const file of contentFiles) {
    const dest=path.join(checkout,file);
    await fs.mkdir(path.dirname(dest),{recursive:true});
    await fs.writeFile(dest,git.read(file));
  }
  const {snapshot,readMedia}=await loadRepositoryContent(checkout);
  assert(!Object.hasOwn(snapshot.brands.ceosuite,'hiddenVersions'));
  assert.deepEqual(keysOf(snapshot).sort(),[firstPhoto,secondPhoto,...contentPhotos.slice(3)].sort());
  const prepared=prepareSnapshot(snapshot);
  assert.match(renderLocalePage({brand:'ceosuite',internal:'index.html',locale:'zh-sg'},prepared),/测试办公室标题/);
  const exported=path.join(working,'exported');
  await copyPublishedMedia(exported,snapshot,readMedia);
  assert.deepEqual(await fs.readFile(path.join(exported,'shared/cms-media',secondPhoto)),git.read(photoFile(secondPhoto)));
  assert.equal(await loadRepositoryContent(exported),null);
  await writeManaged(exported,snapshot,prepared,readMedia,{onDemand:true,mediaCopied:true,commit:delivered.commit});
  const marker=JSON.parse(await fs.readFile(path.join(exported,'cms-revision.json'),'utf8'));
  assert.equal(marker.commit,delivered.commit);
  assert.deepEqual(marker.brands,delivered.liveRevisions);
  if(process.env.CMS_TEST_BUILD==='1') {
    const {buildSite}=await import('../../scripts/build.mjs');
    await buildSite(exported,snapshot,readMedia);
    for(const [brand,home,photo] of [['ceosuite','en-sg',contentPhotos[3]],['workwise','workwise/en-hk',contentPhotos[4]]]) {
      const rendered=await fs.readFile(path.join(exported,home,'index.html'),'utf8');
      assert(rendered.includes(brand+' published together'));
      assert(rendered.includes('/shared/cms-media/'+photo));
      assert.deepEqual(await fs.readFile(path.join(exported,'shared/cms-media',photo)),git.read(photoFile(photo)));
    }
    const homepage=await fs.readFile(path.join(exported,'zh-sg/index.html'),'utf8');
    const entrance=await fs.readFile(path.join(exported,'index.html'),'utf8');
    assert.match(entrance,/data-site-entry href="zh-hk\/"/);
    assert.match(entrance,/http-equiv="refresh" content="0;url=zh-hk\/"/);
    assert.match(homepage,/测试办公室标题/);
    assert.match(await fs.readFile(path.join(exported,'en-nz/location/fixture-office/index.html'),'utf8'),/Auckland workspace/);
    assert.match(await fs.readFile(path.join(exported,'workwise/zh-hk/location/only-hong-kong/index.html'),'utf8'),/香港測試辦公室/);
    for(const [brand,home] of [['ceosuite','en-sg'],['workwise','workwise/en-hk']]) {
      assert.match(await fs.readFile(path.join(exported,home,'news','index.html'),'utf8'),/listed update/);
      const article=await fs.readFile(path.join(exported,home,'news','listed-update','index.html'),'utf8');
      assert.match(article,/Listed news body\./);
      assert(article.includes('/shared/cms-media/'+expected[brand].photo));
    }
    assert.equal(JSON.parse(await fs.readFile(path.join(exported,'cms-revision.json'),'utf8')).revision,snapshot.revision);
    const publicEntries=await fs.readdir(exported);
    assert(!publicEntries.includes('admin')&&!publicEntries.includes('content'));
  }
  await fs.writeFile(path.join(checkout,photoFile(secondPhoto)),Buffer.from('invalid public photo'));
  await assert.rejects(readMedia(secondPhoto),/invalid or too large/);
  const current=await staff.expect(ceo+'/editor');
  await staff.expect(ceo+'/draft',200,{method:'PUT',body:{version:current.draft.version,category:'offices',id:'aaa',
    value:{name:'bob',market:'sg',city:'aaa',info:'bobb',address:'1 Fixture Street',headline:'Fixture',description:'Fixture',
      lat:1.3,lon:103.8,photo:secondPhoto}}});
  assert(!(await staff.expect(ceo+'/editor')).draft.content.offices.aaa);
  assert(!JSON.parse(git.read('content/ceosuite.json')).offices.aaa);
  await staff.expect('/api/logout',204,{method:'POST'});
  await staff.expect(ceo+'/editor',401);
  assert.equal(git.tokens,2,'one installation token per client');
  assert(!git.writes.some(r=>r.endpoint.endsWith('/merge')));
  for(const {input} of git.writes.filter(r=>r.endpoint==='/git/trees')) {
    assert(input.tree.every(entry=>/^content\/(?:ceosuite\.json|workwise\.json|photos\/)/.test(entry.path)));
  }
  for(const {input} of git.writes.filter(r=>r.endpoint==='/git/commits')) {
    assert.match(input.message,/CMS-Editor: (?:ceo|wise|dual)-editor$/);
    assert(!input.message.includes('@test.invalid'));
  }

  const splitBackend=createServer().listen(0,'127.0.0.1');
  await once(splitBackend,'listening');
  const splitPublic=path.join(working,'public');
  await fs.mkdir(splitPublic);
  await fs.writeFile(path.join(splitPublic,'index.html'),'Published frontend');
  const splitFrontend=createFrontend({directory:splitPublic,backendUrl:'http://127.0.0.1:'+splitBackend.address().port})
    .listen(0,'127.0.0.1');
  await once(splitFrontend,'listening');
  const splitOrigin='http://127.0.0.1:'+splitFrontend.address().port;
  const splitApp=createApp({accounts,github,ratesFetch,env:{CMS_ORIGIN:splitOrigin,CMS_PATH_ROUTING:'1',CMS_SESSION_SECRET:randomBytes(32).toString('hex')}});
  splitBackend.on('request',splitApp);
  t.after(async()=>{
    await Promise.all([splitFrontend,splitBackend].map(service=>new Promise(resolve=>service.close(resolve))));
    await splitApp.locals.close();
  });
  const routed=client(splitOrigin);
  await routed.expect('/api/session');
  await login(routed,'S-SuperAdmin01');
  assert.equal((await routed.expect(ceo+'/editor')).mode,'github');
  const routedPreview=await routed.expect(ceo+'/preview',200,{method:'POST',body:{page:'index.html',locale:'en-sg'}});
  assert.equal(routedPreview.url,'/cms-preview/en-sg/');
  assert.match((await routed.expect(routedPreview.url)).toString(),/ceosuite published together/);
  assert.equal((await routed.expect('/')).toString(),'Published frontend');
});

test('A custom HTTPS origin signs in behind a configured non-Render proxy',async t=>{
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  const publicOrigin='https://staff.example.test';
  const env={NODE_ENV:'production',CMS_ORIGIN:publicOrigin,CMS_TRUST_PROXY:'loopback',CMS_SESSION_SECRET:randomBytes(32).toString('hex')};
  const username='V-Viewer01';
  const accounts=new Map([[username.toLowerCase(),{username,role:'viewer',brands:['ceosuite','workwise'],passwordHash:await hashPassword(password)}]]);
  const github={base:'main',repo:'example/site'};
  assert.throws(()=>createApp({accounts,github,env:{...env,CMS_ORIGIN:''}}),/CMS_ORIGIN/);
  assert.throws(()=>createApp({accounts,github,env:{...env,CMS_TRUST_PROXY:'true'}}),/CMS_TRUST_PROXY/);
  const app=createApp({accounts,github,env,ratesFetch});
  server.on('request',app);
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await app.locals.close();});
  const remote=client(url,{publicOrigin,forwardHeaders:{'X-Forwarded-Proto':'https','X-Forwarded-For':'198.51.100.10'}});
  const session=await remote('/api/session');
  assert.match(session.headers.get('set-cookie'),/^__Host-ceosuite_staff=.*; Path=\/; .*HttpOnly; Secure; SameSite=Strict$/);
  await remote.expect('/api/login',403,{method:'POST',body:{username,password},requestOrigin:'https://another.example.test'});
  await remote.expect('/api/login',200,{method:'POST',body:{username,password}});
  assert.equal((await remote.expect('/api/me')).username,username);
  assert.equal((await client(url)('/api/session')).headers.get('set-cookie'),null);
});
