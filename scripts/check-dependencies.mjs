import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
const root=process.argv.includes('--dist')?path.join(ROOT,'dist'):ROOT;
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const hash=value=>createHash('sha256').update(value).digest('hex');
const manifest=JSON.parse(read('shared/js/vendor/swiper-version.json'));
const inventory=JSON.parse(read('shared/js/vendor/security-inventory.json'));
const issues=[];
for(const entry of inventory){
  const text=read(entry.path);
  if(entry.version!==manifest.version||hash(text)!==entry.sha256)issues.push(`Vendor hash/version differs: ${entry.path}`);
  const payload=text.split('/* BEGIN PINNED SWIPER */\n')[1]?.split('/* END PINNED SWIPER */')[0];
  if(!payload||hash(payload)!==manifest.embeddedPayloadSHA256)issues.push(`Upstream payload differs: ${entry.path}`);
}
for(const entry of manifest.cssCompatibility){
  if(hash(read(entry.path).replace(/\/\*[\s\S]*?\*\//g,''))!==entry.declarationsSHA256)issues.push(`Theme CSS declarations differ: ${entry.path}`);
}
const assets=JSON.parse(read('shared/js/vendor/asset-inventory.json')).assets;
for(const entry of assets){
  if(!fs.existsSync(path.join(root,entry.path))){issues.push(`Inventoried vendor asset is missing: ${entry.path}`);continue;}
  if(hash(fs.readFileSync(path.join(root,entry.path)))!==entry.sha256)issues.push(`Vendored asset changed without inventory update: ${entry.path}`);
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&/\.(?:m?js|css)$/.test(e.name)?[path.join(dir,e.name)]:[]);}
const recordedPaths=new Set(assets.map(entry=>entry.path));
const actualPaths=new Set(['shared/site-assets','shared/js/vendor'].flatMap(folder=>walk(path.join(root,folder))).map(file=>path.relative(root,file).split(path.sep).join('/')));
for(const file of actualPaths)if(!recordedPaths.has(file))issues.push(`Unreviewed vendor asset: ${file}`);
for(const file of recordedPaths)if(!actualPaths.has(file))issues.push(`Inventoried vendor asset is missing: ${file}`);
for(const file of walk(path.join(root,'shared/site-assets'))){
  if(/Swiper\s+(?:[0-9]\.|1[01]\.|12\.(?:0\.|1\.[01]\b))/.test(fs.readFileSync(file,'utf8')))issues.push(`Affected Swiper signature: ${path.relative(root,file)}`);
}
if(process.argv.includes('--online')){
  const components=[['swiper',manifest.version],['@alpinejs/csp','3.17.5'],['jquery','3.7.1'],['jquery-migrate','3.4.1'],['jquery-ui','1.14.2'],['leaflet','1.9.4'],['intl-tel-input','25.3.0'],['vanilla-lazyload','17.8.3']];
  const reports=await Promise.all(components.map(async([name,version])=>{
    const response=await fetch('https://api.osv.dev/v1/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({package:{name,ecosystem:'npm'},version})});
    if(!response.ok)throw Error(`Advisory lookup failed: ${name} (${response.status})`);
    const data=await response.json();
    const advisories=(data.vulns||[]).map(v=>v.id);
    if(advisories.length)issues.push(`${name}@${version}: ${advisories.join(', ')}`);
    return {name,version,advisories};
  }));
  const folder=path.join(ROOT,'docs/reports/va-remediation');fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'dependency-advisories.json'),JSON.stringify({checkedAt:new Date().toISOString(),source:'https://api.osv.dev/v1/query',reports},null,2)+'\n');
  console.log(JSON.stringify(reports));
}
if(issues.length){issues.forEach(issue=>console.error(issue));process.exitCode=1;}
else console.log(`Dependency verification passed: Swiper ${manifest.version}, upstream integrity, CSS declarations and affected-version signatures (${root===ROOT?'source':'dist'}).`);
