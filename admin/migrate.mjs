import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createPool,one} from './database.mjs';

const pool=createPool(process.env,{migrate:true});
try {
  const connection=await pool.getConnection();
  try {
    if (!(await one(connection,"SELECT GET_LOCK('ceosuite_cms_schema',15) AS acquired")).acquired) throw new Error('Migration lock unavailable.');
    await connection.query('CREATE TABLE IF NOT EXISTS cms_schema (name VARCHAR(160) PRIMARY KEY, sha256 CHAR(64) NOT NULL, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB');
    const files=(await fs.readdir(new URL('./migrations/',import.meta.url))).filter(file=>/^\d+_[\w-]+\.sql$/.test(file)).sort();
    for(const file of files) {
      const sql=await fs.readFile(new URL('./migrations/'+file,import.meta.url),'utf8');
      const sha=createHash('sha256').update(sql.replace(/\r\n/g,'\n')).digest('hex');
      const row=await one(connection,'SELECT sha256 FROM cms_schema WHERE name=?',[file]);
      if (row?.sha256===sha) continue;
      if (row) throw new Error('Previously applied migration has changed: '+file);
      await connection.query(sql);
      await connection.execute('INSERT INTO cms_schema (name,sha256) VALUES (?,?)',[file,sha]);
      console.log('Applied '+file);
    }
  } finally {
    await connection.query("SELECT RELEASE_LOCK('ceosuite_cms_schema')");
    connection.release();
  }
} finally {await pool.end();}
