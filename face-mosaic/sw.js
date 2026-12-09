// 顔モザイク加工 Service Worker（オフライン用。同一オリジンのファイルだけをキャッシュする）
const CACHE = 'face-mosaic-ee5af4c67a31';
const PRECACHE = ["./","en/","assets/detect-worker-gLgmZcb7.js","assets/export-worker-DQoXRW-q.js","assets/heic-worker-B7O7xRJP.js","assets/main-Cjn7rnHY.js","assets/main-Dd5YUxSL.css","en/manifest.webmanifest","favicon.ico","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","lang.js","manifest.webmanifest"];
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
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/face-mosaic/')) return;
  if (req.mode === 'navigate') {
    // ページ本体はネットワーク優先（更新を早く反映）、オフライン時はキャッシュ。日本語版と英語版は別々に保存する
    const page = url.pathname.startsWith('/face-mosaic/en/') ? './en/' : './';
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(page, copy)); }
      return res;
    }).catch(() => caches.match(page, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
