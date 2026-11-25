import {localEndpoint,revisionPattern} from '../scripts/cms/snapshot.mjs';
import {one} from './database.mjs';

export function deployCoordinator(pool,env=process.env) {
  const site=env.CMS_PREVIEW_SITE_URL ? localEndpoint(env.CMS_PREVIEW_SITE_URL,'CMS_PREVIEW_SITE_URL',Boolean(env.RENDER)) : null;
  const hook=env.CMS_PREVIEW_DEPLOY_HOOK ? localEndpoint(env.CMS_PREVIEW_DEPLOY_HOOK,'CMS_PREVIEW_DEPLOY_HOOK',Boolean(env.RENDER)) : null;
  if(hook && (hook.protocol==='https:' && (hook.hostname!=='api.render.com'||!/^\/deploy\/srv-[a-z0-9]+$/.test(hook.pathname)||!hook.searchParams.get('key')))) {
    throw new Error('CMS_PREVIEW_DEPLOY_HOOK must be the Render preview Static Site hook.');
  }
  if(hook && !site) throw new Error('Set CMS_PREVIEW_SITE_URL when configuring a deploy hook.');

  async function requestDeploy() {
    const db=await pool.getConnection();
    try {
      const lock=await one(db,"SELECT GET_LOCK('ceosuite_cms_deploy',15) AS acquired");
      if(!lock.acquired) return;
      const row=await one(db,'SELECT d.revision_id,d.state, TIMESTAMPDIFF(SECOND,d.updated_at,CURRENT_TIMESTAMP) AS age FROM cms_publication p JOIN cms_deploys d ON d.revision_id=p.revision_id WHERE p.id=1');
      if(!row || (row.state==='requesting' && row.age<60)) return;
      await db.execute("UPDATE cms_deploys SET state='requesting',attempts=attempts+1 WHERE revision_id=?",[row.revision_id]);
      let state='failed';
      if(hook) {
        try {
          const response=await fetch(hook,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000)});
          if(response.ok) state='waiting';
        } catch { /* Retry is available for the saved revision. */ }
      }
      await db.execute('UPDATE cms_deploys SET state=? WHERE revision_id=?',[state,row.revision_id]);
    } finally {
      await db.query("SELECT RELEASE_LOCK('ceosuite_cms_deploy')");
      db.release();
    }
  }

  async function status() {
    let confirmed=null;
    if(site) {
      try {
        const url=new URL('/cms-revision.json',site);
        url.searchParams.set('check',Date.now());
        const response=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)});
        const body=response.ok?await response.json():null;
        if(body?.schema===1 && typeof body.revision==='string' && revisionPattern.test(body.revision) && body.revision!=='0' &&
            typeof body.release==='string' &&
            await one(pool,'SELECT 1 FROM cms_revisions WHERE id=? AND release_id=?',[body.revision,body.release])) {
          confirmed=body.revision;
          await pool.execute('UPDATE cms_publication SET observed_revision_id=? WHERE id=1',[confirmed]);
        }
      } catch { /* An unavailable marker cannot confirm a deployment. */ }
    }
    const row=await one(pool,'SELECT p.revision_id AS revision,p.observed_revision_id AS lastConfirmed,d.state,d.attempts,d.updated_at AS requestedAt,r.brand FROM cms_publication p LEFT JOIN cms_deploys d ON d.revision_id=p.revision_id LEFT JOIN cms_revisions r ON r.id=p.revision_id WHERE p.id=1');
    if (!row.revision) return {revision:null,message:'Repository baseline'};
    if (confirmed===String(row.revision)) return {...row,state:'live',message:'Live on preview'};
    if (row.state==='failed') return {...row,message:'Saved, deploy request failed. Retry when the preview hook is available.'};
    return {...row,message:'Saved, waiting for website'};
  }

  return {requestDeploy,status};
}
