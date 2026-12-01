const refreshMs=5000;
const testMessages={
  waiting:'Waiting for automated tests to start.',
  queued:'Automated tests are queued.',
  testing:'Running automated tests.',
  passed:'Automated tests passed. Waiting for the website to update.',
  finished:'Automated testing ended without a pass result. Waiting for the website to update.',
};
const unavailableMessages={
  access:'The CMS cannot read test progress. Ask a CMS administrator to check its testing access.',
  workflow:'The CMS could not find the automated tests. Ask a CMS administrator to check the testing setup.',
  temporary:'Test progress is temporarily unavailable. The CMS will keep checking.',
};

export function githubDeploymentStatus(repository,origin,fetcher) {
  const markerUrl=new URL('/cms-revision.json',origin);
  const cache=new Map();
  const completed=new Map();

  async function readMarker() {
    try {
      const response=await fetcher(markerUrl,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
      if(!response.ok) {
        await response.body?.cancel();
        return null;
      }
      const marker=await response.json();
      return {marker,reportedAt:marker?.builtAt??Date.parse(response.headers.get('last-modified'))};
    } catch {
      return null;
    }
  }

  async function status(brand) {
    const release=await repository.latestPublication(brand);
    if(!release) return null;
    const {id,startedAt,revision}=release;
    const entry={id,startedAt};
    const previous=completed.get(brand);
    if(previous?.id===id&&previous.state==='published') return previous;

    const live=await readMarker();
    if(live?.marker?.brands?.[brand]===revision&&await repository.includesPublication(id,live.marker.commit)) {
      const date=live.reportedAt;
      const finishedAt=Number.isFinite(date)&&date>=startedAt&&date<=Date.now()?date:Date.now();
      const result={...entry,state:'published',finishedAt};
      completed.set(brand,result);
      return result;
    }
    const tests=await repository.workflowProgress(id).catch(()=>({state:'unavailable',reason:'temporary'}));
    if(tests.state==='failed') {
      const result={...entry,state:'failed',finishedAt:previous?.id===id?previous.finishedAt:Date.now(),
        message:tests.cancelled?'Automated testing was cancelled. Ask a CMS administrator to check this release.':
          'Automated testing failed. Ask a CMS administrator to check this release.'};
      completed.set(brand,result);
      return result;
    }
    completed.delete(brand);
    const state=['passed','finished'].includes(tests.state)?'deploying':'testing';
    let message=tests.state==='unavailable'?unavailableMessages[tests.reason]:testMessages[tests.state];
    if(state==='deploying'&&Date.now()-startedAt>15*60000) {
      message=tests.state==='passed'?'Automated tests passed. The website is taking longer than expected to update.':
        'The website is taking longer than expected to update.';
    }
    return {...entry,state,message,
      ...(tests.total?{testProgress:{completed:tests.completed,total:tests.total}}:{})};
  }

  return {
    read(brand) {
      const current=cache.get(brand);
      if(current&&current.expires>Date.now()) return current.result;
      const next={expires:Infinity};
      next.result=status(brand).finally(()=>{next.expires=Date.now()+refreshMs;});
      cache.set(brand,next);
      return next.result;
    },
    invalidate(brands) {
      for(const brand of brands) cache.delete(brand);
    },
  };
}
