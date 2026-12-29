const CACHE = 'form-v6';
const CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "fonts/figtree.woff2",
  "fonts/bigshoulders.woff2",
  "vendor/zxing.min.js",
  "data/mensa.json",
  "js/app.js",
  "js/bilder.js",
  "js/kern.js",
  "js/mensa-gerichte.js",
  "js/plan.js",
  "js/produkte.js",
  "js/rezepte.js",
  "js/zitate.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('form-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Eigene Dateien: erst Netz, damit Updates ankommen, offline aus dem Speicher. Fremde Adressen bleiben unberührt. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, k))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
