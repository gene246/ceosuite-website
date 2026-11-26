import fs from 'node:fs/promises';
import {brands} from '../scripts/cms/snapshot.mjs';

const bcryptHash=/^\$2[ab]\$12\$[./A-Za-z0-9]{53}$/;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const auditIdPattern=/^[a-z0-9][a-z0-9-]{0,39}$/;
const roles=['super','seo','viewer'];
export const staffEmail=value=>typeof value==='string'?value.trim().toLowerCase():'';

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
    const email=staffEmail(row?.email);
    const role=Object.hasOwn(row||{},'role')?row.role:'seo';
    if(!emailPattern.test(email)||email.length>254||accounts.has(email)||
        typeof row.passwordHash!=='string'||!bcryptHash.test(row.passwordHash)||
        typeof row.auditId!=='string'||!auditIdPattern.test(row.auditId)||auditIds.has(row.auditId)||
        !Array.isArray(row.brands)||!row.brands.length||row.brands.some(brand=>!brands.includes(brand))||
        !roles.includes(role)||Object.keys(row).some(key=>!['email','passwordHash','brands','auditId','role'].includes(key))) {
      throw new Error('Each staff account needs a unique email and audit ID, a bcrypt cost-12 password hash, a valid role and brand scopes.');
    }
    auditIds.add(row.auditId);
    accounts.set(email,{email,auditId:row.auditId,passwordHash:row.passwordHash,role,brands:[...new Set(row.brands)]});
  }
  return accounts;
}
