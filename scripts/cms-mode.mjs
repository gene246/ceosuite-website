import fs from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {storageMode} from '../admin/mode.mjs';

const filename=fileURLToPath(new URL('../admin/.env',import.meta.url));
const [action,choice,...extra]=process.argv.slice(2);
try {
  if(extra.length||!(action==='view'&&!choice||action==='switch'&&['github','disk'].includes(choice))) {
    throw new Error('Run npm run mode:view or npm run mode:switch -- github|disk.');
  }
  let source=await fs.readFile(filename,'utf8').catch(error=>{
    if(error.code==='ENOENT') return '';
    throw error;
  });
  if(action==='switch') {
    const assignment=/^[ \t]*(?:export[ \t]+)?CMS_STORAGE_MODE[ \t]*=[ \t]*(?:"[^"\r\n]*"|'[^'\r\n]*'|[^#\r\n]*)([ \t]*#[^\r\n]*)?(?=\r?$)/gm;
    const matches=[...source.matchAll(assignment)];
    if(matches.length>1) throw new Error('Keep one CMS_STORAGE_MODE entry in admin/.env.');
    const newline=source.includes('\r\n')?'\r\n':'\n';
    const next='CMS_STORAGE_MODE='+choice;
    if(matches.length) source=source.replace(assignment,(_line,comment)=>next+(comment?' '+comment.trim():''));
    else {
      if(Object.hasOwn(parseEnv(source),'CMS_STORAGE_MODE')) throw new Error('Use a single-line CMS_STORAGE_MODE entry.');
      source+=(source&&!source.endsWith('\n')?newline:'')+next+newline;
    }
    if(parseEnv(source).CMS_STORAGE_MODE!==choice) throw new Error('Check the formatting of admin/.env.');
    const temporary=filename+'.'+randomUUID()+'.tmp';
    try {
      await fs.writeFile(temporary,source,{mode:0o600,flag:'wx'});
      await fs.rename(temporary,filename);
    } finally {
      await fs.rm(temporary,{force:true});
    }
    console.log('Saved '+choice+' to admin/.env. Restart the CMS to apply it.');
  }
  const fileMode=parseEnv(source).CMS_STORAGE_MODE;
  const override=Object.hasOwn(process.env,'CMS_STORAGE_MODE');
  const effective=storageMode(override?process.env:{CMS_STORAGE_MODE:fileMode});
  console.log('CMS mode: '+effective+' ('+(override?'process environment':fileMode!==undefined?'admin/.env':'default')+')');
  console.log('CMS settings: '+filename);
  if(override&&fileMode!==undefined&&fileMode!==effective) console.log('admin/.env selects '+(['github','disk'].includes(fileMode)?fileMode:'an invalid mode')+'. The environment takes precedence.');
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
