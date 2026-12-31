importScripts('./patch.js','./patch2.js','./trail.js');
const VERSION='1.6.0';
const PREFIX='mai-marsch:'+self.registration.scope+':', CACHE=PREFIX+VERSION;
const scoped=p=>new URL(p,self.registration.scope).href;
const scripts=['fixes.js','minis.js','features.js','scoring.js','bubbles.js','trail-play.js'];
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',...scripts].map(scoped);
function page(html){const markup=scripts.map(p=>'<script src="./'+p+'"></script>').join('');return new Response(self.patchTrail(self.patchHtml2(self.patchHtml(html.replace(/1\.[1345]\.0/g,VERSION)))).replace('</body>',markup+'</body>'),{headers:{'Content-Type':'text/html; charset=utf-8'}});}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const n=await fetch(r,{cache:'no-store'});return n.ok&&(n.headers.get('content-type')||'').includes('text/html')?page(await n.text()):n;}catch{const saved=await c.match(scoped('index.html'));return saved?page(await saved.text()):Response.error();}})());return;}
  if(FILES.includes(r.url))e.respondWith((async()=>{const c=await caches.open(CACHE),n=await c.match(r)||await fetch(r);return n.ok&&r.url.endsWith('.js')?new Response(self.patchTrailJs(r.url,self.patchJs(r.url,await n.text())),{headers:{'Content-Type':'text/javascript; charset=utf-8'}}):n;})());
});
