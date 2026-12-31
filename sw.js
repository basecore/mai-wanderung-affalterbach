importScripts('./patch.js','./patch2.js','./trail.js');
const VERSION='1.7.0';
const PREFIX='mai-marsch:'+self.registration.scope+':', CACHE=PREFIX+VERSION;
const scoped=p=>new URL(p,self.registration.scope).href;
const scripts=['fixes.js','minis.js','features.js','scoring.js','bubbles.js','trail-play.js'];
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',...scripts].map(scoped);
function festival(){
  const begin=beginLocal;
  Object.assign(localTasks[2],{name:'Fundsachen einsammeln',short:'Fundsachen'});
  const style=document.createElement('style');
  style.textContent='.seats{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;padding:8px 5px;background:#603a25;border-radius:6px}.seats button{position:relative;background:repeating-linear-gradient(#daa267 0 7px,#8d532f 7px 9px);border:2px solid #633b25;box-shadow:0 4px #492c21;font-size:clamp(14px,5vw,25px)}.fund-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fund-grid button{min-height:44px}';
  document.head.append(style);
  let game;
  const choices=(items,attr)=>'<div class="fund-grid">'+items.map((x,i)=>`<button type="button" data-${attr}="${i}">${x}</button>`).join('')+'</div>';
  function draw(h){show('new-task',`<h2>${game.kind==='cash'?'Dorffest: Essensmarken':'Fundsachen einsammeln'}</h2>${h}${button('play','Zurück zur Karte')}`);}
  function complete(label){s.fest[s.stage].task=true;points(Math.max(28,85-game.errors*10),label);apply({adult:6,kids:8,dj:5});closePanel();sayLine('Hans',game.kind==='cash'?'Marken und Rückgeld stimmen. Proscht!':'Alles da. Sogar des Spielzeug, des vorher keiner vermisst hat.');success();save();}
  function cash(msg=''){
    const bill=game.bill.map(i=>game.items[i]).join(' + ');
    if(game.step===game.bill.length){
      const opts=[game.change-1,game.change,game.change+1].sort((a,b)=>a%3-b%3);game.opts=opts;
      return draw(`<p>${bill}. Du zahlst mit 10 €. Wie viel bekommst du zurück?</p>${choices(opts.map(x=>x+' €'),'change')}<p role="status">${msg}</p>`);
    }
    draw(`<p>Bestellung: ${bill}. Tippe die Marken in dieser Reihenfolge an. Danach rechnest du das Rückgeld aus.</p>${choices(game.items,'token')}<p role="status">${game.step}/${game.bill.length} · ${msg}</p>`);
  }
  function found(msg=''){draw(`<p>Sammle nur die Sachen ein, die du dir gemerkt hast. ${game.got.size}/${game.want.size} gefunden.</p>${choices(game.items.map((x,i)=>game.got.has(i)?'✓ '+x:x),'fund')}<p role="status">${msg}</p>`);}
  beginLocal=function(){
    if(s.stage===0){const items=['Wurst-Marke · 3 €','Pommes-Marke · 2 €','Schorle-Marke · 1 €'];const bill=[0,1,2];if(Math.random()<.5)bill.push(1);game={kind:'cash',items,bill,step:0,change:10-bill.reduce((n,i)=>n+3-i,0),errors:0};return cash();}
    if(s.stage!==2)return begin();
    const items=['🧸 Teddy','🧢 Kappe','🚗 Spielauto','🧥 Jacke','👕 T-Shirt','🧦 Socken','⚽ Ball','🎒 Rucksack','🪀 Jo-Jo'];
    const order=items.map((_,i)=>i);for(let i=8;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    game={kind:'find',items,want:new Set(order.slice(0,4)),got:new Set(),errors:0,recall:false};
    draw(`<p>Merk dir die vier Dinge, die den Kindern gehören:</p><p>${[...game.want].map(i=>items[i]).join(' · ')}</p><button type="button" data-find-start>Hab ich im Kopf</button>`);
  };
  box.addEventListener('click',e=>{
    if(panel!=='new-task'||!game)return;const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-find-start')){game.recall=true;return found();}
    if(b.dataset.token!==undefined){if(+b.dataset.token===game.bill[game.step]){game.step++;return cash('Passt!');}game.errors++;return cash('Das ist nicht die nächste Marke.');}
    if(b.dataset.change!==undefined){if(game.opts[+b.dataset.change]===game.change)return complete('Essensmarken und Rückgeld');game.errors++;return cash('Rechne die Preise zusammen und zieh die Summe von 10 € ab.');}
    if(b.dataset.fund!==undefined&&game.recall){const i=+b.dataset.fund;if(game.got.has(i))return;if(!game.want.has(i)){game.errors++;return found('Das gehört nicht zu euren Sachen.');}game.got.add(i);if(game.got.size===game.want.size)return complete('Fundsachen vollständig eingesammelt');found('Eingepackt!');}
  });
}
function patchFest(h){return h.replace('s.signal=true;s.boost=8;','s.signal=true;s.boost=28;')
  .replace('44+s.dj*.18','51+s.dj*.19+(d(s,a)>78?16:0)')
  .replaceAll('mode.range','(mode.range*1.22)')
  .replace('!f.task?6:f.bench?', '!f.task&&s.stage!==2?6:f.bench?')
  .replace('(f.fries||!hasFries(s.stage)?0:2)', '(f.fries||!hasFries(s.stage)?(!f.task?6:0):2)')
  .replace("if(!f.task){sayLine('Festpersonal'","if(!f.task&&s.stage!==2){sayLine('Festpersonal'")
  .replace("if(kind==='local'){","if(kind==='local'){if(s.stage===2&&!f.fries){sayLine('Hans','Vor der Abreise sammeln wir alles ein. Erst gibt’s Pommes.');return;}")
  .replace("!f.task?'→ '+localTasks[s.stage].name","!f.task&&s.stage!==2?'→ '+localTasks[s.stage].name")
  .replace("'→ Wagen abholen und weiter'","!f.task?'→ '+localTasks[s.stage].name:'→ Wagen abholen und weiter'")
  .replace("sayLine('Miri',f.bench?","if(s.stage===2&&f.fries&&!f.task){sayLine('Hans','Erst die Fundsachen einsammeln.');return;}sayLine('Miri',f.bench?")
  .replaceAll('DJ Inge','DJ Ange');}
function js(url,t){
  t=self.patchTrailJs(url,self.patchJs(url,t));
  if(/(?:features|scoring)\.js$/.test(url))t=t.replaceAll('/ modes[s.mode].range','/ (modes[s.mode].range*1.22)');
  if(url.endsWith('/minis.js'))t=t.replace("['🪑', '🧥', '✅', '🕶️'][v]","['·',['🧢','👕','🎒','🧥'][i%4],['🧢','👕','🎒','🧥'][i%4],'✕'][v]").replace('Sechs Jacken müssen drauf','Sechs Plätze mit Kappe, Shirt, Rucksack oder Jacke belegen');
  if(url.endsWith('/bubbles.js'))t=t.replace('const placed = [], vw = innerWidth;',`const placed = [], vw = innerWidth;
  if (!s.leg && !s.prologue && !s.finished) {
    const [w,h]=size;
    for (const [j,p] of [target(),near].entries()) if(p){
      const px=clamp(p.x-camera.x,j?68:26,w-(j?68:26)), py=clamp(p.y-(j?21:32)-camera.y,70,h-(j?90:120));
      const half=j?Math.min(95,((p.text||'').length*3+5)*sx):45*sx;
      placed.push({l:r.left+px*sx-half,t:r.top+(py-21)*sy,w:half*2,h:32*sy});
    }
  }`).replace('top = Math.max(4, top);',`top = Math.max(4, top);
  const collides=y=>placed.some(p=>left<p.l+p.w+4&&left+w+4>p.l&&y<p.t+p.h+4&&y+h+4>p.t);
  if(collides(top)){for(const p of placed.slice().sort((a,b)=>a.t-b.t)){const y=p.t+p.h+8;if(y+h<r.bottom-90&&!collides(y)){top=y;break;}}}
  el.style.visibility=collides(top)?'hidden':'';`);
  return t.replaceAll('DJ Inge','DJ Ange');
}
function page(html){const markup=scripts.map(p=>'<script src="./'+p+'"></script>').join('');return new Response(patchFest(self.patchTrail(self.patchHtml2(self.patchHtml(html.replace(/1\.[13456]\.0/g,VERSION))))).replace('</body>',markup+'<script>('+festival.toString()+')();</script></body>'),{headers:{'Content-Type':'text/html; charset=utf-8'}});}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const n=await fetch(r,{cache:'no-store'});return n.ok&&(n.headers.get('content-type')||'').includes('text/html')?page(await n.text()):n;}catch{const saved=await c.match(scoped('index.html'));return saved?page(await saved.text()):Response.error();}})());return;}
  if(FILES.includes(r.url))e.respondWith((async()=>{const c=await caches.open(CACHE),n=await c.match(r)||await fetch(r);return n.ok&&r.url.endsWith('.js')?new Response(js(r.url,await n.text()),{headers:{'Content-Type':'text/javascript; charset=utf-8'}}):n;})());
});
