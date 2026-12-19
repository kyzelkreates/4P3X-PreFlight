// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewCopy } from '../web/release.mjs';
import { repairs5, repairFiles5 } from '../web/audit.mjs';

const inspect = (html, css = '') => reviewCopy([
  { name: 'index.html', data: new TextEncoder().encode(html) },
  { name: 'style.css', data: new TextEncoder().encode(css) }
]);

test('Wrapped label covers only its first control', async () => {
  const copy = await inspect('<label>Name<input></label><input>');
  assert.equal(copy.audit.issues.filter(x => Object.values(x).includes('Check field label')).length, 1);
});

test('Offline checks include posters and worker scripts', async () => {
  const copy = await inspect('<video poster="//example.invalid/a"></video><script>new Worker("https://example.invalid/b")</script>');
  assert.equal(copy.audit.issues.filter(x => x.group === 'network').length, 2);
});

test('Quoted relative CSS URLs get checked', async () => {
  const copy = await inspect('', 'body{background:url("missing.png")}');
  assert.ok(copy.audit.issues.some(x => x.group === 'assets'));
});

test('Encoding repair is idempotent and respects existing declarations', async () => {
  const copy = await inspect('<html><head></head><body>£</body></html>');
  const html = new TextDecoder().decode(repairFiles5(copy)[0].data);
  assert.match(html, /<head>\s*<meta charset="utf-8">/);
  assert.ok(html.includes('£'));
  assert.deepEqual(repairs5(await inspect(html)), []);
  const old = await inspect('<head><meta charset="windows-1252"></head>');
  assert.ok(!repairs5(old).some(([name]) => name.includes('UTF-8')));
});
