const VERSION = '1.1.0';
const PREFIX = 'mai-marsch:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const scoped = path => new URL(path, self.registration.scope).href;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'].map(scoped);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(response => response.ok ? response : caches.match(scoped('./index.html')).then(fallback => fallback || response)).catch(() => caches.match(scoped('./index.html'))));
  } else if (FILES.includes(event.request.url)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});
