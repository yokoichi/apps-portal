// ビルド: モデルと ORT の WASM を base64 で JS に埋め込み → Vite でバンドル（日本語 index.html と英語 en/index.html）→ Service Worker を生成 → ../ (face-mosaic/) に配置
// 使い方: cd face-mosaic/_src && npm install && npm run build
import { build } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, cpSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(SRC, 'dist');
const TARGET = resolve(SRC, '..'); // face-mosaic/
const BASE = '/face-mosaic/';

// 1) 埋め込み用のモジュールを生成（実行時の fetch を不要にする。CSP connect-src 'none' 対策）
const gen = join(SRC, 'src', 'gen');
mkdirSync(gen, { recursive: true });
const embed = (file, name, out) => {
  const b64 = readFileSync(file).toString('base64');
  writeFileSync(join(gen, out), `export const ${name} = ${JSON.stringify(b64)};\n`);
};
embed(join(SRC, 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm'), 'ORT_WASM_B64', 'ort-wasm.b64.js');
embed(join(SRC, 'models/yunet.onnx'), 'YUNET_B64', 'yunet.b64.js');

// 2) Vite でバンドル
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
    // 日本語版と英語版は同じ JS・CSS を共有し、文言だけ <html lang> で切り替える
    rollupOptions: { input: { ja: join(SRC, 'index.html'), en: join(SRC, 'en', 'index.html') } },
  },
  worker: { format: 'es' },
});

// 3) 埋め込み済みのため使われない WASM 実体（ORT / libheif が new URL() で参照しているもの）を取り除く
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(DIST)) if (f.endsWith('.wasm')) rmSync(f);

// 4) Service Worker（同一オリジンのみ・キャッシュ優先）。ファイル一覧の内容からバージョンを決める
const files = walk(DIST).map((f) => relative(DIST, f).split('\\').join('/')).filter((f) => f !== 'sw.js').sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(DIST, f)));
const version = hash.digest('hex').slice(0, 12);
const PAGES = ['index.html', 'en/index.html'];
const precache = ['./', 'en/', ...files.filter((f) => !PAGES.includes(f) && !f.endsWith('og.png'))];
writeFileSync(join(DIST, 'sw.js'), `// 顔モザイク加工 Service Worker（オフライン用。同一オリジンのファイルだけをキャッシュする）
const CACHE = 'face-mosaic-${version}';
const PRECACHE = ${JSON.stringify(precache)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('face-mosaic-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('${BASE}')) return;
  if (req.mode === 'navigate') {
    // ページ本体はネットワーク優先（更新を早く反映）、オフライン時はキャッシュ。日本語版と英語版は別々に保存する
    const page = url.pathname.startsWith('${BASE}en/') ? './en/' : './';
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(page, copy)); }
      return res;
    }).catch(() => caches.match(page, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
`);

// 5) face-mosaic/ に配置（_src 以外の旧ビルド成果物を消してからコピー）
for (const f of readdirSync(TARGET)) {
  if (f === '_src') continue;
  rmSync(join(TARGET, f), { recursive: true, force: true });
}
cpSync(DIST, TARGET, { recursive: true });

let total = 0;
for (const f of walk(DIST)) total += statSync(f).size;
console.log(`built ${files.length + 1} files, ${(total / 1024 / 1024).toFixed(2)} MiB, sw version ${version}`);
for (const page of PAGES) if (!existsSync(join(TARGET, page))) throw new Error(page + ' was not copied');
