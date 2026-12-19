// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// The action accepts workspace-relative ZIPs. No shell, network or repository writes.
const fs = require('node:fs');
const path = require('node:path');
const {
  spawnSync
} = require('node:child_process');
const input = (name, fallback = '') => process.env['INPUT_' + name] ?? fallback;

function fail() {
  throw Error('Invalid input');
}

function zip(value, suffix = '.zip') {
  if (!value || !value.toLowerCase().endsWith(suffix) || path.isAbsolute(value) || /[\r\n\\:]/.test(value) || value.split('/').some(x => !x || x === '..' || x === '.')) fail();
  const root = fs.realpathSync(process.env.GITHUB_WORKSPACE);
  let current = root;
  for (const part of value.split('/')) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink()) fail();
  }
  const relative = path.relative(root, fs.realpathSync(current));
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || !fs.statSync(current).isFile()) fail();
  return current;
}

function numberOption(value) {
  if (!/^\d{1,5}$/.test(value)) fail();
  return value;
}

function run() {
  const args = [path.join(__dirname, '4p3x-preflight.mjs'), zip(input('CANDIDATE'))];
  if (input('BASELINE')) args.push(zip(input('BASELINE')));
  if (input('CONFIG')) args.push('--config', zip(input('CONFIG'), '.json'));
  if (input('PROFILE')) args.push('--profile', input('PROFILE'));
  if (input('BUDGET')) args.push('--budget-kb', numberOption(input('BUDGET')));
  if (input('GROWTH')) args.push('--max-growth-kb', numberOption(input('GROWTH')));
  for (const [key, flag] of [['STRICT', '--strict'], ['FREEZE', '--freeze-deps'], ['UNWRAP', '--unwrap']]) {
    const value = input(key, 'false');
    if (!['true', 'false'].includes(value)) fail();
    if (value === 'true') args.push(flag);
  }
  const result = spawnSync(process.execPath, args, {
    encoding: 'utf8',
    timeout: 45000,
    env: {},
    windowsHide: true
  });
  if (![0, 1].includes(result.status)) fail();
  const report = JSON.parse(result.stdout);
  if (!['PASS', 'REVIEW'].includes(report.verdict)) fail();
  return {
    report,
    status: result.status
  };
}
let result;
try {
  result = run();
} catch {
  result = {
    report: {
      verdict: 'ERROR'
    },
    status: 2
  };
}
const body = JSON.stringify(result.report);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'verdict=' + result.report.verdict + '\nreport=' + body + '\n');
if (process.env.GITHUB_STEP_SUMMARY) {
  const findings = result.report.findings || [];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '## 4P3X PreFlight™ · ' + result.report.verdict + '\n' + findings.map(x => '- ' + x).join('\n') + '\n');
  for (const item of findings) console.log('::warning title=PreFlight::' + item);
}
console.log(body);
process.exitCode = result.status;
