// PATPAT service worker (web only; registered from main.js outside Capacitor and dev).
// Cache-first for the static folders (hashed JS/CSS, models, sounds, sky, UI art); network-first for the page itself, so a deploy is
// picked up on the next launch and an offline launch still opens. Bump CACHE when a file keeps its name but changes (models, sfx ...).
const CACHE = 'patpat-v1';
const STATIC = /\/(assets|models|sfx|sky|ui)\//;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// the page posts the URLs it loaded before this worker controlled it (first visit): cache the static ones
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data)) return;
  const urls = e.data.filter((u) => { try { const x = new URL(u); return x.origin === location.origin && STATIC.test(x.pathname); } catch { return false; } });
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.match(u).then((hit) => hit || c.add(u).catch(() => {}))))));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // (media range requests go to the network)
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.status === 200) c.put(req, r.clone());
      return r;
    }))));
  } else if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./'))));
  }
});
