import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['site-assets','vendor','node_modules','local-media'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&/\.(?:m?js)$/.test(e.name)?[path.join(dir,e.name)]:[]);}
const files=['scripts','admin','shared/js','ceosuite/js','workwise/js'].flatMap(dir=>walk(path.join(root,dir)));
let failures=0;
async function worker(){while(files.length){const file=files.pop();await new Promise(resolve=>{const child=spawn(process.execPath,['--check',file],{stdio:['ignore','ignore','pipe']});let output='';child.stderr.on('data',data=>output+=data);child.on('close',code=>{if(code){failures++;console.error(output);}resolve();});});}}
await Promise.all(Array.from({length:4},worker));
if(failures)process.exitCode=1;else console.log('JavaScript syntax checks passed (tooling, shared modules, brand scripts and extracted inline scripts).');
