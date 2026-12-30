(() => {
  if (window.__maiFix) return;
  window.__maiFix = true;
  const style = document.createElement('style');
  style.textContent = `html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}button,canvas,.pad,.actions{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}.row,button{user-select:none}.screen{max-height:62vh!important}canvas{touch-action:none}@media(max-width:720px){.screen{max-height:58dvh!important;aspect-ratio:400/246}}.layer{user-select:none}`;
  document.head.append(style);
  const cv = document.getElementById('view');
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
