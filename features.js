(() => {
  if (window.__maiFeatures) return;
  window.__maiFeatures = true;
  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const TOPKEY = 'mai-toplist-v1', NAMEKEY = 'mai-name';

  names.splice(0, 10, 'Hans', 'Chrischta', 'Inge', 'Falko', 'Franz', 'Alena', 'Benno', 'Beatrix', 'Mell', 'Heiko');
  const ren = { Nadine: 'Chrischta', Christl: 'Chrischta', Steffi: 'Beatrix', Bina: 'Beatrix', Jens: 'Mell', Molli: 'Mell', Rike: 'Heiko', Heidi: 'Heiko' };
  const sayBase = sayLine;
  sayLine = function (who, text) { return sayBase(ren[who] || who, text); };

  const A = window.__maiFix3api;
  if (A) {
    const c = A.crowd;
    for (let i = c.length - 1; i >= 0; i--) if (c[i].role === 'kind') c.splice(i, 1);
    c.forEach(n => { if (n.name === 'Mädle') n.name = 'Hannelore'; });
    const mit = c.filter(n => n.follow !== undefined);
    if (mit[0]) mit[0].name = 'Anna';
    if (mit[1]) mit[1].name = 'Lina';
    if (mit[0]) c.push(Object.assign({}, mit[0], { name: 'Basti', look: 5, follow: 2, x: mit[0].x - 8, y: mit[0].y + 8, bubble: 0, cool: 0 }));
  }

  const css = document.createElement('style');
  css.textContent = `#navLine{font-size:11px;color:#ffe28a;margin-top:2px;line-height:1.3}#navLine b{color:#fff4d1}
.toplist{width:100%;border-collapse:collapse;margin:8px 0;font-size:13px}.toplist td,.toplist th{padding:4px 5px;text-align:left;border-bottom:1px solid #ffffff22}.toplist tr.me{background:#f1ce7b33;font-weight:700}.toplist .st{color:#f1ce7b;letter-spacing:1px;white-space:nowrap}
.tlName{display:flex;gap:8px;align-items:center;margin:8px 0;font-size:13px}.tlName input{flex:1;min-width:0;padding:.45rem .6rem;border-radius:8px;border:1px solid #6c8c79;background:#1a2e2c;color:inherit;font:inherit}`;
  document.head.append(css);

  const L = p => { let t = 0; for (let i = 1; i < p.length; i++) t += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return t; };
  function route() {
    const fo = focusRoute();
    if (fo) return fo;
    const t = target(), out = [{ x: s.x, y: s.y }];
    const pa = s.prologue ? access : s.leg ? paths[s.stage] : null;
    let mpp = 1.1;
    if (pa) {
      let bi = 0, bd = 1e9;
      for (let i = 0; i < pa.length - 1; i++) { const dd = pathDistance(s, pa[i], pa[i + 1]); if (dd < bd) { bd = dd; bi = i; } }
      let end = pa.length - 1;
      if (s.leg && !s.via) { let vi = 0, vd = 1e9; pa.forEach((p, i) => { const dd = d(p, legs[s.stage].via); if (dd < vd) { vd = dd; vi = i; } }); end = vi; }
      for (let i = bi + 1; i <= end; i++) out.push(pa[i]);
      if (s.leg) mpp = legs[s.stage].km * 1000 / Math.max(1, L(paths[s.stage]));
      else mpp = 1.3;
    }
    out.push(t);
    return { pts: out, t, mpp };
  }

  const renderBase = render;
  render = function (dt) {
    renderBase(dt);
    if (!s || s.finished || panel) return;
    try {
      const { pts, t, need } = route();
      const ox = camera.x, oy = camera.y;
      g.save();
      g.lineCap = 'round'; g.lineJoin = 'round';
      let acc = 0; const cut = [pts[0]];
      for (let i = 1; i < pts.length; i++) { const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); if (acc + seg > 900) { const f = (900 - acc) / seg; cut.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f }); break; } acc += seg; cut.push(pts[i]); }
      const path = () => { g.beginPath(); cut.forEach((p, i) => i ? g.lineTo(p.x - ox, p.y - oy) : g.moveTo(p.x - ox, p.y - oy)); };
      g.setLineDash([]); g.strokeStyle = 'rgba(30,24,20,.35)'; g.lineWidth = 6; path(); g.stroke();
      g.setLineDash([3, 6]); g.lineDashOffset = -((performance.now() / 45) % 9); g.strokeStyle = need ? 'rgba(255,140,110,.98)' : 'rgba(255,226,137,.95)'; g.lineWidth = 3; path(); g.stroke();
      g.setLineDash([]);
      const tx = t.x - ox, ty = t.y - oy, pr = 7 + Math.sin(performance.now() / 220) * 2;
      g.strokeStyle = need ? '#ff8c6e' : '#ffe089'; g.lineWidth = 2; g.beginPath(); g.arc(tx, ty, pr, 0, 6.283); g.stroke();
      g.fillStyle = need ? '#ff8c6e' : '#ffe089'; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 3, 3);
      g.restore();
    } catch (e) { try { g.restore(); } catch {} }
  };

  const nav = document.createElement('div'); nav.id = 'navLine';
  const sideEl = document.querySelector('.side'); if (sideEl) sideEl.append(nav);
  function quality() {
    if (!s || !people[2] || !wheels[0] || s.finished) return 1;
    if (s.prologue || s.boost > 0 || (!s.leg && s.fest[s.stage].park)) return 1;
    const ratio = d(people[2], wheels[0]) / modes[s.mode].range;
    return clamp(1 - (ratio - .45) / .55, .05, 1);
  }
  function fmt(m) { return m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km'; }
  setInterval(() => {
    if (!s || s.finished) { nav.textContent = ''; return; }
    try {
      const r = route(), m = L(r.pts) * r.mpp, q = quality();
      const beat = q > .8 ? 'stark' : q > .5 ? 'wackelig' : q > .25 ? 'schlecht' : 'Totalausfall';
      nav.innerHTML = `→ <b>${r.t.text}</b> · noch ca. <b>${fmt(m)}</b> · Beat: <b>${beat}</b>`;
    } catch { nav.textContent = ''; }
  }, 250);

  const musicBase = music;
  music = function () {
    const q = quality();
    if (q > .97) return musicBase();
    const orig = sound;
    sound = function (f, len, type, vol, at) {
      if (f > 5000 && q < .7) return;
      if (type === 'triangle' && f > 200 && q < .5) return;
      if (Math.random() > .35 + q * .65 && f < 400) return;
      const det = 1 + (Math.random() - .5) * (1 - q) * .14;
      return orig(f * det, len, q < .35 && type === 'sine' ? 'square' : type, vol * (.3 + q * .7), at);
    };
    try { musicBase(); if (q < .5 && Math.random() < (1 - q) * .35) sound(2400 + Math.random() * 2600, .02, 'square', .035); } finally { sound = orig; }
  };

  window.__hillSlow = () => {
    if (!s || !places[3]) return 1;
    const dd = d(s, places[3]), R = 330;
    if (dd >= R) return 1;
    return 1 - .4 * Math.min(1, (1 - dd / R) * 1.3);
  };

  const cd = {};
  function warn(key, secs, who, text) { if (!s || say || now < (cd[key] || 0)) return; cd[key] = now + secs; sayLine(who, text); }
  setInterval(() => {
    if (!s || panel || s.finished || s.prologue) return;
    const q = quality();
    if (q < .9) apply({ adult: -(1 - q) * 1.1, dj: -(1 - q) * .9, cohesion: -(1 - q) * .5 });
    if (q < .55) warn('beat', 22, 'Hans', q < .3 ? 'Inge! I hör nur noch Rauschen. Komm nach vorne, sonst wird’s a Blockflöten-Konzert!' : 'Der Beat leiert. Inge, bleib in Reichweite von der Box!');
    if (s.bladder > 72) warn('klo', 24, pick(['Hans', 'Falko', 'Benno', 'Heiko']), pick(['Pinkelpause! I muss glei – Busch oder Klo, aber bald.', 'Wer nix sagt, der muss am meischte. I sag jetzt was: Klo!', 'Mei Blase hat a eigene Zeitrechnung. Und die isch abgelaufen.']));
    if (s.hunger > 68) warn('hunger', 26, 'Mell', pick(['Pommes oder Brotzeit! Mei Magen schwätzt scho schwäbisch.', 'Ohne Vesper keine Wanderung. Des isch kein Wunsch, des isch Satzungsrecht.']));
    if (s.water < 30) warn('durst', 26, 'Mats', 'Durscht! Schorle, Limes oder wenigstens a Wasser.');
    if (s.adult < 40) warn('laune', 30, 'Chrischta', 'Die Stimmung isch im Keller. Bier, Himbeerlimes, irgendwas mit Zisch!');
    if (s.heat > 78) warn('pegel', 26, 'Alena', 'Pegel! Wasser und Brotzeit, sonst stolpert d’Hälfte.');
    if (s.dj < 38) warn('inge', 30, 'Heiko', 'Inge fühlt sich nicht gesehen. Lob wirkt Wunder.');
    let crit = 0;
    if (s.bladder > 92) crit++; if (s.hunger > 90) crit++; if (s.water < 10) crit++; if (s.heat > 92) crit++; if (s.dj < 12) crit++;
    if (crit) { apply({ cohesion: -.9 * crit, adult: -.6 * crit, kids: -.4 * crit }); points(-Math.min(3, crit)); }
    if (places[3] && window.__hillSlow() < .95) {
      if (moving) apply({ water: -.45, hunger: .3 });
      if (!s.hillMsg) { s.hillMsg = true; sayLine('Hans', 'Lemberg! Do geht’s bergauf. Wasser und Brotzeit parat, sonst wird’s a Bergfest ohne Fest.'); }
    }
  }, 1000);


  // ---- Bedürfnis-Fokus ----
  const NEEDS = {
    pee: { icon: '🚻', label: 'Pinkelpause', val: () => s.bladder, on: 58, crit: 82, grp: null },
    hunger: { icon: '🍟', label: 'Hunger', val: () => s.hunger, on: 55, crit: 80, grp: 'picnic' },
    thirst: { icon: '🥤', label: 'Durst', val: () => 100 - s.water, on: 55, crit: 78, grp: 'schorle' },
    mood: { icon: '🍺', label: 'Stimmung', val: () => 100 - s.adult, on: 55, crit: 72, grp: 'beer' },
    music: { icon: '🎧', label: 'Musik', val: () => Math.max(100 - s.dj, (1 - quality()) * 100), on: 48, crit: 68, grp: 'praise' }
  };
  const GRPNAME = { picnic: 'Brotzeit-Picknick', schorle: 'Schorle & Wasser', beer: 'Bier / Limes-Runde', praise: 'Inge loben', gather: 'Zusammenrufen' };
  let focus = null, pinned = null, prevU = {};
  function nearestBush() { let b = null, bd = 1e9; for (const x of bushes) { const dd = d(s, x); if (dd < bd) { bd = dd; b = x; } } return b ? { x: b.x, y: b.y - 4, kind: 'bush', text: 'Sichtgeschützter Busch' } : null; }
  function needSpot(k) {
    const atFest = !s.leg && !s.prologue;
    if (k === 'pee') return atFest ? spots(s.stage)[4] : nearestBush();
    if (k === 'music') { const q = quality(); return q < .8 ? { x: people[2].x, y: people[2].y, kind: 'inge', text: 'Inge einsammeln' } : null; }
    if (atFest && (k === 'hunger' || k === 'thirst' || k === 'mood')) return spots(s.stage)[3];
    return null;
  }
  function currentFocus() {
    if (!s || s.finished || s.prologue || panel) return null;
    let best = null, bu = 0;
    for (const k of Object.keys(NEEDS)) { const u = NEEDS[k].val(); if (u >= NEEDS[k].on && u > bu) { bu = u; best = k; } }
    return best ? { k: best, u: bu, crit: bu >= NEEDS[best].crit } : null;
  }
  function focusRoute() {
    if (!focus) return null;
    const k = pinned || (focus.crit ? focus.k : null);
    if (!k) return null;
    const sp = needSpot(k); if (!sp) return null;
    return { pts: [{ x: s.x, y: s.y }, sp], t: sp, mpp: 1.1, need: k };
  }
  const chip = document.createElement('button');
  chip.id = 'needChip'; chip.type = 'button'; chip.hidden = true; document.body.append(chip);
  const css2 = document.createElement('style');
  css2.textContent = `#needChip{position:fixed;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(max(8px,env(safe-area-inset-bottom)) + 96px);box-sizing:border-box;max-width:calc(100vw - 16px);padding:.45rem .8rem;border-radius:999px;border:2px solid #ffefb0;background:#a8452f;color:#fff6dc;font:700 13px/1.2 system-ui,sans-serif;box-shadow:0 3px 0 #0007;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#needChip.soft{background:#4a6c52;border-color:#bfe3c4}#needChip.crit{animation:needp .6s infinite alternate}@keyframes needp{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.06)}}@media(prefers-reduced-motion:reduce){#needChip.crit{animation:none}}`;
  document.head.append(css2);
  chip.addEventListener('click', () => {
    if (!focus) return;
    const sp = needSpot(focus.k);
    if (sp) { pinned = pinned === focus.k ? null : focus.k; sayLine('Hans', pinned ? 'Okay, i führ eich hin.' : 'Gut, dann wieder normal weiter.'); }
    else if (typeof group === 'function') group();
  });
  chip.addEventListener('pointerdown', e => e.stopPropagation());
  const lastMsg = { pee: ['Ahh. Des hat gut doa.', 'Hans'], hunger: ['Satt und zufrieden. Der Magen hat Feierabend.', 'Mell'], thirst: ['Durscht glöscht. Die Welt isch wieder scharf.', 'Mats'], mood: ['Stimmung isch wieder oben. Prost, ihr Helden!', 'Chrischta'], music: ['Der Beat sitzt wieder. Inge, du Gottheit!', 'Heiko'] };
  setInterval(() => {
    if (!s || s.finished) { chip.hidden = true; return; }
    for (const k of Object.keys(NEEDS)) {
      const u = s.prologue ? 0 : NEEDS[k].val();
      if ((prevU[k] || 0) >= NEEDS[k].on + 8 && u < NEEDS[k].on - 18) {
        s.needsMet = (s.needsMet || 0) + 1; points(12); apply({ cohesion: 2, adult: 2 });
        if (!say) sayLine(lastMsg[k][1], lastMsg[k][0]);
        try { burst(s.x, s.y - 16, '#9be29b'); } catch {}
        if (pinned === k) pinned = null;
      }
      prevU[k] = u;
    }
    focus = currentFocus();
    if (pinned && (!focus || focus.k !== pinned)) pinned = null;
    if (!focus) { chip.hidden = true; return; }
    const N = NEEDS[focus.k], sp = needSpot(focus.k);
    let hint;
    if (sp) hint = sp.text + ' · ' + fmt(d(s, sp) * 1.1);
    else { const gk = focus.k === 'music' ? (quality() < .8 ? 'gather' : 'praise') : N.grp; hint = 'Q → ' + (GRPNAME[gk] || 'Gruppenmenü'); }
    chip.textContent = N.icon + ' ' + N.label + (focus.crit ? '!' : '') + ' · ' + hint + (pinned === focus.k ? ' ✓' : '');
    chip.className = focus.crit ? 'crit' : 'soft';
    chip.hidden = !!panel || document.body.classList.contains('mini');
  }, 400);
  new MutationObserver(() => {
    if (panel !== 'group' || !focus || box.querySelector('[data-star]')) return;
    const gk = focus.k === 'music' ? (quality() < .8 ? 'gather' : 'praise') : NEEDS[focus.k].grp;
    const b = gk && box.querySelector('[data-cmd="' + gk + '"]');
    if (b) { b.dataset.star = '1'; b.textContent = '⭐ ' + b.textContent; }
  }).observe(box, { childList: true });

  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const titles = ['Wegweiser-Wanderer', 'Kaltstart-Kolonne', 'Bollerwagen-Profi', 'Maibaum-Meister', 'Mai-Marsch-Legende'];
  const loadTop = () => { try { return JSON.parse(localStorage.getItem(TOPKEY)) || []; } catch { return []; } };
  const saveTop = l => { try { localStorage.setItem(TOPKEY, JSON.stringify(l.slice(0, 20))); } catch {} };
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function table(list, mine) {
    if (!list.length) return '<p class="fine">Noch keine Einträge. Lauf die Runde zu Ende.</p>';
    return '<table class="toplist"><tr><th>#</th><th>Name</th><th>Bewertung</th><th>Punkte</th></tr>' + list.slice(0, 10).map((e, i) => `<tr class="${e.id === mine ? 'me' : ''}"><td>${i + 1}</td><td>${esc(e.name)}<br><small>${esc(e.mode)}</small></td><td class="st">${stars(e.stars)}</td><td>${e.score}</td></tr>`).join('') + '</table>';
  }
  const finishBase = finish;
  finish = function () {
    finishBase();
    try {
      const avg = (s.cohesion + s.kids + s.adult + s.dj) / 4, st = clamp(Math.round(avg / 20), 1, 5);
      let nm = 'Wanderer'; try { nm = localStorage.getItem(NAMEKEY) || nm; } catch {}
      const entry = { id: Date.now(), name: nm, score: s.score, stars: st, mode: modes[s.mode].name, date: new Date().toISOString().slice(0, 10) };
      let list = loadTop(); list.push(entry); list.sort((a, b) => b.score - a.score); saveTop(list);
      const res = box.querySelector('.result');
      if (!res) return;
      const wrap = document.createElement('div');
      const draw = () => { wrap.innerHTML = `<p>Bedürfnisse erfüllt: <b>${s.needsMet || 0}</b></p><p><b>Bewertung: <span class="st" style="color:#f1ce7b">${stars(st)}</span> ${titles[st - 1]}</b></p><label class="tlName">Dein Name <input id="tlName" maxlength="14" value="${esc(entry.name)}"></label><h3>Top-Liste</h3>${table(loadTop(), entry.id)}`; const inp = wrap.querySelector('#tlName'); inp.addEventListener('keydown', e => e.stopPropagation()); inp.addEventListener('keyup', e => e.stopPropagation()); inp.addEventListener('input', () => { entry.name = inp.value.trim() || 'Wanderer'; try { localStorage.setItem(NAMEKEY, entry.name); } catch {} const l = loadTop(); const x = l.find(z => z.id === entry.id); if (x) { x.name = entry.name; saveTop(l); } const tb = wrap.querySelector('table'); if (tb) tb.outerHTML = table(l, entry.id); }); };
      draw(); res.after(wrap);
    } catch (e) { console.warn(e); }
  };
  function showTop() { show('win', `<small>BESTENLISTE</small><h2>Top-Liste</h2>${table(loadTop(), null)}<div class="row">${button('back', 'Hauptmenü', 'primary')}</div>`, 'menu'); }
  const addTop = () => {
    if (panel === 'home' && !box.querySelector('[data-toplist]')) { const b = document.createElement('button'); b.dataset.toplist = '1'; b.textContent = '🏆 Top-Liste'; (box.querySelector('.row') || box).append(b); }
  };
  new MutationObserver(addTop).observe(box, { childList: true });
  addTop();
  box.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-toplist]')) showTop(); });
})();
