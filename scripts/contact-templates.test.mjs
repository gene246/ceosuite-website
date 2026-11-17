import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

function setup(brand, respond) {
  const requests=[], opened=[], notices=[];
  const toast={classList:{add(){},remove(){}},set textContent(value){notices.push(value);}};
  const context=vm.createContext({
    URL, AbortController, setTimeout, clearTimeout, console,
    window:{
      __ENV__:{[brand]:{email:'enquiries@example.com',whatsapp:'6500000000'}},
      location:{href:''},
      open(url){
        const tab={location:{href:url},opener:{},closed:false,close(){this.closed=true;}};
        opened.push(tab);return tab;
      }
    },
    document:{
      currentScript:{src:'https://example.com/'+brand+'/data/contact-templates.js'},
      documentElement:{getAttribute:()=>brand},readyState:'loading',addEventListener(){},
      getElementById:()=>toast,querySelectorAll:()=>[]
    },
    async fetch(url,options){
      requests.push({url:String(url),options});
      const pathname=new URL(url).pathname.slice(1);
      const custom=await respond?.(pathname);
      return {
        ok:custom?.ok??true,
        headers:{get:()=>custom?.type||'text/plain; charset=utf-8'},
        text:async()=>custom?.text??readFileSync(pathname,'utf8')
      };
    }
  });
  vm.runInContext(readFileSync(brand+'/data/contact-templates.js','utf8'),context);
  vm.runInContext(readFileSync('shared/js/contact.js','utf8'),context);
  return {context,api:context.window.Contact,requests,opened,notices};
}

for(const brand of ['ceosuite','workwise']) {
  test(brand+': every external template renders paragraphs, retains details and uses shorter WhatsApp copy',async()=>{
    const {api,context,requests}=setup(brand);
    await api.ready;
    const vars={
      name:'Alex <Lee>',company:'A & B',country:'Hong Kong',cityChoice:'Hong Kong',
      location:'Chinachem Tower',dates:'2026-11-21, 2026-11-22',date:'2026-11-21',
      timeRange:'09:00–18:00',time:'09:00',timeZone:'Asia/Hong_Kong',
      email:'alex@example.com',phone:'+852 12345678',contact:'Alex on Signal',
      people:'4',duration:'Full Day',estimate:'HKD 312',service:'Private Office',
      property:'Example Tower',askingRent:'HKD 10,000',startDate:'2026-12-01',
      job:'Operations Manager',message:'Please arrange <script>alert(1)</script> access.',
      remark:'Step-free access, please.',notes:'Please confirm the entrance.'
    };
    for(const key of Object.keys(context.window.CONTACT_TEMPLATE_FILES)) {
      const email=api.buildMessage(key,vars),wa=api.buildMessage(key,vars,'whatsapp');
      assert.ok(email.body.includes('My name is Alex <Lee>. I represent A & B.'),key);
      assert.ok(!email.body.includes('Hong Kong, Hong Kong'));
      assert.ok(wa.body.length<email.body.length,key+' WhatsApp should be shorter');
      for(const message of [email,wa]) {
        assert.ok(!/^(Name|Email|Phone|Contact|Office|Preferred Date):/m.test(message.body));
        assert.ok(!/\{\w+\}|undefined|null/.test(message.body));
        for(const value of ['Chinachem Tower','2026-11-21, 2026-11-22','09:00–18:00','Asia/Hong_Kong','HKD 312','alex@example.com','+852 12345678','Step-free access']) assert.ok(message.body.includes(value),key+' missing '+value);
        assert.equal(message.body.split('2026-11-21').length,2);
      }
      assert.ok(wa.body.includes('*Alex <Lee>*'));
      assert.ok(email.html.includes('<strong>Alex &lt;Lee&gt;</strong>'));
      assert.ok(!email.html.includes('<script>'));
      assert.ok(!email.body.includes('Subject:'));
      const emailUrl=api.urlFor('email',key,vars);
      assert.ok(emailUrl.startsWith('mailto:'));
      assert.equal(new URL(emailUrl).searchParams.get('body').replace(/\r\n/g,'\n'),email.body);
      assert.equal(new URL(api.urlFor('whatsapp',key,vars)).searchParams.get('text'),wa.body);
      for(const channel of ['email','whatsapp']) {
        const empty=api.buildMessage(key,{},channel);
        assert.ok(!/\{\w+\}|undefined|null|My name is|My preferred office|I'm with/.test(empty.body));
        assert.ok(!/[-–—]\s*$/.test(empty.subject));
      }
    }
    assert.equal(requests.length,Object.keys(context.window.CONTACT_TEMPLATE_FILES).length*2);
    assert.ok(requests.every(r=>r.url.includes('/'+brand+'/document-template/')&&r.options.cache==='no-store'&&!r.url.includes('Alex')));
  });

  test(brand+': edited text is fetched without a JavaScript wording change',async()=>{
    const {api}=setup(brand,path=>path.endsWith('/tour-email.txt')?{text:'Subject: A new tour message\n\nDear team,\n\nPlease arrange a visit for {fullName}.\n\nThis wording was edited in the text file.'}:undefined);
    await api.ready;
    assert.equal(api.buildMessage('tour',{name:'Jamie'}).body,'Dear team,\n\nPlease arrange a visit for Jamie.\n\nThis wording was edited in the text file.');
  });

  test(brand+': slow WhatsApp loading reserves a tab during the click',async()=>{
    let release;
    const gate=new Promise(resolve=>{release=resolve;});
    const {api,opened}=setup(brand,()=>gate);
    const result=api.send('whatsapp','tour',{name:'Jamie'});
    assert.equal(opened.length,1);
    assert.equal(opened[0].location.href,'about:blank');
    assert.equal(opened[0].opener,null);
    release();
    assert.equal(await result,true);
    assert.ok(opened[0].location.href.startsWith('https://wa.me/'));
    assert.ok(new URL(opened[0].location.href).searchParams.get('text').includes('*Jamie*'));
    await api.ready;
  });

  test(brand+': unavailable templates fail safely and can be retried',async()=>{
    let unavailable=true;
    const {api,context,opened,notices}=setup(brand,path=>path.endsWith('/tour-whatsapp.txt')&&unavailable?{ok:false,text:''}:undefined);
    const failed=api.send('whatsapp','tour',{name:'Jamie'});
    assert.equal(await failed,false);
    assert.equal(opened[0].closed,true);
    assert.equal(context.window.location.href,'');
    assert.ok(notices.includes('Your message could not be loaded. Please try again.'));
    await api.ready;
    unavailable=false;
    assert.equal(await api.send('whatsapp','tour',{name:'Jamie'}),true);
    assert.ok(opened.at(-1).location.href.startsWith('https://wa.me/'));
  });

  test(brand+': HTML fallback pages and malformed email files are not handed off',async()=>{
    const {api,context}=setup(brand,path=>path.endsWith('/general-email.txt')?{text:'<html>Not found</html>',type:'text/html'}:path.endsWith('/tour-email.txt')?{text:'No subject header'}:undefined);
    await api.ready;
    assert.equal(await api.send('email','general',{}),false);
    assert.equal(await api.send('email','tour',{}),false);
    assert.equal(context.window.location.href,'');
  });
}
