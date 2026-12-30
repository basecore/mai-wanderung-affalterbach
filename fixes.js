(() => {
  if (window.__maiFix) return;
  window.__maiFix = true;
  const style = document.createElement('style');
  style.textContent = `html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}button,canvas,.pad,.actions{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}.screen{max-height:65vh!important}canvas{touch-action:none}@media(max-width:720px){.screen{max-height:60dvh!important;aspect-ratio:400/246}}
body.immersive{overflow:hidden}body.immersive .grid{display:block}body.immersive .screen{position:fixed;inset:0;z-index:1;aspect-ratio:auto!important;max-height:none!important;border:0;border-radius:0;background:#101c1f}body.immersive #view{width:100%;height:100%;object-fit:contain;background:#101c1f}body.immersive .top{position:fixed;z-index:6;top:0;left:0;right:0;background:linear-gradient(#101c1fee,#101c1f00);padding:6px 10px}body.immersive .side{position:fixed;z-index:5;top:44px;left:8px;right:8px;max-height:26dvh;overflow:auto;background:#1c2d2cde;border:1px solid #ffffff2e;padding:6px 9px}body.immersive .meters{grid-template-columns:repeat(4,minmax(0,1fr));gap:2px 8px}body.immersive .meter{grid-template-columns:44px 1fr 20px;font-size:9px}body.immersive .route,body.immersive .desktopHint{display:none}body.immersive .objective{min-height:0;font-size:11px}body.immersive .touch{position:fixed;z-index:6;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));margin:0;background:#1c2d2cd9;backdrop-filter:blur(6px);border-color:#ffffff33}body.immersive .say{bottom:104px}body.immersive .label{top:46px;font-size:11px}body.immersive .pad button{width:44px;height:42px}#fullscreenBtn{padding:.3rem .55rem;font-size:16px}`;
  document.head.append(style);
  const cv = document.getElementById('view');
  const top = document.querySelector('.top');
  if (top && !document.getElementById('fullscreenBtn')) {
    const fs = document.createElement('button');
    fs.id = 'fullscreenBtn'; fs.type = 'button'; fs.textContent = '⛶'; fs.title = 'Vollbild'; fs.setAttribute('aria-label', 'Vollbild umschalten');
    fs.addEventListener('click', async () => {
      const on = !document.body.classList.contains('immersive');
      document.body.classList.toggle('immersive', on);
      fs.textContent = on ? '▣' : '⛶';
      try {
        if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        if (!on && document.fullscreenElement) await document.exitFullscreen();
      } catch {}
      setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
    });
    top.prepend(fs);
  }
  document.addEventListener('contextmenu', e => { if (e.target.closest('button,canvas,.pad')) e.preventDefault(); });
  document.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('pointerdown', () => { window.__tap = null; }, { capture: true }));
  cv.addEventListener('pointerdown', e => {
    if (typeof s === 'undefined' || !s || (typeof panel !== 'undefined' && panel)) return;
    const r = cv.getBoundingClientRect();
    window.__tap = { x: camera.x + (e.clientX - r.left) / r.width * 400, y: camera.y + (e.clientY - r.top) / r.height * 246, t: performance.now() };
  }, { passive: true });
  setInterval(() => {
    const t = window.__tap;
    if (!t) return;
    if (typeof s === 'undefined' || !s || (typeof panel !== 'undefined' && panel) || performance.now() - t.t > 12000) { window.__tap = null; return; }
    const dx = t.x - s.x, dy = t.y - s.y, len = Math.hypot(dx, dy);
    if (len < 9) { window.__tap = null; return; }
    ['left', 'right', 'up', 'down'].forEach(k => keys.delete(k));
    if (dx > 11) keys.add('right'); else if (dx < -11) keys.add('left');
    if (dy > 11) keys.add('down'); else if (dy < -11) keys.add('up');
  }, 60);
  const origRender = render;
  render = function (dt) {
    origRender(dt);
    const t = window.__tap;
    if (!t) return;
    const g = cv.getContext('2d'), x = t.x - camera.x, y = t.y - camera.y;
    g.save(); g.strokeStyle = '#ffe089'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 7 + Math.sin(performance.now() / 180) * 2, 0, 6.283); g.stroke(); g.fillStyle = '#ffe089'; g.fillRect(x - 1, y - 1, 2, 2); g.restore();
  };
  const origPerson = person;
  person = function (c, x, y, i, tt, walk, player, act, dance, face) {
    origPerson(c, x, y, i, tt, walk, player, act, dance, face);
    if (i !== 2 || (act && act.arrived && (act.kind === 'pee' || act.kind === 'wc'))) return;
    const yy = y - 13;
    c.fillStyle = '#1d232b'; c.fillRect(x - 6, yy + 3, 12, 2);
    c.fillStyle = '#303743'; c.fillRect(x - 6, yy - 2, 2, 7); c.fillRect(x + 4, yy - 2, 2, 7);
    c.fillStyle = '#8fd0dd'; c.fillRect(x - 7, yy + 1, 2, 3); c.fillRect(x + 5, yy + 1, 2, 3);
  };
  let step = 0, nextBeat = 0;
  const bass = [0, 0, 12, 3, 0, 7, 10, 3], arp = [12, 19, 24, 19, 15, 22, 19, 24];
  music = function () {
    if (!options.music || !audio || audio.state !== 'running' || panel || !s || s.finished) return;
    const nowT = audio.currentTime;
    if (nowT < nextBeat) return;
    nextBeat = nowT + 60 / 132 / 4;
    const i = step++ % 16;
    if (i % 4 === 0) { sound(48, .2, 'sine', .5); sound(96, .05, 'triangle', .16); }
    if (i % 4 === 2) sound(1650, .07, 'square', .055);
    if (i % 2 === 1) sound(7600, .03, 'square', .045);
    sound(65.4 * 2 ** ((bass[i % 8] + (i >= 8 ? 12 : 0)) / 12), .14, 'sawtooth', .15);
    if (i % 2 === 1) sound(261.6 * 2 ** (arp[(i >> 1) % 8] / 12), .09, 'triangle', .08);
    if (i === 14) sound(880, .3, 'sine', .04);
  };
})();
