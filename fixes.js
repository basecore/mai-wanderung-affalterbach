(() => {
  if (window.__maiFix3) return;
  window.__maiFix3 = true;
  const $ = id => document.getElementById(id);
  const cv = $('view');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let VW = 400, VH = 246;

  const css = document.createElement('style');
  css.textContent = `html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
button,canvas,.pad,.actions{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
canvas{touch-action:none}.layer{z-index:20!important}
body.immersive{overflow:hidden;background:#101c1f}body.immersive .shell{padding:0;width:100%;max-width:none}body.immersive .grid{display:block}
body.immersive .screen{position:fixed;inset:0;z-index:1;aspect-ratio:auto!important;max-height:none!important;border:0;border-radius:0;box-shadow:none}
body.immersive #view{width:100%;height:100%;display:block}
body.immersive .top{position:fixed;z-index:6;top:0;left:0;right:0;padding:max(6px,env(safe-area-inset-top)) 10px 8px;background:linear-gradient(#101c1fe6,#101c1f00)}
body.immersive .top .brand{font-size:12px}
body.immersive .side{position:fixed;z-index:5;top:46px;left:8px;right:8px;background:#1c2d2cc2;border:1px solid #ffffff26;border-radius:8px;padding:5px 8px;pointer-events:none}
body.immersive .meters{grid-template-columns:repeat(4,minmax(0,1fr));gap:2px 8px;margin:3px 0}
body.immersive .meter{grid-template-columns:38px 1fr 18px;font-size:9px;gap:3px}
body.immersive .route,body.immersive .desktopHint,body.immersive .label{display:none}
body.immersive .objective{min-height:0;font-size:11px}
body.immersive .touch{position:fixed;z-index:6;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));margin:0;background:#1c2d2cb0;backdrop-filter:blur(4px)}
body.immersive .say{bottom:112px;left:8px;right:8px}
#locCopy{font-size:10px;color:#b9d1c3}#fullscreenBtn{padding:.3rem .55rem;font-size:16px}`;
  document.head.append(css);

  const rename = { Nadine: 'Christl', Miri: 'Falko', Tobi: 'Franz', Anja: 'Alena', Sascha: 'Benno', Steffi: 'Bina', Jens: 'Molli', Rike: 'Heidi' };
  names.splice(0, 10, 'Hans', 'Christl', 'Inge', 'Falko', 'Franz', 'Alena', 'Benno', 'Bina', 'Molli', 'Heidi');
  const baseSay = sayLine;
  sayLine = function (who, text) { return baseSay(rename[who] || who, text); };

  // Vollbild: Canvas folgt dem Seitenverhältnis des Bildschirms
  function fit() {
    const r = cv.parentElement.getBoundingClientRect();
    const a = Math.max(.3, Math.min(3, r.width / Math.max(1, r.height)));
    let w, h;
    if (a >= 1.2) { h = 250; w = Math.round(h * a); } else { w = 285; h = Math.round(w / a); if (h > 700) { h = 700; w = Math.round(h * a); } }
    w = Math.min(w, 1000); h = Math.min(h, 730);
    if (w !== VW || h !== VH) { VW = w; VH = h; cv.width = VW; cv.height = VH; }
  }
  const KEY = 'mai-immersive';
  const top = document.querySelector('.top');
  const fs = document.createElement('button');
  fs.id = 'fullscreenBtn'; fs.type = 'button'; fs.title = 'Vollbild'; fs.setAttribute('aria-label', 'Vollbild umschalten');
  top.prepend(fs);
  function setImm(on, store = true) {
    document.body.classList.toggle('immersive', on);
    fs.textContent = on ? '◼' : '⛶';
    if (store) try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
    fit();
  }
  fs.addEventListener('click', async () => {
    const on = !document.body.classList.contains('immersive');
    setImm(on);
    try {
      if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      if (!on && document.fullscreenElement) await document.exitFullscreen();
    } catch {}
    setTimeout(fit, 150);
  });
  let stored = null; try { stored = localStorage.getItem(KEY); } catch {}
  setImm(stored !== '0', false);
  let firstTap = true;
  document.addEventListener('pointerdown', () => {
    if (!firstTap) return; firstTap = false;
    if (document.body.classList.contains('immersive') && !document.fullscreenElement && !matchMedia('(display-mode: standalone)').matches)
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }, { once: false, capture: true });
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 150));
  if (window.ResizeObserver) new ResizeObserver(fit).observe(cv.parentElement);
  const loc = document.createElement('div'); loc.id = 'locCopy'; document.querySelector('.side').prepend(loc);
  setInterval(() => { loc.textContent = $('location').textContent; }, 400);

  // Mehr Bierbänke
  const extra = [[-98, 12], [-90, 40], [-40, 22], [36, -12], [44, 34], [98, 34], [104, -12]];
  for (const pl of places) for (const [dx, dy] of extra) { const x = pl.x + dx, y = pl.y + dy; add(x, y, c => table(c, x, y)); }
  props.sort((a, b) => a.y - b.y);

  // Mehr NPCs
  const gast = ['Heut isch’s ällaweil voll. Wie beim Steuerberater im März.', 'Hasch d’Rote scho probiert? Die send saugut.', 'Bier em Mai isch wie WLAN: ohne gôht nix.', 'I han d’KI gfrogt, wie ma Pommes beschleunigt. Sie hat gsait: Schlang optimiera. Jetzt steh i do.', 'Mei Nachbar hot baut. Jetzt schwätzt er nur no vo Zinse und Dämmung.', 'D’Musik isch guat, aber d’Schlang isch länger als mei Arbeitsvertrag.', 'Also theoretisch hätt mer des au anders mache könna. Aber i sag nix.', 'Des isch koi Fescht, des isch a Wanderung mit Verpflegungsproblem.', 'Wer hot die Bänk do so g’stellt? Des hot koi Konzept, des hot Gefühl.', 'Mei Chef sagt, d’KI ersetzt mi. I hab gsait: Dann geh i halt aufs Fescht.'];
  const lines = {
    gast,
    kind: ['Isch des dein Bollerwagen? Der isch cool!', 'Mama, krieg i no a Schorle?', 'I war scho dreimal auf der Hüpfburg. Die gibt’s gar net. Aber trotzdem.', 'Der Hans zieht den Wagen wie a Pferd.', 'Gibsch mer a Pommes? I frag nur theoretisch.'],
    wanderer: ['Schöne Strecke. Nur d’Feldwege send heut voller als d’A8.', 'Do vorne kommt gleich a Bank. Oder a Brotzeit. Beides isch guat.', 'Mir wandered scho seit Stund. Also seit viertel vor.', 'Hör i do Techno vom Bollerwagen? Der Bass geht mir bis in d’Wade.', 'Im Mai laufet älle, im Juni nemmt’s keiner mehr ernst.'],
    penny: ['Nur schnell zum Penny. Des sagt mei Frau au immer.', 'Pfand zurück, Pommes vom Fescht: d’moderne Wirtschaft.', 'Parkplatz-Regel: Wer als Letzter einparkt, isch am Stau schuld.', 'Beim Penny isch weniger los als bei de Feschte. D’Wirtschaft verlagert sich!'],
    mit: ['I lauf brav mit. Wo isch der Hans scho wieder?', 'Inge, kannsch d’Bässe a bissle leiser mache? Nei, doch net!', 'Des Tempo isch perfekt. Für a Beerdigung.', 'I hab Durscht. Mei Durscht sagt des au.']
  };
  const nm = ['Gerda', 'Willi', 'Ernst', 'Hilde', 'Kurt', 'Lotte', 'Sepp', 'Resi', 'Fritz', 'Erika', 'Karle', 'Berta', 'Manfred', 'Gisela', 'Dieter', 'Ute', 'Jochen', 'Mädle', 'Ottmar', 'Rosl'];
  const looks = [1, 4, 5, 6, 7, 8, 9], kidLooks = [10, 11, 12, 13, 14];
  const crowd = [];
  function addNpc(h, role, fest, extra = {}) {
    const kid = role === 'kind';
    crowd.push(Object.assign({ x: h.x, y: h.y, hx: h.x, hy: h.y, rx: 90, ry: 45, role, fest, name: pick(nm), look: kid ? pick(kidLooks) : pick(looks), wait: Math.random() * 3, speed: 14 + Math.random() * 10, face: 1, cool: 0, bubble: 0, walking: false, tx: null, ty: null }, extra));
  }
  places.forEach((pl, i) => { for (let k = 0; k < 9; k++) addNpc({ x: pl.x + (Math.random() - .5) * 150, y: pl.y + 8 + Math.random() * 40 }, k % 4 === 3 ? 'kind' : 'gast', i, { hx: pl.x, hy: pl.y + 20, rx: 95, ry: 38 }); });
  for (let k = 0; k < 4; k++) addNpc({ x: penny.x - 30 + k * 20, y: penny.y + 18 }, 'penny', -1, { hx: penny.x, hy: penny.y + 18, rx: 48, ry: 12 });
  for (let k = 0; k < 12; k++) { const pa = paths[k % 4], pt = pa[1 + Math.floor(Math.random() * (pa.length - 2))]; addNpc({ x: pt.x, y: pt.y }, 'wanderer', -1, { hx: pt.x, hy: pt.y, rx: 38, ry: 22, speed: 20 + Math.random() * 8 }); }
  addNpc({ x: 340, y: 90 }, 'mit', -1, { name: 'Lucki', look: 6, follow: 0, speed: 80 });
  addNpc({ x: 330, y: 96 }, 'mit', -1, { name: 'Anka', look: 8, follow: 1, speed: 80 });

  let ctimer = 6;
  function stepNpc(n, dt) {
    let tx, ty, sp = n.speed;
    if (n.follow !== undefined) { tx = s.x - 34 - n.follow * 14; ty = s.y + 7 + n.follow * 9; if (Math.hypot(tx - n.x, ty - n.y) < 7) { n.walking = false; return; } }
    else {
      if (n.wait > 0) { n.wait -= dt; n.walking = false; return; }
      if (n.tx === null) { n.tx = n.hx + (Math.random() * 2 - 1) * n.rx; n.ty = n.hy + (Math.random() * 2 - 1) * n.ry; }
      tx = n.tx; ty = n.ty;
      if (Math.hypot(tx - n.x, ty - n.y) < 3) { n.tx = null; n.wait = 1.5 + Math.random() * 4; n.walking = false; return; }
    }
    const dx = tx - n.x, dy = ty - n.y, l = Math.hypot(dx, dy), st = Math.min(l, sp * dt);
    n.x += dx / l * st; n.y += dy / l * st; if (Math.abs(dx) > 1) n.face = dx < 0 ? -1 : 1; n.walking = true;
  }
  function crowdStep(dt) {
    if (!s || panel || s.finished) return;
    for (const n of crowd) stepNpc(n, dt);
    ctimer -= dt;
    if (ctimer <= 0) {
      ctimer = 8 + Math.random() * 6;
      const c = nearNpc(78);
      if (c && !say) { sayLine(c.name, pick(lines[c.role])); c.bubble = now + 4; }
    }
  }
  function nearNpc(r) {
    let best = null, bd = r;
    for (const n of crowd) { const dd = Math.hypot(n.x - s.x, n.y - s.y); if (dd < bd) { bd = dd; best = n; } }
    return best;
  }
  const baseNear = getNear;
  getNear = function () {
    const o = baseNear();
    if (o || !s || panel) return o;
    const c = nearNpc(24);
    return c ? { x: c.x, y: c.y, kind: 'npc', npc: c, text: 'Mit ' + c.name + ' plaudern' } : null;
  };
  const baseAction = action;
  action = function () {
    if (!s || panel || s.finished) return baseAction();
    const n = getNear();
    if (n && n.kind === 'npc') {
      unlock(); const c = n.npc;
      sayLine(c.name, pick(lines[c.role])); c.bubble = now + 4; burst(c.x, c.y - 14, '#f6d889', 8); tone(520 + Math.random() * 120, .08, 'triangle', .15);
      if (now > c.cool) { c.cool = now + 25; points(6); apply(c.role === 'kind' ? { kids: 3 } : { adult: 2, cohesion: 1 }); }
      return;
    }
    return baseAction();
  };
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#interact')) return;
    e.stopImmediatePropagation(); e.preventDefault(); action();
  }, true);

  // Direkte Touch-Steuerung
  let tap = null, dragging = null, owned = false;
  const dirs = ['left', 'right', 'up', 'down'];
  const setTap = e => { const r = cv.getBoundingClientRect(); tap = { x: camera.x + (e.clientX - r.left) / r.width * VW, y: camera.y + (e.clientY - r.top) / r.height * VH, t: performance.now() }; };
  cv.addEventListener('pointerdown', e => { if (!s || panel) return; try { cv.setPointerCapture(e.pointerId); } catch {} dragging = e.pointerId; setTap(e); });
  cv.addEventListener('pointermove', e => { if (dragging === e.pointerId && s && !panel) setTap(e); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { if (dragging === e.pointerId) dragging = null; });
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('[data-dir]')) tap = null; }, true);
  setInterval(() => {
    if (!tap || !s || panel || performance.now() - tap.t > 15000) { if (owned) { dirs.forEach(k => keys.delete(k)); owned = false; } if (!s || panel) tap = null; else if (tap && performance.now() - tap.t > 15000) tap = null; return; }
    dirs.forEach(k => keys.delete(k)); owned = false;
    const dx = tap.x - s.x, dy = tap.y - s.y;
    if (Math.hypot(dx, dy) < 8) { if (dragging === null) tap = null; return; }
    if (dx > 9) keys.add('right'); else if (dx < -9) keys.add('left');
    if (dy > 9) keys.add('down'); else if (dy < -9) keys.add('up');
    owned = true;
  }, 50);

  // Inge: Kopfhörer um den Hals
  const basePerson = person;
  person = function (c, x, y, i, t, walk, player, act, dance, face) {
    basePerson(c, x, y, i, t, walk, player, act, dance, face);
    if (i !== 2 || (act && act.arrived && (act.kind === 'pee' || act.kind === 'wc'))) return;
    const hop = (dance && !act && !options.motion && Math.cos(t * 136 / 60 * 2 * Math.PI + i * .37) > .2) ? 2 : 0, yy = y - hop;
    c.fillStyle = '#252b34'; c.fillRect(x - 5, yy - 11, 10, 1); c.fillRect(x - 5, yy - 11, 1, 3); c.fillRect(x + 4, yy - 11, 1, 3);
    c.fillStyle = '#8fd0dd'; c.fillRect(x - 6, yy - 9, 3, 3); c.fillRect(x + 3, yy - 9, 3, 3);
    c.fillStyle = '#2f3a45'; c.fillRect(x - 5, yy - 8, 1, 2); c.fillRect(x + 4, yy - 8, 1, 2);
  };

  // Techno: Four-on-the-floor, Offbeat-Hats, Acid-Bass, Arpeggio, Breakdown
  let step = 0, nextBeat = 0;
  const bass = [0, 0, 12, 0, 3, 0, 10, 7, 0, 0, 12, 15, 10, 7, 3, 0], arp = [0, 7, 12, 15, 19, 15, 12, 7];
  const baseMusic = music;
  music = function () {
    if (!options.music || !audio || audio.state !== 'running' || panel || !s || s.finished) return;
    const atFest = !s.prologue && !s.leg && d(s, spots(s.stage)[5]) < 47;
    if (atFest || !s.signal) return baseMusic();
    const nowT = audio.currentTime;
    if (nowT < nextBeat) return;
    nextBeat = nowT + 60 / 132 / 4;
    const i = step++ % 64, br = i >= 48, k = i % 16;
    if (!br && k % 4 === 0) { sound(52, .22, 'sine', .55); sound(100, .05, 'triangle', .18); }
    if (br && k % 8 === 0) sound(52, .2, 'sine', .35);
    if (k % 4 === 2) sound(7600, .035, 'square', .05);
    if (k === 4 || k === 12) sound(210, .1, 'triangle', .13);
    if (!br) sound(65.4 * 2 ** (bass[k] / 12) * (k % 4 === 2 ? 2 : 1), .12, 'sawtooth', .13);
    if (k % 2 === 1) sound(261.6 * 2 ** (arp[(k >> 1) % 8] / 12), .08, br ? 'sine' : 'triangle', br ? .1 : .075);
    if (i === 47) sound(880, .5, 'sine', .08);
  };

  // Rendering mit variabler Bildgröße
  render = function (dt) {
    const demo = !s, p = s || { x: 171, y: 183 };
    camera.x = Math.floor(clamp(p.x - VW / 2, 0, 1000 - VW)); camera.y = Math.floor(clamp(p.y - VH / 2, 0, 730 - VH));
    const ox = camera.x, oy = camera.y;
    g.drawImage(land, ox, oy, VW, VH, 0, 0, VW, VH); g.save(); g.translate(-ox, -oy);
    const objects = props.filter(a => a.x > ox - 70 && a.x < ox + VW + 70 && a.y > oy - 30 && a.y < oy + VH + 60);
    crowdStep(dt);
    const dance = !demo && idle > .58 && !panel && options.music && !s.finished && s.signal;
    for (const n of crowd) if (n.x > ox - 20 && n.x < ox + VW + 20 && n.y > oy - 20 && n.y < oy + VH + 30)
      objects.push({ y: n.y, fn: (c, t) => person(c, n.x, n.y, n.look, t, n.walking, false, null, !n.walking && (n.fest >= 0 || (n.follow !== undefined && dance)) && !demo && options.music, n.face) });
    if (!demo) {
      for (let i = 0; i < 2; i++) { const a = wheels[i]; objects.push({ y: a.y, fn: (c, t) => cart(c, a.x, a.y, i, moving && Math.floor(t * 10) % 2 === 0) }); }
      people.forEach((a, i) => { if (i === 3) return; objects.push({ y: a.y + ((s.ride > 0 && i >= 10 && i < 12) ? 8 : 0), fn: (c, t) => person(c, a.x, a.y, i, t, (moving || !!a.act?.dest) && !a.act?.arrived && !(s.ride > 0 && i >= 10 && i < 12), false, a.act, dance && !(s.ride > 0 && i >= 10 && i < 12), a.face) }); });
      objects.push({ y: s.y, fn: (c, t) => person(c, s.x, s.y, 3, t, moving, true, playerAct, dance, s.face) });
    }
    objects.sort((a, b) => a.y - b.y); for (const a of objects) a.fn(g, now);
    if (s && !s.finished) {
      const t = target(), sx = clamp(t.x - ox, 26, VW - 26) + ox, sy = clamp(t.y - oy - 32, 70, VH - 120) + oy;
      if (d(s, t) > 25) {
        const inView = t.x - ox >= 26 && t.x - ox <= VW - 26 && t.y - oy - 32 >= 70 && t.y - oy - 32 <= VH - 120, y = (inView ? t.y - 32 : sy) + (options.motion ? 0 : Math.round(Math.sin(now * 5) * 2));
        if (inView) { poly(g, [[t.x - 6, y], [t.x + 6, y], [t.x, y + 7]], '#ffe48b'); tag(g, t.x, y - 15, t.kind === 'via' ? 'Etappe' : t.kind === 'finish' ? 'Ziel' : 'Zielpunkt'); }
        else { const angle = Math.atan2(t.y - s.y, t.x - s.x); g.save(); g.translate(sx, sy); g.rotate(angle); poly(g, [[-7, -6], [8, 0], [-7, 6], [-4, 0]], '#332e34'); poly(g, [[-5, -4], [6, 0], [-5, 4], [-3, 0]], '#ffe48b'); g.restore(); }
      }
      if (!panel && !s.prologue) for (const i of [0, 2]) { const a = people[i]; if (a && d(s, a) < 124 && !a.act?.arrived) tag(g, a.x, a.y - 28, names[i], i === 2 ? '#aee8e3' : '#f8cb8f'); }
      for (const n of crowd) if (n.bubble > now && n.x > ox && n.x < ox + VW && n.y > oy && n.y < oy + VH) tag(g, n.x, n.y - 27, n.name + ' …', '#f1e3b8');
      if (near) tag(g, clamp(near.x, ox + 68, ox + VW - 68), clamp(near.y - 21, oy + 70, oy + VH - 90), near.text, '#fff0c1');
      if (!s.signal && wheels[0] && Math.floor(now * 3) % 2 === 0) tag(g, wheels[0].x, wheels[0].y - 26, 'FREMD-BT', '#ffa3a3');
    }
    if (tap && s && !panel) { const x = tap.x, y = tap.y; g.strokeStyle = '#ffe089'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6 + Math.sin(performance.now() / 160) * 1.5, 0, 6.283); g.stroke(); g.fillStyle = '#ffe089'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
    for (const a of particles) { a.life -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 84 * dt; rect(g, a.x, a.y, 2, 2, a.color); }
    particles = particles.filter(a => a.life > 0); g.restore();
  };
  window.__maiFix3api = { crowd, size: () => [VW, VH] };
})();
