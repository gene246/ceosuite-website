import fs from 'node:fs/promises';
import {createPrivateKey,sign} from 'node:crypto';
import {maxSnapshotBytes} from '../scripts/cms/snapshot.mjs';

const origin='https://api.github.com';
const reference=/^[a-zA-Z0-9][a-zA-Z0-9/_-]{0,150}$/;
export const oid=/^[a-f0-9]{40}$/;
const segments=value=>value.split('/').map(encodeURIComponent).join('/');
const unavailable=()=>Object.assign(new Error('GitHub is unavailable or the editor is missing repository access.'),{status:503});

async function bytesOf(response,limit) {
  if(!response.body || Number(response.headers.get('content-length'))>limit) {
    await response.body?.cancel();
    throw unavailable();
  }
  const chunks=[];
  let size=0;
  for await(const chunk of response.body) {
    size+=chunk.length;
    if(size>limit) throw unavailable();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks,size);
}

function encodeJson(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

export async function createGitHub(env=process.env,fetcher=fetch) {
  const {CMS_GITHUB_REPOSITORY:repo,CMS_GITHUB_APP_ID:appId,CMS_GITHUB_INSTALLATION_ID:installation,
    CMS_GITHUB_KEY_FILE:keyFile,CMS_GITHUB_BASE_BRANCH:base='main'}=env;
  if(!/^[\w-]+\/[\w.-]+$/.test(repo||'')||!/^\d+$/.test(appId||'')||!/^\d+$/.test(installation||'')||
     !reference.test(base)||base.endsWith('/')||base.includes('//')||base.startsWith('cms-review/')||!keyFile) {
    throw new Error('Set the GitHub repository, application, installation, key file and review base branch.');
  }
  const [owner,repository]=repo.split('/');
  let key;
  try {key=createPrivateKey(await fs.readFile(keyFile));}
  catch {throw new Error('Could not read the GitHub App private key file.');}
  if(key.asymmetricKeyType!=='rsa') throw new Error('The GitHub App requires an RSA private key.');
  const root='/repos/'+segments(repo);
  let token,expires=0,pending;

  async function call(url,auth,{method='GET',body,mediaType='application/vnd.github+json',limit=maxSnapshotBytes,allow=[]}={}) {
    try {
      const response=await fetcher(origin+url,{method,redirect:'error',signal:AbortSignal.timeout(20000),
        headers:{Authorization:'Bearer '+auth,Accept:mediaType,
          'X-GitHub-Api-Version':'2026-03-10','User-Agent':'ceosuite-content-editor',
          ...(body===undefined?{}:{'Content-Type':'application/json'})},
        body:body===undefined?undefined:JSON.stringify(body)});
      if(!response.ok) {
        await response.body?.cancel();
        if(allow.includes(response.status)) {
          const rateLimited=response.status===429||response.headers.has('retry-after')||response.headers.get('x-ratelimit-remaining')==='0';
          return {status:response.status,rateLimited};
        }
        throw unavailable();
      }
      const bytes=await bytesOf(response,limit);
      return {status:response.status,value:mediaType==='application/vnd.github.raw+json'?bytes:JSON.parse(bytes.toString('utf8'))};
    } catch {
      throw unavailable();
    }
  }

  async function getToken() {
    if(Date.now()<expires-60000) return token;
    if(!pending) pending=(async()=>{
      const seconds=Math.floor(Date.now()/1000);
      const jwt=encodeJson({alg:'RS256',typ:'JWT'})+'.'+encodeJson({iat:seconds-60,exp:seconds+540,iss:appId});
      const signed=jwt+'.'+sign('RSA-SHA256',Buffer.from(jwt),key).toString('base64url');
      const endpoint='/app/installations/'+installation+'/access_tokens';
      const permissions={contents:'write',pull_requests:'write'};
      let result=await call(endpoint,signed,{method:'POST',allow:[403,422],
        body:{repositories:[repository],permissions:{...permissions,actions:'read'}}});
      if(!result.value) {
        result=await call(endpoint,signed,{method:'POST',body:{repositories:[repository],permissions}});
      }
      const {value}=result;
      const expiration=Date.parse(value.expires_at);
      if(typeof value.token!=='string'||!value.token||!(expiration>Date.now())) throw unavailable();
      token=value.token;
      expires=expiration;
      return token;
    })().finally(()=>{pending=null;});
    return pending;
  }

  async function request(endpoint,options={}) {
    const result=await call(root+endpoint,await getToken(),{...options,allow:[401,...options.allow||[]]});
    if(result.status!==401) return result;
    expires=0;
    return call(root+endpoint,await getToken(),options);
  }
  const {value:repositoryInfo}=await request('');
  if(repositoryInfo.private!==true) throw new Error('The CMS requires a private GitHub repository to keep drafts private.');
  return {base,owner,repo,request};
}
