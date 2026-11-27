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
  test(brand+': shortcut and enquiry share WhatsApp routing',async()=>{
    const {api,context}=setup(brand);
    const {window}=context;
    await api.ready;
    const primary={region:'home',channels:[{icon:'whatsapp',href:'https://wa.me/6500000001'}]};
    const regional={region:'other',channels:[{icon:'whatsapp',href:'https://wa.me/6600000001'}]};
    const config={defaultLocale:'en-home',locales:{'en-home':primary,'en-other':regional},
      regions:[{code:'other',name:'Thailand',defaultLocale:'en-other'}]};
    const assertRouting=(expected,vars)=>{
      const destination='https://wa.me/'+expected;
      assert.equal(api.whatsAppLink(),destination);
      assert.equal(api.urlFor('whatsapp','general',vars).split('?')[0],destination);
    };

    api.configureWhatsApp(config,'en-home');
    assertRouting('6500000000');
    assert.equal(api.urlFor('whatsapp','general',{country:'Thailand'}).split('?')[0],'https://wa.me/6600000001');
    api.configureWhatsApp(config,'en-other');
    assertRouting('6600000001');
    window.CMS_PUBLISHED={contact:{main:{whatsapp:'6500000002'}}};
    assertRouting('6500000002');
    window.CMSContactFor=()=>({whatsapp:'6600000002'});
    assertRouting('6600000002');
    window.CMSContactFor=undefined;
    window.CMS_PUBLISHED=undefined;
    window.__ENV__[brand].whatsapp='';
    api.configureWhatsApp(config,'en-home');
    assertRouting('6500000001');
    api.configureWhatsApp(config,'missing');
    assert.equal(api.whatsAppLink(),'');
    assert.equal(api.isConfigured('whatsapp'),false);
  });

  test(brand+': every external template renders introductions and labeled details with shorter WhatsApp copy',async()=>{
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
      assert.ok(email.body.includes('My name is Alex <Lee>.'),key);
      assert.equal(email.body.split('Alex <Lee>').length,2,key+' must include the customer name once');
      assert.ok(!email.body.includes('I represent A & B.'));
      assert.ok(email.body.includes('Company Name: A & B\nCountry: Hong Kong\nState: Hong Kong\nBuilding Name: Chinachem Tower'));
      assert.ok(email.body.includes('\nNumber Of Pax: 4\n'));
      assert.ok(email.html.includes('Country: <strong>Hong Kong</strong><br>State: <strong>Hong Kong</strong>'));
      assert.ok(!email.body.includes('Hong Kong, Hong Kong'));
      assert.ok(wa.body.length<email.body.length,key+' WhatsApp should be shorter');
      for(const message of [email,wa]) {
        assert.ok(!/^(Name|Email|Phone|Contact):/m.test(message.body));
        assert.ok(/^Company Name: .+\nCountry: .+\nState: .+\nBuilding Name: .+$/m.test(message.body));
        assert.ok(!/^Office Name:/m.test(message.body));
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
        assert.ok(!/^(Company Name|Country|State|Building Name|Office Name|Number Of Pax|Preferred Dates|Preferred Time|Time Zone|Estimated Total):/m.test(empty.body));
      }
    }
    assert.equal(requests.length,Object.keys(context.window.CONTACT_TEMPLATE_FILES).length*2);
    assert.ok(requests.every(r=>r.url.includes('/'+brand+'/document-template/')&&r.options.cache==='no-store'&&!r.url.includes('Alex')));
  });

  test(brand+': optional detail rows preserve paragraphs and explicit office fields',async()=>{
    const {api}=setup(brand,path=>path.endsWith('/general-email.txt')?{text:'Subject: Enquiry\n\nHello team,\nMy name is {fullName}.\n\nCompany Name: {company}\nCountry: {country}\nState: {state}\nOffice Name: {officeName}\nNumber Of Pax: {people}\n\nPlease email me at {email}.\nYou can call me on {phone}.'}:undefined);
    await api.ready;
    const message=api.buildMessage('general',{name:'Jamie',state:'Selangor',cityChoice:'Kuala Lumpur',officeName:'Suite 8',people:0,email:'jamie@example.com',phone:'1234'});
    assert.equal(message.body,'Hello team, My name is Jamie.\n\nState: Selangor\nOffice Name: Suite 8\nNumber Of Pax: 0\n\nPlease email me at jamie@example.com. You can call me on 1234.');
    assert.ok(message.html.includes('State: <strong>Selangor</strong><br>Office Name: <strong>Suite 8</strong><br>Number Of Pax: <strong>0</strong>'));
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
