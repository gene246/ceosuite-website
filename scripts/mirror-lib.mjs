import path from 'node:path';
import { createHash } from 'node:crypto';

export const SEEDS = ['https://prelive.ceosuite.com/en-sg/', 'https://prelive.ceosuite.com/workwise/en-hk/', 'https://www.ceosuite.com/'];
export const HOSTS = new Set(['prelive.ceosuite.com', 'www.ceosuite.com']);
const URL_ATTRIBUTES = new Set(['href', 'src', 'srcset', 'poster', 'data-src', 'data-srcset', 'data-lazy-src', 'data-lazy-srcset', 'data-background', 'data-bg', 'data-lazyload']);
const ATTRIBUTES = /([:@\w-]+)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
// Verified source files whose Unicode escapes were damaged by the previous crawler.
const LEGACY_UNICODE_PATHS = new Set([
  '/wp-content/uploads/2017/03/-1_/uc0ac/ubcf8_/ubcf5/uc0ac-e1548929119870.jpg',
  '/wp-content/uploads/2017/05//uae00/ub85c/ubc8c/uc11c/ube44/uc2a4/ub4dc/uc624/ud53c/uc2a4/uc804/ubb38/uae30/uc5c5/uc528/uc774/uc624/uc2a4/uc704/ud2b8CEOSUITE.jpg',
  '/wp-content/uploads/2026/02/Private-Offices-vs-Cafe/u0301s.png',
]);
const CDNS = new Set(['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com']);
const ASSET = /\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|avif|woff2?|ttf|eot|otf|mp4|webm|pdf|tiff?|xml)(?:$|\?)/i;

export function decode(value) {
  return value.replace(/&amp;|&#038;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&#(x[0-9a-f]+|\d+);/gi, (_, n) => String.fromCodePoint(n[0].toLowerCase() === 'x' ? parseInt(n.slice(1), 16) : Number(n)));
}

export function normalize(input, base) {
  try {
    const u = new URL(decode(input).replace(/\\\//g, '/'), base);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
    if (u.hostname === 'ceosuite.com') u.hostname = 'www.ceosuite.com';
    if (HOSTS.has(u.hostname)) u.protocol = 'https:';
    // The deployed Work Wise CSS contains a duplicated mount prefix. The
    // corresponding WooCommerce assets are served at the single-prefix URL.
    if (u.hostname === 'prelive.ceosuite.com') u.pathname = u.pathname.replace(/^\/workwise\/workwise\/wp-content\//, '/workwise/wp-content/');
    if (u.hostname === 'www.ceosuite.com' && LEGACY_UNICODE_PATHS.has(u.pathname)) {
      u.pathname = u.pathname.replace(/\/u([a-f0-9]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    }
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/.test(key)) u.searchParams.delete(key);
    u.searchParams.sort();
    return u.href;
  } catch { return null; }
}

export function kindOf(url) { return ASSET.test(url) || new URL(url).hostname === 'fonts.googleapis.com' ? 'asset' : 'page'; }

export function allowed(url, kind = kindOf(url)) {
  const u = new URL(url);
  if (/[{}<>"'\s]|%7[bBdD]|document\.|escapeHtml|\$|\+/.test(u.pathname)) return false;
  if (kind === 'asset') return HOSTS.has(u.hostname) || CDNS.has(u.hostname);
  if (!HOSTS.has(u.hostname)) return false;
  if (/\/(?:wp-admin|wp-json|wp-login\.php|xmlrpc\.php|feed|cart|checkout|my-account|shop)(?:\/|$)/i.test(u.pathname)) return false;
  if ([...u.searchParams.keys()].some(k => !['page', 'paged', 'lang', 'ceo_loc'].includes(k))) return false;
  return u.hostname === 'www.ceosuite.com' || /^\/(?:en-sg(?:\/|$)|workwise\/en-hk(?:\/|$))/.test(u.pathname);
}

export function fileFor(url, kind) {
  const u = new URL(url);
  let name = u.pathname.split('/').map(segment => {
    let decoded = segment;
    try { decoded = decodeURIComponent(segment); } catch { /* preserve malformed source segment */ }
    return decoded.replace(/[<>:"/\\|?*]/g, '_');
  }).join('/').replace(/^\/+/, '');
  if (kind === 'page') name = name.replace(/\/$/, '') + (name && !name.endsWith('.html') ? '/index.html' : name ? '' : 'index.html');
  else if (!path.posix.extname(name)) name += u.hostname === 'fonts.googleapis.com' ? '.css' : '.bin';
  if (u.search) {
    const ext = path.posix.extname(name);
    name = name.slice(0, -ext.length) + '--' + createHash('sha256').update(u.search).digest('hex').slice(0, 10) + ext;
  }
  return `${HOSTS.has(u.hostname) ? '' : '_ext/'}${u.hostname}/${name}`;
}

// Only parse actual tag attributes, CSS URLs and literal asset URLs. Do not treat
// arbitrary quoted JavaScript expressions as page links (the old crawl did).
export function references(text, kind = 'html') {
  const refs = [];
  let cssText = kind === 'js' ? '' : text;
  if (kind === 'html') {
    const markup = text.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi, '<script$1></script>');
    cssText = markup;
    for (const tag of markup.matchAll(/<([a-z][\w:-]*)\b([^>]*?)>/gi)) {
      for (const a of tag[2].matchAll(ATTRIBUTES)) {
        if (a[1].toLowerCase() === 'data-answer') {
          const embedded = a[3] ?? a[4] ?? a[5];
          if (/&lt;/i.test(embedded)) refs.push(...references(decode(embedded).replace(/&lt;/g, '<').replace(/&gt;/g, '>')));
        }
        if (!URL_ATTRIBUTES.has(a[1].toLowerCase())) continue;
        const value = (a[3] ?? a[4] ?? a[5]).replace(/["']$/, '');
        for (const ref of /srcset/i.test(a[1]) ? value.split(',').map(x => x.trim().split(/\s+/)[0]) : [value]) {
          if (ref && !/^(?:#|data:|javascript:|mailto:|tel:)/i.test(ref)) refs.push({ value: ref, usage: a[1].toLowerCase() === 'href' && /^(a|area)$/i.test(tag[1]) ? 'link' : 'resource' });
        }
      }
    }
  }
  for (const m of cssText.matchAll(/url\(\s*["']?([^\s"'()]+)["']?\s*\)|@import\s+["']([^"']+)["']/gi)) refs.push({ value: m[1] || m[2], usage: 'resource' });
  // Embedded JSON and JS commonly contain image URLs for sliders and lazy loads.
  for (const m of text.matchAll(/https?:[\\/]{2,4}[^\s"'<>`]+/gi)) {
    const value = m[0].replace(/\\\//g, '/').replace(/[),;]+$/, '');
    if (ASSET.test(value)) refs.push({ value, usage: 'resource' });
  }
  return refs;
}

export function resolver(manifest) {
  const byFile = new Map();
  const byUrl = new Map();
  for (const [url, entry] of Object.entries(manifest)) {
    const normalized = normalize(url);
    if (!byFile.has(entry.file)) byFile.set(entry.file, normalized);
    byUrl.set(normalized, entry);
    // Historical scraper discarded asset version queries. Reuse those files.
    if (entry.kind === 'asset') byUrl.set(normalized.split('?')[0], entry);
  }
  // Local brand entry links use the two explicitly requested English locales,
  // avoiding the source site's geo/language redirect at the Work Wise mount.
  const singapore = byUrl.get(SEEDS[0]);
  const workwise = byUrl.get(SEEDS[1]);
  if (singapore) byUrl.set('https://prelive.ceosuite.com/', singapore);
  if (workwise) for (const url of ['https://prelive.ceosuite.com/workwise', 'https://prelive.ceosuite.com/workwise/']) byUrl.set(url, workwise);
  function source(ref, entry, original = false) {
    if (!original && !/^(https?:)?\/\//.test(ref) && !ref.startsWith('/')) {
      const file = path.posix.normalize(path.posix.join(path.posix.dirname(entry.file), decode(ref).split(/[?#]/)[0]));
      const found = byFile.get(file) || byFile.get(file.replace(/\/$/, '') + '/index.html');
      if (found) return normalize(found);
    }
    return normalize(ref, entry.finalUrl || entry.url);
  }
  function lookup(url) { return byUrl.get(normalize(url)) || (kindOf(url) === 'asset' ? byUrl.get(normalize(url).split('?')[0]) : undefined); }
  return { source, lookup };
}

export function rewrite(text, entry, manifest, original = false, urlResolver = resolver(manifest)) {
  const { source, lookup } = urlResolver;
  const replacements = new Map();
  const type = entry.kind === 'page' ? 'html' : /css/i.test(entry.ct) ? 'css' : 'js';
  for (const { value } of references(text, type)) {
    const url = source(value, entry, original);
    if (!url || /^(?:#|%23|data:|blob:)/i.test(value)) continue;
    const target = lookup(url);
    if (!target) {
      // Keep uncaptured source destinations truthful instead of making broken localhost paths.
      if (!/^(https?:)?\/\//.test(value) && !/^(data:|blob:|#)/.test(value)) {
        const suffix = decode(value).includes('#') ? '#' + decode(value).split('#').slice(1).join('#') : '';
        replacements.set(value, url + suffix);
      }
      continue;
    }
    let relative = type === 'js' ? '/mirror/' + target.file : path.posix.relative(path.posix.dirname(entry.file), target.file);
    if (!relative) relative = path.posix.basename(target.file);
    const hash = decode(value).includes('#') ? '#' + decode(value).split('#').slice(1).join('#') : '';
    const query = target.kind === 'page' ? new URL(url).search : '';
    replacements.set(value, relative + query + hash);
  }
  // Rewrite complete values only: a href of '/' must never replace every slash.
  if (type === 'html') {
    text = text.replace(/<([a-z][\w:-]*)\b([^>]*?)>/gi, (tag, name, attrs) => '<' + name + attrs.replace(ATTRIBUTES, (all, attr, eq, doubleQuoted, singleQuoted, bare) => {
      if (attr.toLowerCase() === 'data-answer') {
        const embedded = doubleQuoted ?? singleQuoted ?? bare;
        if (/&lt;/i.test(embedded)) {
          const decoded = decode(embedded).replace(/&lt;/g, '<').replace(/&gt;/g, '>');
          const updated = rewrite(decoded, entry, manifest, original, urlResolver).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          return attr + eq + '"' + updated + '"';
        }
      }
      if (!URL_ATTRIBUTES.has(attr.toLowerCase())) return all;
      const value = (doubleQuoted ?? singleQuoted ?? bare).replace(/["']$/, '');
      const updated = /srcset/i.test(attr)
        ? value.split(',').map(part => part.replace(/^(\s*)(\S+)/, (match, space, url) => space + (replacements.get(url) || url))).join(',')
        : replacements.get(value) || value;
      const quote = singleQuoted !== undefined ? "'" : '"';
      return attr + eq + quote + updated + quote;
    }) + '>');
    text = text.replace(/<base\b[^>]*>/gi, '');
  }
  text = text.replace(/url\(\s*(["']?)([^\s"'()]+)\1\s*\)/gi, (all, quote, url) => replacements.has(url) ? `url(${quote}${replacements.get(url)}${quote})` : all);
  text = text.replace(/(@import\s+)(["'])([^"']+)\2/gi, (all, prefix, quote, url) => prefix + quote + (replacements.get(url) || url) + quote);
  text = text.replace(/https?:[\\/]{2,4}[^\s"'<>`]+/gi, value => {
    const decoded = value.replace(/\\\//g, '/');
    const target = replacements.get(value) || replacements.get(decoded);
    return target ? (value.includes('\\/') ? target.replaceAll('/', '\\/') : target) : value;
  });
  if (type === 'html' && !text.includes('data-local-reference')) {
    text = text.replace(/<head\b[^>]*>/i, head => head + '\n<meta data-local-reference name="robots" content="noindex,nofollow">\n<meta http-equiv="Content-Security-Policy" content="form-action &#39;none&#39;; connect-src &#39;self&#39;">');
  }
  return text;
}
