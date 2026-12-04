import assert from 'node:assert/strict';
import test from 'node:test';
import {emptySnapshot,exteriorSlot,keysOf} from './cms/snapshot.mjs';
import {fieldBase,fieldsIn,officeFile,pageFields,pageList,pageSource,repoOffices} from './cms/baseline.mjs';
import {listingPageGroup,websitePageGroups} from '../admin/public/page-navigation.js';
import {prepareSnapshot} from './cms/managed.mjs';
import {regionalSettings,renderLocalePage,routeSlug} from './locale-routes.mjs';
import {buildSitemap} from './seo.mjs';
import {listedBaseline} from './cms/listed.mjs';
import {decodeBrand} from './cms/content.mjs';

test('fixed page groups and listing editors cover each brand without duplicate routes',()=>{
  function entries(groups) {
    return groups.flatMap(group=>[...group.entries.map(([id])=>id),...entries(group.children)]);
  }
  for(const brand of ['ceosuite','workwise']) {
    const pages=pageList(brand);
    const groups=websitePageGroups(brand,pages,id=>id);
    assert.deepEqual(entries(groups).sort(),pages.filter(id=>!listingPageGroup(id)).sort());
    const offices=new Set(Object.keys(repoOffices[brand]).map(id=>officeFile(brand,id)));
    assert.ok(pages.filter(id=>listingPageGroup(id)==='offices').every(id=>offices.has(id)));
    assert.ok(entries(groups).includes(brand==='workwise'?'partials/get-in-touch.html':'partials/contact-us.html'));
    assert.ok(entries(groups).includes('404.html'));
  }
  const ceo=websitePageGroups('ceosuite',pageList('ceosuite'),id=>id);
  assert.ok(entries(ceo.find(group=>group.label==='About Us').children.filter(group=>group.label==='Resources')).includes('blog.html'));
  assert.equal(listingPageGroup('career/marketing-manager-ceo-suite.html'),'careerPages');
  assert.equal(listingPageGroup('product/meeting-room.html'),'workspacePages');
});

test('page settings group archive fields by where they appear without changing field IDs',()=>{
  for(const [brand,file,locale] of [
    ['ceosuite','blog.html','en-sg'],
    ['ceosuite','blog.html','zh-cn'],
    ['workwise','blogs.html','en-hk'],
  ]) {
    const settings=pageFields(brand,file,locale,true);
    const full=pageFields(brand,file,locale);
    const items=Object.values(settings);
    assert.ok(items.some(item=>item.section==='Page Content'&&item.editorLabel==='Page Heading'));
    assert.ok(items.some(item=>item.section==='Sort Menu'&&item.editorLabel==='Sort Option'));
    assert.equal(items.some(item=>/quote has expired|could not locate your form/i.test(item.value)),false);
    assert.ok(Object.keys(settings).every(id=>Object.hasOwn(full,id)));
    if(brand==='ceosuite') assert.ok(items.some(item=>item.section==='Category Filter'&&item.editorLabel==='Category Option'));
  }
});

const photo='ceosuite/3aebcc27-2af1-44eb-a11b-16c8d0c39a5e.png';
const edition=locale=>({name:'Test Office '+locale,city:'Auckland '+locale,address:'1 Test Street '+locale,
  headline:'Office showcase '+locale,description:'A test fixture '+locale});
const office={name:'Test Office',market:'nz',city:'Auckland',address:'1 Test Street, Auckland',
  headline:'Office showcase',description:'A test fixture.',lat:-36.85,lon:174.76,photo,
  translations:Object.fromEntries([...regionalSettings.ceosuite.regions.flatMap(region=>region.locales),'en-nz']
    .map(locale=>[locale,edition(locale)]))};
const market={name:'New Zealand',order:10,currency:'NZD',languages:['en'],defaultLanguage:'en'};

test('list edits render for both brands and keep article routes and photo ownership in sync',()=>{
  const snapshot=emptySnapshot();
  for(const [brand,locale] of [['ceosuite','en-sg'],['workwise','en-hk']]) {
    const original=listedBaseline(brand);
    const article=Object.keys(original).find(id=>id.startsWith('blog/'));
    const faq=Object.keys(original).find(id=>id.startsWith('faq/'));
    const home=original['showcase/original-1'];
    const key=photo.replace('ceosuite/',brand+'/');
    const lists=snapshot.brands[brand].lists;
    lists[article]={archived:true};
    lists[faq]={title:'Question <one>?',body:'Answer & details.'};
    lists['faq/new-question']={title:'Where to start?',body:'Ask about the workspace.',topic:original[faq].topic};
    lists['news/local-update']={title:'A <local> update',summary:'News summary',body:'An update.\n\nNext steps.',date:'2026-12-01',photo:key};
    lists['showcase/featured']={title:'Another View',office:home.office,photo:key,position:50};
    lists['clients/new-client']={title:'Added Client',photo:key,position:50};
    lists['testimonials/new-client']={title:'Added Testimonial',body:'The office met our needs.',position:50};
    const context=prepareSnapshot(snapshot);
    const html=internal=>renderLocalePage({brand,locale,internal},context);
    assert.equal(context.routes[brand][article+'.html'],undefined);
    const list=html('news.html');
    assert.match(list,/data-cms-article-sample/);
    assert.match(list,/A &lt;local&gt; update/);
    const detail=html('news/local-update.html');
    assert.match(detail,/<h1 data-cms-copy>A &lt;local&gt; update<\/h1>/);
    assert.match(detail,/<p>An update\.<\/p><p>Next steps\.<\/p>/);
    assert.match(detail,/\/shared\/cms-media\//);
    const faqPage=html(brand==='workwise'?'faqs.html':'frequently-asked-questions.html');
    assert.match(faqPage,/Question &lt;one&gt;\?/);
    assert.match(faqPage,/Ask about the workspace/);
    const index=html('index.html');
    assert.match(index,/Added Client/);
    assert.match(index,/Added Testimonial/);
    assert.match(index,/Another View/);
    if(brand==='ceosuite') assert.ok(index.indexOf('Another View')<index.indexOf('Lujiazui Finance Plaza China'));
    else assert.match(index,/data-hero-step="1"/);
    assert.ok(keysOf(snapshot).includes(key));
    lists['clients/bad']={title:'Bad',photo:'otherbrand/'+key.split('/')[1],position:0};
    assert.throws(()=>prepareSnapshot(snapshot),/photo for this website/);
    delete lists['clients/bad'];
  }
});

test('older content files load with no list edits or landing page override',()=>{
  const raw={pages:{},offices:{},markets:{},media:{},contact:{}};
  assert.deepEqual(decodeBrand(Buffer.from(JSON.stringify(raw))),{...raw,lists:{},landing:{}});
});

test('landing settings select only active CEO SUITE editions and preserve regional defaults',()=>{
  const snapshot=emptySnapshot();
  const ceo=snapshot.brands.ceosuite;
  ceo.landing.root={locale:'zh-hk'};
  const context=prepareSnapshot(snapshot);
  assert.equal(context.landingLocale,'zh-hk');
  assert.equal(context.settings.ceosuite.defaultLocale,'en-sg');
  assert.equal(context.settings.workwise.defaultLocale,'en-hk');
  ceo.markets.hk={languages:['en'],defaultLanguage:'en'};
  assert.throws(()=>prepareSnapshot(snapshot),/active country and language/);
  ceo.markets.nz=market;
  ceo.landing.root={locale:'en-nz'};
  assert.equal(prepareSnapshot(snapshot).landingLocale,'en-nz');
  ceo.landing.root={locale:'https://example.invalid/'};
  assert.throws(()=>prepareSnapshot(snapshot),/active country and language/);
  delete ceo.landing.root;
  ceo.markets.sg={languages:['zh'],defaultLanguage:'zh'};
  assert.equal(prepareSnapshot(snapshot).landingLocale,'zh-sg');
  snapshot.brands.workwise.landing.root={locale:'en-hk'};
  assert.throws(()=>prepareSnapshot(snapshot),/for ABC/);
});

test('duplicate legacy Chinese codes share a menu entry while preserving saved routes and defaults',()=>{
  const snapshot=emptySnapshot();
  const markets=snapshot.brands.ceosuite.markets;
  markets.sg={languages:['zh','en','zh-hans','zh-hant'],defaultLanguage:'en'};
  markets.hk={languages:['zh','zh-hant','en'],defaultLanguage:'zh-hant'};
  const {settings}=prepareSnapshot(snapshot);
  const singapore=settings.ceosuite.regions.find(region=>region.code==='sg');
  const hongKong=settings.ceosuite.regions.find(region=>region.code==='hk');
  assert.deepEqual(singapore.locales,['zh-sg','en-sg','zh-hant-sg']);
  assert.deepEqual(hongKong.locales,['zh-hant-hk','en-hk']);
  assert.equal(hongKong.defaultLocale,'zh-hant-hk');
  assert.ok(settings.ceosuite.locales['zh-hans-sg']);
  assert.ok(settings.ceosuite.locales['zh-hk']);
});

test('article edits and removals follow legacy regional variants',()=>{
  const snapshot=emptySnapshot();
  const {lists}=snapshot.brands.ceosuite;
  lists['news/instant-office-2']={title:'Instant Office Updated'};
  const context=prepareSnapshot(snapshot);
  const html=renderLocalePage({brand:'ceosuite',locale:'en-sg',internal:'news/instant-office.html'},context);
  assert.match(html,/Instant Office Updated/);
  lists['news/instant-office-2']={archived:true};
  const archived=prepareSnapshot(snapshot);
  assert(!Object.hasOwn(archived.routes.ceosuite,'news/instant-office.html'));
  assert(!Object.hasOwn(archived.routes.ceosuite,'news/instant-office-2.html'));
});

test('CEO SUITE testimonial edits follow the reused carousel on About Us',()=>{
  const snapshot=emptySnapshot();
  const {lists}=snapshot.brands.ceosuite;
  lists['testimonials/original-1']={archived:true};
  lists['testimonials/original-2']={body:'Updated approved testimonial.'};
  const context=prepareSnapshot(snapshot);
  for(const internal of ['index.html','about-us.html']) {
    const html=renderLocalePage({brand:'ceosuite',locale:'en-sg',internal},context);
    assert.match(html,/Updated approved testimonial\./);
    assert.doesNotMatch(html,/<strong>Percy Chin<\/strong>/);
  }
});

test('fixed home fields include showcase prices and use a language edition for Work Wise workspace tabs',()=>{
  const ceo=Object.values(pageFields('ceosuite','index.html','en-sg',true));
  assert(ceo.some(field=>field.section==='Premium Workspace'&&field.label==='Price'));
  assert(!ceo.some(field=>field.kind==='photo'&&field.label==='Centennial Tower Singapore'));
  const brand='workwise', page='index.html', locale='en-hk';
  const fields=Object.entries(pageFields(brand,page,locale,true));
  const fieldId=slot=>fields.find(([,field])=>field.space==='virtual-office'&&field.slot===slot)[0];
  for(const space of ['private-offices','meeting-room','virtual-office']) {
    assert(fields.some(([key,item])=>key.startsWith('photo-')&&item.space===space&&item.kind==='photo'));
  }
  const newPhoto=photo.replace('ceosuite/','workwise/');
  const snapshot=emptySnapshot();
  snapshot.brands[brand].pages[page]={[locale]:{[fieldId('price')]:'HKD 1,000 / Month',
    [fieldId('image')]:newPhoto,[fieldId('alt')]:'Office reception',[fieldId('perk0')]:'Reception support'}};
  const context=prepareSnapshot(snapshot);
  assert.deepEqual(context.publicData[brand].homeSpaceCopy[locale]['virtual-office'],{
    price:'HKD 1,000 / Month',image:'/shared/cms-media/'+newPhoto,alt:'Office reception',perk0:'Reception support',
  });
  assert(keysOf(snapshot).includes(newPhoto));
  assert.match(renderLocalePage({brand,locale,internal:page},context),/data-cms-locale="en-hk"/);
  assert.equal(context.publicData[brand].homeSpaceCopy['zh-hk'],undefined);
});

test('an empty snapshot leaves all site route and locale renderers in default mode',()=>{
  assert.deepEqual(prepareSnapshot(emptySnapshot()),{});
});

test('managed locale copy is escaped, identified and stays local to its requested edition',()=>{
  const snapshot=emptySnapshot();
  const page='index.html', brand='ceosuite', locale='zh-sg';
  const fields=Object.entries(fieldsIn(pageSource(brand,page,locale)));
  const field=fields.find(([,row])=>row.label==='Heading')[0];
  const traditional='zh-hant-sg';
  snapshot.brands[brand].pages[page]={
    [locale]:{[field]:'新办公室 <Suite> & more'},
    [traditional]:{[field]:'傳統中文辦公室'},
  };
  const context=prepareSnapshot(snapshot);
  assert.match(renderLocalePage({brand,locale:traditional,internal:page},context),/data-cms-copy="">[^<]*傳統中文辦公室/);
  assert.doesNotMatch(renderLocalePage({brand,locale,internal:page},context),/傳統中文辦公室/);
  assert.match(renderLocalePage({brand,locale,internal:page},context),/data-cms-copy="">[^<]*新办公室 &lt;Suite&gt; &amp; more/);
  assert.doesNotMatch(renderLocalePage({brand,locale:'en-sg',internal:page},context),/新办公室 &lt;Suite&gt;/);
  assert.equal(renderLocalePage({brand:'workwise',locale:'en-hk',internal:page},context),
    renderLocalePage({brand:'workwise',locale:'en-hk',internal:page}));
});

test('CMS page edits take precedence over localized ABC and XYZ copy',()=>{
  const index='index.html';
  for(const [brand,locale,name] of [['ceosuite','zh-sg','ABC'],['workwise','zh-hk','XYZ']]) {
    const snapshot=emptySnapshot();
    const route={brand,locale,internal:index};
    const branded=Object.entries(pageFields(brand,index,locale)).find(([,field])=>field.label==='Text'&&field.value===name);
    assert.ok(branded,`${brand} has a branded CMS text field`);
    assert.match(renderLocalePage(route,prepareSnapshot(snapshot)),new RegExp(`>${name}<`));

    snapshot.brands[brand].pages[index]={[locale]:{[branded[0]]:'Custom '+name+' heading'}};
    const published=renderLocalePage(route,prepareSnapshot(snapshot));
    assert.match(published,new RegExp(`data-cms-copy=""[^>]*>\\s*(?:<span[^>]*><\\/span>)?Custom ${name} heading`));
  }
});

test('markets and offices share validated data, with stable routes and explicit archival',()=>{
  const snapshot=emptySnapshot();
  snapshot.brands.ceosuite.markets.nz=market;
  snapshot.brands.ceosuite.offices['test-office']=office;
  const context=prepareSnapshot(snapshot);
  assert.equal(context.offices.ceosuite['test-office'].record.translations['zh-sg'].name,'Test Office zh-sg');
  assert.equal(context.offices.ceosuite['test-office'].record.translations['en-nz'].address,'1 Test Street en-nz');
  const route={brand:'ceosuite',locale:'en-nz',internal:'location/test-office.html'};
  assert.equal(routeSlug(route.brand,route.internal,route.locale,context),'location/test-office');
  const shown=renderLocalePage(route,context);
  assert.match(shown,/data-cms-office="test-office"/);
  assert.match(shown,/<title>Test Office en-nz \| ABC<\/title>/);
  assert.match(shown,/<link rel="canonical" href="\/en-nz\/location\/test-office\/">/);
  assert.match(buildSitemap('https://preview.example',context),/\/en-nz\/location\/test-office\//);
  assert.doesNotMatch(buildSitemap('https://preview.example',context),/\/workwise\/en-hk\/location\/test-office\//);
  snapshot.brands.ceosuite.offices['test-office']={...office,name:'Renamed',address:'2 Test Street, Auckland'};
  assert.equal(prepareSnapshot(snapshot).routes.ceosuite[route.internal].slug,'location/test-office');
  snapshot.brands.ceosuite.markets.nz={...market,archived:true};
  assert.throws(()=>prepareSnapshot(snapshot),/explicitly archive/);
  snapshot.brands.ceosuite.offices['test-office'].archived=true;
  const archived=prepareSnapshot(snapshot);
  assert.equal(archived.routes.ceosuite[route.internal],undefined);
  assert.equal(archived.settings.ceosuite.locales['en-nz'],undefined);
  assert.deepEqual(keysOf(snapshot),[]);
  snapshot.brands.ceosuite.offices['test-office'].archived=false;
  snapshot.brands.ceosuite.markets.nz.archived=false;
  assert.equal(prepareSnapshot(snapshot).routes.ceosuite[route.internal].slug,'location/test-office');
});

test('office, media and URL collisions are rejected at publication',()=>{
  const snapshot=emptySnapshot();
  snapshot.brands.workwise.offices['foreign-office']=office;
  assert.throws(()=>prepareSnapshot(snapshot),/Hong Kong/);
  snapshot.brands.workwise.offices={};
  snapshot.brands.ceosuite.offices['kyobo-building-2']=office;
  assert.throws(()=>prepareSnapshot(snapshot),/URL is already in use/);
  snapshot.brands.ceosuite.offices={};
  snapshot.brands.ceosuite.media[exteriorSlot]=photo;
  assert.ok(keysOf(snapshot).includes(photo));
  snapshot.brands.ceosuite.offices['centennial-tower']={archived:true};
  const archived=prepareSnapshot(snapshot);
  assert.equal(archived.routes.ceosuite['location/centennial-tower.html'],undefined);
  assert.doesNotMatch(renderLocalePage({brand:'ceosuite',locale:'en-sg',internal:'index.html'},archived),
    /data-destination="[^"]*\/centennial-tower\.html"/);
  assert.doesNotMatch(renderLocalePage({brand:'ceosuite',locale:'en-sg',internal:'locations.html'},archived),
    /(?:href|data-product-permalink)="[^"]*\/location\/centennial-tower\.html"/);
  assert.deepEqual(keysOf(snapshot),[]);
  assert.ok(repoOffices.ceosuite['centennial-tower'].pin.exteriorPhotos.includes(repoOffices.ceosuite['centennial-tower'].pin.image));
});

test('a new Work Wise office has only Hong Kong editions while historical routes survive',()=>{
  const snapshot=emptySnapshot();
  const wisePhoto=photo.replace('ceosuite/','workwise/');
  snapshot.brands.workwise.offices['new-hk-office']={...office,market:'hk',city:'Hong Kong',photo:wisePhoto,
    translations:Object.fromEntries(regionalSettings.workwise.regions[0].locales.map(locale=>[locale,edition(locale)]))};
  const context=prepareSnapshot(snapshot);
  assert.equal(context.offices.workwise['new-hk-office'].record.translations['zh-hk'].name,'Test Office zh-hk');
  assert.deepEqual(context.routes.workwise['location/new-hk-office.html'].locales,['en-hk','zh-hk','zh-hans']);
  assert.match(buildSitemap('https://preview.example',context),/\/workwise\/zh-hk\/location\/new-hk-office\//);
  assert.doesNotMatch(buildSitemap('https://preview.example',context),/\/workwise\/en-sg\/location\/new-hk-office\//);
  assert.ok(context.settings.workwise.locales['en-sg']);
});


test('private visual bindings preserve distinct text fields and escape editable text',()=>{
  const html='<html><head><title>Title</title></head><body><main><h1>Same</h1><p>Same</p></main></body></html>';
  const fields=fieldsIn(html);
  const ids=Object.keys(fields).filter(id=>fields[id].value==='Same');
  assert.equal(ids.length,2);
  const privateHtml=fieldsIn(html,{[ids[0]]:'<script>test</script>'},true);
  assert(privateHtml.includes('data-cms-field="'+ids[0]+'"'));
  assert(privateHtml.includes('data-cms-field="'+ids[1]+'"'));
  assert(privateHtml.includes('&lt;script&gt;test&lt;/script&gt;'));
  assert(!privateHtml.includes('<title><span'));
  assert(!fieldsIn(html,{}).includes('data-cms-field'));
});

test('photo fields survive locale URL normalization and publish the replacement, alternative text and search description',()=>{
  const base=fieldBase('ceosuite','index.html');
  const photoMarkup=src=>'<html><head><title>Title</title></head><body><main><picture>'+
    '<source srcset="/shared/old-large.jpg"><img src="'+src+'" srcset="/shared/old.jpg" alt="Old"></picture></main></body></html>';
  const catalog=fieldsIn(photoMarkup('../shared/old.jpg'),undefined,false,base);
  const id=Object.keys(catalog).find(key=>catalog[key].kind==='photo');
  const edits={[id]:photo,[catalog[id].altId]:'A "new" photo','meta-description-new':'A new <summary>'};
  const publicHtml=fieldsIn(photoMarkup('/shared/old.jpg'),edits,false,base);
  assert.match(publicHtml,/src="\/shared\/cms-media\//);
  assert.doesNotMatch(publicHtml,/srcset=|data-cms-photo/);
  assert.match(publicHtml,/alt="A &quot;new&quot; photo"/);
  assert.match(publicHtml,/content="A new &lt;summary&gt;"/);
  const visual=fieldsIn(photoMarkup('/shared/old.jpg'),edits,true,base);
  assert(visual.includes('data-cms-photo="'+id+'"'));
  assert.match(visual,/src="\/shared\/old.jpg"/);
});

test('page field overrides survive unrelated markup and explicitly keyed copy changes',()=>{
  const before='<main><h1>Workspace headline</h1><p>Original summary</p></main>';
  const after='<main><aside></aside><h1 data-cms-key="workspace-title">Workspace headline</h1><p>Original summary</p></main>';
  const old=Object.keys(fieldsIn(before))[0];
  assert.match(fieldsIn(after,{[old]:'Saved heading'}),/Saved heading/);
  const keyed=Object.keys(fieldsIn(after))[0];
  assert.match(fieldsIn(after.replace('Workspace headline','New source heading'),{[keyed]:'Saved heading'}),/Saved heading/);
  const ambiguous='<main><div></div><h1>Workspace headline</h1><h1>Workspace headline</h1></main>';
  assert.doesNotMatch(fieldsIn(ambiguous,{[old]:'Saved heading'}),/Saved heading/);
});

test('news and archive settings render by edition with safe article formatting',()=>{
  const brand='workwise';
  const snapshot=emptySnapshot();
  snapshot.brands[brand].lists['news/office-update']={
    title:'English news',date:'2026-12-01',body:'## Office update\n- [Contact us](/workwise/en-hk/)\n- [Unsafe](javascript:alert)\n\n<example>',
    bodyFormat:'markdown',translations:{'zh-hk':{title:'辦公室新聞',summary:'辦公室摘要',body:'## 辦公室消息\n- 會議室'}},
  };
  snapshot.brands[brand].lists['news-settings/archive']={
    title:'Workspace News',summary:'Updates from our workspaces',translations:{'zh-hk':{title:'工作空間新聞',summary:'工作空間更新'}},
  };
  const context=prepareSnapshot(snapshot);
  const article=locale=>renderLocalePage({brand,locale,internal:'news/office-update.html'},context);
  assert.match(article('en-hk'),/<h2>Office update<\/h2><ul><li><a href="/);
  assert.match(article('en-hk'),/&lt;example&gt;/);
  assert.doesNotMatch(article('en-hk'),/href="javascript:/i);
  assert.match(article('zh-hk'),/<h1 data-cms-copy>辦公室新聞<\/h1>/);
  assert.match(article('zh-hk'),/<h2>辦公室消息<\/h2><ul><li>會議室<\/li><\/ul>/);
  const archive=renderLocalePage({brand,locale:'zh-hk',internal:'news.html'},context);
  assert.match(archive,/工作空間新聞/);
  assert.match(archive,/content="工作空間更新"/);
  assert.match(archive,/辦公室新聞/);
  assert.match(article('zh-hans'),/English news/);
});

test('CMS careers and Work Wise listings publish detail pages, directory links and booking categories',()=>{
  const snapshot=emptySnapshot();
  snapshot.brands.ceosuite.lists['career/fixture-new-role']={
    title:'Fixture Operations Role',body:'## Responsibilities\n- Welcome guests',bodyFormat:'markdown',area:'Singapore',
    applicationLink:'https://example.test/apply',
  };
  snapshot.brands.workwise.lists['workspace/fixture-new-room']={
    title:'Fixture Meeting Space',summary:'A new meeting space',body:'A description',workspaceType:'meeting-room',price:'HKD 200 per hour',
    translations:{'zh-hk':{title:'會議室測試',body:'## 會議室資料'}},
  };
  const context=prepareSnapshot(snapshot);
  const page=(brand,locale,internal)=>renderLocalePage({brand,locale,internal},context);
  assert.match(page('ceosuite','en-sg','careers.html'),/href="\/ceosuite\/career\/fixture-new-role\.html">Fixture Operations Role/);
  const vacancy=page('ceosuite','en-sg','career/fixture-new-role.html');
  assert.match(vacancy,/<h1>Fixture Operations Role<\/h1>/);
  assert.match(vacancy,/<h2>Responsibilities<\/h2><ul><li>Welcome guests<\/li><\/ul>/);
  assert.match(vacancy,/href="https:\/\/example\.test\/apply">Apply/);
  assert.match(page('workwise','zh-hk','spaces.html'),/href="\/workwise\/product\/fixture-new-room\.html">會議室測試/);
  const room=page('workwise','zh-hk','product/fixture-new-room.html');
  assert.match(room,/<h1>會議室測試<\/h1>/);
  assert.match(room,/HKD 200 per hour/);
  assert.match(room,/href="\/workwise\/get-in-touch\.html\?type=booking&amp;space=Meeting\+Room#workspace-booking"/);
  assert.match(buildSitemap('https://preview.example',context),/\/workwise\/zh-hk\/product\/fixture-new-room\//);
  assert.doesNotMatch(buildSitemap('https://preview.example',context),/\/workwise\/en-sg\/product\/fixture-new-room\//);

  const invalid=structuredClone(snapshot);
  invalid.brands.workwise.lists['workspace/fixture-new-room'].workspaceType='unknown';
  assert.throws(()=>prepareSnapshot(invalid),/existing booking category/);
  invalid.brands.workwise.lists['workspace/fixture-new-room'].workspaceType='meeting-room';
  invalid.brands.ceosuite.lists['career/fixture-new-role'].applicationLink='javascript:invalid';
  assert.throws(()=>prepareSnapshot(invalid),/HTTPS application link/);

  snapshot.brands.ceosuite.lists['career/fixture-new-role']={archived:true};
  snapshot.brands.ceosuite.lists['career/marketing-manager-ceo-suite']={archived:true};
  const archived=prepareSnapshot(snapshot);
  assert.equal(archived.routes.ceosuite['career/fixture-new-role.html'],undefined);
  assert.equal(archived.routes.ceosuite['career/marketing-manager-ceo-suite.html'],undefined);
  assert.doesNotMatch(renderLocalePage({brand:'ceosuite',locale:'en-sg',internal:'careers.html'},archived),
    /href="[^"]*career\/(?:fixture-new-role|marketing-manager-ceo-suite)/);
});
