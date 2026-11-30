/**
 * scripts/build.mjs  -  produce a deployable `dist/` folder
 * ---------------------------------------------------------------------------
 *   npm run build
 *
 * There is no bundler: the site is already plain HTML/CSS/JS. "Building" just
 *   1. bakes `.env` into shared/js/env.generated.js
 *   2. copies the three things a host needs (index.html, ceosuite/, workwise/,
 *      shared/) into `dist/`
 *   3. generates locale directories for Render only
 *   4. writes robots.txt / sitemap.xml using SITE_URL (see scripts/seo.mjs)
 * Upload the contents of `dist/` to any static host (Netlify, Vercel, S3,
 * GitHub Pages, cPanel...). `mirror/`, `scripts/` and `.env` are NOT copied.
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv, writeEnvFile } from './env.mjs';
import { exportLocaleRoutes, regionalSettings } from './locale-routes.mjs';
import { writeSeoFiles } from './seo.mjs';
import { loadRepositoryContent } from './cms/content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

export async function buildSite(destination, published, readMedia) {
  const managed = published && await import('./cms/managed.mjs');
  const context = managed ? managed.prepareSnapshot(published) : {};
  fs.mkdirSync(destination, { recursive: true });
  if (managed) await managed.copyPublishedMedia(destination,published,readMedia);

  for (const entry of ['index.html', 'ceosuite', 'workwise', 'shared']) {
    fs.cpSync(path.join(ROOT, entry), path.join(destination, entry), {
      recursive: true,
      // Rebuild locale pages from their originals, never from previous previews.
      filter: source => {
        const relative=path.relative(ROOT,source).split(path.sep);
        return !(relative[0]==='workwise' && relative.length===2 && regionalSettings.workwise.locales[relative[1]]);
      },
    });
  }
  writeEnvFile(path.join(destination,'shared/js/env.generated.js'));
  console.log(`[build] generated ${await exportLocaleRoutes(destination,{...context,freshDestination:true})} official locale routes`);
  const renderCommit=process.env.RENDER_GIT_COMMIT;
  if (managed) await managed.writeManaged(destination,published,context,readMedia,{
    mediaCopied:true,commit:/^[a-f0-9]{40}$/.test(renderCommit)?renderCommit:undefined,
  });
  const siteOrigin = writeSeoFiles(destination,context);
  console.log(siteOrigin ? `[build] robots.txt + sitemap.xml for ${siteOrigin}` : '[build] SITE_URL not set: robots.txt only, no sitemap.xml');
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const file=path.join(ROOT,'.env');
  const env={...(fs.existsSync(file)?parseEnv(fs.readFileSync(file,'utf8')):{}),...process.env};
  const input=await loadRepositoryContent(ROOT);
  const stage=fs.mkdtempSync(path.join(ROOT,'.cms-build-'));
  const next=path.join(stage,'next');
  const previous=path.join(stage,'previous');
  let preserveStage=false;
  try {
    await buildSite(next,input?.snapshot,input?.readMedia);
    const hadDist=fs.existsSync(DIST);
    if (hadDist) fs.renameSync(DIST,previous);
    try {
      fs.renameSync(next,DIST);
    } catch (error) {
      if (hadDist) {
        try {
          fs.renameSync(previous,DIST);
        } catch (restoreError) {
          preserveStage=true;
          throw new AggregateError([error,restoreError],`[build] Could not restore dist/. Previous output is at ${previous}`);
        }
      }
      throw error;
    }
    console.log('[build] done → dist/');
  } finally {
    if (!preserveStage) {
      try {
        fs.rmSync(stage,{recursive:true,force:true,maxRetries:3});
      } catch (error) {
        console.warn(`[build] Could not remove temporary output at ${stage}: ${error.message}`);
      }
    }
  }
}
