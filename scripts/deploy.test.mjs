import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildEnvScript } from './env.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

test('Render export contains both brands, nested pages and shared modules only', () => {
  assert.deepEqual(fs.readdirSync(dist).sort(), ['ceosuite', 'index.html', 'shared', 'workwise']);
  for (const file of [
    'ceosuite/index.html', 'ceosuite/contact-us.html',
    'ceosuite/location-listing/index--ce2f6dbda6.html',
    'workwise/index.html', 'workwise/get-in-touch.html',
    'shared/js/navigation.js', 'shared/js/env.generated.js',
    'shared/js/office-globe.js', 'shared/css/brand-design.css',
  ]) assert.ok(fs.statSync(`${dist}/${file}`).size > 0, file);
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
