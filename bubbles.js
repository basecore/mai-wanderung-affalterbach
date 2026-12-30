(() => {
  if (window.__maiBubbles) return;
  window.__maiBubbles = true;
  const css = document.createElement('style');
  css.textContent = `.say{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;padding:0!important;border:0!important}
#bubbleLayer{position:fixed;inset:0;z-index:7;pointer-events:none;overflow:hidden}
.mb{position:fixed;max-width:min(230px,66vw);box-sizing:border-box;padding:6px 10px 7px;background:#fff7dd;color:#2a2820;border:2px solid #2a2820;border-radius:10px;font:600 13px/1.3 system-ui,-apple-system,Roboto,sans-serif;box-shadow:0 3px 0 #0006;transition:opacity .2s}
.mb b{display:block;font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:#a0502a;margin-bottom:1px}
.mb::after{content:"";position:absolute;left:var(--tail,50%);bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:#2a2820;border-bottom:0}
.mb::before{content:"";position:absolute;left:var(--tail,50%);bottom:-5px;margin-left:-5px;border:5px solid transparent;border-top-color:#fff7dd;border-bottom:0;z-index:1}`;
  document.head.append(css);
  const layer = document.createElement('div'); layer.id = 'bubbleLayer'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer);
  const cv = document.getElementById('view');
  const list = [];
  const baseSay = sayLine;
  sayLine = function (who, text) {
    baseSay(who, text);
    const name = (typeof say !== 'undefined' && say && say.text === text) ? say.who : who;
    const i = list.findIndex(b => b.who === name);
    const b = { who: name, text, until: performance.now() + Math.max(3800, Math.min(9500, 2600 + text.length * 70)), el: null };
    if (i >= 0) { list[i].el && list[i].el.remove(); list.splice(i, 1); }
    list.push(b); if (list.length > 4) { const o = list.shift(); o.el && o.el.remove(); }
  };
  function anchor(who) {
    if (!s) return null;
    const k = names.indexOf(who);
    if (k === 3) return s;
    if (k >= 0 && people[k]) return people[k];
    const api = window.__maiFix3api;
    if (api) { let best = null, bd = 1e9; for (const n of api.crowd) if (n.name === who) { const dd = Math.hypot(n.x - s.x, n.y - s.y); if (dd < bd) { bd = dd; best = n; } } if (best) return best; }
    if (who === 'Fremdes Handy' && wheels[0]) return wheels[0];
    return near && Math.hypot(near.x - s.x, near.y - s.y) < 70 ? near : s;
  }
  function loop() {
    requestAnimationFrame(loop);
    const nowMs = performance.now();
    for (let i = list.length - 1; i >= 0; i--) if (nowMs > list[i].until || !s) { list[i].el && list[i].el.remove(); list.splice(i, 1); }
    if (typeof panel !== 'undefined' && panel) { layer.style.display = 'none'; return; }
    layer.style.display = '';
    const size = window.__maiFix3api ? window.__maiFix3api.size() : [400, 246];
    const r = cv.getBoundingClientRect(), sx = r.width / size[0], sy = r.height / size[1];
    const items = [];
    for (const b of list) {
      const a = anchor(b.who); if (!a) continue;
      if (!b.el) { b.el = document.createElement('div'); b.el.className = 'mb'; const h = document.createElement('b'); h.textContent = b.who; const t = document.createElement('span'); t.textContent = b.text; b.el.append(h, t); layer.append(b.el); }
      items.push({ b, cx: r.left + (a.x - camera.x) * sx, ay: r.top + (a.y - 26 - camera.y) * sy });
    }
    items.sort((p, q) => q.ay - p.ay);
    const placed = [], vw = innerWidth;
    for (const it of items) {
      const el = it.b.el, w = el.offsetWidth, h = el.offsetHeight;
      const left = Math.max(6, Math.min(vw - w - 6, it.cx - w / 2));
      let top = Math.max(r.top + 4, it.ay - h - 12);
      for (let n = 0; n < 6; n++) { const hit = placed.find(p => left < p.l + p.w + 4 && left + w + 4 > p.l && top < p.t + p.h + 4 && top + h + 4 > p.t); if (!hit) break; top = hit.t - h - 6; }
      top = Math.max(4, top);
      placed.push({ l: left, t: top, w, h });
      el.style.left = left + 'px'; el.style.top = top + 'px';
      el.style.setProperty('--tail', Math.max(14, Math.min(w - 14, it.cx - left)) + 'px');
    }
  }
  requestAnimationFrame(loop);

  Object.assign(localTasks[0], { name: 'Dorffest: Essensmarken', short: 'Marken' });
  Object.assign(taskDecks[0], {
    title: 'Dorffest: Essensmarken',
    who: 'Festwart',
    intro: 'Am Kassenhäusle gibt es nichts ohne Marken. Gib sie in der Reihenfolge auf dem Zettel ab, sonst wird die Schlange sehr schwäbisch.',
    picks: [['rot', 'Wurst-Marke'], ['gold', 'Brezel-Marke'], ['blue', 'Schorle-Marke']],
    ok: 'Alle Marken passen. Die Kassiererin nickt. Das ist hier der höchste Orden.'
  });
})();
