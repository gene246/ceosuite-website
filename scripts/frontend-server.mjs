import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {securityHeaders} from './security-policy.mjs';
import {localEndpoint} from './cms/snapshot.mjs';

const cmsPath=/^\/(?:admin|api|cms-preview)(?:\/|$)/;
const mime={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.json':'application/json','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon',
  '.mp4':'video/mp4','.webm':'video/webm','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.pdf':'application/pdf',
};

function proxy(req,res,backend,url) {
  const headers={};
  for(const header of ['accept','content-type','content-length','cookie','origin','x-cms-csrf']) {
    if(req.headers[header]!==undefined) headers[header]=req.headers[header];
  }
  const target=new URL(backend);
  target.pathname=url.pathname;
  target.search=url.search;
  const upstream=(backend.protocol==='https:'?https:http).request(target,{method:req.method,headers,timeout:120000},response=>{
    const out={...response.headers,'cache-control':'private, no-store'};
    for(const name of ['connection','keep-alive','transfer-encoding','upgrade','trailer']) delete out[name];
    res.writeHead(response.statusCode,out);
    response.on('error',()=>res.destroy()).pipe(res);
  });
  upstream.on('timeout',()=>upstream.destroy());
  upstream.on('error',()=>{
    if(res.headersSent) res.destroy();
    else res.writeHead(502,{'Cache-Control':'no-store'}).end('CMS unavailable.');
  });
  res.on('close',()=>upstream.destroy());
  req.on('aborted',()=>upstream.destroy());
  req.pipe(upstream);
}

async function serveStatic(req,res,root,pathname,search,production) {
  if(req.method!=='GET'&&req.method!=='HEAD') return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  const redirects={'/ceosuite/':'/en-sg/','/workwise/':'/workwise/en-hk/'};
  if(Object.hasOwn(redirects,pathname)) return res.writeHead(302,{Location:redirects[pathname]+search}).end();
  let file=path.join(root,pathname);
  let info=await stat(file);
  if(info.isDirectory()) {
    if(!pathname.endsWith('/')) return res.writeHead(308,{Location:encodeURI(pathname) +'/'+search}).end();
    file=path.join(file,'index.html');
    info=await stat(file);
  }
  const relative=path.relative(root,await realpath(file));
  if(!info.isFile()||path.isAbsolute(relative)||relative.startsWith('..')) return res.writeHead(404).end();
  const header={...securityHeaders,'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream',
    'Cache-Control':'public, max-age=0, must-revalidate','Accept-Ranges':'bytes','Content-Length':info.size};
  if(production) header['Strict-Transport-Security']='max-age=31536000';
  let range;
  if(req.headers.range) {
    const part=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if(part) {
      const start=Number(part[1]), end=part[2]?Math.min(Number(part[2]),info.size-1):info.size-1;
      if(start>end) return res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end();
      range={start,end};
      header['Content-Range']='bytes '+start+'-'+end+'/'+info.size;
      header['Content-Length']=end-start+1;
    }
  }
  res.writeHead(range?206:200,header);
  if(req.method==='HEAD') return res.end();
  fs.createReadStream(file,range).on('error',()=>res.destroy()).pipe(res);
}

export function createFrontend({directory,backendUrl,production=false}) {
  const backend=localEndpoint(backendUrl,'CMS_BACKEND_URL',production);
  if(backend.pathname!=='/'||backend.search) throw new Error('CMS_BACKEND_URL must be an origin.');
  return http.createServer(async(req,res)=>{
    try {
      if(!req.url?.startsWith('/')||req.url.startsWith('//')) return res.writeHead(400).end();
      const url=new URL(req.url,'http://localhost');
      const pathname=decodeURIComponent(url.pathname);
      if(/[\x00-\x1f\\]/.test(pathname)||pathname.startsWith('//')||pathname.split('/').some(part=>part.startsWith('.')||part.includes(':'))) {
        return res.writeHead(404).end();
      }
      if(cmsPath.test(pathname)) return proxy(req,res,backend,url);
      if(pathname==='/healthz') return res.writeHead(200,{'Content-Type':'text/plain'}).end('ok');
      await serveStatic(req,res,await realpath(directory),pathname,url.search,production);
    } catch(error) {
      if(res.headersSent) res.destroy();
      else if(['ENOENT','ENOTDIR'].includes(error.code)) res.writeHead(404).end('Not found.');
      else if(error instanceof URIError) res.writeHead(400).end('Invalid URL.');
      else res.writeHead(500).end('Frontend unavailable.');
    }
  });
}

const source=fileURLToPath(import.meta.url);
if(process.argv[1]&&path.resolve(process.argv[1])===source) {
  const directory=process.env.FRONTEND_ROOT||fileURLToPath(new URL('../dist',import.meta.url));
  const backendUrl=process.env.CMS_BACKEND_URL;
  if(!backendUrl) throw new Error('Set CMS_BACKEND_URL to the CMS service origin.');
  await stat(path.join(directory,'index.html'));
  const production=process.env.NODE_ENV==='production'||Boolean(process.env.RENDER);
  createFrontend({directory,backendUrl,production})
    .listen(Number(process.env.PORT||8080),production?'0.0.0.0':'127.0.0.1');
}
