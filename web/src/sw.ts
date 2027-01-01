/// <reference lib="webworker" />
import { CacheFirst, ExpirationPlugin, NetworkFirst, Serwist, type PrecacheEntry, type SerwistGlobalConfig } from 'serwist';
declare global { interface WorkerGlobalScope extends SerwistGlobalConfig { __SW_MANIFEST: (PrecacheEntry | string)[] | undefined } }
declare const self: ServiceWorkerGlobalScope;

/* Alles fürs Training liegt nach dem ersten Öffnen auf dem Handy. Im Gym ohne Netz läuft die App normal weiter. */
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST, precacheOptions: { cleanupOutdatedCaches: true, navigateFallback: 'index.html', navigateFallbackDenylist: [/\/(img|data|icons)\//] },
  skipWaiting: false, clientsClaim: true, /* die App entscheidet, wann gewechselt wird, nie mitten im Training */
  runtimeCaching: [
    { matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.endsWith('/data/mensa.json'), handler: new NetworkFirst({ cacheName: 'mensa', networkTimeoutSeconds: 4 }) },
    { matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/img/'), handler: new CacheFirst({ cacheName: 'bilder-2', plugins: [new ExpirationPlugin({ maxEntries: 400, purgeOnQuotaError: true })] }) }
  ]
});
serwist.addEventListeners();
/* Speicher älterer Versionen aufräumen: bis 5 („form-…“) und die Bilder der 3D-Figur („bilder-1“) */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('form-') || n === 'bilder-1').map(n => caches.delete(n))))));
