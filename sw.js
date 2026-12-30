const CACHE = 'serbe-03d2c64a60';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'asr-worker.js'];
/* Caches gardés d'une version à l'autre : les sons et la bibliothèque de reconnaissance. */
const VOIX = 'voix-v1', LIB = 'asrlib-4.4.0';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('serbe-') && k !== CACHE) || (k.startsWith('voix-') && k !== VOIX) || (k.startsWith('asrlib-') && k !== LIB)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (name, req) => caches.open(name).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; })));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && u.pathname.includes('/audio/')) e.respondWith(keep(VOIX, e.request));
  else if (u.hostname === 'cdn.jsdelivr.net') e.respondWith(keep(LIB, e.request));
  else if (u.origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
