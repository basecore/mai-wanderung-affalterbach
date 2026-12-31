(() => {
  self.patchTrail = h => {
    const edits = [
      ['function target(){','const hasFries = i => i === 0 || i === 2; function target(){'],
      ['(f.fries?0:2)','(f.fries||!hasFries(s.stage)?0:2)'],
      ['f.task&&f.bench&&f.fries','f.task&&f.bench&&(f.fries||!hasFries(s.stage))'],
      ["return spots(s.stage).filter(t=>d(s,t)<30)","return spots(s.stage).filter(t=>(t.kind!=='fries'||hasFries(s.stage))&&d(s,t)<30)"],
      ["!f.fries?'→ In die Pommes-Schlange'","!f.fries&&hasFries(s.stage)?'→ In die Pommes-Schlange'"],
      ['4 Pommes-Bons','${s.fest.filter((v,i)=>hasFries(i)&&v.fries).length} Pommes-Bons'],
      ['47+s.dj*.30','44+s.dj*.18'],
      ['moving?40:23','moving?46:23'],
      ["if(peeing){","if(peeing){const dir=face===-1?-1:1; for(let j=0;j<7;j++){const drop=options.motion?0:Math.floor(t*22+j)%2;rect(c,x+dir*(5+j*2),y-6+Math.floor(j*j/7)+drop,2,1,j<4?'#ffe75a':'#e9b738');}"],
      ["s.via=true;points(55,","s.via=true;if(s.stage===1&&!s.trailBreak)window.maiTrailBreak?.();points(55,"],
      ['Hofladen: Kisten','Bestellung merken']
    ];
    for (const [a,b] of edits) h=h.replace(a,b);
    return h;
  };
  self.patchTrailJs = (url,t) => url.endsWith('/minis.js') ? t.replaceAll('im grünen Bereich','im gelben Bereich').replaceAll('Im grünen Bereich','Im gelben Bereich').replace('.bal i{position:absolute;top:0;bottom:0;background:#4f9a58}', '.bal i{position:absolute;top:0;bottom:0;background:#f4cf4f}') : t;
})();
