// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
const fs = require('node:fs/promises');
const {
  constants
} = require('node:fs');
const {
  reviewCopy,
  unpack,
  assessRelease,
  formatDiagnostic,
  policy5,
  repairs5,
  repairFiles5,
  pack
} = require('./engine.cjs');

async function readCopy(uri) {
  if (uri.scheme !== 'file' || !uri.fsPath.toLowerCase().endsWith('.zip')) throw Error();
  const file = await fs.open(uri.fsPath, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
  try {
    const info = await file.stat();
    if (!info.isFile() || info.size > 13000000 || info.size < 22) throw Error();
    const bytes = Buffer.alloc(info.size);
    let n = 0;
    while (n < bytes.length) {
      const {
        bytesRead
      } = await file.read(bytes, n, bytes.length - n, n);
      if (!bytesRead) throw Error();
      n += bytesRead;
    }
    const after = await file.stat();
    if (after.size !== info.size || after.mtimeMs !== info.mtimeMs) throw Error();
    return reviewCopy(await unpack(new Blob([bytes])));
  } finally {
    await file.close();
  }
}

async function inspectZip(uri, strict, baseline = null, config = {}) {
  const policy = policy5(config);
  const current = await readCopy(uri),
    previous = baseline ? await readCopy(baseline) : null;
  if (!previous && (policy.freeze || policy.growth != null)) throw Error('Baseline required');
  return assessRelease(current, previous, {
    growth: null,
    ...policy,
    strict: strict || policy.strict
  });
}

function activate(context) {
  const v = require('vscode'),
    prefix = '4p3x-preflight.';
  const out = v.window.createOutputChannel('4P3X PreFlight™'),
    events = new v.EventEmitter();
  let last = null,
    rows = [],
    copy = null;
  function cmd(key, fn) {
    context.subscriptions.push(v.commands.registerCommand(prefix + key, async (...args) => {
      try {
        await fn(...args);
      } catch {
        out.appendLine('Unable to review. Check local ZIPs, policy and baseline.');
        out.show(true);
      }
    }));
  }
  context.subscriptions.push(out, events, v.window.registerTreeDataProvider('preflight5', {
    onDidChangeTreeData: events.event,
    getChildren: () => rows,
    getTreeItem: x => x
  }));
  const choose = async openLabel => (await v.window.showOpenDialog({
    openLabel,
    canSelectMany: false,
    filters: {
      ZIP: ['zip']
    }
  }))?.[0];
  async function review(selection) {
    if (!selection) return;
    rows = [];
    copy = null;
    events.fire();
    out.clear();
    const [uri, baseline, strict] = selection;
    const policy = policy5(v.workspace.getConfiguration('4p3x-preflight').get('policy', {}));
    if (!baseline && (policy.freeze || policy.growth != null)) throw Error();
    const current = await readCopy(uri),
      previous = baseline ? await readCopy(baseline) : null;
    const report = assessRelease(current, previous, {
      growth: null,
      ...policy,
      strict: strict || policy.strict
    });
    copy = current;
    last = selection;
    out.appendLine(formatDiagnostic(report));
    out.show(true);
    rows = [report.verdict, ...report.findings].map(x => new v.TreeItem(x));
    if (!copy.blocked.size) for (const x of copy.audit.issues) {
      const row = new v.TreeItem(x.why);
      row.description = x.path;
      row.tooltip = x.fix;
      row.command = {
        command: prefix + 'openLocal',
        title: 'Read archive text',
        arguments: [x.path]
      };
      rows.push(row);
    }
    events.fire();
  }
  for (const key of ['review', 'strict', 'compare']) cmd(key, async () => {
    const a = await choose('Candidate ZIP');
    if (!a) return;
    const b = key === 'compare' ? await choose('Baseline ZIP') : null;
    if (key === 'compare' && !b) return;
    await review([a, b, key === 'strict']);
  });
  cmd('recheck', () => review(last));
  cmd('openLocal', async name => {
    const f = copy?.files.find(x => x.name === name);
    if (!f || copy.blocked.size || f.data.length > 500000) return;
    await v.window.showTextDocument(await v.workspace.openTextDocument({
      language: 'plaintext',
      content: new TextDecoder().decode(f.data)
    }));
  });
  cmd('preview', async () => {
    const src = copy;
    if (!src || !repairs5(src).length) return v.window.showInformationMessage('No automatic repairs available.');
    const message = repairs5(src).map(x => x.join(' · ')).join('\n');
    if ((await v.window.showInformationMessage(message, {
      modal: true
    }, 'Save new ZIP')) !== 'Save new ZIP') return;
    const dest = await v.window.showSaveDialog({
      filters: {
        ZIP: ['zip']
      }
    });
    if (dest?.scheme !== 'file' || !dest.fsPath.toLowerCase().endsWith('.zip')) return;
    const bytes = new Uint8Array(await pack(repairFiles5(src)).arrayBuffer());
    await fs.writeFile(dest.fsPath, bytes, {
      flag: 'wx'
    });
    await review([dest, last[0], last[2]]);
  });
}
module.exports = {
  activate,
  inspectZip
};
