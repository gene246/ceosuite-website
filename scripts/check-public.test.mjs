import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {assetProblems} from './check-public.mjs';
test('checker detects missing shared imports, CSS fonts and root scripts',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'website-check-'));
  try{
    const fixtures={'index.html':'<script src="/missing.js"></script>','main.js':"import './missing-module.js';",'main.css':"@font-face{src:url('./missing.woff2')}"};
    for(const [name,body] of Object.entries(fixtures)){const file=path.join(root,name);fs.writeFileSync(file,body);assert.equal(assetProblems(file,root).length,1);}
    fs.writeFileSync(path.join(root,'missing.js'),'');assert.deepEqual(assetProblems(path.join(root,'index.html'),root),[]);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
