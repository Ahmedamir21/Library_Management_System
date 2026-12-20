// Service worker: makes the app installable and keeps the pages it already
// visited working when the network is down. The API is never cached, so data
// is always fresh.
const CACHE = 'library-shell-v1';
const SHELL = [
  '/static/css/style.css',
  '/static/js/common.js',
  '/static/js/login.js',
  '/static/js/hall.js',
  '/static/js/librarian.js',
  '/static/js/my_books.js',
  '/static/manifest.webmanifest',
  '/static/icons/icon-192.png',
  '/static/icons/icon-512.png',
  '/static/icons/icon-maskable-512.png',
  '/static/icons/apple-touch-icon.png',
  '/static/icons/favicon-32.png',
  '/login',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // always go to the server

  if (url.pathname.startsWith('/static/')) {
    // cache first: the files change only when the app is redeployed
    event.respondWith(
      caches.match(request).then((hit) =>
        hit ||
        fetch(request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
      )
    );
    return;
  }

  // pages: network first, remember the last good answer, fall back to it offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && (response.headers.get('content-type') || '').includes('text/html')) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match('/login')))
  );
});
