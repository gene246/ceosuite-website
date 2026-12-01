import {brands,keysOf,maxImageBytes,maxSnapshotBytes} from '../scripts/cms/snapshot.mjs';
import {contentFile,decodeBrandFile,photoFile,photoType,snapshotFor} from '../scripts/cms/content.mjs';
import {ContentError,validateSnapshot} from '../scripts/cms/validate.mjs';
import {draftIdentity,prepareSnapshot} from '../scripts/cms/managed.mjs';
import {rebindPageRecords} from '../scripts/cms/baseline.mjs';
import {oid} from './github.mjs';

const reviewRef=brand=>'cms-review/'+brand;
const equal=(left,right)=>JSON.stringify(left)===JSON.stringify(right);
const conflict=message=>Object.assign(new Error(message),{status:409});
const missing=()=>Object.assign(new Error('Photo not found.'),{status:404});
const stale=()=>conflict('The draft or base branch changed. Reload the editor and review the latest values.');
const segments=value=>value.split('/').map(encodeURIComponent).join('/');
const checkedOid=value=>{
  if(!oid.test(value||'')) throw new Error('GitHub returned an invalid object ID.');
  return value;
};
const ownedCommit='CMS draft: ';
const retiredTestVersions=new Set([
  'a6721c3b75a70d9d6251bb73a8b3e6b35fc2f0c7',
  'f758fa37a4ef97d45c9ebc16a06b3a5ddec4d6a5',
  '9dcfabc360ef4f662a13cc5562186b1f6d3bf5e0',
  '7830fedb25fd830668e410391f2b76f163575fac',
]);
const omitRetiredListing=(brand,content)=>{
  const fixture=brand==='ceosuite'&&content.offices.aaa;
  if(fixture?.name!=='bob'||fixture.city!=='aaa'||fixture.info!=='bobb') return content;
  const offices={...content.offices};
  delete offices.aaa;
  return {...content,offices};
};
export const historyPageSize=25;
export const versionPattern=/^[a-f0-9]{40}(?::[a-f0-9]{40})?$/;

export function applyRecords(draft,records) {
  const next=structuredClone(draft);
  for(const {category,id,value} of records) {
    if(value===null) delete next[category][id];
    else next[category][id]=value;
  }
  return next;
}

const conditionsChanged=state=>!equal(state.draft,state.publishedFile.content)||!equal(state.hiddenVersions,state.publishedFile.hiddenVersions);

export function createRepository({base,owner,repo,request},staged) {
  const repoUrl='https://github.com/'+segments(repo);
  const historyUrl=(brand,ref)=>repoUrl+'/commits/'+ref+'/'+contentFile(brand);
  const refEndpoint=branch=>'/git/refs/heads/'+segments(branch);
  const raw=(file,ref,max)=>request('/contents/'+segments(file)+'?ref='+ref,{
    mediaType:'application/vnd.github.raw+json',limit:max,allow:[404],
  }).then(r=>r.value);
  const readBrand=(brand,ref)=>raw(contentFile(brand),ref,maxSnapshotBytes).then(decodeBrandFile);
  async function historyContent(brand,ref) {
    const {content}=ref?await readBrand(brand,ref):decodeBrandFile();
    return omitRetiredListing(brand,content);
  }
  const commitCache=new Map();
  async function commit(ref) {
    if(commitCache.has(ref)) return commitCache.get(ref);
    const {value}=await request('/git/commits/'+ref);
    if(commitCache.size>=128) commitCache.delete(commitCache.keys().next().value);
    commitCache.set(ref,value);
    return value;
  }
  const getRef=async (branch,optional=false)=>{
    const result=await request('/git/ref/heads/'+segments(branch),{allow:optional?[404]:[]});
    return result.status===404?null:checkedOid(result.value.object?.sha);
  };

  async function readState(brand) {
    const [baseCommit,head]=await Promise.all([getRef(base),getRef(reviewRef(brand),true)]);
    const sources=await Promise.all(brands.map(site=>readBrand(site,baseCommit)));
    const published=Object.fromEntries(brands.map((site,i)=>[site,rebindPageRecords(site,sources[i].content)]));
    const raw=sources[brands.indexOf(brand)];
    const publishedFile={...raw,content:published[brand]};
    const {content:draft,hiddenVersions}=head?await readBrand(brand,head):raw;
    const version=head?baseCommit+':'+head:baseCommit;
    return {baseCommit,head,published,publishedFile,publishedRevision:draftIdentity(raw.content),
      draft:omitRetiredListing(brand,rebindPageRecords(brand,draft)),hiddenVersions,version};
  }

  async function checkBase(brand,state) {
    if(!state.head || state.head===state.baseCommit) return;
    const previous=await commit(state.head);
    if(!previous.message?.startsWith(ownedCommit))
      throw conflict('This review branch was edited outside the CMS. Resolve it in GitHub before saving.');
    if(!conditionsChanged(state)) return;
    const priorBase=checkedOid(previous.parents?.[0]?.sha);
    if(priorBase!==state.baseCommit) {
      const prior=await readBrand(brand,priorBase);
      if(!equal(state.publishedFile,{...prior,content:rebindPageRecords(brand,prior.content)}))
        throw conflict('Published content for this brand changed while this draft was open. Resolve the review branch in GitHub.');
    }
  }

  async function image(key,ref) {
    const bytes=await raw(photoFile(key),ref,maxImageBytes);
    if(!bytes) return null;
    return {bytes,type:photoType(key,bytes)};
  }

  async function readDraftMedia(brand,key,state) {
    if(!key.startsWith(brand+'/')) throw missing();
    const media=await image(key,state.head||state.baseCommit)
      || (state.head && await image(key,state.baseCommit));
    if(!media) throw missing();
    return media;
  }

  async function newPhotoEntries(brand,state,snapshot,source) {
    const entries=[];
    for(const key of keysOf(snapshot).filter(key=>key.startsWith(brand+'/'))) {
      const file=photoFile(key);
      const lookup=ref=>request('/contents/'+segments(file)+'?ref='+ref,{
        mediaType:'application/vnd.github.object+json',allow:[404],
      });
      if((await lookup(state.baseCommit)).status!==404) continue;
      const saved=source?await lookup(source):state.head&&await lookup(state.head);
      const photo=staged.get(key);
      if((!saved||saved.status===404)&&!photo) throw new ContentError('Choose an uploaded photo for this brand.');
      const sha=saved?.value?.sha || (await request('/git/blobs',{method:'POST',
        body:{content:photo.bytes.toString('base64'),encoding:'base64'}})).value.sha;
      entries.push({path:file,mode:'100644',type:'blob',sha:checkedOid(sha)});
    }
    return entries;
  }

  async function saveBatch(brand,version,records,auditId,{publish=false,prepare=content=>content}={}) {
    const state=await readState(brand);
    if(state.version!==version) throw stale();
    await checkBase(brand,state);
    const next=prepare(applyRecords(state.draft,records));
    if(publish) prepareSnapshot(snapshotFor({...state.published,[brand]:next}));
    const label=records.length===1?records[0].category+' '+records[0].id:records.length+' edits';
    return writeDraft(brand,state,next,state.hiddenVersions,label,auditId);
  }

  function save(brand,version,record) {
    return saveBatch(brand,version,[record],record.auditId);
  }

  function draftResult(state) {
    return {content:state.draft,version:state.version,hiddenVersions:state.hiddenVersions,changed:conditionsChanged(state)};
  }

  async function contentEntries(brand,state,next,hiddenVersions,snapshot,source) {
    const file=hiddenVersions.length?{...next,hiddenVersions}:next;
    const content=JSON.stringify(file,null,2)+'\n';
    if(Buffer.byteLength(content)>maxSnapshotBytes) throw new ContentError('Content file is too large.');
    return [{path:contentFile(brand),mode:'100644',type:'blob',content},
      ...await newPhotoEntries(brand,state,snapshot,source)];
  }

  async function createTree(baseCommit,tree) {
    const {value}=await request('/git/trees',{method:'POST',
      body:{base_tree:checkedOid((await commit(baseCommit)).tree?.sha),tree}});
    return value;
  }

  async function verifyPublishedMedia(snapshot,states,baseCommit) {
    for(const key of keysOf(snapshot)) {
      const brand=key.split('/')[0];
      await readDraftMedia(brand,key,states.get(brand)||{baseCommit});
    }
  }

  async function publishMany(versions,auditId) {
    const states=new Map(await Promise.all(Object.keys(versions).map(async brand=>[brand,await readState(brand)])));
    const first=states.values().next().value;
    for(const [brand,state] of states) {
      if(state.version!==versions[brand]||state.baseCommit!==first.baseCommit) throw stale();
      await checkBase(brand,state);
    }
    const next=Object.fromEntries([...states].map(([brand,state])=>[brand,state.draft]));
    const snapshot=snapshotFor({...first.published,...next});
    prepareSnapshot(snapshot);
    await verifyPublishedMedia(snapshot,states,first.baseCommit);
    const entries=await Promise.all([...states].map(([brand,state])=>
      contentEntries(brand,state,state.draft,state.hiddenVersions,snapshot,state.head)));
    const tree=await createTree(first.baseCommit,entries.flat());
    const {value}=await request('/git/commits',{method:'POST',body:{
      message:'CMS publish: '+[...states.keys()].join(' and ')+' changes\n\nCMS-Editor: '+auditId,
      tree:checkedOid(tree.sha),parents:[first.baseCommit]}});
    const sha=checkedOid(value.sha);
    for(const [brand,state] of states) if(await getRef(reviewRef(brand),true)!==state.head) throw stale();
    const result=await request(refEndpoint(base),{method:'PATCH',body:{sha,force:false},allow:[403,409,422]});
    if(result.status>=400) {
      if(await getRef(base)!==first.baseCommit) throw stale();
      throw conflict('GitHub blocked publication to '+base+'. Your drafts are saved. Ask the repository administrator to check the branch rules and CMS app access.');
    }
    const checksUrl=repoUrl+'/commit/'+sha+'/checks';
    return {commit:sha,checksUrl,drafts:Object.fromEntries([...states].map(([brand,state])=>[brand,{
      ...draftResult(state),version:state.head?sha+':'+state.head:sha,changed:false,checksUrl
    }]))};
  }

  async function publish(brand,version,auditId) {
    return (await publishMany({[brand]:version},auditId)).drafts[brand];
  }

  async function writeDraft(brand,state,next,hiddenVersions,message,auditId,source) {
    const snapshot=snapshotFor({...state.published,[brand]:next});
    validateSnapshot(snapshot,{draft:true});
    if(equal(next,state.draft)&&equal(hiddenVersions,state.hiddenVersions)) return draftResult(state);
    const tree=await contentEntries(brand,state,next,hiddenVersions,snapshot,source);
    const createdTree=await createTree(state.baseCommit,tree);
    const parents=[state.baseCommit];
    if(state.head && state.head!==state.baseCommit) parents.push(state.head);
    const {value:created}=await request('/git/commits',{method:'POST',body:{
      message:ownedCommit+brand+' '+message+'\n\nCMS-Editor: '+auditId,tree:checkedOid(createdTree.sha),parents}});
    const sha=checkedOid(created.sha);
    const branch=reviewRef(brand);
    const result=state.head
      ? await request(refEndpoint(branch),{method:'PATCH',body:{sha,force:false},allow:[404,409,422]})
      : await request('/git/refs',{method:'POST',body:{ref:'refs/heads/'+branch,sha},allow:[409,422]});
    if(result.status>=400) throw stale();
    for(const entry of tree.slice(1)) staged.delete(entry.path.slice('content/photos/'.length));
    return draftResult({...state,draft:next,hiddenVersions,version:state.baseCommit+':'+sha});
  }

  function versionEntry(brand,sha,details) {
    const message=details.message||'';
    const prefix=ownedCommit+brand+' ';
    const title=message.split('\n')[0].slice(0,300);
    return {id:checkedOid(sha),title:title.startsWith(prefix)?title.slice(prefix.length):title,
      auditId:message.match(/^CMS-Editor: ([a-z0-9][a-z0-9-]{0,39})$/m)?.[1]||null,
      date:details.committer?.date||details.author?.date||null,url:repoUrl+'/commit/'+sha,
      visibilityChange:title.startsWith(prefix+'history visibility ')};
  }

  async function listVersions(brand,ref) {
    const params=new URLSearchParams({path:contentFile(brand),sha:ref,per_page:'25'});
    const {value}=await request('/commits?'+params);
    return value.filter(({sha})=>!retiredTestVersions.has(sha)).map(({sha,commit:details})=>versionEntry(brand,sha,details));
  }

  const latestPublications=new Map();
  async function latestPublication(brand) {
    const ref=await getRef(base);
    const cached=latestPublications.get(brand);
    if(cached?.ref===ref) return cached.result;
    const result=(async()=>{
      const entry=(await listVersions(brand,ref)).find(isCmsPublication);
      if(!entry) return null;
      const startedAt=Date.parse(entry.date);
      if(!Number.isFinite(startedAt)) return null;
      const {content}=await readBrand(brand,entry.id);
      return {id:entry.id,startedAt,revision:draftIdentity(content)};
    })();
    latestPublications.set(brand,{ref,result});
    try {return await result;}
    catch(error) {
      if(latestPublications.get(brand)?.result===result) latestPublications.delete(brand);
      throw error;
    }
  }

  async function includesPublication(expected,live) {
    if(expected===live) return true;
    if(!oid.test(live||'')) return false;
    try {
      const {value}=await request('/compare/'+expected+'...'+live+'?per_page=1',{allow:[404]});
      return value?.status==='ahead';
    } catch {return false;}
  }

  async function draftVersions(brand,head,baseCommit) {
    const entries=[];
    // Every CMS commit has its base as the first parent and its previous draft as the optional second parent.
    for(let ref=head,visited=0; ref&&ref!==baseCommit&&visited<50&&entries.length<25; visited++) {
      const details=await commit(ref);
      if(!details.message?.startsWith(ownedCommit+brand+' ')) break;
      const entry=versionEntry(brand,ref,details);
      if(!entry.visibilityChange&&!retiredTestVersions.has(ref)) entries.push(entry);
      ref=details.parents?.[1]?.sha;
      if(ref) checkedOid(ref);
    }
    return entries;
  }

  async function versions(brand,state) {
    const [published,draft]=await Promise.all([listVersions(brand,state.baseCommit),draftVersions(brand,state.head,state.baseCommit)]);
    if(!published.length) {
      const details=await commit(state.baseCommit);
      published.push({id:state.baseCommit,title:'Original website content',date:details.committer?.date||details.author?.date||null,
        url:repoUrl+'/commit/'+state.baseCommit});
    }
    const publishedIds=new Set(published.map(item=>item.id));
    const entries=[...draft.filter(item=>!publishedIds.has(item.id)).map(item=>({...item,source:'draft'})),
      ...published.map(item=>({...item,source:'published'}))].filter(item=>!item.visibilityChange);
    const current=new Set([entries.find(item=>item.source==='draft')?.id,entries.find(item=>item.source==='published')?.id]);
    return entries.map(({visibilityChange,...item})=>({...item,current:current.has(item.id),hidden:state.hiddenVersions.includes(item.id)}));
  }

  async function history(brand,id,all=true) {
    const state=await readState(brand);
    const entries=(await versions(brand,state)).filter(item=>all||item.source==='draft'||isCmsPublication(item));
    if(!id) return {entries,version:state.version,publishedUrl:all?historyUrl(brand,state.baseCommit):null,
      draftUrl:all&&state.head?historyUrl(brand,state.head):null};
    const entry=entries.find(item=>item.id===id);
    if(!entry) throw conflict('This version is no longer available. Reload the history.');
    return {entry,content:await historyContent(brand,id),current:state.draft,version:state.version};
  }

  async function versionMedia(brand,id,key,all) {
    const {content}=await history(brand,id,all);
    if(!key.startsWith(brand+'/')||(!Object.values(content.media).includes(key)&&!keysOf(snapshotFor({[brand]:content})).includes(key))) throw missing();
    const file=await image(key,id);
    if(!file) throw missing();
    return file;
  }

  async function changeVersion(brand,version,id,action,auditId,all=true) {
    const state=await readState(brand);
    if(state.version!==version) throw stale();
    await checkBase(brand,state);
    const entry=(await versions(brand,state)).find(item=>item.id===id&&(all||item.source==='draft'||isCmsPublication(item)));
    if(!entry) throw conflict('This version is no longer available. Reload the history.');
    if(action==='restore') {
      if(entry.hidden) throw conflict('Show this version in history before restoring it.');
      return writeDraft(brand,state,await historyContent(brand,id),state.hiddenVersions,'restore '+id.slice(0,12),auditId,id);
    }
    if(action==='hide'&&entry.current) throw conflict('The current draft and published versions must remain visible.');
    const hidden=new Set(state.hiddenVersions);
    if(action==='hide') hidden.add(id);
    else hidden.delete(id);
    if(hidden.size>500) throw conflict('The history removal limit has been reached.');
    return writeDraft(brand,state,state.draft,[...hidden],'history visibility '+action+' '+id.slice(0,12),auditId);
  }

  async function deployments(brand,{page=1,all=false}={}) {
    const ref=await getRef(base);
    const params=new URLSearchParams({sha:ref,per_page:String(historyPageSize),page:String(page)});
    if(!all) params.set('path',contentFile(brand));
    const {value}=await request('/commits?'+params);
    const entries=value.filter(({sha})=>!retiredTestVersions.has(sha)).flatMap(({sha,commit:details})=>{
      const {url,...item}=versionEntry(brand,sha,details);
      const cms=isCmsPublication(item);
      return cms||all?[{...item,cms,...(all?{url}:{})}]:[];
    });
    return {entries,page,more:value.length===historyPageSize};
  }

  async function deployment(brand,id,query,{detail=true}={}) {
    const entry=(await deployments(brand,query)).entries.find(item=>item.id===id);
    if(!entry) throw missingVersion();
    const content=await historyContent(brand,id);
    if(!detail) return {entry,content};
    const details=await commit(id);
    const parent=details.parents?.length?checkedOid(details.parents[0].sha):null;
    const before=await historyContent(brand,parent);
    let files=[];
    if(!entry.cms) {
      const {value}=await request('/commits/'+id+'?per_page=100');
      files=(value.files||[]).map(({filename,status})=>({filename,status}));
    }
    return {entry,before,content,files};
  }

  async function revertDeployment(brand,id,query,version,auditId) {
    const state=await readState(brand);
    if(state.version!==version) throw stale();
    await checkBase(brand,state);
    const {content}=await deployment(brand,id,query,{detail:false});
    return writeDraft(brand,state,content,state.hiddenVersions,'restore '+id.slice(0,12),auditId,id);
  }

  async function deploymentMedia(brand,id,key) {
    return readDraftMedia(brand,key,{baseCommit:id});
  }

  async function openReview(brand) {
    const params=new URLSearchParams({state:'open',head:owner+':'+reviewRef(brand),base,per_page:'1'});
    const {value}=await request('/pulls?'+params);
    return value[0]||null;
  }

  function reviewInfo(pull) {
    if(!Number.isSafeInteger(pull.number)||pull.number<1) throw new Error('GitHub returned an invalid pull request.');
    return {number:pull.number,url:repoUrl+'/pull/'+pull.number};
  }

  async function submit(brand,version) {
    const state=await readState(brand);
    if(state.version!==version) throw stale();
    if(!state.head||!conditionsChanged(state)) throw conflict('Save a change before requesting review.');
    await checkBase(brand,state);
    const snapshot=snapshotFor({...state.published,[brand]:state.draft});
    prepareSnapshot(snapshot);
    await verifyPublishedMedia(snapshot,new Map([[brand,state]]),state.baseCommit);
    if(await getRef(reviewRef(brand),true)!==state.head || await getRef(base)!==state.baseCommit) throw stale();
    const current=await openReview(brand);
    if(current) return reviewInfo(current);
    const {status,value}=await request('/pulls',{method:'POST',allow:[422],body:{
      head:reviewRef(brand),base,title:'Review '+(brand==='ceosuite'?'CEO SUITE':'Work Wise')+' website content',
      body:'Review the content and photos in this branch. The website publishes through Render after an approved merge.',
    }});
    if(status!==422) return reviewInfo(value);
    const concurrent=await openReview(brand);
    if(concurrent) return reviewInfo(concurrent);
    throw conflict('GitHub could not open the review. Check the branch in GitHub and try again.');
  }

  async function workflowProgress(sha,{includeSteps=true}={}) {
    const query=new URLSearchParams({head_sha:sha,branch:base,event:'push',per_page:'1'});
    const {status,value,rateLimited}=await request('/actions/workflows/validate.yml/runs?'+query,{allow:[403,404,429]});
    if(status!==200) return {state:'unavailable',reason:rateLimited?'temporary':status===403?'access':'workflow'};
    const run=value.workflow_runs?.[0];
    if(!run) return {state:'waiting'};
    if(run.status==='completed') {
      if(run.conclusion==='success') return {state:'passed'};
      if(['neutral','skipped'].includes(run.conclusion)) return {state:'finished'};
      return {state:'failed',cancelled:run.conclusion==='cancelled'};
    }
    if(run.status!=='in_progress') return {state:'queued'};
    if(!includeSteps||!Number.isSafeInteger(run.id)) return {state:'testing'};
    const jobs=await request('/actions/runs/'+run.id+'/jobs?filter=latest&per_page=100',{allow:[403,404,429]}).catch(()=>null);
    if(!Array.isArray(jobs?.value?.jobs)||jobs.value.total_count>jobs.value.jobs.length) return {state:'testing'};
    const steps=jobs.value.jobs.flatMap(job=>job.steps||[]).filter(step=>step.conclusion!=='skipped');
    if(!steps.length) return {state:'testing'};
    return {state:'testing',completed:steps.filter(step=>step.status==='completed').length,total:steps.length};
  }

  async function workflowStatus(sha) {
    const {state}=await workflowProgress(sha,{includeSteps:false});
    if(['waiting','queued'].includes(state)) return 'testing';
    return state==='finished'?'passed':state;
  }

  async function status(brand,state) {
    const pull=state.head&&conditionsChanged(state)?await openReview(brand):null;
    return {review:pull?reviewInfo(pull):null,changed:conditionsChanged(state),
      historyUrl:historyUrl(brand,state.baseCommit),checksUrl:repoUrl+'/commit/'+state.baseCommit+'/checks'};
  }

  async function readMedia(brand,key,{allowStaged=false}={}) {
    if(!key.startsWith(brand+'/')) throw missing();
    return (allowStaged&&staged.get(key)) || await readDraftMedia(brand,key,await readState(brand));
  }

  return {readState,save,saveBatch,publish,publishMany,submit,status,workflowStatus,workflowProgress,latestPublication,includesPublication,readMedia,readDraftMedia,history,changeVersion,versionMedia,
    deployments,deployment,revertDeployment,deploymentMedia};
}

export const missingVersion=()=>Object.assign(new Error('This version is unavailable. Return to Deployment History and open it again.'),{status:404});
const isCmsPublication=item=>item.title.startsWith('CMS publish: ')&&Boolean(item.auditId);
