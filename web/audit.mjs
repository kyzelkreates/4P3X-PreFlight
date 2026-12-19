// 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
// Shared, data-only policy and project inspection. No project code is loaded.
import { digest } from './archive.mjs';
export const profiles5 = {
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

export function policy5(input = {}) {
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

export async function audit5(files) {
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

export function delta5(before, after) {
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

export function apply5(current, previous, options, findings) {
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

export function sbom5(copy) {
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

export function repairs5(copy, lang = '') {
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

export function repairFiles5(copy, lang) {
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
