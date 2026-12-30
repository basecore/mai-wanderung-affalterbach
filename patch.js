(() => {
  const BLOCK = "const places=[{name:'Weiler zum Stein',x:340,y:340,band:'Die Blechbengel',genre:'Volksmusik',color:'#f59770'},{name:'Siegelhausen',x:1644,y:354,band:'Acker2D2',genre:'Rock',color:'#f4cc72'},{name:'Wolfsölden',x:1622,y:1196,band:'Huf & Tuba',genre:'Volksmusik',color:'#87d7c6'},{name:'Lemberg',x:344,y:1188,band:'Restmüll Royal',genre:'Rock',color:'#c7a6eb'}]; const penny={x:730,y:124,kind:'penny',text:'PENNY-Parkplatz'}; const access=[penny,P(570,182),P(500,276),P(480,340),places[0]]; const legs=[{km:1.6,via:P(1020,260),name:'Aussicht am Feldrain',pts:[[480,340],[610,470],[814,442],[1020,260],[1266,240],[1404,384],[1500,354]]},{km:1.9,via:P(1800,762),name:'Obstwiese',pts:[[1644,470],[1794,590],[1800,762],[1896,924],[1782,1060],[1622,1082]]},{km:1.8,via:P(986,1302),name:'Große Picknickkurve',pts:[[1488,1196],[1320,1108],[1160,1156],[986,1302],[740,1330],[610,1296],[480,1352],[390,1306],[500,1262],[410,1224]]},{km:1.7,via:P(234,762),name:'Letzter Feldrain',pts:[[344,1068],[220,938],[234,762],[144,648],[218,512],[340,446],[340,340],[480,340],[500,276],[570,182]]}]; const paths=legs.map((l,i)=>[places[i],...l.pts.map(a=>P(...a)),i===3?penny:places[i+1]]); const bushes=[P(838,496),P(1728,730),P(910,1260),P(308,800),P(1334,310),P(1832,1002),P(1200,1218),P(208,474),P(1000,640),P(600,1000),P(1400,800),P(1520,600),P(1900,1200),P(760,280),P(1120,1000)]; ";
  const FIELDS = "const fields=[[550,592,520,246,'#a8ac64','#c4bc73'],[1136,454,472,266,'#6e995a','#87ad62'],[650,894,488,216,'#a49653','#bda967'],[1186,784,476,266,'#8e9d54','#aaba65'],[690,78,604,126,'#7d9c58','#99ae65'],[30,900,138,332,'#849b5c','#96af66'],[840,520,320,150,'#a8ac64','#c4bc73'],[1040,1000,340,150,'#6e995a','#87ad62'],[1500,760,300,160,'#a49653','#bda967']];";
  const ONFIELD = "const onField=[[550,592,520,246],[1136,454,472,266],[650,894,488,216],[1186,784,476,266],[690,78,604,126],[840,520,320,150],[1040,1000,340,150],[1500,760,300,160]]";
  const HILL = "function hillArt(){const p=places[3],n=9,cols=['#6c9158','#729a5b','#78a15f','#7ea862','#86b066','#8eb86b','#97c070','#a0c876','#a9d07b'];for(let i=0;i<n;i++){const k=i/(n-1),rx=340-k*230,ry=236-k*160,cy=p.y+30-k*34;ellipse(bg,p.x+8,cy+12,rx+8,ry+8,'#3f5c3a66');ellipse(bg,p.x,cy,rx,ry,cols[i]);bg.strokeStyle='#4d6e4466';bg.lineWidth=2;bg.beginPath();bg.ellipse(p.x,cy,rx,ry,0,0,6.284);bg.stroke();}for(let i=0;i<28;i++){const a=rnd()*6.284,r=.4+rnd()*.55,x=p.x+Math.cos(a)*300*r,y=p.y+10+Math.sin(a)*190*r;rect(bg,x,y,5,3,'#8d8f7e');rect(bg,x+1,y-1,3,1,'#b0b19f');}} ";
  function patchHtml(h) {
    const miss = [];
    const rep = (a, b, req = true) => { if (!h.includes(a)) { if (req) miss.push(a.slice(0, 40)); return; } h = h.split(a).join(b); };
    const out = h;
    const i0 = h.indexOf('const places=['), i1 = h.indexOf('const modes=[');
    if (i0 < 0 || i1 < i0) miss.push('block'); else h = h.slice(0, i0) + BLOCK + h.slice(i1);
    const fm = /const fields=\[.*?\];/s;
    if (!fm.test(h)) miss.push('fields'); else h = h.replace(fm, () => FIELDS);
    rep("const onField=[[275,296,260,123],[568,227,236,133],[325,447,244,108],[593,392,238,133],[345,39,302,63]]", ONFIELD);
    rep("for(let i=0;i<160;i++){const x=17+rnd()*967,y=30+rnd()*679;", "for(let i=0;i<560;i++){const x=17+rnd()*1967,y=30+rnd()*1399;");
    rep("land.width=1000;land.height=730;", "land.width=2000;land.height=1460;");
    rep("rect(bg,0,0,1000,730,'#73965a');for(let y=0;y<730;y+=24)for(let x=0;x<1000;x+=24)", "rect(bg,0,0,2000,1460,'#73965a');for(let y=0;y<1460;y+=24)for(let x=0;x<2000;x+=24)");
    rep("for(let i=0;i<3200;i++){const x=Math.floor(rnd()*1000),y=Math.floor(rnd()*730)", "for(let i=0;i<12800;i++){const x=Math.floor(rnd()*2000),y=Math.floor(rnd()*1460)");
    rep("s.x=clamp(s.x+x*speed*dt/len,22,978);s.y=clamp(s.y+y*speed*dt/len,25,707);", "s.x=clamp(s.x+x*speed*dt/len,22,1978);s.y=clamp(s.y+y*speed*dt/len,25,1437);");
    rep("speed=(road()?72:49)*", "speed=(road()?72:49)*(window.__hillSlow?window.__hillSlow():1)*");
    rep("function terrain(){", HILL + "function terrain(){");
    rep("for(const a of [...paths,access]){stroke(bg,a,'#596f41',32);", "hillArt();for(const a of [...paths,access]){stroke(bg,a,'#596f41',32);");
    rep("'PENNY → Dorf → Bauernhof → Reiterhof → AVL → PENNY'", "'PENNY → Weiler zum Stein → Siegelhausen → Wolfsölden → Lemberg → PENNY'");
    rep("'Zum Dorffest'", "'Nach Weiler zum Stein'");
    rep("'Zum '+places[", "'Nach '+places[");
    rep("{name:'Leicht',drain:.73", "{name:'Leicht',drain:.9");
    rep("{name:'Mittel',drain:1,", "{name:'Mittel',drain:1.2,");
    rep("{name:'Schwer',drain:1.45", "{name:'Schwer',drain:1.65");
    rep("AVL-Team", "Bergwirt", false);
    h = h.split('Bauernhoffest').join('Siegelhausen').split('Reiterhoffest').join('Wolfsölden').split('Dorffest').join('Weiler zum Stein').split('AVL').join('Lemberg');
    if (miss.length) { console.warn('patchHtml: fehlende Marker', miss); return out; }
    return h;
  }
  function patchFixes(t) {
    return t.replace('w = Math.min(w, 1000); h = Math.min(h, 730);', 'w = Math.min(w, land.width); h = Math.min(h, land.height);')
      .replace('clamp(p.x - VW / 2, 0, 1000 - VW)', 'clamp(p.x - VW / 2, 0, land.width - VW)')
      .replace('clamp(p.y - VH / 2, 0, 730 - VH)', 'clamp(p.y - VH / 2, 0, land.height - VH)');
  }
  self.patchHtml = patchHtml; self.patchFixes = patchFixes;
})();
