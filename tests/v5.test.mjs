// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { pack, unpack } from '../web/archive.mjs';
import { reviewCopy, assessRelease } from '../web/release.mjs';
import { policy5, repairs5, repairFiles5, sbom5 } from '../web/audit.mjs';
import editor from '../extension.cjs';
const file = (name, s) => ({
  name,
  data: new TextEncoder().encode(s)
});
const fixed = await unpack(new Blob([readFileSync('docs/sample-fixed.zip')]));
const run = (a, b, p = {}) => assessRelease(a, b, {
  growth: null,
  ...policy5(p)
});
const inspect = async (name, s) => run(await reviewCopy(fixed.map(x => x.name === name ? file(name, s) : x)), null, {
  strict: true
});
const pkg = (dependencies, extra = []) => reviewCopy([file('package.json', JSON.stringify({
  dependencies
})), ...extra]);
test('Dependency freeze catches a move between dependency sections', async () => {
  const baseline = await pkg({ example: '1.0.0' });
  const candidate = await reviewCopy([
    file('package.json', JSON.stringify({ devDependencies: { example: '1.0.0' } })),
  ]);
  const result = run(candidate, baseline, { freeze: true });
  assert.equal(result.verdict, 'REVIEW');
  assert.equal(result.audit.changes.declarations.added, 1);
  assert.equal(result.audit.changes.declarations.removed, 1);
});

test('Icon content mismatches and CRC damage', async () => {
  assert.equal((await inspect('192.png', 'x')).audit.groups.assets, 1);
  const bad = structuredClone(fixed);
  bad.find(x => x.name === '512.png').data[40] ^= 1;
  assert.equal(run(await reviewCopy(bad), null, {
    strict: true
  }).verdict, 'REVIEW');
});
test('Remote script blocked by strict mode', async () => {
  const x = await inspect('index.html', new TextDecoder().decode(fixed[0].data) + '<script src="https://example.invalid/app.js"></script>');
  assert.ok(x.findings.includes('network dependency'));
  assert.ok(!JSON.stringify(x).includes('example.invalid'));
});
test('Missing precache path detected even with a cache write', async () => {
  const x = await inspect('sw.js', 'const paths=["./missing.js"]; cache.addAll(paths)');
  assert.ok(x.findings.includes('offline coverage'));
});
test('Lockfile version alone triggers freeze', async () => {
  const v = n => pkg({}, [file('package-lock.json', JSON.stringify({
    lockfileVersion: n,
    packages: {}
  }))]);
  assert.equal(run(await v(3), await v(2), {
    freeze: true
  }).verdict, 'REVIEW');
});
test('Resolved transitive downgrade and inventory', async () => {
  const v = n => pkg({}, [file('package-lock.json', JSON.stringify({
    lockfileVersion: 3,
    packages: {
      'node_modules/outer/node_modules/nested': {
        version: n
      }
    }
  }))]);
  const a = await v('1.2.0'),
    b = await v('1.10.0');
  assert.equal(run(a, b, {
    freeze: true
  }).audit.changes.resolved.downgraded, 1);
  assert.equal(sbom5(a).components[0].name, 'nested');
});
test('Workspace and alternate lockfile drift', async () => {
  for (const name of ['yarn.lock', 'pnpm-lock.yaml', 'bun.lock', 'packages/tool/package.json']) {
    const a = await pkg({}, [file(name, '{}')]),
      b = await pkg({}, [file(name, '{"dependencies":{"lib":"1"}}')]);
    assert.equal(run(a, b, {
      freeze: true
    }).verdict, 'REVIEW');
  }
});
test('Reject unknown configuration values', () => {
  for (const x of [{
    strict: 'true'
  }, {
    profile: 'constructor'
  }, {
    growth: -1
  }, {
    forbidden: 'x'
  }, {
    extra: true
  }, null, JSON.parse('{"__proto__":{}}')]) assert.throws(() => policy5(x));
});
test('Require files and disallow suffixes without including filenames', async () => {
  const r = run(await reviewCopy(fixed), null, {
    required: ['private-path'],
    forbidden: ['.js']
  });
  assert.equal(r.findings.length, 2);
  assert.ok(!JSON.stringify(r).includes('private-path'));
});
test('Access hints are optional and coverage is explicit', async () => {
  const a = await reviewCopy([file('index.html', '<img><h3>Title</h3><button></button>')]);
  assert.equal(run(a).verdict, 'PASS');
  assert.equal(run(a, null, {
    accessibility: true
  }).verdict, 'REVIEW');
  assert.equal(run(a).audit.runtime, 'unverified');
});
test('Repair preview, recheck, preservation and privacy denial', async () => {
  const html = '<html><head></head></html>',
    a = await reviewCopy([file('index.html', html), file('manifest.json', '{}')]);
  assert.equal(repairs5(a, 'en-GB').length, 4);
  const b = await reviewCopy(await unpack(pack(repairFiles5(a, 'en-GB'))));
  assert.equal(repairs5(b, 'en-GB').length, 0);
  assert.equal(new TextDecoder().decode(a.files[0].data), html);
  assert.equal(repairs5(await reviewCopy([...a.files, file('.env', 'private')])).length, 0);
});
test('Desktop entry count and expansion limits remain opt-in', async () => {
  const many = pack(Array.from({
    length: 601
  }, (_, i) => file(i + '.txt', 'a')));
  await assert.rejects(unpack(many));
  assert.equal((await unpack(many, true)).length, 601);
  const large = pack([{
    name: 'asset.mp4',
    data: new Uint8Array(14000000)
  }]);
  await assert.rejects(unpack(large));
  assert.equal((await unpack(large, true))[0].data.length, 14000000);
});
test('Config parity across command, editor and GitHub Action with redacted summary', async () => {
  const dir = mkdtempSync(tmpdir() + '/pf5-');
  try {
    const config = {
        required: ['hidden-name']
      },
      path = dir + '/a.zip',
      uri = {
        scheme: 'file',
        fsPath: path
      };
    writeFileSync(path, readFileSync('docs/sample-fixed.zip'));
    writeFileSync(dir + '/policy.json', JSON.stringify(config));
    const cli = spawnSync(process.execPath, ['4p3x-preflight.mjs', path, path, '--config', dir + '/policy.json'], {
      encoding: 'utf8'
    });
    const editorResult = await editor.inspectZip(uri, false, uri, config);
    assert.equal(cli.status, 1);
    assert.deepEqual(editorResult, JSON.parse(cli.stdout));
    const action = spawnSync(process.execPath, ['action.cjs'], {
      env: {
        INPUT_CONFIG: 'policy.json',
        INPUT_CANDIDATE: 'a.zip',
        INPUT_BASELINE: 'a.zip',
        GITHUB_WORKSPACE: dir,
        GITHUB_STEP_SUMMARY: dir + '/summary'
      },
      encoding: 'utf8'
    });
    assert.equal(action.status, 1);
    assert.ok(action.stdout.includes('::warning'));
    assert.deepEqual(JSON.parse(action.stdout.trim().split('\n').at(-1)), editorResult);
    assert.ok(!readFileSync(dir + '/summary', 'utf8').includes('hidden-name'));
  } finally {
    rmSync(dir, {
      recursive: true
    });
  }
});
