import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolver, rewrite } from './mirror-lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'mirror/_manifest.json'), 'utf8'));
const urlResolver = resolver(manifest);
const entries = [...new Map(Object.entries(manifest).filter(([, e]) => e.kind === 'page' || /css|javascript/.test(e.ct)).map(([url, e]) => [e.file, { ...e, url }])).values()];
let changed = 0;
for (let offset = 0; offset < entries.length; offset += 16) {
  await Promise.all(entries.slice(offset, offset + 16).map(async entry => {
    const target = path.join(ROOT, 'mirror', entry.file);
    const before = await fs.readFile(target, 'utf8');
    let source = before;
    let original = false;
    try {
      source = await fs.readFile(path.join(ROOT, 'docs/reports/recovery/source', entry.file), 'utf8');
      original = true;
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const after = rewrite(source, entry, manifest, original, urlResolver);
    if (after !== before) { await fs.writeFile(target, after); changed++; }
  }));
}
console.log(`[localize] ${entries.length} text files checked; ${changed} updated; no network requests.`);
