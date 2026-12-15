// מרכז המשימות — Service Worker: רשת קודם (עדכונים מופיעים מיד), עותק אחרון רק אם אין קליטה
const CACHE = 'vas-hub-v10';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase / Google — תמיד ישיר, בלי מטמון
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => { // בלי מטמון הדפדפן — גרסה חדשה מופיעה ברענון הראשון
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
