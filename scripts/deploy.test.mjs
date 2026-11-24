import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildEnvScript } from './env.mjs';
import {ROOT,regionalSettings,routeCatalog,prefix,renderLocalePage} from './locale-routes.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

test('Render export contains both brands, nested pages and shared modules only', () => {
  assert.deepEqual(fs.readdirSync(dist).sort(), ['ceosuite','index.html','robots.txt','shared','workwise',...(fs.existsSync(`${dist}/sitemap.xml`)?['sitemap.xml']:[]),...Object.keys(regionalSettings.ceosuite.locales)].sort());
  for(const locale of Object.keys(regionalSettings.ceosuite.locales))assert.ok(fs.existsSync(`${dist}/${locale}/index.html`));
  for(const locale of Object.keys(regionalSettings.workwise.locales))assert.ok(fs.existsSync(`${dist}/workwise/${locale}/index.html`));
  for (const file of [
    'ceosuite/index.html', 'ceosuite/contact-us.html',
    'ceosuite/location-listing/index--ce2f6dbda6.html',
    'workwise/index.html', 'workwise/get-in-touch.html',
    'shared/js/navigation.js', 'shared/js/env.generated.js',
    'shared/js/office-globe.js', 'shared/css/brand-design.css',
  ]) assert.ok(fs.statSync(`${dist}/${file}`).size > 0, file);
});

test('every public locale URL has identical rendered and Render entry pages', async () => {
  let count=0;
  const pages=[];
  for(const brand of ['ceosuite','workwise'])for(const locale of Object.keys(regionalSettings[brand].locales)){
    for(const [internal,row] of Object.entries(routeCatalog[brand])){
      if(row.query)continue;
      const route=prefix(brand,locale)+row.slug+(row.slug?'/':'')+'index.html';
      pages.push({route,internal,brand,locale,slug:row.slug});
    }
  }
  // Bound concurrent reads so regional expansion does not serialize thousands of disk waits.
  for(let offset=0;offset<pages.length;offset+=16){
    await Promise.all(pages.slice(offset,offset+16).map(async ({route,internal,brand,locale,slug})=>{
      const local='<!-- Generated locale route; edit the original brand page, then run npm run routes:local. -->\n'+renderLocalePage({brand,locale,internal,slug});
      const deployed=await fs.promises.readFile(dist+route,'utf8');
      assert.equal(local,deployed,route);
      assert.ok(local.startsWith('<!-- Generated locale route;'),route);
      // Legacy partials are HTML fragments fetched by widgets, without an html element.
      if (/<html\b/i.test(local)) assert.ok(local.includes(`data-route-page="${routeCatalog[brand][internal].contentAlias||internal}"`),route);
      count++;
    }));
  }
  assert.ok(count>2000,'All locale routes must be covered, not only homepages');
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
