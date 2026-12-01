import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {brands,emptySnapshot,keyPattern,keysOf,maxImageBytes,maxSnapshotBytes,withOptionalCategories} from '../scripts/cms/snapshot.mjs';
import {snapshotFor,photoType} from '../scripts/cms/content.mjs';
import {ContentError,validateSnapshot} from '../scripts/cms/validate.mjs';
import {rebindPageRecords} from '../scripts/cms/baseline.mjs';
import {applyRecords,historyPageSize,missingVersion} from './repository.mjs';
import {prepareSnapshot} from '../scripts/cms/managed.mjs';

const child=fileURLToPath(new URL('./build-release.mjs',import.meta.url));
const application=fileURLToPath(new URL('../',import.meta.url));
const releaseName=/^release-[a-f0-9-]{36}$/;
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,40);
const changed=(draft,published)=>digest(draft)!==digest(published);
const conflict=message=>Object.assign(new Error(message),{status:409});
const missing=()=>Object.assign(new Error('Photo not found.'),{status:404});
const sameVersion=(given,actual)=>{
  if(given!==actual) throw conflict('The draft or live site changed. Reload the editor and try again.');
};

export function diskPaths(directory) {
  if(!directory||!path.isAbsolute(directory)) throw new Error('Set CMS_DATA_DIR to an absolute path.');
  const root=path.resolve(directory);
  const relative=path.relative(application,root);
  if(root===path.parse(root).root||!relative||(!path.isAbsolute(relative)&&relative.split(path.sep)[0]!=='..')) {
    throw new Error('Set CMS_DATA_DIR to a dedicated directory outside the application checkout.');
  }
  return {root,releases:path.join(root,'releases'),live:path.join(root,'live'),uploads:path.join(root,'uploads')};
}

export async function readDiskPhoto(uploads,key) {
  if(!keyPattern.test(key)) throw missing();
  const file=path.join(uploads,key);
  const info=await fs.stat(file).catch(error=>{
    if(error.code==='ENOENT') throw missing();
    throw error;
  });
  if(!info.isFile()||info.size>maxImageBytes) throw new ContentError('Invalid photo file.');
  const bytes=await fs.readFile(file);
  return {bytes,type:photoType(key,bytes)};
}

async function readSnapshot(file,{optional=false,draft=false}={}) {
  let value;
  try {
    const stat=await fs.stat(file);
    if(!stat.isFile()||stat.size>maxSnapshotBytes) throw new ContentError('Content file is too large.');
    value=JSON.parse(await fs.readFile(file,'utf8'));
  } catch(error) {
    if(optional&&error.code==='ENOENT') return null;
    throw error;
  }
  validateSnapshot(value,{draft});
  for(const brand of brands) value.brands[brand]=withOptionalCategories(value.brands[brand]);
  return value;
}

async function writeDraft(file,snapshot) {
  const bytes=JSON.stringify(snapshot);
  if(Buffer.byteLength(bytes)>maxSnapshotBytes) throw new ContentError('Draft is too large.');
  await writePrivateFile(file,bytes);
}

async function writePrivateFile(file,bytes) {
  const tmp=file+'.'+randomUUID()+'.tmp';
  try {
    await fs.writeFile(tmp,bytes,{flag:'wx',mode:0o600});
    await fs.rename(tmp,file);
  } finally {
    await fs.rm(tmp,{force:true});
  }
}

async function buildRelease(directory,uploads) {
  await promisify(execFile)(process.execPath,[child,directory,uploads],{timeout:15*60000,windowsHide:true});
}

export async function createDiskRepository(directory,staged,{builder=buildRelease}={}) {
  const {root,releases,live,uploads}=diskPaths(directory);
  await fs.mkdir(root,{recursive:true,mode:0o750});
  diskPaths(await fs.realpath(root));
  await fs.mkdir(releases,{recursive:true,mode:0o750});
  await fs.mkdir(uploads,{recursive:true,mode:0o700});
  const draftFile=path.join(root,'draft.json');
  let pending=Promise.resolve(), activeJob;
  const publications=new Map();
  const publication=brand=>publications.get(brand)||null;
  const queue=operation=>{
    const task=pending.then(operation);
    pending=task.catch(()=>{});
    return task;
  };
  async function liveState() {
    const target=await (process.platform==='win32'?fs.readFile(live,'utf8'):fs.readlink(live)).catch(error=>{
      if(error.code==='ENOENT') return null;
      throw error;
    });
    if(!target) return {name:null,snapshot:emptySnapshot()};
    const resolved=path.resolve(root,target);
    const name=path.basename(path.dirname(resolved));
    if(!releaseName.test(name)||resolved!==path.join(releases,name,'site')) throw new Error('Invalid live release link.');
    return {name,snapshot:await readSnapshot(path.join(releases,name,'content.json'))};
  }

  async function readState(brand) {
    const {snapshot:current}=await liveState();
    const draftSnapshot=await readSnapshot(draftFile,{optional:true,draft:true})||current;
    const published=Object.fromEntries(brands.map(site=>[site,rebindPageRecords(site,current.brands[site])]));
    const draft=rebindPageRecords(brand,draftSnapshot.brands[brand]);
    return {draft,published,draftSnapshot,hiddenVersions:[],publishedFile:{hiddenVersions:[]},
      version:digest(published[brand])+':'+digest(draft)};
  }

  async function saveBatch(brand,version,records,_auditId,{publish=false,prepare=content=>content}={}) {
    return queue(async()=>{
      const state=await readState(brand);
      sameVersion(version,state.version);
      const content=prepare(applyRecords(state.draft,records));
      const snapshot=snapshotFor({...state.draftSnapshot.brands,[brand]:content});
      validateSnapshot(snapshot,{draft:true});
      if(publish) prepareSnapshot(snapshotFor({...state.published,[brand]:content}));
      const keys=new Set([...keysOf(snapshot).filter(key=>key.startsWith(brand+'/')),
        ...Object.values(content.media),...Object.values(content.offices).map(office=>office.photo).filter(Boolean)]);
      for(const key of keys) {
        const photo=staged.get(key);
        if(!photo) {await readDiskPhoto(uploads,key);continue;}
        await fs.mkdir(path.join(uploads,brand),{recursive:true,mode:0o700});
        // A failed save can leave an unreferenced upload, but never an incomplete draft.
        await writePrivateFile(path.join(uploads,key),photo.bytes);
      }
      await writeDraft(draftFile,snapshot);
      for(const key of keys) staged.delete(key);
      return {content,version:digest(state.published[brand])+':'+digest(content),hiddenVersions:[],changed:changed(content,state.published[brand])};
    });
  }

  function save(brand,version,record) {
    return saveBatch(brand,version,[record]);
  }

  async function activate(snapshot,previous,publication) {
    const name='release-'+(publication?.id||randomUUID());
    const directory=path.join(releases,name);
    const site=path.join(directory,'site');
    const temporary=path.join(root,'.live-'+name);
    let activated=false;
    await fs.mkdir(directory,{mode:0o750});
    try {
      const bytes=JSON.stringify(snapshot);
      if(Buffer.byteLength(bytes)>maxSnapshotBytes) throw new ContentError('Published content is too large.');
      await fs.writeFile(path.join(directory,'content.json'),bytes,{mode:0o600});
      await builder(directory,uploads);
      for(const file of ['index.html','robots.txt','cms-revision.json']) {
        if(!(await fs.stat(path.join(site,file))).isFile()) throw new Error('Incomplete release.');
      }
      await fs.writeFile(path.join(directory,'history.json'),JSON.stringify({
        previous,entry:publication?{...publication,date:new Date().toISOString()}:null
      }),{mode:0o600});
      // Windows supports atomic file replacement but cannot replace a directory junction.
      // The Linux VPS uses a symlink as Nginx's document root.
      if(process.platform==='win32') await fs.writeFile(temporary,path.relative(root,site),{mode:0o600});
      else await fs.symlink(path.relative(root,site),temporary,'dir');
      await fs.rename(temporary,live);
      activated=true;
    } finally {
      await fs.rm(temporary,{force:true});
      if(!activated) await fs.rm(directory,{recursive:true,force:true});
    }
    try {
      for(const entry of await fs.readdir(releases,{withFileTypes:true})) {
        if(entry.isDirectory()&&releaseName.test(entry.name)&&entry.name!==name&&entry.name!==previous) {
          await fs.rm(path.join(releases,entry.name,'site'),{recursive:true,force:true});
        }
      }
    } catch(error) {
      console.error('[cms] Release cleanup failed:',error.code||error.name);
    }
  }

  function publishMany(versions,auditId) {
    return queue(async()=>{
      if(activeJob) throw conflict('A publication is already running.');
      const sites=Object.keys(versions);
      const states=await Promise.all(sites.map(brand=>readState(brand)));
      states.forEach((state,index)=>sameVersion(versions[sites[index]],state.version));
      const {name,snapshot:liveSnapshot}=await liveState();
      const next=Object.fromEntries(sites.map((brand,index)=>[brand,states[index].draft]));
      if(!sites.some(brand=>changed(next[brand],liveSnapshot.brands[brand]))) throw conflict('Save a change before publishing.');
      const snapshot=snapshotFor({...liveSnapshot.brands,...next});
      validateSnapshot(snapshot);
      const id=randomUUID();
      const owner=sites.length===1?{brand:sites[0]}:{brands:sites};
      const startedAt=Date.now();
      const initial={id,...owner,state:'building',startedAt};
      for(const brand of sites) publications.set(brand,initial);
      const release={id,brands:sites,auditId,cms:true,title:'CMS publish: '+sites.join(' and ')+' changes'};
      function finish(state,message) {
        const result={...initial,state,finishedAt:Date.now(),message};
        for(const brand of sites) publications.set(brand,result);
      }
      activeJob=activate(snapshot,name,release).then(()=>finish('published'),error=>{
        console.error('[cms] Publish failed:',error.code||error.name);
        finish('failed','Build or activation failed. The existing site is still live. Check the CMS service logs.');
      }).finally(()=>{activeJob=null;});
      return initial;
    });
  }
  function publish(brand,version,auditId) {return publishMany({[brand]:version},auditId);}

  async function rebuildPublished() {
    const {name,snapshot}=await liveState();
    await activate(snapshotFor(snapshot.brands),name);
  }

  async function readMedia(brand,key,{allowStaged=false}={}) {
    if(!key.startsWith(brand+'/')) throw missing();
    return (allowStaged&&staged.get(key))||await readDiskPhoto(uploads,key);
  }

  async function deploymentPage(brand,page) {
    let {name}=await liveState();
    const entries=[];
    let seen=0;
    const visited=new Set();
    while(name&&releaseName.test(name)&&!visited.has(name)&&entries.length<=historyPageSize) {
      visited.add(name);
      const text=await fs.readFile(path.join(releases,name,'history.json'),'utf8').catch(error=>{
        if(error.code==='ENOENT') return null;
        throw error;
      });
      if(!text) break;
      const {previous,entry}=JSON.parse(text);
      if(entry?.brands.includes(brand)&&seen++>=(page-1)*historyPageSize) entries.push({entry,name,previous});
      name=previous;
    }
    return entries;
  }

  async function deployments(brand,{page=1}={}) {
    const rows=await deploymentPage(brand,page);
    return {entries:rows.slice(0,historyPageSize).map(({entry})=>entry),page,more:rows.length>historyPageSize};
  }

  async function deployment(brand,id,{page=1}={}, {detail=true}={}) {
    const selected=(await deploymentPage(brand,page)).slice(0,historyPageSize).find(({entry})=>entry.id===id);
    if(!selected) throw missingVersion();
    const {entry,name,previous}=selected;
    const content=(await readSnapshot(path.join(releases,name,'content.json'))).brands[brand];
    if(!detail) return {entry,content};
    const prior=previous&&releaseName.test(previous)?await readSnapshot(path.join(releases,previous,'content.json'),{optional:true}):null;
    return {entry,content,before:(prior||emptySnapshot()).brands[brand],files:[]};
  }

  async function revertDeployment(brand,id,query,version,auditId) {
    const {content}=await deployment(brand,id,query,{detail:false});
    return saveBatch(brand,version,[],auditId,{prepare:()=>content});
  }

  return {readState,save,saveBatch,readMedia,readDraftMedia:readMedia,publish,publishMany,rebuildPublished,
    deployments,deployment,revertDeployment,deploymentMedia:(brand,_id,key)=>readMedia(brand,key),
    publication,waitForPublish:()=>activeJob,
    status:(brand,state)=>({changed:changed(state.draft,state.published[brand]),review:null,publication:publication(brand)})};
}
