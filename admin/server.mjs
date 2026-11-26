import {createApp} from './app.mjs';
import {createGitHub} from './github.mjs';
import {readStaff} from './staff-file.mjs';

try {
  const accounts=await readStaff(process.env.CMS_STAFF_FILE||(process.env.RENDER?'/etc/secrets/cms-staff.json':undefined));
  const github=await createGitHub();
  const app=createApp({accounts,github});
  const port=Number(process.env.PORT||3080);
  const production=process.env.NODE_ENV==='production'||Boolean(process.env.RENDER);
  const host=process.env.CMS_HOST||(production?'0.0.0.0':'127.0.0.1');
  const server=app.listen(port,host,()=>console.log('CMS listening on port '+port));
  for (const signal of ['SIGTERM','SIGINT']) process.once(signal,()=>server.close(async()=>{
    await app.locals.close();
  }));
} catch(error) {
  console.error('[cms] Startup failed:',error.code||error.message);
  process.exitCode=1;
}
