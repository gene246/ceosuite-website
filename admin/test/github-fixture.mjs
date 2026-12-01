import assert from 'node:assert/strict';
import {createPublicKey,verify} from 'node:crypto';

const json=(value,status=200)=>Response.json(value,{status});
const absent=(status=404)=>new Response(null,{status});

export function githubFixture(privateKey,{actions=true}={}) {
  const refs=new Map(), trees=new Map(), commits=new Map(), blobs=new Map(), pulls=new Map();
  const writes=[];
  const workflows=new Map();
  let next=0, tokenCount=0, rejectPublication=false;
  const id=()=> (++next).toString(16).padStart(40,'0');
  const tree=(files=new Map())=>{const sha=id();trees.set(sha,files);return sha;};
  const commit=(files,parents=[],message='fixture base')=>{
    const sha=id();
    const committer={date:new Date(message.startsWith('CMS publish: ')?Date.now():Date.UTC(2026,10,26,0,next)).toISOString()};
    commits.set(sha,{sha,tree:{sha:tree(files)},message,committer,parents:parents.map(sha=>({sha}))});
    return sha;
  };
  const files=ref=>trees.get(commits.get(ref)?.tree.sha);
  const base=()=>refs.get('main');
  refs.set('main',commit(new Map()));

  function includes(head,ancestor) {
    return head===ancestor || commits.get(head).parents.some(parent=>includes(parent.sha,ancestor));
  }

  const fetcher=async (url,{method,headers,body,redirect})=>{
    const address=new URL(url);
    assert.equal(address.origin,'https://api.github.com');
    assert.equal(redirect,'error');
    const input=body?JSON.parse(body):{};
    if(address.pathname==='/app/installations/2/access_tokens') {
      const [header,payload,signature]=headers.Authorization.slice(7).split('.');
      assert.equal(JSON.parse(Buffer.from(header,'base64url')).alg,'RS256');
      assert.equal(JSON.parse(Buffer.from(payload,'base64url')).iss,'1');
      assert(verify('RSA-SHA256',Buffer.from(header+'.'+payload),createPublicKey(privateKey),Buffer.from(signature,'base64url')));
      assert.deepEqual(input,{repositories:['site'],permissions:{contents:'write',pull_requests:'write',
        ...(input.permissions.actions?{actions:'read'}:{})}});
      if(!actions&&input.permissions.actions) return absent(422);
      tokenCount++;
      return json({token:'fixture-installation-token',expires_at:new Date(Date.now()+3600000).toISOString()},201);
    }
    assert.equal(headers.Authorization,'Bearer fixture-installation-token');
    assert(address.pathname.startsWith('/repos/example/site'));
    const endpoint=decodeURIComponent(address.pathname.slice('/repos/example/site'.length));
    if(method!=='GET') writes.push({method,endpoint,input});
    if(endpoint==='') return json({private:true});
    if(endpoint==='/actions/workflows/validate.yml/runs') {
      assert.equal(address.searchParams.get('branch'),'main');
      assert.equal(address.searchParams.get('event'),'push');
      if(!actions) return absent(403);
      const sha=address.searchParams.get('head_sha');
      const {phase}=workflows.get(sha)||{};
      const id=Number.parseInt(sha,16);
      const run=phase==='testing'||phase==='queued'?{id,status:phase==='testing'?'in_progress':'queued'}:
        {id,status:'completed',conclusion:phase==='failed'?'failure':'success'};
      return json({workflow_runs:commits.has(sha)&&phase!=='waiting'?[run]:[]});
    }
    if(/^\/actions\/runs\/\d+\/jobs$/.test(endpoint)) {
      assert.equal(address.searchParams.get('filter'),'latest');
      const id=Number(endpoint.split('/')[3]);
      const progress=workflows.get(id.toString(16).padStart(40,'0'))?.progress;
      if(!progress) return json({total_count:0,jobs:[]});
      const steps=Array.from({length:progress.total},(_,index)=>({
        name:'Internal step '+index,status:index<progress.completed?'completed':'in_progress',
      }));
      steps.push({name:'Review branch check',status:'completed',conclusion:'skipped'});
      return json({total_count:1,jobs:[{name:'Internal job',steps}]});
    }
    if(endpoint.startsWith('/compare/')) {
      const [previous,live]=endpoint.slice('/compare/'.length).split('...');
      if(!commits.has(previous)||!commits.has(live)) return absent();
      return json({status:includes(live,previous)?'ahead':'behind'});
    }
    if(endpoint.startsWith('/git/ref/heads/')) {
      const sha=refs.get(endpoint.slice('/git/ref/heads/'.length));
      return sha?json({object:{sha}}):absent();
    }
    if(endpoint.startsWith('/git/commits/') && method==='GET') return json(commits.get(endpoint.split('/').at(-1)));
    if(endpoint==='/commits' && method==='GET') {
      const file=address.searchParams.get('path');
      const limit=Number(address.searchParams.get('per_page'));
      const page=Number(address.searchParams.get('page')||1);
      const entries=[];
      for(let sha=address.searchParams.get('sha'); sha&&entries.length<limit*page;) {
        const current=commits.get(sha);
        const parent=current.parents[0]?.sha;
        if(!file||files(sha)?.get(file)!==files(parent)?.get(file)) entries.push({sha,commit:current});
        sha=parent;
      }
      return json(entries.slice((page-1)*limit));
    }
    if(endpoint.startsWith('/commits/') && method==='GET') {
      const sha=endpoint.split('/').at(-1);
      const current=commits.get(sha);
      if(!current) return absent();
      const before=files(current.parents[0]?.sha)||new Map(), after=files(sha);
      const changes=[...new Set([...before.keys(),...after.keys()])].filter(file=>before.get(file)!==after.get(file));
      return json({files:changes.map(filename=>({filename,
        status:!before.has(filename)?'added':!after.has(filename)?'removed':'modified'}))});
    }
    if(endpoint.startsWith('/contents/')) {
      const sha=files(address.searchParams.get('ref'))?.get(endpoint.slice('/contents/'.length));
      if(!sha) return absent();
      return headers.Accept==='application/vnd.github.raw+json'?new Response(blobs.get(sha)):json({sha,type:'file'});
    }
    if(endpoint==='/git/blobs' && method==='POST') {
      const sha=id();
      blobs.set(sha,Buffer.from(input.content,'base64'));
      return json({sha},201);
    }
    if(endpoint==='/git/trees' && method==='POST') {
      const updated=new Map(trees.get(input.base_tree));
      for(const entry of input.tree) {
        let sha=entry.sha;
        if(entry.content!==undefined){sha=id();blobs.set(sha,Buffer.from(entry.content));}
        assert(blobs.has(sha));
        updated.set(entry.path,sha);
      }
      return json({sha:tree(updated)},201);
    }
    if(endpoint==='/git/commits' && method==='POST') {
      return json({sha:commit(trees.get(input.tree),input.parents,input.message)},201);
    }
    if(endpoint==='/git/refs' && method==='POST') {
      const branch=input.ref.slice('refs/heads/'.length);
      if(refs.has(branch)) return absent(422);
      refs.set(branch,input.sha);
      return json({object:{sha:input.sha}},201);
    }
    if(endpoint.startsWith('/git/refs/heads/') && method==='PATCH') {
      assert.equal(input.force,false);
      const branch=endpoint.slice('/git/refs/heads/'.length);
      if(branch==='main'&&rejectPublication) return absent(422);
      const head=refs.get(branch);
      if(!head) return absent();
      if(!includes(input.sha,head)) return absent(422);
      refs.set(branch,input.sha);
      return json({object:{sha:input.sha}});
    }
    if(endpoint==='/pulls' && method==='GET') {
      const pull=pulls.get(address.searchParams.get('head').slice('example:'.length));
      return json(pull?[pull]:[]);
    }
    if(endpoint==='/pulls' && method==='POST') {
      assert.equal(input.base,'main');
      if(pulls.has(input.head)) return absent(422);
      const pull={number:pulls.size+1,head:input.head};
      pulls.set(input.head,pull);
      return json(pull,201);
    }
    throw new Error('Unexpected fake GitHub endpoint: '+method+' '+endpoint);
  };

  function merge(brand,{deleteBranch=false}={}) {
    const branch='cms-review/'+brand;
    assert(pulls.has(branch));
    const head=refs.get(branch);
    const latest=new Map(files(base()));
    for(const [file,blob] of files(head)) {
      if(file==='content/'+brand+'.json'||file.startsWith('content/photos/'+brand+'/')) latest.set(file,blob);
    }
    refs.set('main',commit(latest,[base()],'squash merge'));
    pulls.delete(branch);
    if(deleteBranch) refs.delete(branch);
  }

  function read(file,ref=base()) {
    return blobs.get(files(ref)?.get(file));
  }
  return {fetcher,setWorkflow:(sha,phase,progress)=>workflows.set(sha,{phase,progress}),rejectPublication:value=>{rejectPublication=value;},writes,merge,read,base,get tokens(){return tokenCount;}};
}
