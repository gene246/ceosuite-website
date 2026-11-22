import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
const root=process.cwd(),out=path.join(root,'docs/scans/v1-patch/evidence');
const result={};
// Execute the real source in a minimal DOM-shaped harness, with no navigation/network.
result.formAlias=[];
for(const value of ['coworking','constructor','__proto__']){
 const interest={options:[{value:'Coworking Space'}],value:''};
 const context={WW:{esc:String,qs:name=>name==='space'?value:null},window:{WW_SPACES:{}},document:{querySelectorAll:()=>[],querySelector:()=>interest}};
 try{vm.runInNewContext(fs.readFileSync('workwise/js/pages/forms.js','utf8'),context);result.formAlias.push({input:value,error:null,selected:interest.value});}
 catch(error){result.formAlias.push({input:value,error:error.name+': '+error.message});}
}
const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'ceosuite-va-audit-'));
try{
 const brandRoot=path.join(fixture,'brand-check');
 for(const dir of ['scripts','shared','ceosuite','workwise'])fs.mkdirSync(path.join(brandRoot,dir),{recursive:true});
 for(const name of ['check.mjs','check-public.mjs'])fs.copyFileSync(path.join(root,'scripts',name),path.join(brandRoot,'scripts',name));
 fs.writeFileSync(path.join(brandRoot,'index.html'),'<p>Fixture</p>');
 fs.writeFileSync(path.join(brandRoot,'ceosuite','index.html'),'<script src="js/missing.js"></script><link rel="stylesheet" href="css/missing.css">');
 fs.mkdirSync(path.join(brandRoot,'ceosuite/js'));
 fs.writeFileSync(path.join(brandRoot,'ceosuite/js/main.js'),"import './missing-module.mjs';");
 const checked=spawnSync(process.execPath,[path.join(brandRoot,'scripts/check.mjs')],{cwd:brandRoot,encoding:'utf8'});
 result.brandCheckerMissingAssets={exitCode:checked.status,stdout:checked.stdout.trim(),missing:['js/missing.js','css/missing.css','js/missing-module.mjs']};
 const depRoot=path.join(fixture,'dependency-check');fs.mkdirSync(path.join(depRoot,'scripts'),{recursive:true});
 fs.copyFileSync(path.join(root,'scripts/check-dependencies.mjs'),path.join(depRoot,'scripts/check-dependencies.mjs'));
 const inventory=JSON.parse(fs.readFileSync('shared/js/vendor/asset-inventory.json','utf8'));
 const extras=['shared/js/vendor/swiper-version.json','shared/js/vendor/security-inventory.json','shared/js/vendor/asset-inventory.json'];
 for(const name of [...inventory.assets.map(a=>a.path),...extras]){const dest=path.join(depRoot,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,name),dest);}
 fs.writeFileSync(path.join(depRoot,'shared/js/vendor/unlisted-fixture.js'),'/* harmless unlisted fixture */\n');
 const verified=spawnSync(process.execPath,[path.join(depRoot,'scripts/check-dependencies.mjs')],{cwd:depRoot,encoding:'utf8'});
 result.dependencyUnlistedFile={exitCode:verified.status,stdout:verified.stdout.trim(),addedFile:'shared/js/vendor/unlisted-fixture.js',listed:inventory.assets.some(a=>a.path.endsWith('/unlisted-fixture.js'))};
}finally{fs.rmSync(fixture,{recursive:true,force:true});}
fs.writeFileSync(path.join(out,'local-validation.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
