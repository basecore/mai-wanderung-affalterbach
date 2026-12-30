importScripts('./patch.js', './patch2.js');
const VERSION = '1.5.0';
const PREFIX = 'mai-marsch:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const scoped = path => new URL(path, self.registration.scope).href;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './fixes.js', './minis.js', './features.js', './scoring.js', './bubbles.js'].map(scoped);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(event.request, { cache: 'no-store' });
        if (!response.ok) return response;
        if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
        let html = await response.text();
        html = self.patchHtml2(self.patchHtml(html.replace(/1\.1\.0/g, VERSION))).replace('</body>', '<script src="./fixes.js"></script><script src="./minis.js"></script><script src="./features.js"></script><script src="./scoring.js"></script><script src="./bubbles.js"></script></body>');
        const out = new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        const cache = await caches.open(CACHE);
        cache.put(scoped('./index.html'), out.clone());
        return out;
      } catch {
        return caches.match(scoped('./index.html'));
      }
    })());
  } else if (FILES.includes(event.request.url)) {
    event.respondWith((async () => {
      const res = (await caches.match(event.request)) || await fetch(event.request);
      if (event.request.url.endsWith('.js')) {
        return new Response(self.patchJs(event.request.url, await res.text()), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
      }
      return res;
    })());
  }
});
