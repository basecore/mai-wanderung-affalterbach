(() => {
  const RENAME = /(?<!DJ )\bInge\b/g;
  function patchHtml2(h) {
    const miss = [];
    const rep = (a, b) => { if (!h.includes(a)) { miss.push(a.slice(0, 30)); return; } h = h.split(a).join(b); };
    rep("points(35);cool(k,10);sayLine('Hans','Vesper!", "points(35,'Brotzeit-Picknick');cool(k,10);sayLine('Hans','Vesper!");
    rep("if(kind==='via'){s.via=true;points(55);", "if(kind==='via'){s.via=true;points(55,'Etappenziel erreicht');");
    rep("s.coin+=8;points(70);", "s.coin+=8;points(70,'Fest erreicht');");
    rep("s.awards*25;points(bonus);", "s.awards*25;points(bonus,'Zielbonus (Stimmung, Picknicks, Bonusspiele)');");
    rep("points(Math.max(28,85-local.errors*10))", "points(Math.max(28,85-local.errors*10),'Ortsaufgabe')");
    rep("points(k==='wc'?20:65)", "points(k==='wc'?20:65,({bench:'Bierbänke gesichert',fries:'Pommes-Schlange',wc:'Klo-Aufgabe',rhythm:'DJ-Pult-Bonus',memory:'Brotzeit-Memory'})[k]||'Minispiel')");
    rep("else if(k==='bench'||k==='fries'){points(15);}", "else if(k==='bench'||k==='fries'){points(15,'Trostpunkte');}");
    rep("Zum Pfeil laufen oder Q für die Gruppenaktionen.", "Lauf zum Pfeil oder tipp unten auf die Schnellbuttons.");
    if (miss.length) console.warn('patchHtml2: fehlende Marker', miss);
    return h.replace(RENAME, 'DJ Inge');
  }
  function patchJs(url, t) {
    if (url.endsWith('/fixes.js')) t = self.patchFixes(t);
    if (url.endsWith('/features.js')) {
      t = t.replace("points(12);", "points(12, 'Bedürfnis erfüllt');")
        .replace("points(-Math.min(3, crit));", "points(-Math.min(3, crit), 'Kritisches Bedürfnis');")
        .replace("let focus = null, pinned = null, prevU = {};", "let focus = null, pinned = null, prevU = {}; window.__maiPin = k => { pinned = k; };")
        .replace("if (pinned && (!focus || focus.k !== pinned)) pinned = null;", "if (pinned && NEEDS[pinned] && NEEDS[pinned].val() < NEEDS[pinned].on - 18) pinned = null; else if (pinned) focus = { k: pinned, u: NEEDS[pinned].val(), crit: true };");
    }
    return t.replace(RENAME, 'DJ Inge');
  }
  self.patchHtml2 = patchHtml2; self.patchJs = patchJs;
})();
