import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { references, decode, HOSTS, allowed, normalize, resolver } from './mirror-lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIRROR = path.join(ROOT, 'mirror');
const manifest = JSON.parse(fs.readFileSync(path.join(MIRROR, '_manifest.json'), 'utf8'));
const seen = new Set();
const missingFiles = [];
const broken = [];
const remote = new Map();
const { lookup } = resolver(manifest);
const existing = new Map();
function isFile(target) {
  if (!existing.has(target)) existing.set(target, fs.existsSync(target) && fs.statSync(target).isFile());
  return existing.get(target);
}
for (const [url, entry] of Object.entries(manifest)) {
  if (seen.has(entry.file)) continue;
  seen.add(entry.file);
  if (seen.size % 100 === 0) console.log(`[check] ${seen.size} files`);
  const file = path.join(MIRROR, entry.file);
  if (!fs.existsSync(file)) { missingFiles.push(entry.file); continue; }
  if (entry.kind !== 'page' && !/css/i.test(entry.ct)) continue;
  for (const ref of references(fs.readFileSync(file, 'utf8'), entry.kind === 'page' ? 'html' : 'css')) {
    const value = decode(ref.value);
    if (/^(?:data:|#|%23|blob:)/i.test(value)) continue;
    if (/^(?:https?:)?\/\//i.test(value)) {
      const normalized = normalize(value, url);
      if (normalized && HOSTS.has(new URL(normalized).hostname) && allowed(normalized)) {
        const found = lookup(normalized);
        remote.set(normalized, { url: normalized, localCopy: Boolean(found), usage: ref.usage });
      }
      continue;
    }
    if (/^[a-z][a-z\d+.-]*:/i.test(value)) continue;
    let rel = value.split(/[?#]/)[0];
    if (!rel) continue;
    try { rel = decodeURIComponent(rel); } catch { /* retain malformed source path for reporting */ }
    let target = rel.startsWith('/') ? path.join(ROOT, rel) : path.resolve(path.dirname(file), rel);
    if (!isFile(target) && isFile(path.join(target, 'index.html'))) target = path.join(target, 'index.html');
    // Some historical archive filenames retain percent-encoding on disk.
    const encoded = ref.value.split(/[?#]/)[0];
    const alternate = path.resolve(path.dirname(file), encoded);
    if (!isFile(target) && !isFile(alternate)) broken.push({ file: entry.file, reference: value, usage: ref.usage });
  }
}
const deduped = [...new Map(broken.map(e => [e.file + '\n' + e.reference, e])).values()];
const result = { checkedAt: new Date().toISOString(), uniqueFiles: seen.size, missingFiles, brokenLocalReferences: deduped, remoteFirstPartyReferences: [...remote.values()] };
const reports = path.join(ROOT, 'docs', 'reports', 'recovery');
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'integrity.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ uniqueFiles: seen.size, missingFiles: missingFiles.length, brokenLocalReferences: deduped.length, remoteFirstPartyReferences: remote.size, examples: deduped.slice(0, 12) }, null, 2));
if (missingFiles.length || deduped.length) process.exitCode = 1;
