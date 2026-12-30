(() => {
  if (window.__maiMinis) return;
  let G = null;
  window.__maiMinis = { get G() { return G; } };
  const $ = id => document.getElementById(id);
  const css = document.createElement('style');
  css.textContent = `.seats,.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.seats button,.cards button{height:56px;font-size:26px;padding:0}
.seat-free{background:#4f9a58!important;animation:mgp .45s infinite alternate}.seat-mine{background:#d8a85f!important}.seat-lost{background:#7b4549!important}
.queue{display:flex;gap:3px;margin:12px 0}.queue button{flex:1;min-width:0;height:52px;font-size:22px;padding:0}.q-me{background:#e8c36b!important;color:#222}.q-cut{background:#9f3f58!important;animation:mgp .3s infinite alternate}.q-oma{background:#5b7aa4!important}
.lanes{position:relative;height:230px;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#101c1f;border:1px solid #688575;border-radius:6px;overflow:hidden;margin:10px 0}.lane{position:relative;border-right:1px solid #ffffff18}
.note{position:absolute;left:12%;width:76%;height:16px;border-radius:5px;background:#f1c76b;box-shadow:0 0 8px #f1c76b}.hitline{position:absolute;left:0;right:0;top:190px;height:3px;background:#8fe3d0;z-index:2}
.laneBtns{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.laneBtns button{height:58px;font-size:20px}
.bal{position:relative;height:44px;background:#101c1f;border:1px solid #72857a;border-radius:6px;overflow:hidden;margin:12px 0}.bal i{position:absolute;top:0;bottom:0;background:#4f9a58}.bal b{position:absolute;top:3px;bottom:3px;width:9px;margin-left:-4px;background:#fff2c2;border-radius:3px}
.pressure{height:12px;background:#101c1f;border-radius:6px;overflow:hidden;margin:6px 0}.pressure i{display:block;height:100%;background:#d46b8a}.balBtns{display:grid;grid-template-columns:1fr 1fr;gap:8px}.balBtns button{height:62px;font-size:26px}
.card-open{background:#e9dfc2!important;color:#222}.card-done{background:#4f9a58!important}@keyframes mgp{from{transform:scale(1)}to{transform:scale(1.07)}}@media(prefers-reduced-motion:reduce){.seat-free,.q-cut{animation:none}}`;
  document.head.append(css);

  const M = () => s.mode;
  const status = t => { const e = $('gs'); if (e) e.textContent = t; };
  const view = (title, intro, body) => show('mini', `<h2>${title}</h2><p>${intro}</p>${body}<p class="miniStatus" id="gs" role="status" aria-live="polite"></p><button data-cmd="abort">Abbrechen</button>`);
  const fin = ok => { endMini(ok); };
  const games = {};

  games.bench = {
    start() {
      const m = M();
      G = { k: 'bench', st: Array(12).fill(0), exp: [], t: 0, next: .6, mine: 0, lost: 0, need: 6, max: 4, life: 2 - .25 * m, gap: .9 - .1 * m };
      view('Bank-Besetzung', 'Zwei Bierbänke, zwölf Plätze, lauter Fremde mit Sonnenhut. Tippe auf die grün blinkenden Plätze, bevor jemand anderes sie nimmt. Sechs Jacken müssen drauf, vier verlorene Plätze sind zu viel.', `<div class="seats">${G.st.map((_, i) => `<button type="button" data-g="${i}" aria-label="Platz ${i + 1}"></button>`).join('')}</div>`);
      games.bench.draw();
    },
    draw() { document.querySelectorAll('.seats button').forEach((b, i) => { const v = G.st[i]; b.className = ['', 'seat-free', 'seat-mine', 'seat-lost'][v]; b.textContent = ['🪑', '🧥', '✅', '🕶️'][v]; }); status(`Jacken ${G.mine}/${G.need} · verloren ${G.lost}/${G.max}`); },
    tick(dt) {
      G.t += dt; G.next -= dt;
      if (G.next <= 0) { const free = G.st.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0); if (free.length) { const i = free[Math.floor(Math.random() * free.length)]; G.st[i] = 1; G.exp[i] = G.t + G.life; } G.next = G.gap * (.7 + Math.random() * .6); }
      G.st.forEach((v, i) => { if (v === 1 && G.t > G.exp[i]) { G.st[i] = 3; G.lost++; tone(120, .12); } });
      games.bench.draw();
      if (G.mine >= G.need) fin(true); else if (G.lost >= G.max) fin(false);
    },
    tap(id) { const i = Number(id); if (G.st[i] === 1) { G.st[i] = 2; G.mine++; tone(500 + G.mine * 60, .1, 'triangle', .2); games.bench.draw(); } }
  };

  games.fries = {
    start() {
      const m = M();
      G = { k: 'fries', pos: 8, sp: [], t: 0, next: .5, miss: 0, max: 6, life: 1.8 - .22 * m, gap: .85 - .1 * m };
      view('Vordrängler-Alarm', 'Die Pommes-Schlange ist lang und Schwaben haben Prinzipien. Tippe auf jeden 😈, der sich vorne reinmogelt, damit du aufrückst. Finger weg von 👵: Die Oma steht berechtigt da.', '<div class="queue" id="queue"></div>');
      games.fries.draw();
    },
    draw() {
      const q = $('queue'); if (!q) return; let h = '';
      for (let i = 0; i < 9; i++) { const sp = G.sp.find(x => x.i === i); h += i === G.pos ? `<button type="button" class="q-me" data-g="me">🧍</button>` : i > G.pos ? '<button type="button" disabled></button>' : sp ? `<button type="button" class="${sp.type === 'cut' ? 'q-cut' : 'q-oma'}" data-g="${i}">${sp.type === 'cut' ? '😈' : '👵'}</button>` : `<button type="button" data-g="-1">🙂</button>`; }
      q.innerHTML = h; status(`Noch ${G.pos} vor dir · Vordrängler durchgelassen ${G.miss}/${G.max}`);
    },
    tick(dt) {
      G.t += dt; G.next -= dt;
      if (G.next <= 0 && G.pos > 0) { const i = Math.floor(Math.random() * G.pos); if (!G.sp.some(x => x.i === i)) G.sp.push({ i, type: Math.random() < .22 ? 'oma' : 'cut', until: G.t + G.life }); G.next = G.gap * (.7 + Math.random() * .6); }
      for (const sp of G.sp.slice()) if (G.t > sp.until) { G.sp.splice(G.sp.indexOf(sp), 1); if (sp.type === 'cut') { G.pos = Math.min(8, G.pos + 1); G.miss++; tone(120, .12); } }
      games.fries.draw();
      if (G.pos <= 0) fin(true); else if (G.miss >= G.max) fin(false);
    },
    tap(id) {
      const i = Number(id); const sp = G.sp.find(x => x.i === i); if (!sp) return;
      G.sp.splice(G.sp.indexOf(sp), 1);
      if (sp.type === 'cut') { G.pos--; G.sp = G.sp.filter(x => x.i < G.pos); tone(560, .1, 'triangle', .2); } else { G.pos = Math.min(8, G.pos + 1); G.miss++; tone(110, .15); }
      games.fries.draw();
    }
  };

  games.wc = {
    start() {
      const m = M();
      G = { k: 'wc', m: .5, v: 0, p: 20, tz: 0, t: 0, need: 5, zone: .36 - .06 * m, hard: m };
      view('Klo-Beherrschung', 'Die Schlange vor dem Dixi bewegt sich nicht, dein Körper schon. Halte den Marker mit ◀ und ▶ im grünen Bereich, bis die Reihe vorbei ist. Wird der Druck zu groß, nimmt dich das Schicksal beim Wort.', '<div class="bal"><i id="zone"></i><b id="mark"></b></div><div class="pressure"><i id="press"></i></div><div class="balBtns"><button type="button" data-g="l">◀</button><button type="button" data-g="r">▶</button></div>');
      $('zone').style.left = ((.5 - G.zone / 2) * 100) + '%'; $('zone').style.width = (G.zone * 100) + '%';
      G.keyfn = e => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') games.wc.tap('l'); if (k === 'arrowright' || k === 'd') games.wc.tap('r'); };
      addEventListener('keydown', G.keyfn);
    },
    tick(dt) {
      G.t += dt; G.v += (Math.random() - .5) * (2.4 + .5 * G.hard) * dt * 2; G.v *= .985; G.m += G.v * dt;
      if (G.m < 0 || G.m > 1) { G.m = Math.max(0, Math.min(1, G.m)); G.v *= -.4; }
      const inZone = Math.abs(G.m - .5) < G.zone / 2;
      if (inZone) { G.tz += dt; G.p = Math.max(0, G.p - 8 * dt); } else G.p += (22 + 8 * G.hard) * dt;
      $('mark').style.left = (G.m * 100) + '%'; $('press').style.width = Math.min(100, G.p) + '%';
      status(`Im grünen Bereich ${G.tz.toFixed(1)} / ${G.need} s`);
      if (G.tz >= G.need) { removeEventListener('keydown', G.keyfn); fin(true); } else if (G.p >= 100) { removeEventListener('keydown', G.keyfn); fin(false); }
    },
    tap(id) { if (!G || G.k !== 'wc') return; G.v += id === 'l' ? -.5 : .5; tone(id === 'l' ? 300 : 360, .04, 'triangle', .08); }
  };

  games.rhythm = {
    start() {
      const m = M(), lanes = [0, 2, 1, 3, 0, 1, 2, 3, 2, 0, 3, 1, 2, 0];
      G = { k: 'rhythm', t: 0, T: 1.5, notes: lanes.map((l, i) => ({ l, time: 1.6 + i * .52 + (i % 3 === 2 ? .12 : 0), done: false, el: null })), hit: 0, miss: 0, need: [8, 9, 10][m], win: [.26, .22, .17][m], nb: 0 };
      view('DJ-Pult', 'Inge legt auf, du bist der Drop. Tippe auf die passende Spur, sobald der Block auf der türkisen Linie landet. Wenn du den Beat triffst, kommt die Gruppe zurück.', `<div class="lanes"><div class="hitline"></div>${[0, 1, 2, 3].map(i => `<div class="lane" id="lane${i}"></div>`).join('')}</div><div class="laneBtns">${['🔊', '🎛️', '🥁', '🎧'].map((e, i) => `<button type="button" data-g="${i}">${e}</button>`).join('')}</div>`);
    },
    tick(dt) {
      G.t += dt;
      if (G.t >= G.nb) { G.nb += .4545; sound(48, .18, 'sine', .35); }
      for (const n of G.notes) {
        if (n.done) continue;
        const y = (G.t - (n.time - G.T)) / G.T * 190 - 8;
        if (y > -20 && !n.el) { n.el = document.createElement('div'); n.el.className = 'note'; $('lane' + n.l).append(n.el); }
        if (n.el) n.el.style.top = y + 'px';
        if (G.t > n.time + G.win) { n.done = true; G.miss++; if (n.el) n.el.remove(); }
      }
      status(`Treffer ${G.hit}/${G.need} · verpasst ${G.miss}`);
      if (G.t > G.notes[G.notes.length - 1].time + .5) fin(G.hit >= G.need);
    },
    tap(id) {
      const l = Number(id), n = G.notes.find(x => !x.done && x.l === l && Math.abs(x.time - G.t) <= G.win);
      if (n) { n.done = true; G.hit++; if (n.el) n.el.remove(); sound(330 + l * 110, .1, 'triangle', .22); } else tone(110, .06, 'square', .08);
    }
  };

  games.memory = {
    start() {
      const m = M(), em = ['🥨', '🧀', '🌭', '🥒', '🍎', '🍞'], deck = [...em, ...em].sort(() => Math.random() - .5);
      G = { k: 'memory', deck, st: Array(12).fill(0), open: [], lock: 0, t: 0, wrong: 0, max: [10, 8, 6][m] };
      view('Brotzeit-Memory', 'Die Brotzeit liegt verdeckt im Wagen, und jeder greift blind rein. Finde alle Paare, bevor du zu oft danebenliegst.', `<div class="cards">${deck.map((_, i) => `<button type="button" data-g="${i}" aria-label="Karte ${i + 1}">❔</button>`).join('')}</div>`);
      games.memory.draw();
    },
    draw() { document.querySelectorAll('.cards button').forEach((b, i) => { const v = G.st[i]; b.className = v === 1 ? 'card-open' : v === 2 ? 'card-done' : ''; b.textContent = v ? G.deck[i] : '❔'; }); status(`Fehlversuche ${G.wrong}/${G.max}`); },
    tick(dt) {
      G.t += dt;
      if (G.lock && G.t >= G.lock) { G.open.forEach(i => { if (G.st[i] === 1) G.st[i] = 0; }); G.open = []; G.lock = 0; games.memory.draw(); }
      if (G.st.every(v => v === 2)) fin(true); else if (G.wrong > G.max) fin(false);
    },
    tap(id) {
      const i = Number(id); if (G.lock || G.st[i] !== 0) return;
      G.st[i] = 1; G.open.push(i); tone(420 + i * 18, .05, 'triangle', .1);
      if (G.open.length === 2) {
        const [a, b] = G.open;
        if (G.deck[a] === G.deck[b]) { G.st[a] = G.st[b] = 2; G.open = []; tone(700, .12, 'triangle', .2); } else { G.wrong++; G.lock = G.t + .75; tone(150, .1); }
      }
      games.memory.draw();
    }
  };

  const baseBegin = beginMini;
  beginMini = function (k) {
    if (!games[k]) return baseBegin(k);
    if ((k === 'rhythm' || k === 'memory') && s[k + 'Done'].includes(s.stage)) { closePanel(); sayLine('Miri', 'Den Bonus hast du an dieser Station schon geholt. Beim nächsten Fest geht’s wieder.'); return; }
    mini = { k, seq: [], pos: 0, hit: 0, miss: 0, due: 0, t: 0, center: .5, target: 1, last: -1 };
    games[k].start();
  };
  updateMini = function (dt) { if (panel === 'mini' && G && mini && G.k === mini.k) games[G.k].tick(Math.min(dt, .05)); };
  hit = function () {};
  const baseEnd = endMini;
  endMini = function (ok) { if (G && G.keyfn) removeEventListener('keydown', G.keyfn); G = null; baseEnd(ok); };
  box.addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-g]'); if (!el || !G || el.disabled) return;
    e.preventDefault(); games[G.k].tap(el.dataset.g);
  });
})();
