import bcrypt from 'bcrypt';
import {brands} from '../scripts/cms/snapshot.mjs';
import {createPool, one, transaction} from './database.mjs';

const [action,email,...scopes]=process.argv.slice(2);
if (!['grant','disable'].includes(action) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email||'') || email.length>254 ||
    (action==='grant' && (!scopes.length || scopes.some(brand=>!brands.includes(brand))))) {
  throw new Error('Usage: npm run staff -- grant EMAIL ceosuite [workwise] or npm run staff -- disable EMAIL');
}
const password=process.env.CMS_STAFF_PASSWORD||'';
if (action==='grant' && (password.length<14 || Buffer.byteLength(password)>72)) {
  throw new Error('Supply CMS_STAFF_PASSWORD with 14 or more characters, up to 72 UTF-8 bytes.');
}
const pool=createPool(process.env,{migrate:true});
try {
  await transaction(pool,async db=>{
    if (action==='disable') {
      await db.execute('UPDATE cms_staff SET active=FALSE, auth_version=auth_version+1 WHERE email=?',[email]);
      return;
    }
    const hash=await bcrypt.hash(password,12);
    await db.execute('INSERT INTO cms_staff (email,password_hash) VALUES (?,?) ON DUPLICATE KEY UPDATE password_hash=?,active=TRUE,auth_version=auth_version+1',[email,hash,hash]);
    const {id}=await one(db,'SELECT id FROM cms_staff WHERE email=?',[email]);
    await db.execute('DELETE FROM cms_staff_brands WHERE staff_id=?',[id]);
    for (const brand of new Set(scopes)) await db.execute('INSERT INTO cms_staff_brands (staff_id,brand) VALUES (?,?)',[id,brand]);
  });
  console.log(action==='grant'?'Staff access saved.':'Staff access disabled.');
} finally {await pool.end();}
