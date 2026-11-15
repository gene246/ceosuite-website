import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

for (const brand of ['ceosuite', 'workwise']) {
  test(`${brand}: paragraphs, channel formatting, optional fields and safe HTML`, () => {
    const context = vm.createContext({window:{}, document:{documentElement:{getAttribute:()=>brand}, readyState:'loading', addEventListener(){}}});
    vm.runInContext(readFileSync(`${brand}/data/contact-templates.js`, 'utf8'), context);
    vm.runInContext(readFileSync('shared/js/contact.js', 'utf8'), context);
    const api = context.window.Contact;
    const vars = {name:'Alex <Lee>', company:'A & B', country:'Hong Kong', cityChoice:'Hong Kong', location:'Chinachem Tower', date:'2026-11-21', time:'18:00', email:'alex@example.com', phone:'+852 12345678', message:'Please arrange <script>alert(1)</script> access.'};
    for (const key of Object.keys(context.window.CONTACT_TEMPLATES)) {
      const email = api.buildMessage(key, vars);
      const wa = api.buildMessage(key, vars, 'whatsapp');
      assert.ok(email.body.includes('My name is Alex <Lee>, and I represent A & B.'));
      assert.ok(email.body.includes('Chinachem Tower in Hong Kong.'));
      assert.ok(!email.body.includes('Hong Kong, Hong Kong'));
      assert.ok(!/^(Name|Email|Phone|Preferred Date):/m.test(email.body));
      assert.ok(wa.body.includes('*Alex <Lee>*'));
      assert.ok(wa.body.includes('*Chinachem Tower*'));
      assert.ok(email.html.includes('<strong>Alex &lt;Lee&gt;</strong>'));
      assert.ok(!email.html.includes('<script>'));
      for (const channel of ['email','whatsapp']) {
        const empty = api.buildMessage(key, {}, channel);
        assert.ok(!/\{\w+\}|undefined|null|My name is|My preferred office/.test(empty.body));
      }
    }
    const booking = api.buildMessage('general', {dates:'2026-11-21, 2026-11-22', date:'2026-11-21', timeRange:'09:00–18:00', time:'09:00', timeZone:'Asia/Hong_Kong', people:'4', duration:'Full Day', estimate:'HKD 312'});
    assert.equal(booking.body.split('2026-11-21').length, 2);
    assert.ok(booking.body.includes('09:00–18:00'));
    assert.ok(booking.body.includes('HKD 312, subject to confirmation'));
  });
}
