import assert from 'node:assert/strict';
import {createPublicKey,verify} from 'node:crypto';

const json=(value,status=200)=>Response.json(value,{status});
const absent=(status=404)=>new Response(null,{status});

export function githubFixture(privateKey) {
  const refs=new Map(), trees=new Map(), commits=new Map(), blobs=new Map(), pulls=new Map();
  const writes=[];
  let next=0, tokenCount=0;
  const id=()=> (++next).toString(16).padStart(40,'0');
  const tree=(files=new Map())=>{const sha=id();trees.set(sha,files);return sha;};
  const commit=(files,parents=[],message='fixture base')=>{
    const sha=id();
    const committer={date:new Date(Date.UTC(2026,10,26,0,next)).toISOString()};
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
      assert.deepEqual(input,{repositories:['site'],permissions:{contents:'write',pull_requests:'write'}});
      tokenCount++;
      return json({token:'fixture-installation-token',expires_at:new Date(Date.now()+3600000).toISOString()},201);
    }
    assert.equal(headers.Authorization,'Bearer fixture-installation-token');
    assert(address.pathname.startsWith('/repos/example/site'));
    const endpoint=decodeURIComponent(address.pathname.slice('/repos/example/site'.length));
    if(method!=='GET') writes.push({method,endpoint,input});
    if(endpoint==='') return json({private:true});
    if(endpoint.startsWith('/git/ref/heads/')) {
      const sha=refs.get(endpoint.slice('/git/ref/heads/'.length));
      return sha?json({object:{sha}}):absent();
    }
    if(endpoint.startsWith('/git/commits/') && method==='GET') return json(commits.get(endpoint.split('/').at(-1)));
    if(endpoint==='/commits' && method==='GET') {
      const file=address.searchParams.get('path');
      const limit=Number(address.searchParams.get('per_page'));
      const entries=[];
      for(let sha=address.searchParams.get('sha'); sha&&entries.length<limit;) {
        const current=commits.get(sha);
        const parent=current.parents[0]?.sha;
        if(files(sha)?.get(file)!==files(parent)?.get(file)) entries.push({sha,commit:current});
        sha=parent;
      }
      return json(entries);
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
  return {fetcher,writes,merge,read,base,get tokens(){return tokenCount;}};
}
