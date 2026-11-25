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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

async function buildSite(destination, published, readMedia) {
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
  if (managed) await managed.writeManaged(destination,published,context,readMedia,{mediaCopied:true});
  const siteOrigin = writeSeoFiles(destination,context);
  console.log(siteOrigin ? `[build] robots.txt + sitemap.xml for ${siteOrigin}` : '[build] SITE_URL not set: robots.txt only, no sitemap.xml');
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const file=path.join(ROOT,'.env');
  const env={...(fs.existsSync(file)?parseEnv(fs.readFileSync(file,'utf8')):{}),...process.env};
  const mode=env.CMS_MODE||'default';
  if (!['default','managed'].includes(mode)) throw new Error('CMS_MODE must be default or managed.');
  const input=mode==='managed'?await (await import('./cms/managed.mjs')).loadPublished(env):null;
  const stage=fs.mkdtempSync(path.join(ROOT,'.cms-build-'));
  try {
    await buildSite(stage,input?.snapshot,input?.readMedia);
    fs.rmSync(DIST,{recursive:true,force:true});
    fs.renameSync(stage,DIST);
    console.log('[build] done → dist/');
  } finally {
    fs.rmSync(stage,{recursive:true,force:true});
  }
}
