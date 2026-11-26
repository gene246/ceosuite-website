import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildEnvScript } from './env.mjs';
import {ROOT,regionalSettings,routeCatalog,prefix,renderLocalePage,routeSlug} from './locale-routes.mjs';
import {loadRepositoryContent} from './cms/content.mjs';
import {prepareSnapshot} from './cms/managed.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const published=await loadRepositoryContent(ROOT);
const context=published?prepareSnapshot(published.snapshot):{};
const settings=context.settings||regionalSettings;
const routes=context.routes||routeCatalog;

test('Render export contains both brands, nested pages and shared modules only', () => {
  const archiveLocales=(context.retiredMarkets||[]).filter(row=>row.destination).map(row=>row.locale);
  assert.deepEqual(fs.readdirSync(dist).sort(), ['ceosuite','index.html','robots.txt','shared','workwise',
    ...(published?['cms-revision.json']:[]),...(fs.existsSync(`${dist}/sitemap.xml`)?['sitemap.xml']:[]),
    ...new Set([...Object.keys(settings.ceosuite.locales),...archiveLocales])].sort());
  for(const locale of Object.keys(settings.ceosuite.locales))assert.ok(fs.existsSync(`${dist}/${locale}/index.html`));
  for(const locale of Object.keys(settings.workwise.locales))assert.ok(fs.existsSync(`${dist}/workwise/${locale}/index.html`));
  for (const file of [
    'ceosuite/index.html', 'ceosuite/contact-us.html',
    'ceosuite/locations.html',
    'workwise/index.html', 'workwise/get-in-touch.html',
    'shared/js/navigation.js', 'shared/js/env.generated.js',
    'shared/js/office-globe.js', 'shared/css/brand-design.css',
  ]) assert.ok(fs.statSync(`${dist}/${file}`).size > 0, file);
});

test('every public locale URL has identical rendered and Render entry pages', async () => {
  let count=0;
  const targets=new Map();
  const redirects=new Set();
  for(const {brand,row,aliases} of context.retired||[]){
    if(!context.offices[brand][row.office.redirect])continue;
    for(const [file,original] of aliases)for(const locale of Object.keys(settings[brand].locales)){
      for(const slug of [original.slug,routeSlug(brand,file,locale,context)]) redirects.add(prefix(brand,locale)+slug+'/index.html');
    }
  }
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(settings[brand].locales)){
    for(const [internal,row] of Object.entries(routes[brand])){
      if(row.query || row.locales&&!row.locales.includes(locale))continue;
      for(const slug of [row.slug,routeSlug(brand,internal,locale,context)]){
        const route=prefix(brand,locale)+(slug?slug+'/':'')+'index.html';
        if(!targets.has(route)) targets.set(route,{route,internal,brand,locale,slug:row.slug});
      }
    }
  }
  const pages=[...targets.values()];
  // Bound concurrent reads so regional expansion does not serialize thousands of disk waits.
  for(let offset=0;offset<pages.length;offset+=16){
    await Promise.all(pages.slice(offset,offset+16).map(async ({route,internal,brand,locale,slug})=>{
      const deployed=await fs.promises.readFile(dist+route,'utf8');
      if(redirects.has(route)){
        assert.match(deployed,/<meta http-equiv="refresh"/);
        count++;
        return;
      }
      const local='<!-- Generated locale route; edit the original brand page, then run npm run routes:local. -->\n'+renderLocalePage({brand,locale,internal,slug},context);
      assert.equal(local,deployed,route);
      assert.ok(local.startsWith('<!-- Generated locale route;'),route);
      // Legacy partials are HTML fragments fetched by widgets, without an html element.
      if (/<html\b/i.test(local)) assert.ok(local.includes(`data-route-page="${routes[brand][internal].contentAlias||internal}"`),route);
      count++;
    }));
  }
  assert.equal(count,pages.length);
  assert.ok(count>(context.settings?0:2000),'All locale routes must be covered, not only homepages');
  const blueprint=fs.readFileSync(new URL('../render.yaml',import.meta.url),'utf8');
  assert.match(blueprint,/buildCommand: npm run build/);
  assert.match(blueprint,/staticPublishPath: \.\/dist/);
  assert.doesNotMatch(blueprint,/source: ["']?\/\*/,'Do not hide missing routes behind a catch-all');
});

test('hosting contact variables override defaults without exposing unrelated secrets', () => {
  const values = {
    CEOSUITE_WHATSAPP_NUMBER: '+65 1234 5678',
    CEOSUITE_CONTACT_EMAIL: ' ceo@example.test ',
    WORKWISE_WHATSAPP_NUMBER: '+852 1234 5678',
    WORKWISE_CONTACT_EMAIL: 'work@example.test',
    DEPLOY_TEST_SECRET: 'must-not-reach-browser',
  };
  const original = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  try {
    Object.assign(process.env, values);
    const script = buildEnvScript();
    const config = JSON.parse(script.slice(script.indexOf('{'), script.lastIndexOf('}') + 1));
    assert.deepEqual(config, {
      ceosuite: { whatsapp: '6512345678', email: 'ceo@example.test' },
      workwise: { whatsapp: '85212345678', email: 'work@example.test' },
    });
    assert.ok(!script.includes(values.DEPLOY_TEST_SECRET));
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('SITE_URL drives robots.txt and sitemap.xml without touching page markup', async () => {
  const { resolveSiteUrl, buildRobots, buildSitemap } = await import('./seo.mjs');
  assert.equal(resolveSiteUrl({ SITE_URL: 'example.test/' }), 'https://example.test');
  assert.equal(resolveSiteUrl({ SITE_URL: 'https://www.example.test/ignored/path' }), 'https://www.example.test');
  assert.match(buildRobots('https://example.test'), /Sitemap: https:\/\/example\.test\/sitemap\.xml/);
  assert.doesNotMatch(buildRobots(''), /Sitemap:/);
  const sitemap = buildSitemap('https://example.test');
  assert.match(sitemap, /<loc>https:\/\/example\.test\/en-sg\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/example\.test\/workwise\/en-hk\/<\/loc>/);
});
