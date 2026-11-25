/**
 * scripts/seo.mjs  -  domain-aware robots.txt and sitemap.xml for `dist/`
 * ---------------------------------------------------------------------------
 * The public domain comes from the SITE_URL environment variable
 * (`.env` locally, the Render dashboard in production). Without it the build
 * still succeeds: robots.txt is written without a Sitemap line and no
 * sitemap.xml is produced. Page markup is never modified.
 *
 * Resolution order:  SITE_URL  ->  RENDER_EXTERNAL_URL (set by Render)  ->  none
 * ---------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from './env.mjs';
import { ROOT, regionalSettings, routeCatalog, prefix } from './locale-routes.mjs';

/** Returns an origin such as "https://www.example.com", or "" when not configured. */
export function resolveSiteUrl(extra = {}) {
  const file = path.join(ROOT, '.env');
  const local = fs.existsSync(file) ? parseEnv(fs.readFileSync(file, 'utf8')) : {};
  const env = { ...local, ...process.env, ...extra };
  for (const candidate of [env.SITE_URL, env.RENDER_EXTERNAL_URL]) {
    const raw = (candidate || '').trim();
    if (!raw) continue;
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin;
    } catch { /* try next candidate */ }
  }
  return '';
}

export function buildRobots(origin) {
  return `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`;
}

export function buildSitemap(origin, {settings=regionalSettings,routes=routeCatalog} = {}) {
  const urls = new Set();
  for (const brand of ['ceosuite', 'workwise']) {
    for (const locale of Object.keys(settings[brand].locales)) {
      for (const row of Object.values(routes[brand])) {
        if (row.query || row.locales && !row.locales.includes(locale)) continue;
        urls.add(origin + prefix(brand, locale) + (row.slug ? row.slug + '/' : ''));
      }
    }
  }
  const esc = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...urls].sort().map(url => `  <url><loc>${esc(url)}</loc></url>`).join('\n') +
    '\n</urlset>\n'
  );
}

/** Writes robots.txt (+ sitemap.xml when a domain is known) into `dir`. */
export function writeSeoFiles(dir,context) {
  const origin = resolveSiteUrl();
  fs.writeFileSync(path.join(dir, 'robots.txt'), buildRobots(origin));
  if (origin) fs.writeFileSync(path.join(dir, 'sitemap.xml'), buildSitemap(origin,context));
  return origin;
}
