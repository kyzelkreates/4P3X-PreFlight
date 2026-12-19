#!/usr/bin/env node
// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// Generated with bundle.py from review.mjs and web modules.
/*
MIT License

Copyright (c) 2026 Kyzel Kreates

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// Constrained ZIP32 reader and canonical writer for local snapshots and static sites.
const zipEncoder = new TextEncoder(),
  zipDecoder = new TextDecoder('utf-8', {
    fatal: true
  });
const crcTable = Array.from({
  length: 256
}, (_, i) => {
  for (let j = 0; j < 8; j++) i = i & 1 ? 0xedb88320 ^ i >>> 1 : i >>> 1;
  return i;
});

function crc(data) {
  let n = -1;
  for (const b of data) n = crcTable[(n ^ b) & 255] ^ n >>> 8;
  return (n ^ -1) >>> 0;
}

async function digest(data, alg = 'SHA-256') {
  return [...new Uint8Array(await crypto.subtle.digest(alg, data))].map(x => x.toString(16).padStart(2, '0')).join('');
}

function validateZipPath(name) {
  if (!name || name.length > 240 || /[\\:\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name) || name.split('/').some(x => !x || /^\.{1,2}$/.test(x) || /[. ]$/.test(x))) throw Error('Unsafe ZIP path.');
}

function pack(files) {
  const localParts = [],
    central = [],
    end = new DataView(new ArrayBuffer(22));
  let offset = 0,
    size = 0;
  for (const {
    name,
    data
  } of files) {
    validateZipPath(name);
    const path = zipEncoder.encode(name),
      a = new DataView(new ArrayBuffer(30)),
      b = new DataView(new ArrayBuffer(46));
    a.setUint32(0, 0x04034b50, true);
    a.setUint16(4, 20, true);
    a.setUint16(6, 2048, true);
    a.setUint16(12, 33, true);
    a.setUint32(14, crc(data), true);
    for (const k of [18, 22]) a.setUint32(k, data.length, true);
    a.setUint16(26, path.length, true);
    b.setUint32(0, 0x02014b50, true);
    b.setUint16(4, 20, true);
    new Uint8Array(b.buffer).set(new Uint8Array(a.buffer, 4), 6);
    b.setUint32(42, offset, true);
    localParts.push(a, path, data);
    central.push(b, path);
    offset += 30 + path.length + data.length;
    size += 46 + path.length;
  }
  end.setUint32(0, 0x06054b50, true);
  for (const k of [8, 10]) end.setUint16(k, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...localParts, ...central, end], {
    type: 'application/zip'
  });
}

async function unpack(blob, desktop = false, progress = () => {}) {
  if (blob.size > (desktop ? 250000000 : 13000000) || blob.size < 22) throw Error(desktop ? 'Expected ZIP up to 250 MB.' : 'Expected ZIP up to 13 MB.');
  const bytes = new Uint8Array(await blob.arrayBuffer()),
    v = new DataView(bytes.buffer),
    u = k => v.getUint16(k, true),
    w = k => v.getUint32(k, true);
  let end = bytes.length - 22;
  const files = [],
    seen = new Set(),
    directories = new Set(),
    ranges = [];
  while (end >= Math.max(0, bytes.length - 65557) && (w(end) !== 0x06054b50 || end + 22 + u(end + 20) !== bytes.length)) end--;
  if (end < Math.max(0, bytes.length - 65557) || w(end + 4) || u(end + 8) !== u(end + 10) || u(end + 10) > (desktop ? 10000 : 600) || w(end + 16) + w(end + 12) !== end) throw Error('Invalid ZIP directory or more than 600 entries.');
  // Bound the whole desktop selection before allocating expanded entries.
  if (desktop) {
    let cursor = w(end + 16),
      expanded = 0;
    for (let i = 0; i < u(end + 10); i++) {
      if (cursor + 46 > end || w(cursor) !== 0x02014b50) throw Error('Invalid directory.');
      expanded += w(cursor + 24);
      if (expanded > 500000000) throw Error('Desktop expansion limit.');
      cursor += 46 + u(cursor + 28) + u(cursor + 30) + u(cursor + 32);
    }
    if (cursor !== end) throw Error('Invalid directory length.');
  }
  let pos = w(end + 16),
    total = 0;
  for (let i = 0; i < u(end + 10); i++) {
    if (w(pos) !== 0x02014b50 || u(pos + 8) & 1 || ![0, 8].includes(u(pos + 10)) || (u(pos + 40) & 61440) === 40960) throw Error('Encrypted, linked or unsupported ZIP entry.');
    const flags = u(pos + 8),
      offset = w(pos + 42),
      n = u(pos + 28),
      name = zipDecoder.decode(bytes.slice(pos + 46, pos + 46 + n)),
      size = w(pos + 24),
      compressed = w(pos + 20),
      method = u(pos + 10),
      expected = w(pos + 16);
    pos += 46 + n + u(pos + 30) + u(pos + 32);
    if (offset + 30 > w(end + 16) || u(offset + 6) !== flags || flags & ~0x80e || !(flags & 8) && (w(offset + 14) !== expected || w(offset + 18) !== compressed || w(offset + 22) !== size)) throw Error('Inconsistent ZIP headers.');
    const limit = offset + 30 + u(offset + 26) + u(offset + 28) + compressed;
    if (limit > w(end + 16) || ranges.some(([a, b]) => offset < b && limit > a)) throw Error('Overlapping ZIP entries.');
    ranges.push([offset, limit]);
    const directory = name.endsWith('/');
    const path = directory ? name.slice(0, -1) : name;
    validateZipPath(path);
    const alias = path.normalize('NFC').toLowerCase();
    const components = alias.split('/');
    for (let part = 1; part < components.length; part++) {
      const ancestor = components.slice(0, part).join('/');
      if (seen.has(ancestor)) throw Error('ZIP file conflicts with directory.');
      directories.add(ancestor);
    }
    if (seen.has(alias) || !directory && directories.has(alias) || w(offset) !== 0x04034b50 || u(offset + 8) !== method || zipDecoder.decode(bytes.slice(offset + 30, offset + 30 + u(offset + 26))) !== name) throw Error('Duplicate or inconsistent ZIP entry.');
    if (directory) {
      if (size || expected || compressed && !(method === 8 && compressed === 2 && bytes[limit - 2] === 3 && bytes[limit - 1] === 0)) throw Error('Invalid directory.');
      directories.add(alias);
      continue;
    }
    seen.add(alias);
    const start = offset + 30 + u(offset + 26) + u(offset + 28);
    total += size;
    if (total > (desktop ? 500000000 : 12000000) || start + compressed > w(end + 16) || !method && compressed !== size) throw Error('Invalid ZIP or over 12 MB expanded.');
    let data = bytes.slice(start, start + compressed);
    if (method) {
      const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      data = new Uint8Array(size);
      let j = 0;
      for (;;) {
        const {
          done,
          value
        } = await reader.read();
        if (done) break;
        if (j + value.length > size) {
          await reader.cancel();
          throw Error('Expansion blocked.');
        }
        data.set(value, j);
        j += value.length;
      }
      if (j !== size) throw Error('Incomplete ZIP.');
    }
    if (crc(data) !== expected) throw Error('Damaged ZIP entry.');
    files.push({
      name,
      data
    });
    if (i % 32 === 0 || i === u(end + 10) - 1) progress(i + 1, u(end + 10));
  }
  if (pos !== end || !files.length) throw Error('Invalid or empty ZIP.');
  return files;
}

function sensitive(text) {
  return /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|(?:Bearer\s+|nfp_|vcp_|gh[pousr]_|github_pat_|sk-(?:live-|proj-)?|AKIA)[A-Za-z0-9_-]{15,}|(?:password|api[_-]?key|secret|access[_-]?token|authorization)["']?\s*[:=]\s*["']?[^\s"']{8,}/i.test(text);
}

async function analyseZip(files) {
  const paths = [],
    risks = [],
    blocked = [];
  for (const f of files) {
    paths.push([f.name, await digest(f.data)]);
    if (/(^|\/)(\.env.*|\.npmrc|\.git(?:\/|$)|id_rsa|credentials.*)|\.(pem|key|p12)$/i.test(f.name) || sensitive(f.name) || /(^|\/)\.ssh\/|\.(?:rc4|map|ndjson|log|sqlite|bak|pfx|kdbx|zip)$/i.test(f.name) || privateContent5(f.data)) risks.push(f.name);
    const unsupportedType = f.name !== 'LICENSE' &&
      !/^[a-z0-9_-][a-z0-9_. /-]*\.(html?|css|js|mjs|json|webmanifest|txt|xml|png|jpe?g|ico|svg|webp|gif|woff2?|ttf|mp[34]|webm|wasm|ogg|avif)$/i.test(f.name);
    const reservedPath =
      /(^|\/)(api|functions|node_modules|netlify|\.[^/]+)(\/|$)|(^|\/)(package(-lock)?|vercel)\.json$/i.test(f.name);
    if (unsupportedType || reservedPath) blocked.push(f.name);
  }
  return {
    hash: await digest(zipEncoder.encode(JSON.stringify(paths.sort((a, b) => a[0] < b[0] ? -1 : 1)))),
    risks,
    blocked,
    paths
  };
}

function privateContent5(data) {
  for (let i = 0; i < data.length; i += 1000000) if (sensitive(new TextDecoder().decode(data.subarray(Math.max(0, i - 4096), i + 1000000)))) return true;
  return false;
}

// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT

const decodeText = b => new TextDecoder().decode(b);
const requireValid = (ok, message) => {
  if (!ok) throw Error(message);
};

function scoreHealth(r) {
  const gaps = [];
  if (r.state === 'Failed') gaps.push(['failed build', 45]);
  if (r.state === 'Archived' || r.state === 'Suspended') gaps.push(['inactive', 25]);
  if (!Date.parse(r.activity)) gaps.push(['undated', 10]);
  else if (Date.now() - Date.parse(r.activity) > 90 * 86400000) gaps.push(['over 90 days', 15]);
  if (r.type !== 'Repository' && !r.repo && !r.parent) gaps.push(['no known link', 15]);
  if (r.type === 'Deployment' && !r.commit) gaps.push(['revision missing', 10]);
  return {
    score: Math.max(0, 100 - gaps.reduce((s, x) => s + x[1], 0)),
    why: gaps.map(x => x.join(' −')).join(', ') || 'no flags in available metadata'
  };
}

function describeTimeline(rows) {
  const sorted = rows.slice().sort((a, b) => (Date.parse(b.activity) || 0) - (Date.parse(a.activity) || 0));
  const ready = sorted.filter(x => x.type === 'Deployment' && x.state === 'Ready' && Date.parse(x.activity));
  const display = x => [x.provider, x.name, x.target, x.commit || x.id, x.activity].filter(Boolean).join(' · ');
  return ['production', 'preview'].map(t => {
    const x = ready.find(r => r.target === t);
    return t + ' · ' + (x ? display(x) : 'No dated ready build');
  }).concat(['Latest ready records only. Check the live alias and functionality separately.'], sorted.map(x => display(x) + ' · ' + x.state));
}

function resolveLocalReference(path, ref) {
  const parts = ref.startsWith('/') ? [] : path.split('/').slice(0, -1);
  for (const k of ref.split(/[?#]/)[0].split('/')) {
    if (k === '..') {
      if (!parts.length) return null;
      parts.pop();
    } else if (k && k !== '.') parts.push(k);
  }
  if (ref.split(/[?#]/)[0].endsWith('/')) parts.push('index.html');
  return parts.join('/');
}

async function inspectProject(files) {
  const report = await analyseZip(files),
    paths = new Set(files.map(x => x.name)),
    issues = [],
    deps = new Set(),
    refs = new Set();
  let viewport = false,
    manifest = false,
    worker = false,
    version = '',
    title = '',
    preview = '',
    external = 0;
  const counts = new Map();
  for (const [path, h] of report.paths) {
    if (!counts.has(h)) counts.set(h, []);
    counts.get(h).push(path);
  }
  for (const f of files) {
    const path = f.name;
    if (!/\.(html?|[cm]?[jt]sx?|css|json|webmanifest)$/i.test(path)) continue;
    if (f.data.length > 12000000) {
      issues.push("Text too large to inspect");
      continue;
    }
    const text = decodeText(f.data);
    if (path === 'package.json') {
      try {
        const pkg = JSON.parse(text);
        version = String(pkg.version || '').slice(0, 60);
        for (const d of Object.keys({
          ...pkg.dependencies,
          ...pkg.devDependencies
        })) deps.add(d);
      } catch {
        issues.push('Repair invalid package.json');
      }
    }
    if (path === 'index.html') {
      viewport = /name\s*=\s*["']?viewport/i.test(text);
      manifest = /rel\s*=\s*["']?manifest/i.test(text);
      title = text.match(/<title[^>]*>([^<]+)/i)?.[1]?.slice(0, 120) || '';
      preview = text.slice(0, 80000).replace(/<(script|style|head)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 480);
    }
    if (/serviceWorker\s*\.\s*register/.test(text)) worker = true;
    const re = /(?:\b(?:src|href)\s*=\s*|\b(?:import|from|require|register)\s*\(?\s*|url\(\s*)["']([^"'\n]{1,350})["']/gi;
    for (const m of text.matchAll(re)) {
      if (!/\.html?$/i.test(path) && /^(src|href)/i.test(m[0])) continue;
      const ref = m[1];
      if (/^(?:[a-z]+:|\/\/|#|\?)/i.test(ref)) {
        external++;
        continue;
      }
      if (!/^(?:src|href|url|register)/i.test(m[0]) && !/^[./]/.test(ref)) {
        refs.add(ref.split('/').slice(0, ref.startsWith('@') ? 2 : 1).join('/'));
        continue;
      }
      const resolved = resolveLocalReference(path, ref);
      if (issues.length < 160 && (!resolved || !['', '.js', '.mjs', '.ts', '.jsx', '.tsx', '/index.js', '/index.html'].some(ext => paths.has(resolved + ext)))) issues.push('Check missing local reference in ' + path + ' → ' + ref.split(/[?#]/)[0]);
    }
  }
  if (!paths.has('index.html')) issues.push('Build the site or move index.html to the ZIP root.');
  if (!viewport) issues.push('Check mobile viewport in index.html.');
  if (!manifest) issues.push('Check manifest link for installation.');
  if (!worker) issues.push('Check service worker registration for offline use.');
  for (const d of refs) if (!deps.has(d) && issues.length < 180) issues.push('Check external import or undeclared dependency · ' + d);
  if (deps.size && !['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lock'].some(x => paths.has(x))) issues.push('Check for a missing dependency lockfile.');
  const duplicates = [...counts.values()].filter(x => x.length > 1).map(x => x.join(' = '));
  const eligible = paths.has('index.html') && !report.risks.length && !report.blocked.length;
  return {
    ...report,
    eligible,
    issues,
    duplicates,
    title,
    preview,
    version,
    deps: [...deps],
    external
  };
}

function compareArchives(a, b) {
  const before = new Map(a.paths),
    after = new Map(b.paths),
    hashes = new Set(before.values()),
    lines = [];
  let same = 0;
  for (const [p, h] of after) {
    if (hashes.has(h)) same++;
    if (!before.has(p)) lines.push('+ ' + p);
    else if (before.get(p) !== h) lines.push('~ ' + p);
  }
  for (const p of before.keys()) if (!after.has(p)) lines.push('− ' + p);
  return [
    a.hash === b.hash ? 'Identical files and paths' : Math.round(100 * same / after.size) + '% of second archive files match content in first',
    ...lines
  ];
}

async function cryptRecoveryFile(blob, password, open = false) {
  requireValid(password.length >= 12, 'Use at least 12 characters.');
  requireValid(blob.size <= 16000000, 'Recovery limit is 16 MB.');
  const data = new Uint8Array(await blob.arrayBuffer());
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const salt = open ? data.slice(4, 20) : random(16),
    iv = open ? data.slice(20, 32) : random(12);
  if (open) requireValid(decodeText(data.slice(0, 4)) === 'RC04', 'Choose a 4P3X PreFlight™ or RepoCleaner v4 backup.');
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({
    name: 'PBKDF2',
    salt,
    iterations: 600000,
    hash: 'SHA-256'
  }, raw, {
    name: 'AES-GCM',
    length: 256
  }, false, ['encrypt', 'decrypt']);
  try {
    if (open) return new Blob([await crypto.subtle.decrypt({
      name: 'AES-GCM',
      iv
    }, k, data.slice(32))]);
    return new Blob(['RC04', salt, iv, await crypto.subtle.encrypt({
      name: 'AES-GCM',
      iv
    }, k, data)]);
  } catch {
    throw Error('Incorrect passphrase or damaged backup.');
  }
}

function readOfflineInventory(payload, provider) {
  const data = Array.isArray(payload) ? payload : payload.inventory || payload.projects || payload.apps || payload.repositories || payload.applications || payload.releases || payload.sites || payload.value || payload.files || payload.entries || payload.items;
  requireValid(Array.isArray(data) && data.length && data.length <= 5000, 'Choose a JSON inventory array with 1–5,000 entries.');
  const clean = v => ['number', 'string'].includes(typeof v) ? String(v).replace(/[\x00-\x1f]/g, '').slice(0, 240) : '';
  return data.map((r, i) => {
    const d = r.spec || r,
      name = clean(d.full_name || d.path_with_namespace || d.name || r.displayName || r.repository || r.slug);
    requireValid(name, 'Each item needs a name.');
    const id = clean(r.id || r.appId || r.uid || r.key) || String(i);
    requireValid(![clean(r.type), clean(r.provider)].some(x => Object.hasOwn(Object.prototype, x)), 'Unsupported identifier.');
    const type = clean(r.type) || (['Codeberg', 'Gitea'].includes(provider) ? 'Repository' : 'Project');
    const date = Date.parse(r.activity || r.updated_at || r.updatedAt || r.updateTime || r.lastModifiedDateTime || r.modifiedTime || r.server_modified);
    let url = '';
    try {
      const u = new URL(r.url || r.defaultUri || r.live_url || r.html_url || r.webUrl);
      if (u.protocol === 'https:') url = u.origin + u.pathname;
    } catch {}
    return {
      name,
      id,
      type,
      provider: provider || clean(r.provider) || 'Local',
      state: clean(r.state || r.status || r.phase) || 'Unknown',
      account: clean(r.account) || provider || 'Offline',
      key: 'offline-' + i,
      commit: clean(r.commit || r.sha),
      repo: clean(r.repo || r.source?.repo),
      parent: clean(r.parent),
      target: clean(r.target),
      url,
      activity: Number.isFinite(date) ? new Date(date).toISOString() : '',
      private: r.private !== false,
      locked: true,
      admin: r.admin === true
    };
  });
}

// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// Shared, data-only policy and project inspection. No project code is loaded.

const profiles5 = {
  standard: {},
  website: {
    required: ['index.html'],
    assets: true
  },
  offline: {
    strict: true,
    offline: true,
    noExternal: true
  },
  node: {
    required: ['package.json'],
    locks: true
  },
  education: {
    strict: true,
    offline: true,
    accessibility: true,
    noExternal: true
  },
  game: {
    required: ['index.html'],
    assets: true,
    budget: 12000
  },
  community: {
    required: ['LICENSE'],
    locks: true
  }
};

function policy5(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Expected policy object');
  const profile = input.profile ?? 'standard';
  if (typeof profile !== 'string' || !Object.hasOwn(profiles5, profile)) throw Error('Unknown profile');
  if (Object.hasOwn(input, 'profile') && typeof input.profile !== 'string') throw Error('Invalid profile');
  const p = {
    profile,
    budget: 5000,
    strict: false,
    freeze: false,
    offline: false,
    accessibility: false,
    assets: false,
    locks: false,
    noExternal: false,
    required: [],
    forbidden: [],
    ...profiles5[profile]
  };
  for (const [key, value] of Object.entries(input)) {
    if (key === 'profile') continue;
    if (['required', 'forbidden'].includes(key)) {
      if (!Array.isArray(value) || value.length > 100 || value.some(x => typeof x !== 'string' || !x.length || x.length > 240 || /[\x00-\x1f]/.test(x))) throw Error('Invalid file rules');
    } else if (key === 'growth' || key === 'budget') {
      if (!Number.isInteger(value) || value < (key === 'growth' ? 0 : 1) || value > 500000) throw Error('Invalid policy limit');
    } else if (!Object.hasOwn(p, key) || typeof value !== 'boolean') throw Error('Invalid policy field');
    p[key] = value;
  }
  return p;
}
const decode5 = b => new TextDecoder().decode(b);

function png5(b, size) {
  if (!b || b.length < 57 || ![137, 80, 78, 71, 13, 10, 26, 10].every((x, i) => b[i] === x)) return false;
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength),
    read = i => view.getUint32(i);
  if (read(16) + 'x' + read(20) !== size || read(8) !== 13 || read(12) !== 0x49484452) return false;
  let idat = false;
  for (let i = 8; i + 12 <= b.length;) {
    const n = read(i),
      type = read(i + 4),
      end = i + 8 + n;
    if (end + 4 > b.length) return false;
    let c = -1;
    for (const x of b.subarray(i + 4, end)) {
      c ^= x;
      for (let j = 0; j < 8; j++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0);
    }
    if ((c ^ -1) >>> 0 !== read(end)) return false;
    if (type === 0x49444154 && n) idat = true;
    if (type === 0x49454e44) return idat && !n && end + 4 === b.length;
    i = end + 4;
  }
  return false;
}

function stable5(x, depth = 0) {
  if (depth > 40) throw Error();
  return x && typeof x === 'object' ? Array.isArray(x) ? x.map(y => stable5(y, depth + 1)) : Object.fromEntries(Object.keys(x).sort().map(k => [k, stable5(x[k], depth + 1)])) : x;
}

async function audit5(files) {
  const pages = new Map(files.map(f => [f.name, f.data])),
    origin = 'https://local.invalid/',
    issues = [],
    deps = new Map(),
    locks = new Map(),
    resolved = new Map();
  const local = (s, base = 'index.html') => {
    try {
      const u = new URL(s, new URL(base, origin));
      return u.origin === new URL(origin).origin ? decodeURIComponent(u.pathname.slice(1)).replace(/(^|\/)$/, '$1index.html') : null;
    } catch {
      return null;
    }
  };
  const add = (group, path, why, fix) => {
    if (issues.length < 400) issues.push({
      group,
      path,
      why,
      fix
    });
    else overflow = true;
  };
  let overflow = false,
    network = 0,
    worker = false,
    cache = false;
  for (const {
    name,
    data
  } of files) {
    if (!/\.(?:html?|css|[cm]?[jt]sx?|json|webmanifest|lock|yaml)$/.test(name)) continue;
    if (data.length > 12000000) {
      add('coverage', name, 'Text above inspection limit', 'Split this asset');
      continue;
    }
    const t = decode5(data);
    if (/(^|\/)package\.json$/.test(name)) {
      try {
        const pkg = JSON.parse(t);
        if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw Error();
        for (const kind of ['dependencies', 'optionalDependencies', 'devDependencies', 'peerDependencies']) {
          if (!(kind in pkg)) continue;
          const section = pkg[kind];
          if (!section || typeof section !== 'object' || Array.isArray(section)) throw Error();
          for (const [dep, v] of Object.entries(section)) {
            if (typeof v !== 'string' || deps.size >= 20000) throw Error();
            deps.set(JSON.stringify([name, kind, dep]), v);
          }
        }
      } catch {
        add('locks', name, 'Invalid package declarations', 'Check dependency sections');
      }
    }
    if (/(^|\/)(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lock)$/.test(name)) {
      locks.set(name, await digest(data));
      if (name.endsWith('.json')) try {
        const j = JSON.parse(t);
        if (![1, 2, 3].includes(j.lockfileVersion) || !(j.packages || j.dependencies)) throw Error();
        locks.set(name, await digest(new TextEncoder().encode(JSON.stringify(stable5(j)))));
        const prefix = name.slice(0, name.lastIndexOf('/') + 1);
        for (const [path, x] of Object.entries(j.packages || {})) {
          if (path.includes('node_modules/') && x.version) resolved.set(prefix + path, String(x.version));
          if (!path.includes('node_modules/')) {
            const root = prefix + (path ? path + '/' : '') + 'package.json';
            if (!pages.has(root)) continue;
            const pkg = JSON.parse(decode5(pages.get(root)));
            for (const k of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
              if (JSON.stringify(stable5(pkg[k] || {})) !== JSON.stringify(stable5(x[k] || {}))) add('locks', root, 'Lock declarations differ', 'Regenerate the npm lockfile');
            }
          }
        }
      } catch {
        add('locks', name, 'Unreadable or incomplete npm lock', 'Regenerate the lockfile');
      }
    }
    if (/\.html?$/.test(name)) {
      if (!/<html\b[^>]*\blang\s*=\s*["'][^"']+/i.test(t)) add('accessibility', name, 'Document language missing', 'Set the correct html lang');
      if (!/<h1\b/i.test(t)) add('accessibility', name, 'No main heading', 'Add a descriptive h1');
      let prev = 0;
      for (const m of t.matchAll(/<h([1-6])\b/gi)) {
        if (+m[1] > prev + 1) add('accessibility', name, 'Heading level skipped', 'Use consecutive heading levels');
        prev = +m[1];
      }
      const labels = new Set([...t.matchAll(/<label\b[^>]*\bfor=["']([^"']+)/gi)].map(m => m[1]));
      let wrapped = false;
      for (const [tag] of t.matchAll(/<\/?label\b[^>]*>|<(img|input|select|textarea)\b[^>]*>/gi)) {
        if (/^<\/?label\b/i.test(tag)) {
          wrapped = /^<label\b/i.test(tag) && !/\sfor\s*=/i.test(tag);
          continue;
        }
        if (/^<img/i.test(tag)) {
          if (!/\salt\s*=/i.test(tag)) add('accessibility', name, 'Image has no alt attribute', 'Describe it or mark decorative');
        } else if (!wrapped && !/aria-label(ledby)?\s*=|type=["']?(hidden|submit|button)/i.test(tag) && !labels.has(tag.match(/\sid=["']([^"']+)/i)?.[1])) add('accessibility', name, 'Check field label', 'Confirm a visible associated label');
        if (!/^<img/i.test(tag)) wrapped = false;
      }
      for (const [tag] of t.matchAll(/<button\b[^>]*>\s*<\/button>/gi)) if (!/aria-label/i.test(tag)) add('accessibility', name, 'Empty button', 'Provide an accessible name');
    }
    if (/\.(html?|css|[cm]?js)$/.test(name)) {
      for (const m of t.matchAll(/(?:<(?:script|img|source|iframe|audio|video|link)\b[^>]{0,800}?\s(?:src|href)\s*=|<video\b[^>]{0,800}?\sposter\s*=|\b(?:new\s+(?:Worker|SharedWorker|EventSource)|importScripts)\s*\(|url\(|\b(?:fetch|import)\s*\(|\bfrom\s+|@import\s*)\s*["']?((?:https?:)?\/\/[^"'\s)<>]+)/gi)) {
        network++;
        add('network', name, 'Remote resource', 'Bundle locally or test a fallback');
      }
      if (/serviceWorker\s*\.\s*register\s*\(/.test(t)) worker = true;
      if (/(?:^|\/)(?:sw|service[-.]?worker)[^/]*\.[cm]?js$/i.test(name) || /\.addAll\s*\(/.test(t)) {
        if (/\.addAll\s*\(|\.add\s*\(|\.put\s*\(/.test(t)) cache = true;
        for (const m of t.matchAll(/(?:\b(?:paths|assets|urlsToCache|precache|cacheFiles|files)\s*=|\.addAll\s*\()\s*\[([^\]]{0,100000})\]/gi)) {
          for (const [, url] of m[1].matchAll(/["']([^"']+)["']/g)) {
            if (pages.has(local(url, name))) continue;
            add('offline', name, 'Cache entry unavailable · ' + url.split(/[?#]/)[0],
              'Include it or correct the cache list');
          }
        }
      }
      if (/\.css$/.test(name)) {
        for (const [, url] of t.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/gi)) {
          if (!/^(data:|#|https?:|\/\/)/.test(url) && !pages.has(local(url, name))) {
            add('assets', name, 'Missing CSS resource', 'Check path and letter case');
          }
        }
      }
    }
  }
  if (deps.size && !locks.size) add('locks', 'package.json', 'No supported lockfile', 'Supply a matching lockfile');
  if (!worker || !cache) add('offline', 'index.html', !worker ? 'No worker registration' : 'No cache writes detected', 'Check the service worker and test offline reload');
  const html = decode5(pages.get('index.html') || new Uint8Array());
  const link = [...html.matchAll(/<link\b[^>]*>/gi)].find(m => /rel\s*=\s*["']?manifest/i.test(m[0]));
  const path = local(link?.[0].match(/href\s*=\s*["']([^"']+)/i)?.[1] || 'missing');
  if (pages.has(path)) try {
    const spec = JSON.parse(decode5(pages.get(path)));
    if (!['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].includes(spec.display)) add('assets', path, 'Display mode unconfirmed', 'Choose an app display mode');
    if (spec.orientation && !/^(any|natural|(portrait|landscape)(-primary|-secondary)?)$/.test(spec.orientation)) add('assets', path, 'Unknown orientation', 'Use a manifest orientation value');
    if (spec.scope) {
      const scope = new URL(spec.scope, new URL(path, origin)),
        start = new URL(spec.start_url, new URL(path, origin));
      if (scope.origin !== new URL(origin).origin || !start.pathname.startsWith(scope.pathname)) add('assets', path, 'Start outside scope', 'Align scope with start URL');
    }
    for (const icon of spec.icons || []) {
      const b = pages.get(local(icon.src, path));
      if (!b || !String(icon.sizes).split(/\s+/).some(s => png5(b, s)) || icon.type && icon.type !== 'image/png') add('assets', path, 'Icon format or dimensions unverified', 'Use a valid PNG with matching sizes');
      if (icon.purpose && String(icon.purpose).split(/\s+/).some(p => !['maskable', 'any', 'monochrome'].includes(p))) add('assets', path, 'Unknown icon purpose', 'Check maskable or any');
    }
    for (const s of spec.screenshots || []) if (!pages.has(local(s.src, path))) add('assets', path, 'Missing screenshot', 'Include the declared screenshot');
  } catch {
    add('assets', path, 'Manifest cannot be checked', 'Check manifest fields');
  }
  if (overflow) issues.push({
    group: 'coverage',
    why: 'Finding limit reached',
    path: '',
    fix: 'Review smaller groups'
  });
  return {
    issues,
    deps,
    locks,
    resolved,
    network
  };
}

function delta5(before, after) {
  const change = {
    added: 0,
    removed: 0,
    changed: 0,
    downgraded: 0
  };
  for (const [k, v] of after) {
    if (!before.has(k)) change.added++;
    else if (before.get(k) !== v) {
      change.changed++;
      const a = before.get(k),
        b = v;
      if ([a, b].every(x => /^\d+\.\d+\.\d+$/.test(x)) && a.localeCompare(b, 'en', {
        numeric: true
      }) > 0) change.downgraded++;
    }
  }
  for (const k of before.keys()) if (!after.has(k)) change.removed++;
  return change;
}

function apply5(current, previous, options, findings) {
  const a = current.audit,
    b = previous?.audit;
  const groups = Object.fromEntries(['network', 'assets', 'accessibility', 'offline', 'locks', 'coverage'].map(k => [k, a.issues.filter(x => x.group === k).length]));
  const changes = b ? {
    declarations: delta5(b.deps, a.deps),
    lockfiles: delta5(b.locks, a.locks),
    resolved: delta5(b.resolved, a.resolved)
  } : null;
  if (groups.coverage) findings.push('incomplete inspection');
  if ((options.strict || options.assets) && (groups.assets || current.report.issues.some(x => x.includes('missing local reference')))) findings.push('asset validation');
  if ((options.strict || options.noExternal || options.offline) && groups.network) findings.push('network dependency');
  if ((options.offline || options.strict) && groups.offline) findings.push('offline coverage');
  if (options.accessibility && groups.accessibility) findings.push('accessibility hints');
  if (options.locks && groups.locks || options.freeze && a.issues.some(x => x.group === 'locks' && !x.why.startsWith('No supported'))) findings.push('lockfile consistency');
  if (options.freeze && (!changes || b.issues.some(x => ['coverage', 'locks'].includes(x.group) && !x.why.startsWith('No supported')) || Object.values(changes).some(d => d.added + d.removed + d.changed))) findings.push('dependency or lockfile drift');
  if (options.required?.some(x => !current.files.some(f => x === f.name))) findings.push('required file missing');
  if (options.forbidden?.some(x => current.files.some(f => f.name.toLowerCase().endsWith(x.toLowerCase())))) findings.push('forbidden file suffix');
  return {
    groups,
    changes,
    runtime: 'unverified',
    declared: a.deps.size,
    resolved: a.resolved.size
  };
}

function sbom5(copy) {
  const components = [];
  for (const [k, version] of copy.audit.deps) {
    const [path, kind, name] = JSON.parse(k);
    components.push({
      type: 'library',
      name,
      version,
      properties: [{
        name: 'preflight:manifest',
        value: path
      }, {
        name: 'preflight:section',
        value: kind
      }]
    });
  }
  for (const [k, version] of copy.audit.resolved) components.push({
    type: 'library',
    name: k.split('node_modules/').pop(),
    version
  });
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    components
  };
}

function repairs5(copy, lang = '') {
  if (copy.blocked.size) return [];
  const file = copy.files.find(f => f.name === 'index.html');
  if (!file || file.data.length > 2000000) return [];
  const html = decode5(file.data);
  if (!/<head\b[^>]*>/i.test(html) || html.includes('\uFFFD')) return [];
  const steps = [];
  if (!/<meta\b[^>]*name\s*=\s*["']?viewport/i.test(html)) steps.push([
    'Insert mobile viewport',
    '<meta name="viewport" content="width=device-width, initial-scale=1">'
  ]);
  if (!/<link\b[^>]*rel\s*=\s*["']?manifest/i.test(html) && copy.files.some(f => f.name === 'manifest.json')) steps.push(['Link existing manifest', '<link rel="manifest" href="./manifest.json">']);
  if (/^[a-z]{2}(-[A-Z]{2})?$/.test(lang) && /<html\s*>/i.test(html)) steps.push(['Set document language', '<html lang="' + lang + '">']);
  // Insert last so the encoding declaration precedes other new metadata.
  const head = html.match(/<head\b[^>]*>/i);
  if (!/charset\s*=/i.test(html) && new TextEncoder().encode(html.slice(0, head.index + head[0].length)).length < 990) {
    steps.push(['Declare UTF-8 encoding', '<meta charset="utf-8">']);
  }
  return steps;
}

function repairFiles5(copy, lang) {
  const steps = repairs5(copy, lang);
  if (!steps.length) throw Error('No repair available');
  return copy.files.map(f => {
    if (f.name !== 'index.html') return f;
    let html = decode5(f.data);
    for (const [, tag] of steps) html = tag.startsWith('<html') ? html.replace(/<html\s*>/i, tag) : html.replace(/<head\b[^>]*>/i, m => m + '\n' + tag);
    return {
      name: f.name,
      data: new TextEncoder().encode(html)
    };
  });
}

// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// All input is untrusted. Only counts and fixed labels enter the shareable report.


const releaseText = new TextDecoder();

function projectRoot(files) {
  const prefix = files[0]?.name.split('/')[0];
  if (!prefix || !/^[a-z0-9_-][a-z0-9_. -]*$/i.test(prefix) || /^(credentials|id_rsa|api$|functions$|node_modules$|netlify$)/i.test(prefix) || !files.every(f => f.name.startsWith(prefix + '/'))) return '';
  const root = prefix + '/';
  return files.some(f => ['index.html', 'package.json'].includes(f.name.slice(root.length))) ? root : '';
}

function packageDetails(files) {
  const pkg = files.find(f => f.name === 'package.json');
  const versions = new Map();
  if (!pkg) return {
    versions,
    invalid: false
  };
  try {
    const data = JSON.parse(releaseText.decode(pkg.data));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
    for (const kind of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
      const section = data[kind];
      if (section === undefined) continue;
      if (!section || typeof section !== 'object' || Array.isArray(section)) throw Error();
      for (const [key, value] of Object.entries(section)) {
        if (typeof value !== 'string' || versions.size >= 2000) throw Error();
        versions.set(kind + ' / ' + key, value);
      }
    }
    return {
      versions,
      invalid: false
    };
  } catch {
    return {
      versions: new Map(),
      invalid: true
    };
  }
}

function manifestChecks(files) {
  const pages = new Map(files.map(f => [f.name, f.data]));
  const html = releaseText.decode(pages.get('index.html') || new Uint8Array());
  const tag = [...html.matchAll(/<link\b[^>]{0,1500}>/gi)].find(m => /\brel\s*=\s*["']?manifest\b/i.test(m[0]));
  const href = tag?.[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!href) return ['No quoted manifest link found in root index.html'];
  const path = href.replace(/^(\.\/|\/)/, '').split(/[?#]/)[0];
  if (!pages.has(path)) return ['Manifest missing or external'];
  try {
    const spec = JSON.parse(releaseText.decode(pages.get(path))),
      issues = [];
    if (!spec.name && !spec.short_name) issues.push('Missing app name');
    if (!spec.start_url) issues.push('Missing start URL');
    else {
      const route = new URL(spec.start_url, new URL(path, 'https://local.invalid/'));
      if (route.origin !== 'https://local.invalid' || !pages.has(route.pathname.slice(1).replace(/(^|\/)$/, '$1index.html'))) issues.push('Start URL not confirmed locally');
    }
    for (const size of ['192x192', '512x512']) {
      if (!Array.isArray(spec.icons) || !spec.icons.some(icon => {
        if (typeof icon?.src !== 'string' || !String(icon.sizes).split(/\s+/).includes(size)) return false;
        const url = new URL(icon.src, new URL(path, 'https://local.invalid/'));
        return url.origin === 'https://local.invalid' && pages.get(url.pathname.slice(1))?.length > 0;
      })) issues.push('Check local ' + size + ' icon');
    }
    return issues;
  } catch {
    return ['Invalid manifest or URL'];
  }
}

async function reviewCopy(original, unwrap = false) {
  const root = projectRoot(original);
  const files = unwrap && root ? original.map(f => ({
    ...f,
    name: f.name.slice(root.length)
  })) : original;
  const report = await inspectProject(files);
  const sizes = new Map(files.map(f => [f.name, f.data.length]));
  const seen = new Set();
  let duplicateBytes = 0;
  for (const [name, hash] of report.paths) {
    if (seen.has(hash)) duplicateBytes += sizes.get(name);
    seen.add(hash);
  }
  const blocked = new Set(report.risks);
  if (blocked.size) report.eligible = false;
  return {
    files,
    report,
    audit: await audit5(files),
    root,
    unwrapped: !!root && unwrap,
    blocked,
    manifest: manifestChecks(files),
    packages: packageDetails(files),
    duplicateBytes,
    bytes: files.reduce((n, f) => n + f.data.length, 0),
    largest: [...sizes].sort((a, b) => b[1] - a[1]).slice(0, 5)
  };
}

function compareReleases(a, b) {
  const before = new Map(a.report.paths),
    after = new Map(b.report.paths);
  const missing = [...before].filter(([p]) => !after.has(p));
  const added = [...after].filter(([p]) => !before.has(p));
  const changed = [...after].filter(([p, h]) => before.has(p) && before.get(p) !== h).map(([p]) => p);
  const moves = [];
  for (const [old, h] of missing) {
    const hits = added.filter(([, hash]) => h === hash);
    if (hits.length === 1 && missing.filter(([, hash]) => hash === h).length === 1) moves.push(old + ' → ' + hits[0][0]);
  }
  const dependencies = [];
  if (!a.packages.invalid && !b.packages.invalid) {
    const left = a.packages.versions,
      right = b.packages.versions;
    for (const k of new Set([...left.keys(), ...right.keys()])) {
      if (!left.has(k)) dependencies.push('+ ' + k);
      else if (!right.has(k)) dependencies.push('− ' + k);
      else if (left.get(k) !== right.get(k)) dependencies.push('~ ' + k);
    }
  }
  return {
    moves,
    changed,
    dependencies,
    added: added.length,
    removed: missing.length,
    delta: b.bytes - a.bytes,
    invalid: a.packages.invalid || b.packages.invalid
  };
}

function firstChange(a, b, path) {
  if (a.blocked.has(path) || b.blocked.has(path)) return 'Content hidden by privacy checks.';
  const files = [a, b].map(x => x.files.find(f => f.name === path));
  if (files.some(f => !f || f.data.length > 120000 || f.data.includes(0))) return 'Binary, missing or above 120 KB. Compare locally.';
  const lines = files.map(f => releaseText.decode(f.data).split(/\r?\n/));
  let i = 0;
  while (i < lines[0].length && lines[0][i] === lines[1][i]) i++;
  if (i === lines[0].length && i === lines[1].length) return 'Only encoding or line endings differ.';
  return [
    'First difference · line ' + (i + 1),
    ...lines.map((l, k) => (k ? '+ ' : '− ') + (l[i] ?? '[end of file]').slice(0, 300))
  ].join('\n');
}

function releaseSummary(copy, budgetKB, comparison) {
  if (!Number.isInteger(budgetKB) || budgetKB < 1 || budgetKB > (copy.desktop ? 500000 : 12000)) throw Error('Choose a budget of 1–12,000 KB.');
  return {
    format: '4P3X PreFlight™ 5.0',
    files: copy.files.length,
    expandedBytes: copy.bytes,
    budgetKB,
    overBudget: copy.bytes > budgetKB * 1000,
    duplicateBytes: copy.duplicateBytes,
    privacyFlags: copy.blocked.size,
    manifestHints: copy.manifest.length,
    repairHints: copy.report.issues.length,
    invalidPackage: copy.packages.invalid,
    staticFilter: copy.report.eligible ? 'passed' : 'blocked',
    ...(comparison ? {
      change: {
        added: comparison.added,
        removed: comparison.removed,
        modified: comparison.changed.length,
        possibleMoves: comparison.moves.length,
        dependencies: comparison.invalid ? null : comparison.dependencies.length,
        byteDelta: comparison.delta
      }
    } : {})
  };
}

// Shared by the browser and CLI. Only fixed labels are returned for automation logs.

function assessRelease(current, previous, options) {
  const diff = previous ? compareReleases(previous, current) : null;
  const report = releaseSummary(current, options.budget, diff);
  const findings = [];
  if (report.privacyFlags) findings.push('possible private material');
  if (report.overBudget) findings.push('expanded size over budget');
  if (report.invalidPackage) findings.push('invalid package metadata');
  if (options.strict) {
    if (report.staticFilter !== 'passed') findings.push('static content filter');
    if (report.manifestHints) findings.push('manifest checks');
    if (report.repairHints) findings.push('project repair hints');
  }
  if (options.growth != null && diff && diff.delta > options.growth * 1000) findings.push('growth over budget');
  if (options.freeze && (!diff || diff.invalid || diff.dependencies.length)) findings.push('dependency change or unreadable declarations');
  return {
    ...report,
    audit: apply5(current, previous, options, findings),
    version: '5.1.0',
    verdict: findings.length ? 'REVIEW' : 'PASS',
    findings,
    policy: {
      profile: ['standard', 'website', 'offline', 'education', 'game', 'node', 'community'].includes(options.profile) ? options.profile : 'standard',
      checks: {
        offline: !!(options.offline || options.strict),
        assets: !!(options.strict || options.assets),
        accessibility: !!options.accessibility,
        locks: !!(options.locks || options.freeze),
        network: !!(options.strict || options.offline || options.noExternal),
        required: options.required?.length || 0,
        forbidden: options.forbidden?.length || 0
      },
      strict: !!options.strict,
      freezeDependencies: !!options.freeze,
      maxGrowthKB: options.growth,
      unwrapped: current.unwrapped,
      baselineUnwrapped: previous?.unwrapped ?? false
    }
  };
}

// The allowlist below intentionally excludes paths, hashes, exact byte totals and user text.

function formatDiagnostic(report) {
  const count = n => Number.isSafeInteger(n) && n >= 0 ? String(n) : 'unknown';
  return [
    '## 4P3X PreFlight™ 5.1.0 · Local review',
    'Result: ' + (report.verdict === 'PASS' ? 'PASS' : 'REVIEW'),
    'Profile: ' + (['standard', 'website', 'offline', 'education', 'game', 'node', 'community'].includes(report.policy.profile) ? report.policy.profile : 'standard') + (report.policy.strict ? ' · Strict PWA' : ''),
    ...(report.audit ? [
    'Offline hints: ' + count(report.audit.groups.offline),
    'Lockfile hints: ' + count(report.audit.groups.locks),
    'Resolved packages: ' + count(report.audit.resolved)
  ] : []),
    ...(report.audit ? [
    'Offline runtime: unverified',
    'Asset checks: ' + count(report.audit.groups.assets),
    'Accessibility hints: ' + count(report.audit.groups.accessibility),
    'Remote references: ' + count(report.audit.groups.network)
  ] : []),
    'Files: ' + count(report.files),
    'Privacy flags: ' + count(report.privacyFlags),
    'Manifest hints: ' + count(report.manifestHints),
    'Repair hints: ' + count(report.repairHints),
    'Over size budget: ' + (report.overBudget ? 'yes' : 'no'),
    'Package metadata invalid: ' + (report.invalidPackage ? 'yes' : 'no'),
    'Static filter: ' + (report.staticFilter === 'passed' ? 'passed' : 'blocked'),
    ...(report.change ? [
    'Changed files: ' + count(report.change.modified),
    'Dependency differences: ' + count(report.change.dependencies),
    'Growth exceeded: ' + (report.findings.includes('growth over budget') ? 'yes' : 'no')
  ] : []),
    '',
    'Review before posting. Counts can identify unusual builds. No project files are attached.'
  ].join('\n');
}

// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT

import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { parseArgs } from 'node:util';


const version = '5.1.0';
const usage = 'node 4p3x-preflight.mjs candidate.zip [baseline.zip] [options]';
const help = '4P3X PreFlight™ ' + version + ' · offline ZIP review\n\n' + usage + '\n' + [
  '  --config FILE          Explicit trusted JSON policy outside the candidate',
  '  --profile NAME         standard, website, offline, education, game, node, community',
  '  --desktop              250 MB ZIP, 500 MB expanded, 10,000 entries (high memory)',
  '  --sbom                 Private inventory JSON instead of public report',
  '  --markdown             Shareable diagnostic with reduced metadata',
  '  --text                 Human-readable summary (default JSON)',
  '  --budget-kb N          Expanded KB, 1–12000 (default RC_BUDGET_KB or 5000)',
  '  --max-growth-kb N      Limit growth over baseline, 0–12000 KB',
  '  --freeze-deps          Flag changed root package declarations or invalid baseline',
  '  --unwrap               Inspect one outer project directory in each input',
  '  --strict               Also require static eligibility and zero manifest or repair hints',
  '  --help, -h             Print this guide',
  '  --version, -v          Print the version',
  '',
  'Exit 0 = selected checks passed, 1 = findings, 2 = input or usage error.',
  'No extraction, network access or execution of project code.',
  'Example: node 4p3x-preflight.mjs 4P3X-PreFlight-v5.1.0-PWA.zip --strict --text'
].join('\n');

function integer(value, min, desktop = false) {
  if (!/^(0|[1-9][0-9]{0,5})$/.test(value) || Number(value) < min || Number(value) > (desktop ? 500000 : 12000)) throw Error();
  return Number(value);
}

async function readArchive(path, unwrap, desktop) {
  // Reject special files and final-component symlinks where the platform supports it.
  const handle = await open(path, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > (desktop ? 250000000 : 13000000) || stat.size < 22) throw Error();
    const data = Buffer.alloc(stat.size);
    let pos = 0;
    while (pos < data.length) {
      const {
        bytesRead
      } = await handle.read(data, pos, data.length - pos, pos);
      if (!bytesRead) throw Error();
      pos += bytesRead;
    }
    const after = await handle.stat();
    if (after.size !== stat.size || after.mtimeMs !== stat.mtimeMs) throw Error();
    return {
      ...(await reviewCopy(await unpack(new Blob([data]), desktop), unwrap)),
      desktop
    };
  } finally {
    await handle.close();
  }
}

function printText(summary) {
  const x = summary;
  const lines = [
    '4P3X PreFlight™ ' + version + ' · ' + x.verdict,
    x.files + ' files · ' + x.expandedBytes + ' bytes expanded · ' + x.budgetKB + ' KB limit',
    x.duplicateBytes + ' repeated bytes · ' + x.privacyFlags + ' privacy flags',
    'Offline runtime unverified · ' + x.audit.groups.network + ' remote references · ' + x.audit.groups.accessibility + ' accessibility hints',
    'Static filter ' + x.staticFilter + ' · ' + x.manifestHints + ' manifest hints · ' + x.repairHints + ' repair hints'
  ];
  if (x.change) lines.push('Baseline → candidate: ' + x.change.byteDelta + ' bytes · ' + x.change.added + ' added · ' + x.change.removed + ' removed · ' + x.change.modified + ' modified · ' + x.change.possibleMoves + ' possible moves · ' + (x.change.dependencies ?? 'unknown') + ' dependency changes');
  for (const item of x.findings) lines.push('Review · ' + item);
  return lines.join('\n');
}

async function main() {
  const {
    values,
    positionals,
    tokens
  } = parseArgs({
    tokens: true,
    strict: true,
    allowPositionals: true,
    options: {
      config: {
        type: 'string'
      },
      profile: {
        type: 'string'
      },
      desktop: {
        type: 'boolean'
      },
      sbom: {
        type: 'boolean'
      },
      help: {
        type: 'boolean',
        short: 'h'
      },
      version: {
        type: 'boolean',
        short: 'v'
      },
      text: {
        type: 'boolean'
      },
      markdown: {
        type: 'boolean'
      },
      unwrap: {
        type: 'boolean'
      },
      strict: {
        type: 'boolean'
      },
      'freeze-deps': {
        type: 'boolean'
      },
      'budget-kb': {
        type: 'string'
      },
      'max-growth-kb': {
        type: 'string'
      }
    }
  });
  const flags = tokens.filter(t => t.kind === 'option').map(t => t.name);
  if (new Set(flags).size !== flags.length) throw Error();
  if (values.help || values.version) {
    if (positionals.length || flags.length !== 1) throw Error();
    console.log(values.help ? help : version);
    return;
  }
  if (values.text && values.markdown) throw Error();
  if (positionals.length < 1 || positionals.length > 2) throw Error();
  const [candidate, baseline] = positionals;
  let config = {};
  if (values.config !== undefined) {
    const f = await open(values.config, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
    try {
      const st = await f.stat();
      if (!st.isFile() || st.size > 65536) throw Error();
      config = JSON.parse(await f.readFile('utf8'));
      policy5(config);
    } finally {
      await f.close();
    }
  }
  if (values.profile !== undefined) config.profile = values.profile;
  const policy = policy5(config);
  if (values.sbom && (values.markdown || values.text)) throw Error();
  const budget = integer(String(values['budget-kb'] ?? (values.config ? policy.budget : process.env.RC_BUDGET_KB ?? policy.budget)), 1, values.desktop);
  const growth = values['max-growth-kb'] === undefined ? policy.growth ?? null : integer(values['max-growth-kb'], 0, values.desktop);
  if ((growth !== null || policy.freeze || values['freeze-deps']) && !baseline) throw Error();
  const current = await readArchive(candidate, values.unwrap, !!values.desktop);
  const previous = baseline ? await readArchive(baseline, values.unwrap, !!values.desktop) : null;
  const output = assessRelease(current, previous, {
    ...policy,
    budget,
    growth,
    strict: values.strict || policy.strict,
    freeze: values['freeze-deps'] || policy.freeze
  });
  console.log(values.sbom ? JSON.stringify(sbom5(current), null, 2) : values.markdown ? formatDiagnostic(output) : values.text ? printText(output) : JSON.stringify(output, null, 2));
  process.exitCode = output.findings.length ? 1 : 0;
}
main().catch(() => {
  // Avoid disclosing input paths, credentials or archive content in shared build logs.
  console.error('Cannot review input. Check ZIPs and limits. Usage: ' + usage + ' (see --help)');
  process.exitCode = 2;
});
