import {createApp} from './app.mjs';
import {createGitHub} from './github.mjs';
import {readStaff} from './staff-file.mjs';
import {storageMode} from './mode.mjs';
import {createDiskRepository} from './disk-repository.mjs';
import {stagePhotos} from './storage.mjs';
import {connectStaffSessions} from './session-store.mjs';

let sessionStore;
try {
  const mode=storageMode();
  if(process.argv.includes('--build-live')) {
    if(mode!=='disk') throw new Error('Set disk mode before building the VPS live site.');
    const disk=await createDiskRepository(process.env.CMS_DATA_DIR);
    await disk.rebuildPublished();
    console.log('Published site built and activated.');
  } else {
    const accounts=await readStaff(process.env.CMS_STAFF_FILE||(process.env.RENDER?'/etc/secrets/cms-staff.json':undefined));
    const photos=stagePhotos();
    const disk=mode==='disk'?await createDiskRepository(process.env.CMS_DATA_DIR,photos):null;
    const github=disk?undefined:await createGitHub();
    if(process.env.CMS_SESSION_REDIS_URL)
      sessionStore=await connectStaffSessions(process.env.CMS_SESSION_REDIS_URL,process.env.CMS_SESSION_SECRET);
    const app=createApp({accounts,github,photos,disk,sessionStore});
    const port=Number(process.env.PORT||3080);
    const production=process.env.NODE_ENV==='production'||Boolean(process.env.RENDER);
    const host=process.env.CMS_HOST||(production?'0.0.0.0':'127.0.0.1');
    const server=app.listen(port,host,()=>console.log('CMS '+mode+' mode listening on port '+port));
    for (const signal of ['SIGTERM','SIGINT']) process.once(signal,()=>server.close(async()=>{
      await app.locals.close();
    }));
  }
} catch(error) {
  sessionStore?.close();
  console.error('[cms] Startup failed:',error.code||error.message);
  process.exitCode=1;
}
