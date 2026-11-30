import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {brands} from '../scripts/cms/snapshot.mjs';

const bcryptHash=/^\$2[ab]\$12\$[./A-Za-z0-9]{53}$/;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern=/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const auditIdPattern=/^[a-z0-9][a-z0-9-]{0,39}$/;
export const canWriteStaff=role=>['super','seo','owner'].includes(role);
export const staffKey=value=>typeof value==='string'&&value.length<=40&&usernamePattern.test(value.trim())?value.trim().toLowerCase():'';

export async function readStaff(file) {
  if(!file) throw new Error('Set CMS_STAFF_FILE to the private staff JSON file.');
  let data;
  try {
    const stat=await fs.stat(file);
    if(!stat.isFile()||stat.size>65536) throw new Error();
    data=JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,''));
  } catch {
    throw new Error('Could not read the private staff JSON file.');
  }
  if(!Array.isArray(data)||!data.length||data.length>100) throw new Error('The staff file must list between 1 and 100 accounts.');
  const accounts=new Map();
  const auditIds=new Set();
  for(const row of data) {
    const legacy=!Object.hasOwn(row||{},'username');
    const email=legacy&&typeof row?.email==='string'?row.email.trim().toLowerCase():'';
    const username=legacy?row?.auditId:row.username;
    const key=staffKey(username);
    const role=legacy&&!Object.hasOwn(row||{},'role')?'seo':row?.role;
    if(!key||username!==username.trim()||accounts.has(key)||
        (legacy&&(!emailPattern.test(email)||email.length>254))||
        typeof row.passwordHash!=='string'||!bcryptHash.test(row.passwordHash)||
        typeof row.auditId!=='string'||!auditIdPattern.test(row.auditId)||auditIds.has(row.auditId)||
        !Array.isArray(row.brands)||!row.brands.length||row.brands.some(brand=>!brands.includes(brand))||
        (role!=='viewer'&&!canWriteStaff(role))||
        Object.keys(row).some(field=>![legacy?'email':'username','passwordHash','brands','auditId','role'].includes(field))) {
      throw new Error('Each staff account needs a unique username and audit ID, a bcrypt cost-12 password hash, a valid role and brand scopes.');
    }
    auditIds.add(row.auditId);
    accounts.set(key,{username,auditId:row.auditId,passwordHash:row.passwordHash,role,brands:[...new Set(row.brands)]});
  }
  return accounts;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const accounts=await readStaff(process.argv[2]);
    console.log(`Staff file is valid. Accounts: ${accounts.size}.`);
  } catch(error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
