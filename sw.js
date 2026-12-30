const VERSION = '1.2.1';
const PREFIX = 'mai-marsch:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const scoped = path => new URL(path, self.registration.scope).href;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './fixes.js'].map(scoped);
const FIX_STYLE = '<style id="mai-fix-css">html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}button,canvas,.pad,.actions{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}.screen{max-height:62vh!important}canvas{touch-action:none}@media(max-width:720px){.screen{max-height:58dvh!important;aspect-ratio:400/246}}</style>';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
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
        const type = response.headers.get('content-type') || '';
        if (!type.includes('text/html')) return response;
        let html = await response.text();
        html = html.replace('</head>', FIX_STYLE + '</head>').replace('</body>', '<script src="./fixes.js"></script></body>');
        const out = new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        const cache = await caches.open(CACHE);
        cache.put(scoped('./index.html'), out.clone());
        return out;
      } catch {
        return caches.match(scoped('./index.html'));
      }
    })());
  } else if (FILES.includes(event.request.url)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});
