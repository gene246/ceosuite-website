import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import bcrypt from 'bcrypt';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {brands,categories,exteriorSlot,keyPattern,keysOf,localEndpoint,maxImageBytes,revisionPattern} from '../scripts/cms/snapshot.mjs';
import {mediaSlots,pageFields,pageList,regionBaseline,repoOffices,siteContacts,officeFile} from '../scripts/cms/baseline.mjs';
import {regionalSettings,routeCatalog,prefix,routeSlug,resolveLocaleRoute,renderLocalePage} from '../scripts/locale-routes.mjs';
import {writeEnvFile} from '../scripts/env.mjs';
import {effectiveMarkets,ContentError} from '../scripts/cms/validate.mjs';
import {prepareSnapshot,draftIdentity,writeManaged,renderManagedSource} from '../scripts/cms/managed.mjs';
import {one} from './database.mjs';
import {MySqlSessionStore} from './session-store.mjs';
import {deployCoordinator} from './deploy.mjs';
import {validateImage} from './storage.mjs';
import {readDraft,readPublished,saveDraft,createRevision,listRevisions,mediaFor,publishedMedia} from './repository.mjs';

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

export function createApp({pool,storage,env=process.env}) {
  const production=env.NODE_ENV==='production'||Boolean(env.RENDER);
  const origin=localEndpoint(env.CMS_ORIGIN||'http://localhost:3080','CMS_ORIGIN',production).origin;
  const secret=env.CMS_SESSION_SECRET, token=env.CMS_BUILD_TOKEN;
  if (!secret||secret.length<32||!token||token.length<32||secret===token) throw new Error('Set different session and build secrets of at least 32 characters.');
  const app=express();
  app.disable('x-powered-by');
  if (env.RENDER) app.set('trust proxy',1);
  const protect=helmet({strictTransportSecurity:production?undefined:false,contentSecurityPolicy:{
    directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'"],imgSrc:["'self'","blob:"],frameSrc:["'self'"],
      formAction:["'self'"],frameAncestors:["'self'"],objectSrc:["'none'"],upgradeInsecureRequests:production?[]:null},
  }});
  const store=new MySqlSessionStore(pool);
  const sessions=session({name:production?'__Host-ceosuite_staff':'ceosuite_staff',secret,store,
    resave:false,saveUninitialized:false,cookie:{httpOnly:true,secure:production,sameSite:'strict',path:'/',maxAge:8*3600000}});
  const deploy=deployCoordinator(pool,env);
  const origins=(req,_res,next)=>{
    if(req.get('origin')!==origin) throw clientError(403,'Open the editor from its configured address.');
    if(!matching(req.get('x-cms-csrf'),req.session.csrf)) throw clientError(403,'Refresh the editor to continue.');
    next();
  };
  async function actor(req,_res,next) {
    const id=req.session.staff;
    const staff=id && await one(pool,'SELECT id,email,auth_version FROM cms_staff WHERE id=? AND active=TRUE',[id]);
    if (!staff || staff.auth_version!==req.session.authVersion) throw clientError(401,'Sign in to continue.');
    const [rows]=await pool.execute('SELECT brand FROM cms_staff_brands WHERE staff_id=?',[id]);
    req.staff={...staff,brands:rows.map(row=>row.brand)};
    next();
  }
  function scope(req,_res,next) {
    if(!brands.includes(req.params.brand)||!req.staff.brands.includes(req.params.brand)) throw clientError(403,'You do not have access to this brand.');
    next();
  }
  const buildAuth=(req,_res,next)=>{
    if(!matching(req.get('authorization'),'Bearer '+token)) throw clientError(401,'Build credential required.');
    next();
  };

  async function imageBytes(record) {
    let bytes;
    try {bytes=await storage.get(record.object_key);} catch {throw clientError(503,'Stored photo unavailable.');}
    if(bytes.length!==record.byte_count || createHash('sha256').update(bytes).digest('hex')!==record.sha256) {
      throw clientError(503,'Stored photo failed its integrity check.');
    }
    return bytes;
  }

  app.get('/healthz',async (_req,res)=>{await one(pool,'SELECT id FROM cms_publication WHERE id=1');res.type('text').send('ok');});
  app.use('/api/build',noStore,buildAuth);
  app.get('/api/build/snapshot',async (_req,res)=>res.json(await readPublished(pool)));
  app.get('/api/build/revisions/:revision/media/:brand/:file',async (req,res)=>{
    const {brand,file,revision}=req.params;
    const key=brand+'/'+file;
    if(!revisionPattern.test(revision)||!keyPattern.test(key)) throw clientError(404,'Photo not found.');
    const media=await publishedMedia(pool,revision,brand,key);
    res.set('X-Content-Type-Options','nosniff').type(media.content_type).send(await imageBytes(media));
  });
  app.use('/api/build',(_req,res)=>res.sendStatus(404));

  app.use('/admin',protect,noStore,express.static(publicDir,{index:'index.html'}));
  app.use('/api',protect,noStore,sessions,express.json({limit:'512kb'}));
  app.get('/api/session',(req,res)=>{
    req.session.csrf ||= randomBytes(32).toString('base64url');
    res.json({csrf:req.session.csrf,signedIn:Boolean(req.session.staff)});
  });
  app.post('/api/login',origins,rateLimit({windowMs:15*60000,limit:35,skipSuccessfulRequests:true,standardHeaders:'draft-8',legacyHeaders:false,
    handler:(_req,res)=>res.status(429).json({error:'Too many sign-in attempts. Try again in 15 minutes.'})}),async(req,res)=>{
    const {email,password}=req.body||{};
    if(typeof email!=='string'||email.length>254||typeof password!=='string'||Buffer.byteLength(password)>72) throw clientError(401,'Email or password is incorrect.');
    const staff=await one(pool,'SELECT id,password_hash,auth_version FROM cms_staff WHERE email=? AND active=TRUE',[email.trim()]);
    if(!(await bcrypt.compare(password,staff?.password_hash||dummyHash))||!staff) throw clientError(401,'Email or password is incorrect.');
    const old=req.sessionID;
    await sessionCall(req.session,'regenerate');
    await removePreview(old);
    Object.assign(req.session,{staff:staff.id,authVersion:staff.auth_version,csrf:randomBytes(32).toString('base64url')});
    await sessionCall(req.session,'save');
    res.json({csrf:req.session.csrf});
  });
  app.post('/api/logout',origins,async (req,res)=>{
    await removePreview(req.sessionID);
    await sessionCall(req.session,'destroy');
    res.clearCookie(production?'__Host-ceosuite_staff':'ceosuite_staff',{path:'/',secure:production,sameSite:'strict',httpOnly:true}).sendStatus(204);
  });
  app.get('/api/me',actor,(req,res)=>res.json({email:req.staff.email,brands:req.staff.brands}));
  const editor=express.Router({mergeParams:true});
  app.use('/api/brands/:brand',actor,scope,editor);
  editor.use((req,res,next)=>['GET','HEAD'].includes(req.method)?next():origins(req,res,next));
  editor.get('/editor',async (req,res)=>{
    const {brand}=req.params;
    const [draft,published]=await Promise.all([readDraft(pool,brand),readPublished(pool)]);
    const baseOffices=Object.fromEntries(Object.entries(repoOffices[brand]).map(([id,value])=>[id,{
      ...value.office,originalPhoto:Boolean(value.record.cover||value.record.heroImage),
    }]));
    const locales=Object.keys(regionalSettings[brand].locales);
    const markets=brand==='ceosuite'?regionBaseline():{};
    res.json({draft,published:published.brands[brand],pages:pageList(brand),locales,
      supportedLocales:regionalSettings[brand].regions.flatMap(region=>region.locales),
      offices:baseOffices,officeRoutes:Object.fromEntries(Object.keys(baseOffices).map(id=>[id,officeFile(brand,id)])),
      markets,media:mediaSlots[brand],contacts:contactBaseline(brand),status:await deploy.status()});
  });
  editor.get('/fields',(req,res)=>{
    const {brand}=req.params;
    const {page,locale}=req.query;
    if(!pageList(brand).includes(page)||typeof locale!=='string'||!/^[a-z]{2,3}(?:-[a-z]{2,4}){1,2}$/.test(locale)) throw clientError(404,'Unknown page or locale.');
    res.json(pageFields(brand,page,locale));
  });
  editor.put('/draft',async (req,res)=>{
    const {brand}=req.params;
    const {version,category,id,value}=req.body||{};
    if(typeof version!=='string'||!revisionPattern.test(version)||!categories.includes(category)||typeof id!=='string'||!safeKey.test(id)||
       id.split('/').some(part=>['__proto__','constructor','prototype','.','..'].includes(part))||
       !['object','string'].includes(typeof value) || (brand==='workwise' && category==='markets')) throw clientError(422,'Invalid draft record.');
    res.json(await saveDraft(pool,brand,req.staff.id,version,{category,id,value}));
  });
  editor.get('/revisions',async(req,res)=>res.json(await listRevisions(pool,req.params.brand)));
  editor.get('/status',async (_req,res)=>res.json(await deploy.status()));
  editor.post('/retry',async (req,res)=>{
    const row=await one(pool,'SELECT r.brand FROM cms_publication p JOIN cms_revisions r ON r.id=p.revision_id WHERE p.id=1');
    if(row?.brand!==req.params.brand) throw clientError(403,'The latest revision belongs to another brand.');
    await deploy.requestDeploy();
    res.json(await deploy.status());
  });
  editor.post('/publish',async(req,res)=>{
    const {brand}=req.params;
    const {version,restoreId}=req.body||{};
    if(typeof version!=='string'||!revisionPattern.test(version)||
      (restoreId!==undefined && (typeof restoreId!=='string'||!revisionPattern.test(restoreId)||restoreId==='0'))) throw clientError(422,'Invalid draft or revision.');
    const id=await createRevision(pool,brand,req.staff.id,version,restoreId,async snapshot=>{
      for (const key of keysOf(snapshot)) await imageBytes(await mediaFor(pool,key.split('/')[0],key));
    });
    await deploy.requestDeploy().catch(()=>console.error('[cms] Deployment request can be retried.'));
    res.status(201).json({revision:id,status:await deploy.status()});
  });
  editor.post('/media',rateLimit({windowMs:60000,limit:12,standardHeaders:'draft-8',legacyHeaders:false}),
    express.raw({type:'application/octet-stream',limit:maxImageBytes}),async (req,res)=>{
      const {brand}=req.params;
      const result=await validateImage(brand,req.body);
      try {await storage.put(result);} catch {throw clientError(503,'Photo storage is temporarily unavailable.');}
      await pool.execute('INSERT INTO cms_media (object_key,brand,content_type,byte_count,sha256,uploaded_by) VALUES (?,?,?,?,?,?)',
        [result.key,brand,result.type,result.bytes.length,result.sha,req.staff.id]);
      res.status(201).json({key:result.key});
    });
  editor.get('/media/:file',async(req,res)=>{
    const key=req.params.brand+'/'+req.params.file;
    if(!keyPattern.test(key)) throw clientError(404,'Photo not found.');
    const media=await mediaFor(pool,req.params.brand,key);
    res.type(media.content_type).send(await imageBytes(media));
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

  const previews=new Map(), previewing=new Set();
  async function removePreview(id) {
    const preview=previews.get(id);
    if(!preview) return;
    previews.delete(id);
    await fs.rm(preview.dir,{recursive:true,force:true});
  }
  const cleanup=setInterval(()=>{
    for(const [id,preview] of previews) if(preview.expires<Date.now()) removePreview(id).catch(()=>{});
  },60000);
  cleanup.unref();
  editor.post('/preview',async(req,res)=>{
    const {brand}=req.params;
    const id=req.sessionID;
    if(previewing.has(id)||previewing.size>=2) throw clientError(409,'A preview is being generated. Try again shortly.');
    if(previews.size>=4 && !previews.has(id)) throw clientError(503,'Preview capacity is busy. Try again in ten minutes.');
    const draft=await readDraft(pool,brand);
    const snapshot=await readPublished(pool);
    snapshot.brands[brand]=draft.content;
    const identity=draftIdentity(snapshot);
    const context=prepareSnapshot(snapshot);
    const locales=(context.settings||regionalSettings)[brand];
    const locale=Object.hasOwn(locales.locales,req.body?.locale||'')?req.body.locale:locales.defaultLocale;
    const page=typeof req.body?.page==='string'?req.body.page:'index.html';
    const file=Object.hasOwn(context.routes?.[brand]||routeCatalog[brand],page)?page:'index.html';
    const slug=routeSlug(brand,file,locale,context);
    const destination=prefix(brand,locale)+(slug?slug+'/':'');
    const current=previews.get(id);
    if(current?.identity===identity && current.expires>Date.now()) return res.json({url:destination});
    previewing.add(id);
    const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ceosuite-cms-preview-'));
    try {
      writeEnvFile(path.join(dir,'shared/js/env.generated.js'));
      await writeManaged(dir,snapshot,context,async key=>imageBytes(await mediaFor(pool,key.split('/')[0],key)),{onDemand:true});
      await removePreview(id);
      previews.set(id,{dir,identity,context,expires:Date.now()+10*60000});
      res.json({url:destination});
    } catch(error) {
      await fs.rm(dir,{recursive:true,force:true});
      throw error;
    } finally {previewing.delete(id);}
  });

  app.use('/api',(_req,res)=>res.status(404).json({error:'API endpoint not found.'}));
  app.use((req,res,next)=>{
    if(!['GET','HEAD'].includes(req.method)||req.path==='/cms-revision.json'||req.path.startsWith('/admin')) return next();
    if(!req.get('cookie')?.includes(production?'__Host-ceosuite_staff=':'ceosuite_staff=')) return next();
    sessions(req,res,async error=>{
      if(error) return next(error);
      const preview=previews.get(req.sessionID);
      if(!req.session.staff || !preview || preview.expires<Date.now()) return next();
      try {
        const active=await one(pool,'SELECT auth_version FROM cms_staff WHERE id=? AND active=TRUE',[req.session.staff]);
        if(active?.auth_version!==req.session.authVersion) return next();
        res.set({'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',
          'Content-Security-Policy':previewPolicy,'Referrer-Policy':'no-referrer'});
        express.static(preview.dir,{dotfiles:'deny',etag:false,maxAge:0,cacheControl:false})(req,res,error=>{
          if(error) return next(error);
          servePreviewSource(req,res,preview.context).then(sent=>{if(!sent) next();},next);
        });
      } catch(err) {next(err);}
    });
  });
  app.get('/',(_req,res)=>res.redirect('/admin'));
  app.use((_req,res)=>res.sendStatus(404));
  app.use((error,_req,res,_next)=>{
    const status=error instanceof ContentError?422:(error.status||500);
    if(status===500) console.error('[cms] Request failed:',error.code||error.name);
    const message=status===413?'Upload or draft is too large.':status>=500&&status!==503?'Request failed. Check the service logs.':error.message;
    res.status(status).json({error:message});
  });
  app.locals.close=async()=>{
    clearInterval(cleanup);
    clearInterval(store.cleanup);
    for(const id of previews.keys()) await removePreview(id);
  };
  return app;
}

async function servePreviewSource(req,res,context) {
  const localized=resolveLocaleRoute(req.url,context);
  if(localized) {
    res.type('html').send(renderLocalePage(localized,context));
    return true;
  }
  const pathname=decodeURIComponent(req.path).replaceAll('\\','/');
  if(!/^\/(?:ceosuite|workwise|shared)\//.test(pathname)||pathname.split('/').some(part=>part.startsWith('.')) ||
     /^\/workwise\/[a-z]{2,3}-[a-z-]+\//.test(pathname)) return false;
  const [,brand,...parts]=pathname.split('/');
  const file=parts.join('/');
  if (!file && brands.includes(brand)) {
    res.redirect(prefix(brand,(context.settings||regionalSettings)[brand].defaultLocale));
    return true;
  }
  if (context.routes?.[brand] && Object.hasOwn(routeCatalog[brand],file) && !Object.hasOwn(context.routes[brand],file)) return false;
  if (context.publicData?.[brand] && Object.hasOwn(context.routes[brand],file)) {
    res.type('html').send(await renderManagedSource(brand,file,context));
    return true;
  }
  const directory=await fs.realpath(path.join(root,brand));
  let actual;
  try {actual=await fs.realpath(path.join(directory,file));}
  catch(error) {if(['ENOENT','ENOTDIR'].includes(error.code)) return false;throw error;}
  const relative=path.relative(directory,actual);
  if (path.isAbsolute(relative)||relative.startsWith('..')||!(await fs.stat(actual)).isFile()) return false;
  res.sendFile(actual);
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
