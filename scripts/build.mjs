/**
 * scripts/build.mjs  -  produce a deployable `dist/` folder
 * ---------------------------------------------------------------------------
 *   npm run build
 *
 * There is no bundler: the site is already plain HTML/CSS/JS. "Building" just
 *   1. bakes `.env` into shared/js/env.generated.js
 *   2. copies the three things a host needs (index.html, ceosuite/, workwise/,
 *      shared/) into `dist/`
 * Upload the contents of `dist/` to any static host (Netlify, Vercel, S3,
 * GitHub Pages, cPanel...). `mirror/`, `scripts/` and `.env` are NOT copied.
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeEnvFile } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

writeEnvFile();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const entry of ['index.html', 'ceosuite', 'workwise', 'shared']) {
  fs.cpSync(path.join(ROOT, entry), path.join(DIST, entry), { recursive: true });
}
console.log(`[build] done → ${path.relative(ROOT, DIST)}/  (upload this folder)`);
