// 網頁版離線快取（Electron 版不使用）
const CACHE_NAME = 'pdaac-v2';
const APP_ASSETS = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './assets/app.css', './assets/app.js', './assets/tracker.js', './assets/vocab.js', './assets/symbols.js'
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_ASSETS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // 程式檔：網路優先（確保更新），失敗才用快取
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  // MediaPipe 模型與 WASM：快取優先
  if (/jsdelivr|storage\.googleapis/.test(url.host)) {
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE_NAME).then(cc => cc.put(e.request, copy)); return r; })));
  }
});
