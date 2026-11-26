import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {generateKeyPairSync,randomBytes} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import bcrypt from 'bcrypt';
import {createApp} from '../app.mjs';
import {createGitHub} from '../github.mjs';
import {readStaff} from '../staff-file.mjs';
import {hashPassword} from '../hash-password.mjs';
import {githubFixture} from './github-fixture.mjs';
import {regionalSettings,renderLocalePage} from '../../scripts/locale-routes.mjs';
import {copyPublishedMedia,prepareSnapshot} from '../../scripts/cms/managed.mjs';
import {loadRepositoryContent,photoFile} from '../../scripts/cms/content.mjs';
import {exteriorSlot,keysOf} from '../../scripts/cms/snapshot.mjs';

const password='Fixture passphrase for tests only';
const ceo='/api/brands/ceosuite',wise='/api/brands/workwise';
const editions=(locales,base)=>Object.fromEntries(locales.map(locale=>[locale,
  Object.fromEntries(['name','city','address','headline','description'].map(key=>[key,base[key]])),
]));
const image=color=>sharp({create:{width:20,height:20,channels:3,background:color}}).png().toBuffer();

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
    if(data.csrf) csrf=data.csrf;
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
  const legacy=(await readStaff(file)).get('ceo@test.invalid');
  assert.deepEqual(legacy.brands,['ceosuite']);
  assert.equal(legacy.role,'seo');
  await fs.writeFile(file,JSON.stringify([entry,{...entry,email:'ceo@test.invalid'}]));
  await assert.rejects(readStaff(file),/unique email/);
  await fs.writeFile(file,JSON.stringify([{...entry,passwordHash:password}]));
  await assert.rejects(readStaff(file),/bcrypt/);
  await fs.writeFile(file,JSON.stringify([{...entry,role:'unknown'}]));
  await assert.rejects(readStaff(file),/valid role/);
});

test('Editor saves Git drafts, previews privately and requests a review without publishing',async t=>{
  const working=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-git-fixture-'));
  t.after(()=>fs.rm(working,{recursive:true,force:true}));
  const pair=generateKeyPairSync('rsa',{modulusLength:2048});
  const key=path.join(working,'test.pem');
  await fs.writeFile(key,pair.privateKey.export({type:'pkcs8',format:'pem'}));
  const git=githubFixture(pair.privateKey);
  const env={CMS_GITHUB_REPOSITORY:'example/site',CMS_GITHUB_APP_ID:'1',CMS_GITHUB_INSTALLATION_ID:'2',CMS_GITHUB_KEY_FILE:key};
  const publicRepo=async (url,options)=>url.endsWith('/repos/example/site')?Response.json({private:false}):git.fetcher(url,options);
  await assert.rejects(createGitHub(env,publicRepo),/private GitHub repository/);
  const github=await createGitHub(env,git.fetcher);
  const staffFile=path.join(working,'cms-staff.json');
  const passwordHash=await hashPassword(password);
  await fs.writeFile(staffFile,JSON.stringify([{email:'ceosuite@test.invalid',auditId:'ceo-editor',role:'super',passwordHash,brands:['ceosuite']},
    {email:'workwise@test.invalid',auditId:'wise-editor',role:'seo',passwordHash,brands:['workwise']},
    {email:'viewer@test.invalid',auditId:'boss-viewer',role:'viewer',passwordHash,brands:['ceosuite','workwise']}]));
  const accounts=await readStaff(staffFile);
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  const app=createApp({accounts,github,env:{CMS_ORIGIN:origin,CMS_SESSION_SECRET:randomBytes(32).toString('hex')}});
  server.on('request',app);
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await app.locals.close();});
  const staff=client(origin),workwise=client(origin),outside=client(origin),viewer=client(origin);
  const login=(user,email,expected=200,options={})=>user.expect('/api/login',expected,{method:'POST',body:{email,password},...options});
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
  await login(staff,'ceosuite@test.invalid',403,{forged:true});
  await login(staff,'unknown@test.invalid',401);
  await login(staff,'CEOSUITE@test.invalid');
  assert.notEqual(staff.getCookie(),beforeLogin);
  await workwise.expect('/api/session');
  await login(workwise,'workwise@test.invalid');
  await viewer.expect('/api/session');
  await login(viewer,'viewer@test.invalid');
  await staff.expect(wise+'/editor',403);
  await outside.expect('/admin/cms-staff.json',404);
  assert.deepEqual(await staff.expect('/api/me'),{email:'ceosuite@test.invalid',brands:['ceosuite'],role:'super'});
  assert.equal((await workwise.expect('/api/me')).role,'seo');
  assert.equal((await viewer.expect('/api/me')).role,'viewer');
  await viewer.expect(wise+'/editor');
  let version=(await staff.expect(ceo+'/editor')).draft.version;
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
  version=await draft(staff,ceo,version,'offices','fixture-office',office);
  await submit(staff,ceo,version,422);
  office.translations=editions([...regionalSettings.ceosuite.regions.flatMap(region=>region.locales),'en-nz'],office);
  version=await draft(staff,ceo,version,'offices','fixture-office',office);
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
  await login(unsavedClient,'ceosuite@test.invalid');
  const change={version:(await unsavedClient.expect(ceo+'/editor')).draft.version,category:'pages',id:'index.html',value:structuredClone(pageFields)};
  Object.assign(change.value['en-sg'],{[Object.keys(pageFields['en-sg'])[0]]:'Unsaved preview test'});
  const previewBody={page:'index.html',locale:'en-sg',change};
  const writesBeforePreview=git.writes.length;
  await viewer.expect(ceo+'/preview',403,{method:'POST',body:previewBody});
  const unsaved=await unsavedClient.expect(ceo+'/preview',200,{method:'POST',body:previewBody});
  assert.match((await unsavedClient.expect(unsaved.url)).toString(),/Unsaved preview test/);
  assert.equal(git.writes.length,writesBeforePreview);
  assert.deepEqual((await viewer.expect(ceo+'/editor')).draft.content.pages['index.html'],pageFields);
  await viewer.expect(ceo+'/preview',200,{method:'POST',body:{page:'index.html',locale:'en-sg'}});
  const entries=(await viewer.expect(ceo+'/history')).entries;
  assert(entries.some(row=>row.source==='published'&&Date.parse(row.date)>0));
  assert(entries.some(row=>row.id===latestPhotoVersion&&row.auditId==='ceo-editor'&&Date.parse(row.date)>0));
  assert.equal((await viewer.expect(ceo+'/history/'+earlierPhotoVersion)).content.media[exteriorSlot],firstPhoto);

  if(process.env.CMS_TEST_BROWSER==='1') {
    const {stdout}=await promisify(execFile)('python',[fileURLToPath(new URL('./browser.py',import.meta.url))],{
      timeout:120000,env:{...process.env,CMS_BROWSER_ORIGIN:origin,CMS_BROWSER_PASSWORD:password,
        CMS_BROWSER_COOKIE:staff.getCookie(),CMS_BROWSER_EXPECTED:JSON.stringify({...editedCopy,heading:Object.keys(pageFields['en-sg'])[0],photo:'/shared/cms-media/'+secondPhoto})},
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
  const checkout=path.join(working,'checkout');
  const contentFiles=['content/ceosuite.json','content/workwise.json',...[firstPhoto,secondPhoto,wisePhoto].map(photoFile)];
  for(const file of contentFiles) {
    const dest=path.join(checkout,file);
    await fs.mkdir(path.dirname(dest),{recursive:true});
    await fs.writeFile(dest,git.read(file));
  }
  const {snapshot,readMedia}=await loadRepositoryContent(checkout);
  assert(!Object.hasOwn(snapshot.brands.ceosuite,'hiddenVersions'));
  assert.deepEqual(keysOf(snapshot).sort(),[firstPhoto,secondPhoto,wisePhoto].sort());
  const prepared=prepareSnapshot(snapshot);
  assert.match(renderLocalePage({brand:'ceosuite',internal:'index.html',locale:'zh-sg'},prepared),/测试办公室标题/);
  const exported=path.join(working,'exported');
  await copyPublishedMedia(exported,snapshot,readMedia);
  assert.deepEqual(await fs.readFile(path.join(exported,'shared/cms-media',secondPhoto)),git.read(photoFile(secondPhoto)));
  assert.equal(await loadRepositoryContent(exported),null);
  if(process.env.CMS_TEST_BUILD==='1') {
    const {buildSite}=await import('../../scripts/build.mjs');
    await buildSite(exported,snapshot,readMedia);
    const homepage=await fs.readFile(path.join(exported,'zh-sg/index.html'),'utf8');
    assert.match(homepage,/测试办公室标题/);
    assert.match(await fs.readFile(path.join(exported,'en-nz/location/fixture-office/index.html'),'utf8'),/Auckland workspace/);
    assert.match(await fs.readFile(path.join(exported,'workwise/zh-hk/location/only-hong-kong/index.html'),'utf8'),/香港測試辦公室/);
    assert.equal(JSON.parse(await fs.readFile(path.join(exported,'cms-revision.json'),'utf8')).revision,snapshot.revision);
    const publicEntries=await fs.readdir(exported);
    assert(!publicEntries.includes('admin')&&!publicEntries.includes('content'));
  }
  await fs.writeFile(path.join(checkout,photoFile(secondPhoto)),Buffer.from('invalid public photo'));
  await assert.rejects(readMedia(secondPhoto),/invalid or too large/);
  await staff.expect('/api/logout',204,{method:'POST'});
  await staff.expect(ceo+'/editor',401);
  assert.equal(git.tokens,2,'one installation token per client');
  assert(!git.writes.some(r=>r.endpoint==='/git/refs/heads/main'||r.endpoint.endsWith('/merge')));
  for(const {input} of git.writes.filter(r=>r.endpoint==='/git/trees')) {
    assert(input.tree.every(entry=>/^content\/(?:ceosuite\.json|workwise\.json|photos\/)/.test(entry.path)));
  }
  for(const {input} of git.writes.filter(r=>r.endpoint==='/git/commits')) {
    assert.match(input.message,/CMS-Editor: (?:ceo|wise)-editor$/);
    assert(!input.message.includes('@test.invalid'));
  }
});

test('A custom HTTPS origin signs in behind a configured non-Render proxy',async t=>{
  const server=createServer().listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  const publicOrigin='https://staff.example.test';
  const env={NODE_ENV:'production',CMS_ORIGIN:publicOrigin,CMS_TRUST_PROXY:'loopback',CMS_SESSION_SECRET:randomBytes(32).toString('hex')};
  const email='viewer@example.test';
  const accounts=new Map([[email,{email,role:'viewer',brands:['ceosuite','workwise'],passwordHash:await hashPassword(password)}]]);
  const github={base:'main',repo:'example/site'};
  assert.throws(()=>createApp({accounts,github,env:{...env,CMS_ORIGIN:''}}),/CMS_ORIGIN/);
  assert.throws(()=>createApp({accounts,github,env:{...env,CMS_TRUST_PROXY:'true'}}),/CMS_TRUST_PROXY/);
  const app=createApp({accounts,github,env});
  server.on('request',app);
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await app.locals.close();});
  const remote=client(url,{publicOrigin,forwardHeaders:{'X-Forwarded-Proto':'https','X-Forwarded-For':'198.51.100.10'}});
  const session=await remote('/api/session');
  assert.match(session.headers.get('set-cookie'),/^__Host-ceosuite_staff=.*; Path=\/; .*HttpOnly; Secure; SameSite=Strict$/);
  await remote.expect('/api/login',403,{method:'POST',body:{email,password},requestOrigin:'https://another.example.test'});
  await remote.expect('/api/login',200,{method:'POST',body:{email,password}});
  assert.equal((await remote.expect('/api/me')).email,email);
  assert.equal((await client(url)('/api/session')).headers.get('set-cookie'),null);
});
