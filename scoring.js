(() => {
  if (window.__maiScoring) return;
  window.__maiScoring = true;
  const $ = id => document.getElementById(id);
  const REPO = 'basecore/mai-wanderung-affalterbach';
  const TOPKEY = 'mai-toplist-v1', NAMEKEY = 'mai-name', ONKEY = 'mai-online-cache';
  names.splice(2, 1, 'DJ Inge');

  const css = document.createElement('style');
  css.textContent = `#group,#needChip{display:none!important}
#quick{position:fixed;z-index:6;left:8px;right:8px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 88px);display:flex;gap:6px;justify-content:center;pointer-events:none}
#quick button{pointer-events:auto;flex:1;max-width:150px;min-height:54px;padding:4px 6px;border-radius:12px;border:2px solid #ffefb0;background:#a8452f;color:#fff6dc;font:700 14px/1.15 system-ui,sans-serif;box-shadow:0 3px 0 #0007}
#quick button.soft{background:#3f6a52;border-color:#bfe3c4}#quick button small{display:block;font-weight:600;font-size:10px;opacity:.92}#quick button:disabled{opacity:.5}
#pointFeed{position:fixed;z-index:7;left:8px;top:170px;display:flex;flex-direction:column;gap:3px;pointer-events:none}
.pf{font:700 12px/1.25 system-ui,sans-serif;padding:3px 8px;border-radius:6px;background:#10261cdd;border:1px solid #6fbf73;color:#c4f5b2;animation:pfin .25s}.pf.neg{border-color:#d46b6b;color:#ffb9b0}@keyframes pfin{from{transform:translateX(-20px);opacity:0}to{transform:none;opacity:1}}
.rules li{margin:5px 0;font-size:13px;line-height:1.35}.rules b{color:#f1ce7b}.olnote{font-size:11px;opacity:.8;margin:6px 0}`;
  document.head.append(css);

  const qual = () => {
    if (!s || !people[2] || !wheels[0] || s.finished) return 1;
    if (s.prologue || s.boost > 0 || (!s.leg && s.fest[s.stage].park)) return 1;
    return clamp(1 - (d(people[2], wheels[0]) / modes[s.mode].range - .45) / .55, .05, 1);
  };

  // ---- Punkte mit Begründung ----
  const feedEl = document.createElement('div'); feedEl.id = 'pointFeed'; document.body.append(feedEl);
  function feed(n, why) {
    const e = document.createElement('div'); e.className = 'pf' + (n < 0 ? ' neg' : '');
    e.textContent = (n > 0 ? '+' : '') + n + ' · ' + why; feedEl.append(e);
    while (feedEl.children.length > 4) feedEl.firstChild.remove();
    setTimeout(() => e.remove(), 4300);
  }
  const pointsBase = points;
  points = function (n, why) {
    pointsBase(n);
    if (!s || !n) return;
    const r = why || (n < 0 ? 'Abzug' : 'Bonus');
    s.pointLog = s.pointLog || {}; s.pointLog[r] = (s.pointLog[r] || 0) + n;
    feed(n, r);
  };

  // ---- Schnellbuttons statt Gruppenliste ----
  const bar = document.createElement('div'); bar.id = 'quick'; document.body.append(bar);
  function cand() {
    if (!s || s.finished || s.prologue || panel) return [];
    const q = qual(), atPark = !s.leg && s.fest[s.stage].park, out = [];
    const add = (pr, key, cd, icon, label, sub, fn, soft) => out.push({ pr, key, cd, icon, label, sub, fn, soft });
    if (s.heat < 35) { const u = 60 + (35 - s.heat) * 1.4; add(u, 'beer', 'toast', '🍺', 'Bier', 'Pegel zu niedrig', () => groupAction('beer')); add(u - 1, 'limes', 'toast', '🍹', 'Limes', 'Pegel zu niedrig', () => groupAction('limes')); }
    else if (s.heat < 62 && s.adult < 55) { add(52, 'beer', 'toast', '🍺', 'Bier', 'Stimmung heben', () => groupAction('beer'), true); add(51, 'limes', 'toast', '🍹', 'Limes', 'Stimmung heben', () => groupAction('limes'), true); }
    if (s.heat > 70) add(80, 'schorle', 'schorle', '💧', 'Wasser', 'Pegel zu hoch', () => groupAction('schorle'));
    if (s.hunger > 55) { if (s.rations > 0) add(s.hunger, 'picnic', 'picnic', '🥪', 'Brotzeit', 'Hunger', () => groupAction('picnic')); else if (!s.leg) add(s.hunger, 'food', null, '🍟', 'Pommes', 'Hunger → zum Stand', () => window.__maiPin && window.__maiPin('hunger')); }
    if (s.water < 45) add(100 - s.water, 'schorle', 'schorle', '🥤', 'Schorle', 'Durst', () => groupAction('schorle'));
    if (s.kids < 50) { add(100 - s.kids, 'schorle', 'schorle', '🧒', 'Kinder-Schorle', 'Kinder unzufrieden', () => groupAction('schorle')); if (!atPark) add(99 - s.kids, 'ride', 'ride', '🛒', 'Bollerwagen', 'Kinder müde', () => groupAction('ride')); }
    if (q < .7) add(85 - q * 50, 'gather', null, '📣', 'Zurückrufen', 'DJ Inge zu weit weg', () => groupAction('gather'));
    else if (s.dj < 55) add(100 - s.dj, 'praise', 'praise', '🎧', 'DJ Inge loben', 'Inge-Wert niedrig', () => groupAction('praise'));
    if (s.bladder > 58) add(s.bladder, 'wc', null, '🚻', 'Klo', 'Pinkelpause', () => { const n = getNear(); if (n && (n.kind === 'bush' || n.kind === 'wc')) action(); else if (window.__maiPin) window.__maiPin('pee'); });
    out.sort((a, b) => b.pr - a.pr);
    const seen = new Set(), res = [];
    for (const c of out) { if (seen.has(c.key)) continue; seen.add(c.key); res.push(c); if (res.length === 3) break; }
    return res;
  }
  let sig = '';
  function paintBar() {
    const list = cand();
    const key = list.map(c => c.key).join(',');
    if (key !== sig) {
      sig = key; bar.innerHTML = '';
      list.forEach(c => { const b = document.createElement('button'); b.type = 'button'; if (c.soft) b.className = 'soft'; b.dataset.k = c.key; b.addEventListener('click', () => { unlock(); c.fn(); setTimeout(paintBar, 60); }); b.addEventListener('pointerdown', e => e.stopPropagation()); bar.append(b); });
    }
    list.forEach((c, i) => {
      const b = bar.children[i]; if (!b) return;
      const wait = c.cd ? Math.max(0, Math.ceil((s.cool[c.cd] || 0) - s.elapsed)) : 0;
      b.disabled = wait > 0;
      const html = c.icon + ' ' + c.label + '<small>' + (wait > 0 ? 'wieder in ' + wait + ' s' : c.sub) + '</small>';
      if (b.innerHTML !== html) b.innerHTML = html;
    });
  }
  setInterval(() => { try { paintBar(); } catch {} const hide = !!panel || !s; feedEl.style.display = hide ? 'none' : ''; }, 300);
  group = function () { unlock(); const c = cand().find(x => !(x.cd && ((s.cool[x.cd] || 0) > s.elapsed))); if (c) c.fn(); else sayLine('Hans', 'Grad passt alles. Weiter geht’s!'); };

  // ---- Wofür gibt es Punkte ----
  const groupBase = groupAction;
  groupAction = function (k) {
    const was = s ? ready(k === 'beer' || k === 'limes' ? 'toast' : k) : false, heat0 = s ? s.heat : 0, rations0 = s ? s.rations : 0;
    groupBase(k);
    if (!s || !was) return;
    if (k === 'praise') points(10, 'DJ Inge gelobt');
    if (k === 'schorle') points(8, 'Schorle verteilt (Kinder & Durst)');
    if (k === 'ride') points(8, 'Kinder im Bollerwagen');
    if ((k === 'beer' || k === 'limes') && heat0 < 75) points(qual() >= .8 ? 14 : 8, (k === 'beer' ? 'Bier' : 'Limes') + (qual() >= .8 ? ' bei guter Musik' : ''));
  };

  const trk = {}; let lastS = null, lastPulse = 0;
  function track(key, active, sat, label, musicBonus) {
    const t = trk[key] || (trk[key] = { on: false, t0: 0 });
    if (!t.on && active) { t.on = true; t.t0 = s.elapsed; }
    else if (t.on && sat) {
      t.on = false; const secs = s.elapsed - t.t0;
      if (secs > 1) {
        let b = clamp(Math.round(36 - secs * .9), 4, 36), why = label + ' gestillt in ' + Math.round(secs) + ' s';
        if (musicBonus && qual() >= .8 && s.dj >= 50) { b = Math.round(b * 1.5); why += ' + gute Musik'; }
        points(b, why);
      }
    }
  }
  setInterval(() => {
    if (!s || s.finished || s.prologue) return;
    if (s !== lastS) { lastS = s; for (const k in trk) delete trk[k]; lastPulse = s.elapsed; }
    if (panel) return;
    track('beer', s.heat < 30, s.heat >= 36, 'Bier-Durst', true);
    track('hunger', s.hunger >= 55, s.hunger < 35, 'Hunger', true);
    track('thirst', s.water < 45, s.water >= 65, 'Durst', false);
    track('mood', s.adult < 50, s.adult >= 70, 'Stimmung', true);
    track('pee', s.bladder > 58, s.bladder < 25, 'Pinkelpause', false);
    track('dj', s.dj < 45, s.dj >= 65, 'DJ Inge zufrieden', false);
    track('kids', s.kids < 45, s.kids >= 70, 'Kinder zufrieden', false);
    if (!s.leg) {
      const f = s.fest[s.stage]; s.benchT = s.benchT || {}; s.benchPaid = s.benchPaid || {};
      if (f.task && s.benchT[s.stage] === undefined) s.benchT[s.stage] = s.elapsed;
      if (f.bench && !s.benchPaid[s.stage] && s.benchT[s.stage] !== undefined) {
        s.benchPaid[s.stage] = true; const dt = s.elapsed - s.benchT[s.stage];
        const b = dt < 20 ? 60 : dt < 35 ? 40 : dt < 55 ? 25 : dt < 90 ? 10 : 0;
        if (b) points(b, 'Bierbänke in ' + Math.round(dt) + ' s (schneller = mehr)');
        s.benchT[s.stage + 'f'] = s.elapsed;
      }
      if (f.fries && !s.benchPaid[s.stage + 'f'] && s.benchT[s.stage + 'f'] !== undefined) {
        s.benchPaid[s.stage + 'f'] = true; const dt = s.elapsed - s.benchT[s.stage + 'f'];
        const b = dt < 25 ? 40 : dt < 45 ? 25 : dt < 75 ? 10 : 0;
        if (b) points(b, 'Pommes in ' + Math.round(dt) + ' s (schneller = mehr)');
      }
    }
    if (s.elapsed - lastPulse >= 15) {
      lastPulse = s.elapsed; const q = qual();
      if (s.dj >= 75 && q >= .8) points(8, 'DJ Inge zufrieden'); else if (s.dj < 25) points(-5, 'DJ Inge unzufrieden');
      if (s.kids >= 75) points(8, 'Kinder zufrieden'); else if (s.kids < 25) points(-5, 'Kinder quengeln');
      if (s.adult >= 75 && q >= .8) points(8, 'Stimmung top bei guter Musik');
    }
  }, 500);
  let warnAt = 0;
  setInterval(() => {
    if (!s || panel || s.finished || s.prologue) return;
    if (s.heat < 28) {
      apply({ adult: -.7, cohesion: -.2 });
      if (!say && now > warnAt) { warnAt = now + 25; sayLine('Falko', 'Pegel im Keller! Bier oder Limes, tipp unten auf den Button!'); }
    }
  }, 1000);

  // ---- Musik auf den Festen ----
  let fStep = 0, fNext = 0;
  function festMusic(dd) {
    const t = audio.currentTime; if (t < fNext) return;
    const gen = places[s.stage].genre, vol = clamp(1.15 - dd / 110, .35, 1);
    const S = (f, l, ty, v) => sound(f, l, ty, v * vol);
    if (gen === 'Rock') {
      fNext = t + 60 / 150 / 4; const i = fStep++ % 64, k = i % 16, bar = i >> 4, r = [82.41, 82.41, 98, 110][bar];
      if (k === 0 || k === 8 || (k === 10 && bar % 2)) { S(52, .2, 'sine', .6); S(110, .05, 'triangle', .2); }
      if (k === 4 || k === 12) { S(190, .1, 'square', .22); S(3400, .05, 'square', .07); }
      if (k % 2 === 0) { S(7200, .03, 'square', .04); const rr = r * (k % 8 === 6 ? 2 : 1); S(rr, .11, 'sawtooth', .16); S(rr * 1.5, .11, 'sawtooth', .11); S(rr * 2, .09, 'square', .05); }
      if (bar >= 2 && [1, 5, 9, 13].includes(k)) S([329.6, 392, 440, 493.9, 587.3, 659.3][(i * 3 + k) % 6], .12, 'square', .08);
    } else {
      fNext = t + 60 / 124 / 2; const i = fStep++ % 64, bar = i >> 3, k = i % 8, c = ['C', 'F', 'C', 'G', 'C', 'F', 'G', 'C'][bar];
      const bass = { C: [65.41, 98], F: [87.31, 130.81], G: [98, 73.42] }[c], chord = { C: [261.6, 329.6, 392], F: [261.6, 349.2, 440], G: [246.9, 293.7, 392] }[c];
      if (k % 2 === 0) { const f = bass[(k / 2) % 2]; S(f, .2, 'triangle', .42); S(f * 2, .1, 'sine', .15); }
      else chord.forEach((f, j) => S(f * (1 + j * .0015), .14, 'sawtooth', .06));
      if (k % 2 === 0) { const sc = [392, 440, 494, 523.3, 587.3, 659.3, 698.5, 784]; S(sc[([0, 2, 4, 2, 4, 5, 4, 2][k] + (bar % 4 === 3 ? 2 : 0)) % 8], .16, 'square', .07); }
    }
  }
  const musicPrev = music;
  music = function () {
    if (!options.music || !audio || audio.state !== 'running' || panel || !s || s.finished) return;
    if (!s.prologue && !s.leg) { const dd = d(s, spots(s.stage)[5]); if (dd < 85) return festMusic(dd); }
    return musicPrev();
  };

  // ---- Regeln, Online-Top-Liste, Ergebnis ----
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loadLocal = () => { try { return JSON.parse(localStorage.getItem(TOPKEY)) || []; } catch { return []; } };
  const RULES = `<ul class="rules"><li><b>Bierbänke:</b> je schneller nach der Ortsaufgabe gesichert, desto mehr (bis +60). Pommes-Schlange: bis +40.</li><li><b>Bedürfnisse stillen:</b> Bier-Durst (Pegel), Hunger, Durst, Stimmung, Klo. Je schneller, desto mehr (bis +36). Bei guter Musik gibt es das 1,5-Fache.</li><li><b>Bier / Limes:</b> +14 bei guter Musik, sonst +8. Pegel unter 30 kostet Stimmung.</li><li><b>DJ Inge zufrieden:</b> +8 alle 15 s bei hohem Inge-Wert und gutem Beat. Loben bringt +10. Ist sie zu weit weg, wird der Beat schlecht.</li><li><b>Kinder zufrieden:</b> +8 alle 15 s. Schorle +8, Bollerwagen +8.</li><li><b>Wie bisher:</b> Etappenziele, Feste erreichen, Ortsaufgaben, Minispiele, Zielbonus.</li><li><b>Abzüge:</b> kritische Bedürfnisse, unzufriedene Kinder, unzufriedene DJ Inge.</li></ul>`;
  function showRules(origin) { show('win', `<small>PUNKTE</small><h2>Wofür gibt es Punkte?</h2>${RULES}<div class="row">${origin === 'pause' ? button('resume', 'Weiterspielen', 'primary') : button('back', 'Hauptmenü', 'primary')}</div>`, 'menu'); }
  function localTable() {
    const l = loadLocal(); if (!l.length) return '<p class="fine">Noch keine eigenen Ergebnisse.</p>';
    return '<table class="toplist"><tr><th>#</th><th>Name</th><th>Bewertung</th><th>Punkte</th></tr>' + l.slice(0, 10).map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e.name)}<br><small>${esc(e.mode)}</small></td><td class="st">${stars(e.stars)}</td><td>${e.score}</td></tr>`).join('') + '</table>';
  }
  function onlineTable(list) {
    if (!list.length) return '<p class="fine">Noch keine Online-Einträge. Sei der Erste!</p>';
    return '<table class="toplist"><tr><th>#</th><th>Name</th><th>Bewertung</th><th>Punkte</th></tr>' + list.slice(0, 15).map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e.name)}<br><small>${esc(e.mode)} · @${esc(e.user)}</small></td><td class="st">${stars(e.stars)}</td><td>${e.score}</td></tr>`).join('') + '</table>';
  }
  function parseIssues(arr) {
    const best = new Map();
    for (const it of arr) {
      if (it.pull_request) continue;
      const m = /^Highscore \| (.{1,20}) \| (\d{1,6}) \| ([1-5])★ \| (Leicht|Mittel|Schwer)$/.exec((it.title || '').trim());
      if (!m) continue;
      const e = { name: m[1], score: +m[2], stars: +m[3], mode: m[4], user: (it.user && it.user.login) || '?' };
      const o = best.get(e.user); if (!o || o.score < e.score) best.set(e.user, e);
    }
    return [...best.values()].sort((a, b) => b.score - a.score);
  }
  let tab = 'online';
  async function openTop(refresh) {
    const head = `<small>BESTENLISTE</small><h2>Top-Liste</h2><div class="row"><button data-ol="online">🌍 Online</button><button data-ol="local">📱 Dieses Gerät</button></div>`;
    const foot = `<p class="olnote">Die Online-Liste liegt öffentlich als GitHub-Einträge im Spiele-Repository. Eintragen: nach dem Ziel auf „Online eintragen“ tippen, dann bei GitHub „Submit new issue“ (GitHub-Konto nötig). Es gibt keine Betrugsprüfung.</p><div class="row">${button('back', 'Hauptmenü', 'primary')}</div>`;
    if (tab === 'local') { show('win', head + localTable() + foot, 'menu'); return; }
    show('win', head + '<p class="fine">Lade Online-Liste …</p>' + foot, 'menu');
    let list = null, note = '';
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(r.status);
      list = parseIssues(await r.json());
      try { localStorage.setItem(ONKEY, JSON.stringify(list)); } catch {}
    } catch { try { list = JSON.parse(localStorage.getItem(ONKEY)); } catch {} note = '<p class="fine">Keine Verbindung. Zeige zuletzt geladene Liste.</p>'; }
    if (panel !== 'win' || tab !== 'online' || !box.querySelector('[data-ol]')) return;
    show('win', head + note + onlineTable(list || []) + foot, 'menu');
  }
  box.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-toplist],[data-ol],[data-rules]'); if (!t) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (t.dataset.rules) return showRules(t.dataset.rules);
    if (t.dataset.ol) tab = t.dataset.ol; else tab = 'online';
    openTop();
  }, true);
  const decorate = () => {
    if ((panel === 'home' || panel === 'pause') && !box.querySelector('[data-rules]')) {
      const b = document.createElement('button'); b.dataset.rules = panel; b.textContent = 'ℹ️ Punkte-Regeln'; (box.querySelector('.row') || box).append(b);
    }
    if (panel === 'win' && s && s.finished && box.querySelector('.result') && !box.querySelector('[data-online]')) {
      const wrap = document.createElement('div');
      const log = Object.entries(s.pointLog || {}).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 8);
      wrap.innerHTML = `<h3>Dafür gab es Punkte</h3><ul class="rules">${log.map(([k, v]) => `<li><b>${v > 0 ? '+' : ''}${v}</b> ${esc(k)}</li>`).join('') || '<li>–</li>'}</ul><div class="row"><button class="primary" data-online="1">🌍 Online eintragen</button></div>`;
      [...box.querySelectorAll('.row')].pop().before(wrap);
      wrap.querySelector('[data-online]').addEventListener('click', () => {
        const inp = $('tlName'); let nm = ((inp && inp.value) || localStorage.getItem(NAMEKEY) || 'Wanderer').replace(/[|\n\r]/g, ' ').trim().slice(0, 14) || 'Wanderer';
        const avg = (s.cohesion + s.kids + s.adult + s.dj) / 4, st = clamp(Math.round(avg / 20), 1, 5);
        const title = `Highscore | ${nm} | ${s.score} | ${st}★ | ${modes[s.mode].name}`;
        const body = 'Ergebnis aus dem Mai-Marsch. Einfach unten auf „Submit new issue“ tippen.\n\n```json\n' + JSON.stringify({ name: nm, score: s.score, stars: st, mode: modes[s.mode].name, version: VERSION, points: s.pointLog || {} }) + '\n```';
        window.open(`https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, '_blank', 'noopener');
      });
    }
  };
  new MutationObserver(decorate).observe(box, { childList: true });
  decorate();
  window.__maiScoringApi = { parseIssues, cand, qual };
})();
