import {createApp} from './app.mjs';
import {createPool,one} from './database.mjs';
import {createStorage} from './storage.mjs';

const pool=createPool();
try {
  if(!(await one(pool,'SELECT id FROM cms_publication WHERE id=1'))) throw new Error('Run the CMS migrations first.');
  const app=createApp({pool,storage:createStorage()});
  const port=Number(process.env.PORT||3080);
  const server=app.listen(port,process.env.RENDER?'0.0.0.0':'127.0.0.1',()=>console.log('CMS listening on port '+port));
  for (const signal of ['SIGTERM','SIGINT']) process.once(signal,()=>server.close(async()=>{
    await app.locals.close();
    await pool.end();
  }));
} catch(error) {
  await pool.end();
  console.error('[cms] Startup failed:',error.code||error.message);
  process.exitCode=1;
}
