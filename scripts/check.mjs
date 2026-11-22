/**
 * scripts/check.mjs  -  find broken links and missing images
 * ---------------------------------------------------------------------------
 *   npm run check
 *
 * Scans every .html / .js / .css file inside ceosuite/ and workwise/ for
 *   - local image / media paths  (img/..., ../shared/fonts/...)
 *   - local page links           (something.html, location.html?slug=x)
 * and reports any that point to a file which does not exist.
 * Exit code 1 if something is broken (handy for CI).
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import {assetProblems,checkShared} from './check-public.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITES = ['ceosuite', 'workwise'];
const problems = checkShared();

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) {
      const index = path.join(f,'index.html');
      const generated = fs.existsSync(index) && fs.readFileSync(index,'utf8').startsWith('<!-- Generated locale route;');
      if (e.name !== 'img' && !generated) walk(f,out);
    } // Generated preview trees repeat canonical assets; images have no dependencies.
    else if (/\.(html|m?js|css)$/.test(e.name)) out.push(f);
  }
  return out;
};

for (const site of SITES) {
  const siteDir = path.join(ROOT, site);
  for (const file of walk(siteDir)) {
    problems.push(...assetProblems(file,ROOT));
    const text = fs.readFileSync(file, 'utf8');
    // CSS files resolve relative to themselves; HTML/JS resolve relative to the site root or the page.
    let base = file.endsWith('.css') ? path.dirname(file) : (file.endsWith('.html') ? path.dirname(file) : siteDir);
    const declaredBase = file.endsWith('.html') && text.match(/<base\b[^>]*\bhref=["']([^"']+)["']/i)?.[1];
    if (declaredBase) {
      const pageURL = new URL(path.relative(ROOT, file).split(path.sep).join('/'), 'http://local/');
      const documentBase = new URL(declaredBase, pageURL);
      if (documentBase.origin === pageURL.origin) base = path.join(ROOT, decodeURIComponent(new URL('.', documentBase).pathname));
    }
    const refs = new Set();
    for (const m of text.matchAll(/["'(]((?:\.\.\/)*(?:img|shared)\/[^"'()\s?#<>]+\.(?:png|jpe?g|svg|webp|gif|mp4|ttf|woff2?|ico))/gi)) refs.add(m[1]);
    for (const m of text.matchAll(/(?:href|src)="((?!https?:|mailto:|tel:|#|data:)[^"#?]+\.html)(?:[?#][^"]*)?"/gi)) refs.add(m[1]);
    for (const ref of refs) {
      if (/['+]/.test(ref)) continue; // fragment of a JavaScript string being assembled (e.g. '...' + type + '.html')
      const resolved = ref.startsWith('/') ? path.join(ROOT, ref) : path.resolve(file.endsWith('.js') && !ref.startsWith('.') ? siteDir : base, ref);
      if (!fs.existsSync(resolved)) problems.push(`${path.relative(ROOT, file)}  →  ${ref}`);
    }
  }
}

if (problems.length) {
  console.log(`\n✗ ${problems.length} broken reference(s):\n`);
  problems.forEach(p => console.log('  ' + p));
  process.exitCode = 1;
} else {
  console.log('✓ brand/root/shared links, scripts, CSS, imports, images and fonts resolve locally');
}
