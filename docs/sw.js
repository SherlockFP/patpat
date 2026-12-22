// PATPAT service worker (web only; registered from main.js outside Capacitor and dev).
// Cache-first for the static folders (hashed JS/CSS, models, sounds, sky, UI art); network-first for the page itself, so a deploy is
// picked up on the next launch and an offline launch still opens. The build (vite.config.js) puts a hash of public/ into CACHE, so a file
// that keeps its name but changes (models, sfx ...) is refetched.
// Hashed /assets/ files live in one cache per deploy ('patpat-a-<entry hash>', read from the page's index-*.js); only the 2 newest deploys are kept,
// so old bundles do not pile up forever.
const CACHE = 'patpat-692a04edc6';
const STATIC = /\/(assets|models|sfx|sky|ui)\//;
const ASSETS = /\/assets\//, GEN = 'patpat-a-', GENS = './__gens', KEEP = 2;
const META = 'patpat-meta';   // the generation list outlives the public/ cache
const NAV_MS = 3000;          // a page that takes longer than this opens from the cache (the fetch still refreshes it)

const gens = () => caches.open(META).then((c) => c.match(GENS)).then((r) => (r ? r.json() : [])).catch(() => []);
const curGen = () => gens().then((g) => g[g.length - 1] || GEN + '0');
// a new deploy's page: make its generation newest and drop the ones past KEEP
const rotate = (html) => {
  const m = /\/assets\/index-([\w-]+)\.js/.exec(html);
  if (!m) return Promise.resolve();
  const g = GEN + m[1];
  return gens().then((list) => {
    if (list[list.length - 1] === g) return;
    const keep = list.filter((x) => x !== g).concat(g).slice(-KEEP);
    return caches.open(META).then((c) => c.put(GENS, new Response(JSON.stringify(keep))))
      .then(() => caches.keys()).then((ks) => Promise.all(ks.filter((k) => k.startsWith(GEN) && !keep.includes(k)).map((k) => caches.delete(k))));
  });
};

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== META && !k.startsWith(GEN)).map((k) => caches.delete(k))))
    // older workers kept /assets/ in the main cache: move them out (they refetch once into the generation cache)
    .then(() => caches.open(CACHE)).then((c) => c.keys().then((rs) => Promise.all(rs.filter((r) => ASSETS.test(new URL(r.url).pathname)).map((r) => c.delete(r)))))
    .then(() => self.clients.claim()));
});

// the page posts the URLs it loaded before this worker controlled it (first visit): cache the static ones
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data)) return;
  const urls = e.data.filter((u) => { try { const x = new URL(u); return x.origin === location.origin && STATIC.test(x.pathname); } catch { return false; } });
  e.waitUntil(curGen().then((g) => Promise.all(urls.map((u) => caches.match(u).then((hit) => hit ||
    caches.open(ASSETS.test(new URL(u).pathname) ? g : CACHE).then((c) => c.add(u)).catch(() => {}))))));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // (media range requests go to the network)
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.status === 200) { const copy = r.clone(); (ASSETS.test(url.pathname) ? curGen() : Promise.resolve(CACHE)).then((g) => caches.open(g)).then((c) => c.put(req, copy)); }
      return r;
    })));
  } else if (req.mode === 'navigate') {
    const net = fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(), page = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)).then(() => page.text()).then(rotate).catch(() => {})); }
      return r;
    });
    const cached = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./'));
    const slow = new Promise((res) => setTimeout(res, NAV_MS)).then(cached).then((hit) => hit || net);
    e.respondWith(Promise.race([net, slow]).catch(() => cached()));
    e.waitUntil(net.catch(() => {}));
  }
});
