import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {csp,securityHeaders} from './security-policy.mjs';
import {isPublicPath,isPublicRealPath} from './preview-policy.mjs';
import {regionalSettings} from './locale-routes.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const localeNames=new Set(Object.keys(regionalSettings.ceosuite.locales));
function pages(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!localeNames.has(e.name)?pages(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(dir,e.name)]:[]);}
test('preview rejects private roots, Windows separators/casing and symlink destinations',()=>{
  for(const value of ['/scripts/serve.mjs','/scripts\\serve.mjs','/Scripts/serve.mjs','/docs/scans/report.md','/.env','/shared/../.env'])assert.equal(isPublicPath(value),false,value);
  assert.equal(isPublicPath('/shared/js/navigation.js'),true);
  assert.equal(isPublicRealPath(root,path.join(root,'.env')),false);
  assert.equal(isPublicRealPath(root,path.resolve(root,'../outside.txt')),false);
  assert.equal(isPublicRealPath(root,path.join(root,'scripts/serve.mjs')),false);
});
test('source pages have no executable staging destinations, inline handlers or inline scripts',()=>{
  for(const file of [path.join(root,'index.html'),...pages(path.join(root,'ceosuite')),...pages(path.join(root,'workwise'))]){
    const text=fs.readFileSync(file,'utf8');if(text.startsWith('<!-- Generated locale route;'))continue;
    assert.doesNotMatch(text,/https?:\/\/prelive\.ceosuite\.com/,file);
    assert.doesNotMatch(text,/\son(?:click|change|submit|error|load)=/i,file);
    for(const [,attrs,body] of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
      if(body.trim()&&!/type=["']application\/(?:ld\+)?json["']/i.test(attrs))assert.match(attrs,/\bsrc=/,file);
    }
    for(const [tag] of text.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi))assert.match(tag,/\brel=["'][^"']*noopener/,file);
  }
});
test('both theme bundles embed the pinned upstream Swiper distribution and block prototype pollution',()=>{
  const manifest=JSON.parse(read('shared/js/vendor/swiper-version.json'));
  assert.equal(manifest.version,'14.4.0');
  for(const name of ['wp-content/themes/ceo-suite','workwise/wp-content/themes/ceo-suite-workwise']){
    const source=read(`shared/site-assets/prelive.ceosuite.com/${name}/js/app.js`);
    assert.doesNotMatch(source,/Swiper 11\.0\.7|Local security backport/);
    const payload=source.split('/* BEGIN PINNED SWIPER */\n')[1].split('/* END PINNED SWIPER */')[0];
    assert.equal(createHash('sha256').update(payload).digest('hex'),manifest.embeddedPayloadSHA256);
    const extract=name=>{const start=payload.indexOf('function '+name+'(');assert.ok(start>=0,name);const end=payload.indexOf('\n    function ',start+1);return payload.slice(start,end);};
    const context=vm.createContext({});
    vm.runInContext(`${extract('isNode')} ${extract('isObject')} ${extract('extend')}
      Array.prototype.indexOf=()=>-1;Array.prototype.filter=function(){return this};
      const payload=JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"safe":{"value":42}}');
      const result=extend({},payload); if({}.polluted||result.safe.value!==42||Object.hasOwn(result,'constructor'))throw Error('pollution');`,context);
  }
});
test('Render headers match the local policy and CSP forbids inline script and eval',()=>{
  const rules=read('render.yaml').matchAll(/^[ \t]*- path: \/\*\r?\n[ \t]+name: ([^\r\n]+)\r?\n[ \t]+value: ([^\r\n]+)$/gm);
  const headers=Object.fromEntries(Array.from(rules,([,name,value])=>[name,value.startsWith('"')?JSON.parse(value):value]));
  assert.deepEqual(headers,{...securityHeaders,'Strict-Transport-Security':'max-age=31536000'});
  assert.match(csp,/script-src 'self';/);assert.match(csp,/frame-ancestors 'self'/);
  assert.doesNotMatch(csp,/unsafe-eval/);
});
test('extracted script settings contain no ordinary or JSON-escaped staging origins',()=>{
  const directory=path.join(root,'shared/js/recovered-inline');
  for(const name of fs.readdirSync(directory).filter(name=>name.endsWith('.js'))){
    assert.doesNotMatch(fs.readFileSync(path.join(directory,name),'utf8'),/https?:.{0,8}prelive\.ceosuite\.com/i,name);
  }
});
