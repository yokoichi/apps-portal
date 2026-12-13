// Build: bundle with Vite -> strip unused .wasm files -> generate the Service Worker -> copy into ../ (photo-collage/)
// Usage: cd photo-collage/_src && npm install && npm run build
import { build } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync, readdirSync, statSync, cpSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(SRC, 'dist');
const TARGET = resolve(SRC, '..'); // photo-collage/
const BASE = '/photo-collage/';

// 1) Bundle
rmSync(DIST, { recursive: true, force: true });
await build({
  root: SRC,
  base: BASE,
  publicDir: join(SRC, 'public'),
  logLevel: 'warn',
  build: {
    outDir: DIST,
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 30000,
    modulePreload: { polyfill: false },
  },
  worker: { format: 'es' },
});

// 2) Remove .wasm files that are never fetched (libheif-bundle embeds its WASM; CSP is connect-src 'none')
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(DIST)) if (f.endsWith('.wasm')) rmSync(f);

// 3) Service Worker (same-origin only, cache first). The cache version is derived from the file contents
const files = walk(DIST).map((f) => relative(DIST, f).split('\\').join('/')).filter((f) => f !== 'sw.js').sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(DIST, f)));
const version = hash.digest('hex').slice(0, 12);
const precache = ['./', ...files.filter((f) => f !== 'index.html' && !f.endsWith('og.png'))];
writeFileSync(join(DIST, 'sw.js'), `// Photo Collage Service Worker (offline support; caches same-origin files only)
const CACHE = 'photo-collage-${version}';
const PRECACHE = ${JSON.stringify(precache)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('photo-collage-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('${BASE}')) return;
  if (req.mode === 'navigate') {
    // The page itself is network first (so updates show up quickly) and falls back to the cache when offline
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); }
      return res;
    }).catch(() => caches.match('./', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
`);

// 4) Copy into photo-collage/ (remove the previous build output first, keep _src)
for (const f of readdirSync(TARGET)) {
  if (f === '_src') continue;
  rmSync(join(TARGET, f), { recursive: true, force: true });
}
cpSync(DIST, TARGET, { recursive: true });

let total = 0;
for (const f of walk(DIST)) total += statSync(f).size;
console.log(`built ${files.length + 1} files, ${(total / 1024 / 1024).toFixed(2)} MiB, sw version ${version}`);
if (!existsSync(join(TARGET, 'index.html'))) throw new Error('index.html was not copied');
