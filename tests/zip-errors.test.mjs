import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { pack, unpack } from '../engine.cjs';

function makeZip(files) {
  return pack(files.map((f) => ({ name: f.name, data: new TextEncoder().encode(f.data) })));
}

test('synthetic case: size limit gives a clear size error', async () => {
  const big = new Blob([new Uint8Array(13_000_001)], { type: 'application/zip' });
  await assert.rejects(() => unpack(big), /Expected ZIP up to 13 MB/);
});

test('synthetic case: unreadable ZIP gives a clear read error', async () => {
  const bad = new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2])], { type: 'application/zip' });
  await assert.rejects(() => unpack(bad), /Invalid ZIP/);
});

test('release lab maps common ZIP errors to plain English with next action', () => {
  const worker = readFileSync(new URL('../web/worker-source.mjs', import.meta.url), 'utf8');
  assert.match(worker, /This ZIP is too large for this check\. Try a smaller ZIP, or turn on desktop mode for larger files\./);
  assert.match(worker, /This ZIP file could not be read\. Export the ZIP again, then try uploading the new file\./);
  const app = readFileSync(new URL('../web/app.mjs', import.meta.url), 'utf8');
  assert.match(app, /friendlyZipError/);
  assert.match(app, /This ZIP is too large for this check/);
  assert.match(app, /This ZIP file could not be read/);
});
