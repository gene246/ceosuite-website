import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEEDS, allowed, kindOf, normalize, fileFor, references, resolver, rewrite } from './mirror-lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIRROR = path.join(ROOT, 'mirror');
const REPORT = path.join(ROOT, 'docs', 'reports', 'recovery');
const RAW = path.join(REPORT, 'source');
const args = process.argv.slice(2);
const option = (name, fallback) => Number(args.find(x => x.startsWith(`--${name}=`))?.split('=')[1] || fallback);
const limit = option('max-downloads', 2500);
const concurrency = Math.max(1, Math.min(4, option('concurrency', 3)));
const refresh = args.includes('--refresh');
const refreshStaging = args.includes('--refresh-staging');
const manifestPath = path.join(MIRROR, '_manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const previousFailures = JSON.parse(fs.readFileSync(path.join(MIRROR, '_failures.json'), 'utf8'));
fs.mkdirSync(REPORT, { recursive: true });
if (!fs.existsSync(path.join(REPORT, 'manifest-before.json'))) fs.copyFileSync(manifestPath, path.join(REPORT, 'manifest-before.json'));
if (!fs.existsSync(path.join(REPORT, 'failures-before.json'))) fs.writeFileSync(path.join(REPORT, 'failures-before.json'), JSON.stringify(previousFailures, null, 2));
const known404 = new Set(previousFailures.filter(f => f.err === 'HTTP 404' && normalize(f.url) === f.url).map(f => normalize(f.url)));
const queue = [];
const seen = new Set();
const downloaded = [];
const failures = [];
const skipped = new Map();
const raw = new Map();
let attempted = 0;
let reused = 0;
let urlResolver = resolver(manifest);
const cachedExistence = new Map();
function exists(file) {
  if (!cachedExistence.has(file)) cachedExistence.set(file, fs.existsSync(path.join(MIRROR, file)));
  return cachedExistence.get(file);
}

function enqueue(input, parent, force = false) {
  const url = normalize(input);
  if (!url || seen.has(url)) return;
  const kind = kindOf(url);
  if (!allowed(url, kind)) { skipped.set(url, 'outside supplied locales, non-content endpoint, or external dependency'); return; }
  seen.add(url);
  if (!force && known404.has(url) && !args.includes('--retry-404')) { skipped.set(url, 'previous HTTP 404; use --retry-404 to retry'); return; }
  const existing = urlResolver.lookup(url);
  if (!force && existing && exists(existing.file)) { reused++; return; }
  queue.push({ url, kind, parent, existing });
}

function discover(text, entry, original) {
  const type = entry.kind === 'page' ? 'html' : /css/i.test(entry.ct) ? 'css' : 'js';
  for (const ref of references(text, type)) {
    const url = urlResolver.source(ref.value, entry, original);
    if (url) enqueue(url, entry.url);
  }
}

// Scan cached text to repair missing dependencies without redownloading every page.
const scanned = new Set();
const cachedText = new Map();
const textEntries = [...new Map(Object.values(manifest).filter(e => e.kind === 'page' || /css|javascript/.test(e.ct)).map(e => [e.file, e])).values()];
for (let offset = 0; offset < textEntries.length; offset += 64) {
  await Promise.all(textEntries.slice(offset, offset + 64).map(async e => {
    try { cachedText.set(e.file, await fs.promises.readFile(path.join(MIRROR, e.file), 'utf8')); } catch { /* handled as missing below */ }
  }));
}
for (const [url, data] of Object.entries(manifest)) {
  if (scanned.has(data.file)) continue;
  scanned.add(data.file);
  if (scanned.size % 100 === 0) console.log(`[scan] ${scanned.size} files; ${queue.length} candidates`);
  if (data.kind !== 'page' && !/css|javascript/.test(data.ct)) continue;
  const file = path.join(MIRROR, data.file);
  if (cachedText.has(data.file)) discover(cachedText.get(data.file), { ...data, url }, false);
  else enqueue(url, 'missing manifest file');
}
// Refresh source homepages and their direct navigation before the background queue.
const background = queue.splice(0);
for (const url of SEEDS) { seen.delete(url); enqueue(url, 'seed', true); }
const refreshFiles = new Set(SEEDS.map(url => manifest[url]?.file));
if (refresh || refreshStaging) for (const [url, entry] of Object.entries(manifest)) {
  if (entry.kind !== 'page' || !allowed(url) || refreshFiles.has(entry.file) || (!refresh && new URL(url).hostname !== 'prelive.ceosuite.com')) continue;
  refreshFiles.add(entry.file);
  seen.delete(normalize(url));
  enqueue(url, 'refresh', true);
}
queue.push(...background);
for (const failure of previousFailures) if (!/HTTP 404|asset returned html/.test(failure.err) || args.includes('--retry-404')) enqueue(failure.url, 'previous failure');

async function download(item) {
  const { url, kind } = item;
  attempted++;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000), headers: { 'User-Agent': 'CEO-SUITE-Frontend-Recovery/1.0', Accept: '*/*' } });
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status >= 500 && attempt === 0) continue;
        throw new Error(`HTTP ${response.status}`);
      }
      const ct = response.headers.get('content-type') || '';
      if (kind === 'asset' && /text\/html/.test(ct)) { await response.body?.cancel(); throw new Error('asset returned HTML'); }
      if (kind === 'page' && !/text\/html/.test(ct)) { await response.body?.cancel(); throw new Error(`page returned ${ct}`); }
      const buffer = Buffer.from(await response.arrayBuffer());
      const file = item.existing?.file || fileFor(url, kind);
      const entry = { file, kind, ct, finalUrl: response.url, fetchedAt: new Date().toISOString(), bytes: buffer.length };
      manifest[url] = entry;
      urlResolver = resolver(manifest);
      const target = path.join(MIRROR, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      if (kind === 'page' || /css|javascript/.test(ct)) {
        const text = buffer.toString('utf8');
        raw.set(file, { text, entry: { ...entry, url } });
        const original = path.join(RAW, file);
        fs.mkdirSync(path.dirname(original), { recursive: true });
        fs.writeFileSync(original, buffer);
        discover(text, { ...entry, url }, true);
        fs.writeFileSync(target, rewrite(text, { ...entry, url }, manifest, true, urlResolver));
      } else fs.writeFileSync(target, buffer);
      downloaded.push({ url, ...entry });
      return;
    } catch (error) {
      if (attempt === 0 && !/^HTTP [34]|returned/.test(error.message) && !/redirect/i.test(error.cause?.message || '')) continue;
      failures.push({ url, err: error.message + (error.cause?.message ? ': ' + error.cause.message : ''), parent: item.parent, checkedAt: new Date().toISOString() });
      return;
    }
  }
}

console.log(`[recovery] ${queue.length} candidates; ${reused} cached references reused; limit ${limit}`);
while (queue.length && attempted < limit) {
  const batch = queue.splice(0, Math.min(concurrency, limit - attempted));
  await Promise.all(batch.map(download));
  if (attempted % 30 < concurrency || !queue.length) {
    console.log(`[recovery] ${attempted} attempted; ${downloaded.length} recovered; ${failures.length} failed; ${queue.length} queued`);
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  }
}

// Rewrite again after all successful downloads, including pre-existing pages.
const rewritten = new Set();
const writes = [];
for (const [url, entry] of Object.entries(manifest)) {
  if (rewritten.has(entry.file) || (entry.kind !== 'page' && !/css|javascript/.test(entry.ct))) continue;
  rewritten.add(entry.file);
  if (rewritten.size % 200 === 0) console.log(`[rewrite] ${rewritten.size} text files`);
  const file = path.join(MIRROR, entry.file);
  if (!raw.has(entry.file) && !cachedText.has(entry.file)) continue;
  const source = raw.get(entry.file);
  const before = cachedText.get(entry.file) || '';
  const after = rewrite(source?.text || before, source?.entry || { ...entry, url }, manifest, Boolean(source), urlResolver);
  if (after !== before || source) writes.push({ file, after });
}
for (let offset = 0; offset < writes.length; offset += 32) {
  await Promise.all(writes.slice(offset, offset + 32).map(({ file, after }) => fs.promises.writeFile(file, after)));
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
const recovered = new Set(downloaded.map(e => normalize(e.url)));
const unresolved = new Map(previousFailures.filter(f => !recovered.has(normalize(f.url))).map(f => [normalize(f.url), f]));
for (const f of failures) unresolved.set(f.url, f);
fs.writeFileSync(path.join(MIRROR, '_failures.json'), JSON.stringify([...unresolved.values()], null, 2));
const unique = [...new Map(Object.values(manifest).map(e => [e.file, e])).values()];
const report = { finishedAt: new Date().toISOString(), seeds: SEEDS, scope: 'en-sg and workwise/en-hk on prelive; linked public pages on www; cached pages retained', attempted, recovered: downloaded.length, reused, failed: failures.length, deferred: queue.length, uniquePages: unique.filter(e => e.kind === 'page').length, uniqueAssets: unique.filter(e => e.kind === 'asset').length, downloaded, failures, deferredUrls: queue, skipped: [...skipped].map(([url, reason]) => ({ url, reason })) };
fs.writeFileSync(path.join(REPORT, 'latest.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(REPORT, 'crawl-' + report.finishedAt.replace(/[:.]/g, '-') + '.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, downloaded: undefined, failures: undefined, deferredUrls: undefined, skipped: undefined }, null, 2));
if (queue.length) process.exitCode = 2;
