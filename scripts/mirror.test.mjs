import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, allowed, fileFor, references, rewrite } from './mirror-lib.mjs';

test('scope excludes stateful endpoints and malformed JavaScript fragments', () => {
  assert.equal(allowed('https://prelive.ceosuite.com/en-sg/about-us/'), true);
  assert.equal(allowed('https://prelive.ceosuite.com/workwise/en-hk/'), true);
  assert.equal(allowed('https://prelive.ceosuite.com/en-my/'), false);
  assert.equal(allowed('https://www.ceosuite.com/?add-to-cart=10'), false);
  assert.equal(allowed('https://www.ceosuite.com/checkout/'), false);
  assert.equal(allowed('https://www.ceosuite.com/wp-admin/admin-ajax.php'), false);
  assert.equal(allowed('https://prelive.ceosuite.com/en-sg/${theme}/'), false);
});
test('queries remain distinct while fragments and tracking are removed', () => {
  assert.equal(normalize('/en-sg/?utm_source=test#top', 'https://prelive.ceosuite.com'), 'https://prelive.ceosuite.com/en-sg/');
  assert.notEqual(fileFor('https://www.ceosuite.com/?paged=2', 'page'), fileFor('https://www.ceosuite.com/?paged=3', 'page'));
  assert.equal(fileFor('https://prelive.ceosuite.com/workwise/en-hk/', 'page'), 'prelive.ceosuite.com/workwise/en-hk/index.html');
  assert.equal(fileFor('https://www.ceosuite.com/%ED%95%9C%EA%B5%AD/', 'page'), 'www.ceosuite.com/한국/index.html');
  assert.equal(normalize('https://prelive.ceosuite.com/workwise/workwise/wp-content/icon.svg'), 'https://prelive.ceosuite.com/workwise/wp-content/icon.svg');
  assert.equal(normalize('https://www.ceosuite.com/wp-content/uploads/2026/02/Private-Offices-vs-Cafe/u0301s.png'), 'https://www.ceosuite.com/wp-content/uploads/2026/02/Private-Offices-vs-Cafe%CC%81s.png');
});
test('extracts markup and CSS dependencies without mining JavaScript page strings', () => {
  const refs = references('<script>var x="document.referrer";var a="/bogus/";url(t);</script><a :href="document.referrer">Back</a><img src="a.jpg" srcset="b.jpg 2x, c.jpg 3x"><a href="/about/">About</a><style>x{background:url(d.png)}</style>');
  assert.deepEqual(refs.map(r => r.value), ['a.jpg', 'b.jpg', 'c.jpg', '/about/', 'd.png']);
  assert.deepEqual(references('<button data-answer="&lt;a href=&quot;https://example.com/&quot;&gt;Link&lt;/a&gt;">FAQ</button>'), [{ value: 'https://example.com/', usage: 'link' }]);
});

test('frontend filter query is retained and reference pages block live submissions', () => {
  const url = 'https://prelive.ceosuite.com/en-sg/location-listing/?ceo_loc=singapore';
  const manifest = { [url]: { file: 'prelive.ceosuite.com/en-sg/location-listing/index--sg.html', kind: 'page' } };
  const entry = { file: 'prelive.ceosuite.com/en-sg/index.html', kind: 'page', url: 'https://prelive.ceosuite.com/en-sg/' };
  const output = rewrite('<html><head></head><body><a href="' + url + '">Singapore</a></body></html>', entry, manifest, true);
  assert.match(output, /index--sg.html\?ceo_loc=singapore/);
  assert.match(output, /form-action &#39;none&#39;/);
  assert.equal(allowed(url), true);
});
test('cross-brand links and srcset assets become relative local references', () => {
  const manifest = {
    'https://prelive.ceosuite.com/en-sg/': { file: 'prelive.ceosuite.com/en-sg/index.html', kind: 'page' },
    'https://prelive.ceosuite.com/workwise/en-hk/': { file: 'prelive.ceosuite.com/workwise/en-hk/index.html', kind: 'page' },
    'https://prelive.ceosuite.com/wp-content/a.jpg': { file: 'prelive.ceosuite.com/wp-content/a.jpg', kind: 'asset' },
  };
  const entry = { ...manifest['https://prelive.ceosuite.com/en-sg/'], url: 'https://prelive.ceosuite.com/en-sg/' };
  const input = '<a href="https://prelive.ceosuite.com/workwise/en-hk/#tour">Go</a><img srcset="/wp-content/a.jpg 2x">';
  const output = rewrite(input, entry, manifest, true);
  assert.match(output, /\.\.\/workwise\/en-hk\/index.html#tour/);
  assert.match(output, /\.\.\/wp-content\/a.jpg 2x/);
  assert.equal(rewrite(output, entry, manifest), output);
});

test('root link rewriting does not corrupt tags, scripts or unrelated URL prefixes', () => {
  const manifest = { 'https://www.ceosuite.com/': { file: 'www.ceosuite.com/index.html', kind: 'page' } };
  const entry = { ...manifest['https://www.ceosuite.com/'], url: 'https://www.ceosuite.com/' };
  const output = rewrite('<a href="/">Home</a><script>const x="a/b";</script><a href="https://www.ceosuite.com/uncaptured/">More</a>', entry, manifest, true);
  assert.equal(output, '<a href="index.html">Home</a><script>const x="a/b";</script><a href="https://www.ceosuite.com/uncaptured/">More</a>');
});

test('JavaScript asset literals resolve from the archive root, not the document directory', () => {
  const manifest = { 'https://www.ceosuite.com/wp-content/a.svg': { file: 'www.ceosuite.com/wp-content/a.svg', kind: 'asset' } };
  const entry = { file: 'www.ceosuite.com/wp-content/theme/app.js', kind: 'asset', ct: 'application/javascript', url: 'https://www.ceosuite.com/wp-content/theme/app.js' };
  assert.equal(rewrite('const image="https://www.ceosuite.com/wp-content/a.svg";', entry, manifest, true), 'const image="/mirror/www.ceosuite.com/wp-content/a.svg";');
});
