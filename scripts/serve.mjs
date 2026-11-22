/**
 * scripts/serve.mjs  -  tiny zero-dependency dev server
 * ---------------------------------------------------------------------------
 *   npm run dev            → http://localhost:8080
 *   PORT=3000 npm run dev  → custom port
 *
 * Serves source assets and renders clean locale routes from the route catalog.
 * /shared/js/env.generated.js is rebuilt from `.env` on every request, so
 * you can edit `.env`, refresh the browser, and see the new WhatsApp / email
 * values instantly (no restart needed).
 * ---------------------------------------------------------------------------
 */
import http from 'node:http';
import {securityHeaders} from './security-policy.mjs';
import {isPublicPath,isPublicRealPath} from './preview-policy.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildEnvScript, writeEnvFile } from './env.mjs';
import { resolveLocaleRoute, renderLocalePage, regionalSettings, prefix } from './locale-routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 8080;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};

writeEnvFile(); // make sure the generated file exists on first start

http.createServer((req, res) => {
  for(const [name,value] of Object.entries(securityHeaders))res.setHeader(name,value);
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch { res.writeHead(400); return res.end('Invalid URL'); }
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end('Static preview: submissions are unavailable'); }
  // Normalize before policy checks: Windows accepts backslashes and ignores case.
  urlPath=urlPath.replace(/\\/g,'/');
  if(!isPublicPath(urlPath,Object.keys(regionalSettings.ceosuite.locales))) {
    res.writeHead(403); return res.end('Forbidden');
  }

  if(urlPath === '/ceosuite/' || urlPath === '/workwise/'){
    const site=urlPath === '/ceosuite/'?'ceosuite':'workwise';
    const destination=prefix(site,regionalSettings[site].defaultLocale);
    res.writeHead(302,{'Location':destination+new URL(req.url,'http://local').search});
    return res.end();
  }

  // Always-fresh env file (see header comment)
  if (urlPath === '/shared/js/env.generated.js') {
    res.writeHead(200, { 'Content-Type': MIME['.js'], 'Cache-Control': 'no-store' });
    return res.end(buildEnvScript());
  }

  const localized = resolveLocaleRoute(req.url);
  if (localized) {
    let source;
    try{source=renderLocalePage(localized);}catch(error){
      console.error(error.message);
      res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});
      return res.end('Official content needs regeneration after a template change.');
    }
    res.writeHead(200, {'Content-Type':MIME['.html'],'Cache-Control':'no-store'});
    return res.end(req.method === 'HEAD' ? '' : source);
  }

  let file = path.join(ROOT, urlPath);
  if (path.relative(ROOT, file).startsWith('..') || path.isAbsolute(path.relative(ROOT, file))) { res.writeHead(403); return res.end('Forbidden'); } // block ../ traversal
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    return res.end('<h1>404 - not found</h1>');
  }
  const realFile=fs.realpathSync(file),realRoot=fs.realpathSync(ROOT);
  if(!isPublicRealPath(realRoot,realFile,Object.keys(regionalSettings.ceosuite.locales))){res.writeHead(403);return res.end('Forbidden');}
  const headers = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' };
  if (urlPath.startsWith('/mirror/')) headers['Content-Security-Policy'] = "form-action 'none'; connect-src 'self'";
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`\n  Dev server running:\n   - References   http://localhost:${PORT}/mirror/\n   - Home         http://localhost:${PORT}/\n   - CEO SUITE    http://localhost:${PORT}/ceosuite/\n   - Work Wise    http://localhost:${PORT}/workwise/\n`);
});
