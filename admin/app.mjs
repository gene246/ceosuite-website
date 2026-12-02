import {translateOfficeTexts} from './public/mymemory.js';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import bcrypt from 'bcrypt';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isIP} from 'node:net';
import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {brands,categories,exteriorSlot,keyPattern,localEndpoint,maxImageBytes} from '../scripts/cms/snapshot.mjs';
import {snapshotFor} from '../scripts/cms/content.mjs';
import {fieldBase,fieldsIn,mediaSlots,pageFields,pageList,regionBaseline,repoOffices,runtimeFields,siteContacts,officeFile} from '../scripts/cms/baseline.mjs';
import {regionalSettings,routeCatalog,prefix,routeSlug,resolveLocaleRoute,renderLocalePage} from '../scripts/locale-routes.mjs';
import {writeEnvFile} from '../scripts/env.mjs';
import {effectiveMarkets,landingLocale,ContentError} from '../scripts/cms/validate.mjs';
import {resolveSiteUrl} from '../scripts/seo.mjs';
import {prepareSnapshot,draftIdentity,writeManaged,renderManagedSource} from '../scripts/cms/managed.mjs';
import {StaffSessions} from './session-store.mjs';
import {canWriteStaff,staffKey} from './staff-file.mjs';
import {stagePhotos,validateImage} from './storage.mjs';
import {createRepository,versionPattern,applyRecords} from './repository.mjs';
import {oid} from './github.mjs';
import {githubDeploymentStatus} from './deployment-status.mjs';
import {convertOfficePrices} from '../scripts/cms/pricing.mjs';
import {listedBaseline,listedTopics} from '../scripts/cms/listed.mjs';

const publicDir=fileURLToPath(new URL('./public/',import.meta.url));
const root=fileURLToPath(new URL('../',import.meta.url));
const dummyHash='$2b$12$CZ9cArK8KZUC.UmtcMF0tORQDQYVq5sJeJ8OqIAV8O1UBZ4ewyF9i';
const safeKey=/^[a-z0-9][a-z0-9/._-]{0,180}$/;
const matching=(a,b)=>{
  if(typeof a!=='string'||typeof b!=='string'||a.length>4096||b.length>4096) return false;
  return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
};
const sessionCall=(session,name)=>new Promise((resolve,reject)=>session[name](error=>error?reject(error):resolve()));
const clientError=(status,message)=>Object.assign(new Error(message),{status});
const noStore=(_req,res,next)=>{res.set('Cache-Control','no-store');next();};
const previewPolicy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-src 'self' https://www.google.com https://maps.google.com https://my.matterport.com; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'self'";

function draftRecord(brand,input) {
  const {version,category,id,value}=input||{};
  if(typeof version!=='string'||!versionPattern.test(version)||!categories.includes(category)||typeof id!=='string'||!safeKey.test(id)||
     id.split('/').some(part=>['__proto__','constructor','prototype','.','..'].includes(part))||
     !['object','string'].includes(typeof value)||(brand==='workwise'&&['markets','landing'].includes(category))) throw clientError(422,'Invalid draft record.');
  return {version,category,id,value};
}

function draftBatch(brand,input) {
  const {version,changes}=input||{};
  if(typeof version!=='string'||!versionPattern.test(version)||!Array.isArray(changes)||changes.length>100)
    throw clientError(422,'Submit up to 100 changes at a time.');
  const records=changes.map(change=>draftRecord(brand,{...change,version}));
  if(new Set(records.map(({category,id})=>category+':'+id)).size!==records.length)
    throw clientError(422,'Each item can appear once per batch.');
  return {version,records};
}

function trustedProxy(env) {
  const setting=env.CMS_TRUST_PROXY?.trim();
  if(!setting) return env.RENDER?1:false;
  if(/^[1-9]$/.test(setting)) return Number(setting);
  const addresses=setting.split(',').map(entry=>entry.trim());
  for(const entry of addresses) {
    if(entry==='loopback') continue;
    const [ip,mask,...rest]=entry.split('/');
    const family=isIP(ip);
    if(!family||rest.length||mask!==undefined&&(!/^\d{1,3}$/.test(mask)||Number(mask)<1||Number(mask)>(family===4?32:128))) {
      throw new Error('Set CMS_TRUST_PROXY to the number of trusted proxy hops, loopback or trusted IP addresses/subnets.');
    }
  }
  return addresses;
}

export function createApp({accounts,github,env=process.env,photos=stagePhotos(),disk,sessionStore,translatorFetch=fetch,mapFetch=fetch,ratesFetch=fetch,deliveryFetch=fetch}) {
  const production=env.NODE_ENV==='production'||Boolean(env.RENDER);
  if(production&&!env.CMS_ORIGIN) throw new Error('Set CMS_ORIGIN to the public HTTPS address of the editor.');
  const origin=localEndpoint(env.CMS_ORIGIN||'http://localhost:3080','CMS_ORIGIN',production).origin;
  const siteOrigin=resolveSiteUrl({...env,RENDER_EXTERNAL_URL:''})||(disk?origin:'');
  const secret=env.CMS_SESSION_SECRET;
  if (!secret||secret.length<32) throw new Error('Set a random session secret of at least 32 characters.');
  const app=express();
  app.disable('x-powered-by');
  app.set('trust proxy',trustedProxy(env));
  const protect=helmet({strictTransportSecurity:production?undefined:false,contentSecurityPolicy:{
    directives:{connectSrc:env.CMS_TRANSLATOR_KEY?["'self'"]:["'self'",'https://api.mymemory.translated.net/get'],defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'"],imgSrc:["'self'","blob:"],frameSrc:["'self'",'https://www.google.com','https://maps.google.com'],
      formAction:["'self'"],frameAncestors:["'self'"],objectSrc:["'none'"],upgradeInsecureRequests:production?[]:null},
  }});
  const store=sessionStore||new StaffSessions();
  const repository=disk||createRepository(github,photos);
  const deliveries=disk?null:githubDeploymentStatus(repository,siteOrigin||origin,deliveryFetch);
  const previewBase=disk||env.CMS_PATH_ROUTING==='1'?'/cms-preview':'';
  const sessions=session({name:production?'__Host-ceosuite_staff':'ceosuite_staff',secret,store,
    resave:false,saveUninitialized:false,cookie:{httpOnly:true,secure:production,sameSite:'strict',path:'/',maxAge:8*3600000}});
  const origins=(req,_res,next)=>{
    if(req.get('origin')!==origin) throw clientError(403,'Open the editor from its configured address.');
    if(!matching(req.get('x-cms-csrf'),req.session.csrf)) throw clientError(403,'Refresh the editor to continue.');
    next();
  };
  const credentialVersion=(key,account)=>createHmac('sha256',secret).update('staff-session\0'+key+'\0'+account.passwordHash).digest('hex');
  function sessionStaff(req) {
    const key=req.session.staff;
    const staff=accounts.get(key);
    return staff&&matching(req.session.credentialVersion,credentialVersion(key,staff))?staff:null;
  }
  function actor(req,_res,next) {
    req.staff=sessionStaff(req);
    if(!req.staff) throw clientError(401,'Sign in to continue.');
    next();
  }
  function scope(req,_res,next) {
    if(!brands.includes(req.params.brand)||!req.staff.brands.includes(req.params.brand)) throw clientError(403,'You do not have access to this brand.');
    next();
  }
  function writeAccess(req,_res,next) {
    if(!canWriteStaff(req.staff.role)) throw clientError(403,'This account has view-only access.');
    next();
  }
  app.get('/healthz',(_req,res)=>res.type('text').send('ok'));

  app.get('/admin/workwise-logo.svg',protect,noStore,(_req,res)=>{
    res.sendFile(path.join(root,'workwise/img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg'));
  });
  app.use('/admin',protect,noStore,express.static(publicDir,{index:'index.html'}));
  app.use('/api',protect,noStore,sessions,express.json({limit:'512kb'}));
  app.get('/api/session',(req,res)=>{
    req.session.csrf ||= randomBytes(32).toString('base64url');
    res.json({csrf:req.session.csrf,signedIn:Boolean(sessionStaff(req)),origin});
  });
  const signInLimit={windowMs:15*60000,skipSuccessfulRequests:true,standardHeaders:'draft-8',legacyHeaders:false,
    handler:(_req,res)=>res.status(429).json({error:'Too many sign-in attempts. Try again in 15 minutes.'})};
  const loginKey=req=>staffKey(req.body?.username);
  app.post('/api/login',origins,rateLimit({...signInLimit,limit:35,identifier:'sign-in-ip'}),
    rateLimit({...signInLimit,limit:12,identifier:'sign-in-username',skip:req=>!loginKey(req),keyGenerator:loginKey}),async(req,res)=>{
    const key=loginKey(req), {password}=req.body||{};
    if(!key||typeof password!=='string'||Buffer.byteLength(password)>72) throw clientError(401,'Username or password is incorrect.');
    const staff=accounts.get(key);
    if(!(await bcrypt.compare(password,staff?.passwordHash||dummyHash))||!staff) throw clientError(401,'Username or password is incorrect.');
    const old=req.sessionID;
    await sessionCall(req.session,'regenerate');
    await removeSessionPreviews(old);
    Object.assign(req.session,{staff:key,credentialVersion:credentialVersion(key,staff),csrf:randomBytes(32).toString('base64url')});
    await sessionCall(req.session,'save');
    res.json({csrf:req.session.csrf});
  });
  app.post('/api/logout',origins,async (req,res)=>{
    await removeSessionPreviews(req.sessionID);
    await sessionCall(req.session,'destroy');
    res.clearCookie(production?'__Host-ceosuite_staff':'ceosuite_staff',{path:'/',secure:production,sameSite:'strict',httpOnly:true}).sendStatus(204);
  });
  app.get('/api/me',actor,(req,res)=>res.json({username:req.staff.username,brands:req.staff.brands,role:req.staff.role}));
  const editor=express.Router({mergeParams:true});
  app.use('/api/brands/:brand',actor,scope,editor);
  editor.use((req,res,next)=>['GET','HEAD'].includes(req.method)?next():origins(req,res,next));
  editor.get('/editor',async (req,res)=>{
    const {brand}=req.params;
    const state=await repository.readState(brand);
    const baseOffices=Object.fromEntries(Object.entries(repoOffices[brand]).map(([id,value])=>[id,{
      ...value.office,originalPhoto:Boolean(value.record.cover||value.record.heroImage),
    }]));
    const locales=Object.keys(regionalSettings[brand].locales);
    const markets=brand==='ceosuite'?regionBaseline():{};
    const pages=pageList(brand);
    const pageEditions=Object.fromEntries(pages.filter(page=>routeCatalog[brand][page].locales).map(page=>[page,routeCatalog[brand][page].locales]));
    res.json({mode:disk?'disk':'github',cloudTranslation:Boolean(env.CMS_TRANSLATOR_KEY),draft:{content:state.draft,version:state.version,hiddenVersions:state.hiddenVersions},published:state.published[brand],
      liveRevision:disk?undefined:state.publishedRevision,
      publishedHiddenVersions:state.publishedFile.hiddenVersions,pages,pageEditions,locales,
      defaultLocale:regionalSettings[brand].defaultLocale,
      localeRegions:Object.fromEntries(Object.entries(regionalSettings[brand].locales).map(([code,value])=>[code,value.region])),
      localeLanguages:Object.fromEntries(Object.entries(regionalSettings[brand].locales).map(([code,value])=>[code,value.language])),
      supportedLocales:regionalSettings[brand].regions.flatMap(region=>region.locales),
      offices:baseOffices,officeRoutes:Object.fromEntries(Object.keys(baseOffices).map(id=>[id,officeFile(brand,id)])),
      markets,media:mediaSlots[brand],contacts:contactBaseline(brand),lists:listedBaseline(brand),faqTopics:listedTopics(brand),
      ...(brand==='ceosuite'?{siteOrigin,publishedLanding:landingLocale(state.published[brand])}:{}),
      status:await repository.status(brand,state)});
  });
  editor.post('/translate',writeAccess,rateLimit({windowMs:60000,limit:60,
    keyGenerator:req=>req.staff.auditId,standardHeaders:'draft-8',legacyHeaders:false}),async(req,res)=>{
    const {language,texts}=req.body||{};
    if(typeof language!=='string'||!/^(?:[a-z]{2,3}|zh-Hans|zh-Hant)$/.test(language)||
      !Array.isArray(texts)||!texts.length||texts.length>1000||texts.some(t=>typeof t!=='string'||!t.trim())||
      texts.reduce((sum,t)=>sum+t.length,0)>50000) throw clientError(422,'Choose a language and a shorter set of office details.');
    if(!env.CMS_TRANSLATOR_KEY) {
      try {return res.json({texts:await translateOfficeTexts(language,texts,translatorFetch)});}
      catch {throw clientError(503,'The translation service is busy. Retry the missing editions.');}
    }
    const url=new URL('https://api.cognitive.microsofttranslator.com/translate');
    url.search=new URLSearchParams({'api-version':'3.0',from:'en',to:language});
    const headers={'Content-Type':'application/json','Ocp-Apim-Subscription-Key':env.CMS_TRANSLATOR_KEY};
    if(env.CMS_TRANSLATOR_REGION) headers['Ocp-Apim-Subscription-Region']=env.CMS_TRANSLATOR_REGION;
    const response=await translatorFetch(url,{method:'POST',headers,body:JSON.stringify(texts.map(Text=>({Text}))),
      signal:AbortSignal.timeout(30000),redirect:'error'});
    if(!response.ok) throw clientError(502,'Translation is unavailable. Try again.');
    const rows=await response.json();
    const result=Array.isArray(rows)?rows.map(row=>row?.translations?.[0]?.text):[];
    if(result.length!==texts.length||result.some(t=>typeof t!=='string'||!t.trim())) throw clientError(502,'Translation was incomplete. Try again.');
    res.json({texts:result});
  });
  const mapEndpoint=new URL(env.CMS_GEOCODER_URL||'https://nominatim.openstreetmap.org/search');
  if(mapEndpoint.protocol!=='https:'||mapEndpoint.username||mapEndpoint.password)
    throw Error('CMS_GEOCODER_URL must be an HTTPS search endpoint.');
  const mapCache=new Map();
  const unitDetail=/^(?:#\s*\d[\w-]*|(?:floor|level|unit|suite|room)\s+\d[\w-]*|\d+(?:st|nd|rd|th)?\s+(?:floor|level))$/i;
  let nextMapLookup=0;
  editor.post('/map-matches',writeAccess,rateLimit({windowMs:60000,limit:15,keyGenerator:req=>req.staff.auditId,
    standardHeaders:'draft-8',legacyHeaders:false}),async(req,res)=>{
    const {address,market}=req.body||{};
    if(typeof address!=='string'||address.trim().length<3||address.length>700||typeof market!=='string'||!/^[a-z]{2}$/.test(market))
      throw clientError(422,'Enter the office address and select its country first.');
    // Search for the building without delivery details or trailing editor notes.
    const query=address.trim().replace(/(,\s*[^,()]+?)\s+\([^()]+\)$/,'$1')
      .split(',').map(part=>part.trim()).filter(part=>part&&!unitDetail.test(part)).join(', ');
    if(query.length<3) throw clientError(422,'Enter a street address or building name.');
    const key=market+' '+query.toLowerCase();
    if(mapCache.has(key)) return res.json({matches:mapCache.get(key)});
    if(Date.now()<nextMapLookup) throw clientError(429,'Another address lookup is running. Try again in a moment.');
    nextMapLookup=Date.now()+1100;
    const url=new URL(mapEndpoint);
    url.search=new URLSearchParams({q:query,limit:'6',format:'jsonv2',countrycodes:market});
    if(market==='hk') {
      // OpenStreetMap classifies Hong Kong as CN-HK within China.
      for(const [param,value] of Object.entries({countrycodes:'cn,hk',viewbox:'113.83,22.57,114.46,22.14',bounded:'1',addressdetails:'1'})) url.searchParams.set(param,value);
    }
    try {
      const response=await mapFetch(url,{headers:{'User-Agent':'CEO-SUITE-Staff-Office-Editor/1.0'},signal:AbortSignal.timeout(10000),redirect:'error'});
      if(!response.ok) throw Error();
      const rows=await response.json();
      const matches=rows.filter(row=>row&&typeof row.lat==='string'&&row.lat.trim()&&typeof row.lon==='string'&&row.lon.trim()).filter(row=>market!=='hk'||row.address?.country_code==='hk'||Object.values(row.address||{}).includes('CN-HK')).map(row=>({label:row.display_name,lat:Number(row.lat),lon:Number(row.lon)}))
        .filter(place=>place.label&&Number.isFinite(place.lat)&&Number.isFinite(place.lon)&&Math.abs(place.lat)<=90&&Math.abs(place.lon)<=180);
      if(mapCache.size>=300) mapCache.delete(mapCache.keys().next().value);
      if(matches.length) mapCache.set(key,matches);
      res.json({matches});
    } catch {throw clientError(503,'Map search is unavailable. Try again or enter coordinates manually.');}
  });
  editor.get('/fields',(req,res)=>{
    const {brand}=req.params;
    const {page,locale}=req.query;
    if(!pageList(brand).includes(page)||typeof locale!=='string'||!/^[a-z]{2,3}(?:-[a-z]{2,4}){1,2}$/.test(locale)) throw clientError(404,'Unknown page or locale.');
    res.json(pageFields(brand,page,locale,req.query.fixed==='1'));
  });
  editor.get('/workspace-photo/:id',(req,res)=>{
    const {brand,id}=req.params;
    const fields=runtimeFields(brand,'index.html',regionalSettings[brand].defaultLocale);
    const item=Object.hasOwn(fields,id)?fields[id]:null;
    if(!item?.space||item.kind!=='photo') throw clientError(404,'Photo not found.');
    res.sendFile(path.join(root,item.original));
  });
  editor.put('/draft',writeAccess,async (req,res)=>{
    const {brand}=req.params;
    const record=draftRecord(brand,req.body);
    res.json(await repository.save(brand,record.version,{...record,auditId:req.staff.auditId}));
  });
  editor.put('/draft/batch',writeAccess,async(req,res)=>{
    const {brand}=req.params;
    const {version,records}=draftBatch(brand,req.body);
    res.json(await repository.saveBatch(brand,version,records,req.staff.auditId));
  });
  // Auto-priced buildings are re-converted with the day's rates on every publish.
  // Rates are units per US dollar, so one request covers every currency pair.
  let rateCache=null;
  async function exchangeRates() {
    if(rateCache&&Date.now()-rateCache.at<3600000) return rateCache.rates;
    try {
      const response=await ratesFetch('https://open.er-api.com/v6/latest/USD',{signal:AbortSignal.timeout(8000),redirect:'error'});
      const body=response.ok?await response.json():null;
      if(body?.result!=='success'||!body.rates||typeof body.rates.USD!=='number') throw Error();
      rateCache={at:Date.now(),rates:body.rates};
      return body.rates;
    } catch {return null;}
  }
  async function savePublishDraft(brand,input,auditId) {
    const {version,records}=draftBatch(brand,input);
    const rates=await exchangeRates();
    const prepare=content=>{
      const markets=effectiveMarkets(content.markets||{});
      const currencyOf=locale=>brand==='workwise'?'HKD':markets[locale.split('-').at(-1)]?.currency;
      return convertOfficePrices(content,currencyOf,rates);
    };
    const draft=await repository.saveBatch(brand,version,records,auditId,{publish:true,prepare});
    const priceNote=rates?undefined:'Exchange rates were unavailable, so converted prices keep their previous values.';
    return {draft,priceNote};
  }
  editor.post('/prepare-publish',writeAccess,async(req,res)=>{
    res.json(await savePublishDraft(req.params.brand,req.body,req.staff.auditId));
  });
  app.post('/api/publish',actor,origins,writeAccess,async(req,res)=>{
    const versions=req.body?.versions;
    if(!versions||typeof versions!=='object'||Array.isArray(versions)||!Object.keys(versions).length||
       Object.entries(versions).some(([brand,version])=>!brands.includes(brand)||typeof version!=='string'||!versionPattern.test(version)))
      throw clientError(422,'Choose the saved changes to publish.');
    if(Object.keys(versions).some(brand=>!req.staff.brands.includes(brand))) throw clientError(403,'You do not have access to this brand.');
    if(disk) return res.status(202).json({publication:await disk.publishMany(versions,req.staff.auditId)});
    const {commit,checksUrl,drafts}=await repository.publishMany(versions,req.staff.auditId);
    deliveries.invalidate(Object.keys(drafts));
    res.json({commit,checksUrl,drafts,liveRevisions:Object.fromEntries(Object.entries(drafts).map(([brand,draft])=>[brand,draftIdentity(draft.content)]))});
  });
  editor.post('/apply',writeAccess,async(req,res)=>{
    const {brand}=req.params;
    const {draft,priceNote}=await savePublishDraft(brand,req.body,req.staff.auditId);
    if(!draft.changed) return res.json({draft});
    try {
      if(disk) return res.status(202).json({draft,priceNote,publication:await disk.publish(brand,draft.version,req.staff.auditId)});
      const published=await repository.publish(brand,draft.version,req.staff.auditId);
      deliveries.invalidate([brand]);
      return res.json({draft:published,published:true,priceNote,checksUrl:published.checksUrl,liveRevision:draftIdentity(published.content)});
    } catch(error) {
      if(!(error instanceof ContentError)&&!(error.status>=400&&error.status<500))
        console.error('[cms] Publication request failed:',error.code||error.name);
      res.json({draft,publicationError:error.status===409
        ? 'Your edits were saved. Reload the editor to check the latest website changes before publishing.'
        : 'Your edits were saved, but publication could not be confirmed. Reload to check their status.'});
    }
  });
  editor.get('/publication',async(req,res)=>{
    const brand=req.params.brand;
    res.json(disk?disk.publication(brand):await deliveries.read(brand));
  });
  if(disk) {
    editor.post('/publish',writeAccess,async(req,res)=>{
      const {version}=req.body||{};
      if(typeof version!=='string'||!versionPattern.test(version)) throw clientError(422,'Invalid draft version.');
      res.status(202).json(await disk.publish(req.params.brand,version,req.staff.auditId));
    });
  } else {
    editor.get('/ci-status/:commit',async(req,res)=>{
      if(!oid.test(req.params.commit)) throw clientError(422,'Invalid publication commit.');
      res.json({state:await repository.workflowStatus(req.params.commit)});
    });
    editor.post('/review',writeAccess,async(req,res)=>{
      const {version}=req.body||{};
      if(typeof version!=='string'||!versionPattern.test(version)) throw clientError(422,'Invalid draft version.');
      res.json(await repository.submit(req.params.brand,version));
    });
    editor.get('/history',async(req,res)=>res.json(await repository.history(req.params.brand,undefined,req.staff.role==='super')));
    editor.get('/history/:id',async(req,res)=>{
      if(!oid.test(req.params.id)) throw clientError(404,'Version not found.');
      res.json(await repository.history(req.params.brand,req.params.id,req.staff.role==='super'));
    });
    editor.get('/history/:id/media/:file',async(req,res)=>{
      const {brand,id,file}=req.params;
      const key=brand+'/'+file;
      if(!oid.test(id)||!keyPattern.test(key)) throw clientError(404,'Photo not found.');
      const media=await repository.versionMedia(brand,id,key,req.staff.role==='super');
      res.type(media.type).send(media.bytes);
    });
    editor.post('/history/:id',writeAccess,async(req,res)=>{
      const {version,action}=req.body||{};
      if(!oid.test(req.params.id)||typeof version!=='string'||!versionPattern.test(version)||!['restore','hide','show'].includes(action)) {
        throw clientError(422,'Invalid version action.');
      }
      res.json(await repository.changeVersion(req.params.brand,version,req.params.id,action,req.staff.auditId,req.staff.role==='super'));
    });
  }
  const releaseId=disk?/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/:oid;
  function historyQuery(req,input) {
    const all=input?.all===true||input?.all==='1';
    if(all&&(disk||req.staff.role!=='super')) throw clientError(403,'Only super accounts can view Git commit history.');
    const page=Number(input?.page??1);
    if(!Number.isInteger(page)||page<1||page>50000) throw clientError(422,'Invalid history page.');
    return {page,all};
  }
  editor.get('/deployments',async(req,res)=>res.json(await repository.deployments(req.params.brand,historyQuery(req,req.query))));
  editor.get('/deployments/:id',async(req,res)=>{
    if(!releaseId.test(req.params.id)) throw clientError(404,'Version not found.');
    res.json(await repository.deployment(req.params.brand,req.params.id,historyQuery(req,req.query)));
  });
  editor.post('/deployments/:id/revert',writeAccess,async(req,res)=>{
    const {version}=req.body||{};
    if(!releaseId.test(req.params.id)||typeof version!=='string'||!versionPattern.test(version))
      throw clientError(422,'Invalid release or draft version.');
    res.json(await repository.revertDeployment(req.params.brand,req.params.id,historyQuery(req,req.body),version,req.staff.auditId));
  });
  editor.post('/media',writeAccess,rateLimit({windowMs:60000,limit:12,standardHeaders:'draft-8',legacyHeaders:false}),
    express.raw({type:'application/octet-stream',limit:maxImageBytes}),async (req,res)=>{
      const {brand}=req.params;
      const result=await validateImage(brand,req.body);
      photos.put(result);
      res.status(201).json({key:result.key});
    });
  editor.get('/media/:file',async(req,res)=>{
    const key=req.params.brand+'/'+req.params.file;
    if(!keyPattern.test(key)) throw clientError(404,'Photo not found.');
    const media=await repository.readMedia(req.params.brand,key,{allowStaged:canWriteStaff(req.staff.role)});
    res.type(media.type).send(media.bytes);
  });
  editor.get('/original-media/:slot',(req,res)=>{
    if(req.params.brand!=='ceosuite'||req.params.slot!==exteriorSlot) throw clientError(404,'Photo not found.');
    res.sendFile(path.join(root,mediaSlots.ceosuite[exteriorSlot]));
  });
  editor.get('/office-photo/:id',(req,res)=>{
    const {brand,id}=req.params;
    const row=Object.hasOwn(repoOffices[brand],id)?repoOffices[brand][id]:null;
    const filename=row?.record.cover||row?.record.heroImage;
    if(!filename) throw clientError(404,'Original photo unavailable.');
    res.sendFile(path.resolve(root,brand,filename));
  });
  editor.get('/list-photo',(req,res)=>{
    const catalog=listedBaseline(req.params.brand);
    const id=req.query.id;
    const photo=typeof id==='string'&&Object.hasOwn(catalog,id)&&catalog[id].originalPhoto;
    if(!photo) throw clientError(404,'Original photo unavailable.');
    res.sendFile(path.join(root,photo));
  });

  const previews=new Map(), previewing=new Map();
  async function removePreview(id) {
    const preview=previews.get(id);
    if(!preview) return;
    previews.delete(id);
    await fs.rm(preview.dir,{recursive:true,force:true});
  }
  async function removeSessionPreviews(sessionId) {
    await Promise.all([...previews].filter(([,preview])=>preview.sessionId===sessionId).map(([id])=>removePreview(id)));
  }
  const cleanup=setInterval(()=>{
    for(const [id,preview] of previews) if(preview.expires<Date.now()) removePreview(id).catch(()=>{});
  },60000);
  cleanup.unref();
  editor.post('/preview',async(req,res)=>{
    const {brand}=req.params;
    const unsaved=req.body?.change;
    const batch=req.body?.changes;
    if((unsaved||batch) && !canWriteStaff(req.staff.role)) throw clientError(403,'This account can preview saved drafts only.');
    const change=batch?draftBatch(brand,req.body):unsaved?{version:unsaved.version,records:[draftRecord(brand,unsaved)]}:null;
    const sessionId=req.sessionID;
    const review=req.body?.review===true;
    const workspace=review&&['home','changes','history','item'].includes(req.body?.workspace)?req.body.workspace:null;
    if(workspace==='home'&&(change||req.body?.visual)) throw clientError(422,'The current website preview uses published content.');
    const historical=req.body?.historical;
    if((workspace==='history'||historical)&&(workspace!=='history'||typeof historical?.id!=='string'||
      !releaseId.test(historical.id)||change||req.body?.visual)) throw clientError(422,'Invalid historical preview.');
    const slot=workspace&&[...previews].find(([,preview])=>preview.sessionId===sessionId&&preview.workspace===workspace)?.[0];
    const id=review?(slot||randomBytes(16).toString('hex')):sessionId;
    const base=review?'/cms-preview/'+id:previewBase;
    if(previewing.has(sessionId)||previewing.size>=2) throw clientError(409,'A preview is being generated. Try again shortly.');
    // Keep the existing editor slots available even when review tabs fill their quota.
    const active=[...previews.values()].filter(preview=>preview.review===review&&Boolean(preview.workspace)===Boolean(workspace)&&preview.expires>Date.now()).length;
    const pending=[...previewing].filter(([session,buildingReview])=>buildingReview===review&&(review||!previews.has(session))).length;
    if(active+pending>=(workspace?24:review?8:4)&&!previews.has(id)) throw clientError(503,'Preview capacity is busy. Try again in ten minutes.');
    previewing.set(sessionId,review);
    let dir;
    try {
      const state=await repository.readState(brand);
      if(change&&change.version!==state.version) throw clientError(409,'The draft changed. Reload the editor and review the latest values.');
      const published=workspace==='home';
      const version=historical?await repository.deployment(brand,historical.id,historyQuery(req,historical),{detail:false}):null;
      const snapshot=snapshotFor(published?state.published:
        {...state.published,[brand]:version?.content??(change?applyRecords(state.draft,change.records):state.draft)});
      const visual=req.body?.visual===true;
      const context=prepareSnapshot(snapshot);
      const locales=(context.settings||regionalSettings)[brand];
      const regions=published?locales.regions.map(region=>({
        code:region.code,name:region.name,defaultLocale:region.defaultLocale,
        editions:region.locales.map(id=>[id,locales.locales[id].label]),
      })):null;
      const hasLocale=id=>regions?regions.some(region=>region.editions.some(([code])=>code===id)):Object.hasOwn(locales.locales,id);
      const defaultLocale=published&&hasLocale('en-sg')?'en-sg':
        brand==='ceosuite'&&['changes','history'].includes(workspace)&&context.landingLocale?context.landingLocale:locales.defaultLocale;
      const locale=hasLocale(req.body?.locale||'')?req.body.locale:defaultLocale;
      const page=typeof req.body?.page==='string'?req.body.page:'index.html';
      const file=Object.hasOwn(context.routes?.[brand]||routeCatalog[brand],page)?page:'index.html';
      context.visualEditing=visual?{brand,file,locale}:null;
      if(visual) context.transform ||= (source,site,path,edition)=>site===brand&&path===file&&edition===locale?
        fieldsIn(source,{},true,fieldBase(site,path),true):source;
      const identity=draftIdentity(snapshot)+(historical?':history:'+historical.id:visual?':visual:'+brand+':'+file+':'+locale:'');
      const slug=routeSlug(brand,file,locale,context);
      const url=base+prefix(brand,locale)+(slug?slug+'/':'');
      const result=published?{url,locale,regions}:{url};
      const current=previews.get(id);
      if(current?.identity===identity && current.expires>Date.now()) return res.json(result);
      dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-cms-preview-'));
      writeEnvFile(path.join(dir,'shared/js/env.generated.js'));
      await writeManaged(dir,snapshot,context,async key=>{
        const site=key.split('/')[0];
        if(historical&&site===brand) return (await repository.deploymentMedia(site,historical.id,key)).bytes;
        const upload=change&&site===brand?photos.get(key):null;
        return (upload||await repository.readDraftMedia(site,key,site===brand&&!published?state:{baseCommit:state.baseCommit})).bytes;
      },{onDemand:true,previewBase:base});
      await removePreview(id);
      previews.set(id,{dir,identity,context,sessionId,review,workspace,expires:Date.now()+10*60000});
      dir=null;
      res.json(result);
    } finally {
      previewing.delete(sessionId);
      if(dir) await fs.rm(dir,{recursive:true,force:true});
    }
  });

  app.use('/api',(_req,res)=>res.status(404).json({error:'API endpoint not found.'}));
  function servePreview(req,res,next,id,base) {
    if(!['GET','HEAD'].includes(req.method)||req.path==='/cms-revision.json'||req.path.startsWith('/admin')) return next();
    if(!req.get('cookie')?.includes(production?'__Host-ceosuite_staff=':'ceosuite_staff=')) return next();
    sessions(req,res,async error=>{
      if(error) return next(error);
      const preview=previews.get(id||req.sessionID);
      if(!sessionStaff(req) || !preview || preview.sessionId!==req.sessionID || preview.expires<Date.now()) return next();
      try {
        res.set({'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',
          'Content-Security-Policy':previewPolicy,'Referrer-Policy':'no-referrer'});
        express.static(preview.dir,{dotfiles:'deny',etag:false,maxAge:0,cacheControl:false})(req,res,error=>{
          if(error) return next(error);
          servePreviewSource(req,res,preview.context,base).then(sent=>{if(!sent) next();},next);
        });
      } catch(err) {next(err);}
    });
  }
  app.use(/^\/cms-preview\/([a-f0-9]{32})(?=\/|$)/,(req,res,next)=>{
    const id=req.params[0];
    servePreview(req,res,error=>error?next(error):res.sendStatus(404),id,'/cms-preview/'+id);
  });
  app.use(previewBase||'/',(req,res,next)=>servePreview(req,res,next,null,previewBase));
  app.get('/',(_req,res)=>res.redirect('/admin'));
  app.use((_req,res)=>res.sendStatus(404));
  app.use((error,_req,res,_next)=>{
    const status=error instanceof ContentError?422:(error.status||500);
    if(status===500) console.error('[cms] Request failed:',error.code||error.name);
    const message=status===413?'Upload or draft is too large.':status>=500&&status!==503?'Request failed. Check the service logs.':error.message;
    res.status(status).json({error:message,...(error instanceof ContentError&&error.location?{location:error.location}:{})});
  });
  app.locals.close=async()=>{
    clearInterval(cleanup);
    store.close();
    photos.close();
    for(const id of previews.keys()) await removePreview(id);
    await disk?.waitForPublish();
  };
  return app;
}

function previewHtml(html,base) {
  if(!base) return html;
  return html.replace(/(\b(?:href|src|poster|action|content|data-src|data-href)=["'])(\/(?!\/))/gi,'$1'+base+'$2')
    .replace(/(\bsrcset=["'])([^"']*)/gi,(_all,label,value)=>label+value.replace(/(^|,\s*)(\/(?!\/))/g,'$1'+base+'$2'))
    .replace(/<head\b[^>]*>/i,head=>head+'<script src="/admin/preview-navigation.js" data-preview-root="'+base+'" defer></script>');
}

async function servePreviewSource(req,res,context,base) {
  if(base&&req.path==='/') {
    const locale=context.landingLocale||regionalSettings.ceosuite.defaultLocale;
    res.redirect(base+prefix('ceosuite',locale)+new URL(req.url,'http://local').search);
    return true;
  }
  const localized=resolveLocaleRoute(req.url,context);
  if(localized) {
    res.type('html').send(previewHtml(renderLocalePage(localized,context),base));
    return true;
  }
  const pathname=decodeURIComponent(req.path).replaceAll('\\','/');
  if(!/^\/(?:ceosuite|workwise|shared)\//.test(pathname)||pathname.split('/').some(part=>part.startsWith('.')) ||
     /^\/workwise\/[a-z]{2,3}-[a-z-]+\//.test(pathname)) return false;
  const [,brand,...parts]=pathname.split('/');
  const file=parts.join('/');
  if (!file && brands.includes(brand)) {
    res.redirect(base+prefix(brand,(context.settings||regionalSettings)[brand].defaultLocale));
    return true;
  }
  if (context.routes?.[brand] && Object.hasOwn(routeCatalog[brand],file) && !Object.hasOwn(context.routes[brand],file)) return false;
  if (context.publicData?.[brand] && Object.hasOwn(context.routes[brand],file)) {
    res.type('html').send(previewHtml(await renderManagedSource(brand,file,context),base));
    return true;
  }
  const directory=await fs.realpath(path.join(root,brand));
  let actual;
  try {actual=await fs.realpath(path.join(directory,file));}
  catch(error) {if(['ENOENT','ENOTDIR'].includes(error.code)) return false;throw error;}
  const relative=path.relative(directory,actual);
  if (path.isAbsolute(relative)||relative.startsWith('..')||!(await fs.stat(actual)).isFile()) return false;
  if(base&&actual.endsWith('.html')) res.type('html').send(previewHtml(await fs.readFile(actual,'utf8'),base));
  else res.sendFile(actual);
  return true;
}

function contactBaseline(brand) {
  const config=regionalSettings[brand];
  const defaults=config.locales[config.defaultLocale];
  const read=current=>({phone:current.phoneLabel||'',email:current.email||'',
    whatsapp:current.channels.find(channel=>channel.icon==='whatsapp')?.href.split('/').at(-1)||''});
  const contacts={main:{...read(defaults),...siteContacts[brand]}};
  if(brand==='ceosuite') for(const region of config.regions) contacts[region.code]=read(config.locales[region.defaultLocale]);
  return contacts;
}
