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
import { writeEnvFile } from './env.mjs';
import { exportLocaleRoutes, regionalSettings } from './locale-routes.mjs';
import { writeSeoFiles } from './seo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

// Public configuration is written only into the deployment output.
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const entry of ['index.html', 'ceosuite', 'workwise', 'shared']) {
  fs.cpSync(path.join(ROOT, entry), path.join(DIST, entry), {
    recursive: true,
    // Rebuild locale pages from their originals, never from previous previews.
    filter: source => {
      const relative=path.relative(ROOT,source).split(path.sep);
      return !(relative[0]==='workwise' && relative.length===2 && regionalSettings.workwise.locales[relative[1]]);
    },
  });
}
writeEnvFile(path.join(DIST,'shared/js/env.generated.js'));
console.log(`[build] generated ${await exportLocaleRoutes(DIST)} official locale routes`);
const siteOrigin = writeSeoFiles(DIST);
console.log(siteOrigin ? `[build] robots.txt + sitemap.xml for ${siteOrigin}` : '[build] SITE_URL not set: robots.txt only, no sitemap.xml');
// Source previews are prepared explicitly with npm run routes:local.
console.log(`[build] done → ${path.relative(ROOT, DIST)}/  (upload this folder)`);
