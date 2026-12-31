(() => {
  const RENAME = /(?<!DJ )\bInge\b/g;
  function installLooks() {
    const groupLooks = [null,{hair:'#512b25',long:true,shirt:'#c96862'},{shirt:'#171f38',stripe:'#80e5ee'},{cap:'#497658',glasses:'clear'},{hair:'#64412f',moustache:'#64412f'},{hair:'#783e2b',long:true,shirt:'#79c8bf'},{cap:'#f45190',glasses:'big',shirt:'#fff3ee',stripe:'#f45190'},{hair:'#472b35',long:true,glasses:'dark'},{cap:'#a481d0',shirt:'#6091b7'},{glasses:'dark',beard:'#77594c'}];
    const guestLooks = [{hair:'#c9c6c1',beard:'#b8b5ae',glasses:'clear'},{hair:'#d8d1c5',long:true,glasses:'clear'},{cap:'#c66757',glasses:'dark'},{hair:'#55392c',moustache:'#55392c'},{hair:'#bc693e',long:true},{hair:'#a6a4a0',moustache:'#a6a4a0'},{cap:'#446781'},{hair:'#312c34',beard:'#312c34'},{hair:'#d4a65e',long:true},{hair:'#773d33',glasses:'clear'}];
    const crowd = window.__maiFix3api?.crowd || [];
    const leader = crowd.find(n=>n.follow!==undefined);
    if(leader && !crowd.some(n=>n.name==='Allen')) crowd.push({...leader,name:'Allen',follow:3,look:4,x:leader.x-22,y:leader.y+16,tx:null,ty:null,bubble:0,cool:0});
    const styles=new Map(crowd.map((n,j)=>[n,n.name==='Allen'?{hair:'#343044',long:true,cap:'#547fa5',shirt:'#e8b060',glasses:'clear'}:guestLooks[j%guestLooks.length]]));
    window.maiWardrobe=(c,x,y,i,h,sway,face,rawY,band)=>{
      const npc=band?null:crowd.find(n=>n.look===i&&n.x===x&&n.y===rawY);
      const a=band?{shirt:band.genre==='Rock'?'#392650':'#315f55',stripe:band.genre==='Rock'?'#ff9572':'#f3d9aa'}:npc?styles.get(npc):groupLooks[i];
      if(!a)return;
      const hx=x+sway, hy=y-h;
      if(a.shirt)rect(c,x-3,hy-3,6,h-1,a.shirt);
      if(a.stripe){rect(c,x-3,hy,6,2,a.stripe);if(i===2&&!band)rect(c,x-1,hy-2,2,2,a.stripe);}
      if(a.hair){rect(c,hx-4,hy-11,8,2,a.hair);if(a.long){rect(c,hx-5,hy-10,2,11,a.hair);rect(c,hx+3,hy-10,2,11,a.hair);}}
      if(a.beard){rect(c,hx-3,hy-6,6,2,a.beard);rect(c,hx-2,hy-4,4,1,a.beard);}
      if(a.moustache)rect(c,hx-2,hy-6,5,1,a.moustache);
      if(a.cap){rect(c,hx-4,hy-13,8,4,a.cap);rect(c,hx+(face<0?-6:1),hy-10,6,1,a.cap);rect(c,hx-2,hy-12,3,1,'#ffffff60');}
      if(a.glasses){const big=a.glasses==='big',left=hx-(big?5:4),w=big?4:3,row=hy-8;rect(c,left,row,2*w+2,big?4:3,'#222638');if(a.glasses==='clear'){rect(c,left+1,row+1,w-1,1,'#e1c3a9');rect(c,left+w+2,row+1,w-1,1,'#e1c3a9');}else{rect(c,left+1,row+1,2,1,'#9b95b6');rect(c,left+w+2,row+1,2,1,'#9b95b6');}}
    };
  }
  function patchHtml2(h) {
    const rep = (a,b) => { if (!h.includes(a)) console.warn('patchHtml2: fehlender Marker',a.slice(0,30)); else h=h.split(a).join(b); };
    rep("points(35);cool(k,10);sayLine('Hans','Vesper!", "points(35,'Brotzeit-Picknick');cool(k,10);sayLine('Hans','Vesper!");
    rep("if(kind==='via'){s.via=true;points(55);", "if(kind==='via'){s.via=true;points(55,'Etappenziel erreicht');");
    rep("s.coin+=8;points(70);", "s.coin+=8;points(70,'Fest erreicht');");
    rep("s.awards*25;points(bonus);", "s.awards*25;points(bonus,'Zielbonus (Stimmung, Picknicks, Bonusspiele)');");
    rep("points(Math.max(28,85-local.errors*10))", "points(Math.max(28,85-local.errors*10),'Ortsaufgabe')");
    rep("points(k==='wc'?20:65)", "points(k==='wc'?20:65,({bench:'Bierbänke gesichert',fries:'Pommes-Schlange',wc:'Klo-Aufgabe',rhythm:'DJ-Pult-Bonus',memory:'Brotzeit-Memory'})[k]||'Minispiel')");
    rep("else if(k==='bench'||k==='fries'){points(15);}", "else if(k==='bench'||k==='fries'){points(15,'Trostpunkte');}");
    rep("Zum Pfeil laufen oder Q für die Gruppenaktionen.", "Lauf zum Pfeil oder tipp unten auf die Schnellbuttons.");
    rep('if(drinking){const y2=', 'window.maiWardrobe?.(c,x,y,i,h,sway,face,y+hop,window.maiBand);if(drinking){const y2=');
    rep('for(let i=0;i<3;i++)person(c,x-13+i*13,y-5+(i%2)*2,i+3,t,true);','window.maiBand=f;try{for(let i=0;i<3;i++)person(c,x-13+i*13,y-5+(i%2)*2,i+3,t,true);}finally{window.maiBand=null;}');
    return h.replace(RENAME,'DJ Inge').replaceAll('1.7.0','1.7.1').replace('</body>','<script>addEventListener("DOMContentLoaded",'+installLooks.toString()+',{once:true});</script></body>');
  }
  function patchJs(url,t) {
    if (url.endsWith('/fixes.js')) t=self.patchFixes(t);
    if (url.endsWith('/features.js')) {
      t=t.replace("points(12);","points(12, 'Bedürfnis erfüllt');")
        .replace("points(-Math.min(3, crit));","points(-Math.min(3, crit), 'Kritisches Bedürfnis');")
        .replace("let focus = null, pinned = null, prevU = {};","let focus = null, pinned = null, prevU = {}; window.__maiPin = k => { pinned = k; };")
        .replace("if (pinned && (!focus || focus.k !== pinned)) pinned = null;","if (pinned && NEEDS[pinned] && NEEDS[pinned].val() < NEEDS[pinned].on - 18) pinned = null; else if (pinned) focus = { k: pinned, u: NEEDS[pinned].val(), crit: true };");
    }
    return t.replace(RENAME,'DJ Inge');
  }
  self.patchHtml2=patchHtml2;self.patchJs=patchJs;
})();
