/**
 * scripts/build.mjs  -  produce a deployable `dist/` folder
 * ---------------------------------------------------------------------------
 *   npm run build
 *
 * There is no bundler: the site is already plain HTML/CSS/JS. "Building" just
 *   1. bakes `.env` into shared/js/env.generated.js
 *   2. copies the three things a host needs (index.html, ceosuite/, workwise/,
 *      shared/) into `dist/`
 *   3. generates locale directories for Render and source-root static previews
 * Upload the contents of `dist/` to any static host (Netlify, Vercel, S3,
 * GitHub Pages, cPanel...). `mirror/`, `scripts/` and `.env` are NOT copied.
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeEnvFile } from './env.mjs';
import { exportLocaleRoutes, regionalSettings } from './locale-routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

writeEnvFile();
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
console.log(`[build] generated ${exportLocaleRoutes(DIST)} official locale routes`);
// Keep Go Live / plain file servers working from the unchanged workspace root.
console.log(`[build] prepared ${exportLocaleRoutes(ROOT)} source-preview locale routes`);
console.log(`[build] done → ${path.relative(ROOT, DIST)}/  (upload this folder)`);
