/* Service worker: makes the app work fully offline.
   Bump VER whenever index.html (or any cached file) changes, so users get the update prompt. */
const VER = '1.0.0';
const CACHE = 'money-' + VER;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './fonts/vazirmatn-arabic.woff2',
  './fonts/vazirmatn-latin.woff2'
];

self.addEventListener('install', e => {
  // no skipWaiting here: the page asks the user first, so nobody loses what they are typing
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('money-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // leave other sites alone
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;                                    // cache first: instant and offline
      return fetch(req).catch(() => caches.match('./index.html'));
    })
  );
});
