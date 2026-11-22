// Exact local identities for every vendored executable/style asset; no guessed package versions.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&/\.(?:m?js|css)$/.test(e.name)?[path.join(dir,e.name)]:[]);}
const assets=['shared/site-assets','shared/js/vendor'].flatMap(dir=>walk(path.join(ROOT,dir))).map(file=>{
  const bytes=fs.readFileSync(file),text=bytes.toString('utf8');
  const sha256=createHash('sha256').update(bytes).digest('hex');
  const evidence=[...text.matchAll(/(?:Swiper|jQuery(?: UI(?: Widget| Position| Datepicker)?)?|Leaflet|International Telephone Input|vanilla-lazyload)\s+v?[\d][\w.+-]*/g)].map(match=>match[0]);
  return {path:path.relative(ROOT,file).split(path.sep).join('/'),sha256,bytes:bytes.length,versionEvidence:[...new Set(evidence)],identity:evidence.length?'version evidence plus exact local hash':'recovered/adapted source snapshot; exact identity is sha256:'+sha256};
});
fs.writeFileSync(path.join(ROOT,'shared/js/vendor/asset-inventory.json'),JSON.stringify({format:1,description:'Local vendored asset inventory. Empty version evidence is an explicit unknown upstream package release, not an invented version.',assets},null,2)+'\n');
console.log(`Inventoried ${assets.length} vendored JS/CSS files with SHA-256 identities.`);
