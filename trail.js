(() => {
  const keepDJ = t => t.replaceAll('DJ Inge','DJ\x20Inge'.replace(' ', '\\x20'));
  function walkUpdate(){
    const dj='DJ '+ 'Inge'; names[2]=dj;
    const strip=document.createElement('div');
    strip.style.cssText='display:flex;flex-wrap:wrap;gap:4px;pointer-events:auto;font-size:11px';
    const tempo=document.createElement('button'), call=document.createElement('button'), info=document.createElement('span');
    tempo.type=call.type='button'; strip.append(tempo,call,info); document.querySelector('.side').append(strip);
    const active=()=>s&&!s.finished&&!s.prologue&&s.leg;
    const slow=()=>active()&&s.trailSlow;
    window.maiPace=()=>slow() ? .75 : 1;
    function paint(){
      strip.hidden=!active()||!!panel; strip.style.display=strip.hidden?'none':'flex';
      if(strip.hidden)return;
      tempo.textContent=slow()?'Tempo: gemütlich':'Tempo: flott';
      call.textContent=dj+' zurückrufen';
      call.hidden=!!s.trailRecalled&&!!s.signal;
      const p=s.trailLoot;
      if(p){const a=Math.atan2(p.y-s.y,p.x-s.x),dir=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(a/(Math.PI/4))+8)%8];info.textContent=d(s,p)<27?'Jetzt aufsammeln: '+p.text:dir+' Zurück zu: '+p.text;}
      else info.textContent=s.trailRecalled?'':'Einmal zurückrufen, bevor es weitergeht.';
    }
    tempo.addEventListener('click',()=>{if(!active()||panel)return;s.trailSlow=!s.trailSlow;paint();save();});
    call.addEventListener('click',()=>{if(!active()||panel)return;unlock();groupAction('gather');paint();});
    const oldGroup=groupAction;groupAction=function(k){if(k==='gather'&&active())s.trailRecalled=true;const r=oldGroup(k);if(k==='gather'&&active())save();return r;};
    const nearBase=getNear;getNear=function(){const p=active()&&s.trailLoot;if(p&&d(s,p)<27)return p;return nearBase();};
    const originalAction=action;action=function(){
      if(active()&&!panel){const n=getNear();
        if(n?.kind==='trail-loot'){unlock();s.trailLoot=null;points(15,'Klamotten vom Weg aufgehoben');sayLine('Hans','Wieder im Wagen. Jetzt aber richtig verstauen!');save();paint();return;}
        if(n&&(n.kind==='park'||n.kind==='finish')){
          if(s.trailLoot){sayLine('Hans','Halt, da liegt noch was auf dem Weg!');return;}
          if(!s.trailRecalled){sayLine('Hans','Ruf '+dj+' einmal zurück, bevor wir weitergehen.');return;}
        }
      }return originalAction();
    };
    const clothes=[['🧢','Cappie'],['👕','T-Shirt'],['🧥','Jacke'],['🧣','Schal']];
    let run=null,dash=0,nap=null,nextNap=20,walked=0,lastPaint=0;
    const oldUpdate=update;update=function(dt){
      oldUpdate(dt);
      if(s!==run){run=s;dash=0;nap=null;nextNap=20;walked=0;}
      if(!active()||panel){dash=0;nap=null;return;}
      if(moving){
        walked+=dt;s.trailWalk=(s.trailWalk||0)+dt;
        if(!s.trailLoot&&s.trailWalk>=(s.trailNextDrop??9)&&wheels[1]&&d(s,wheels[1])<110){
          const [emoji,text]=clothes[Math.floor(Math.random()*clothes.length)], w=wheels[1];
          s.trailLoot={x:clamp(w.x,25,land.width-25),y:clamp(w.y+9,28,land.height-28),kind:'trail-loot',text:emoji+' '+text+' aufsammeln'};
          s.trailNextDrop=s.trailWalk+24+Math.random()*12;sayLine('Hans','Ups, '+text+' vom Bollerwagen gefallen!');save();
        }
      }
      const h=people[0];
      if(h){
        if(nap&&now>=nap.until)nap=null;
        if(nap){h.x=nap.x;h.y=nap.y;}
        else if(dash>0){
          dash=Math.max(0,dash-dt);const hx=s.hx??1,hy=s.hy??0;
          toward(h,{x:clamp(s.x+hx*72,25,land.width-25),y:clamp(s.y+hy*72,28,land.height-28)},0,155,dt);
          if(!dash){nap={x:clamp(h.x-hy*34,25,land.width-25),y:clamp(h.y+hx*34,28,land.height-28),until:now+7};h.x=nap.x;h.y=nap.y;nextNap=walked+34+Math.random()*10;sayLine('Hans','I bin kurz auf der Decke. Nur die Auge ausruha.');}
        }else if(moving&&walked>=nextNap)dash=3;
      }
      if(now-lastPaint>.15){lastPaint=now;paint();}
    };
    setInterval(paint,250);
    const originalPerson=person;person=function(c,x,y,i,t,walk,player,act,dance,face){
      if(i===0&&nap&&now<nap.until&&active()&&x===nap.x&&y===nap.y){
        rect(c,x-11,y-7,24,14,'#754a53');rect(c,x-10,y-6,22,12,'#ca7880');
        for(let j=-8;j<11;j+=4)rect(c,x+j,y-6,1,12,'#e7b08c');
        rect(c,x-8,y-3,6,6,'#edb68d');rect(c,x-8,y-3,2,6,'#705a42');rect(c,x-2,y-2,9,5,'#80533a');rect(c,x+6,y-2,4,2,'#303341');rect(c,x+6,y+1,4,2,'#303341');
        tag(c,x,y-21,'Zzz','#fff3cf');return;
      }return originalPerson(c,x,y,i,t,walk,player,act,dance,face);
    };
    const draw=render;render=function(dt){draw(dt);const p=active()&&s.trailLoot;if(!p||panel)return;
      const x=p.x-camera.x,y=p.y-camera.y;g.save();rect(g,x-6,y-5,12,10,'#ffe095');rect(g,x-3,y-3,6,6,'#ad5176');tag(g,x,y-20,p.text);g.restore();
    };
  }
  self.patchTrail = h => {
    const edits = [
      ['function target(){','const hasFries = i => i === 0 || i === 2; function target(){'],
      ['(f.fries?0:2)','(f.fries||!hasFries(s.stage)?0:2)'],
      ['f.task&&f.bench&&f.fries','f.task&&f.bench&&(f.fries||!hasFries(s.stage))'],
      ["return spots(s.stage).filter(t=>d(s,t)<30)","return spots(s.stage).filter(t=>(t.kind!=='fries'||hasFries(s.stage))&&d(s,t)<30)"],
      ["!f.fries?'→ In die Pommes-Schlange'","!f.fries&&hasFries(s.stage)?'→ In die Pommes-Schlange'"],
      ['4 Pommes-Bons','${s.fest.filter((v,i)=>hasFries(i)&&v.fries).length} Pommes-Bons'],
      ['47+s.dj*.30','44+s.dj*.18'],['moving?40:23','moving?46:23'],
      ['speed=(road()?72:49)*','speed=(road()?72:49)*(window.maiPace?window.maiPace():1)*'],
      ["if(peeing){","if(peeing){const dir=face===-1?-1:1; for(let j=0;j<7;j++){const drop=options.motion?0:Math.floor(t*22+j)%2;rect(c,x+dir*(5+j*2),y-6+Math.floor(j*j/7)+drop,2,1,j<4?'#ffe75a':'#e9b738');}"],
      ["s.via=true;points(55,","s.via=true;if(s.stage===1&&!s.trailBreak)window.maiTrailBreak?.();points(55,"],
      ['Hofladen: Kisten','Bestellung merken']
    ];
    for (const [a,b] of edits) h=h.replace(a,b);
    return h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,keepDJ).replace(/1\.7\.[01]/g,'1.8.0').replace('</body>','<script>addEventListener("DOMContentLoaded",'+walkUpdate.toString()+',{once:true});</script></body>');
  };
  self.patchTrailJs = (url,t) => keepDJ(url.endsWith('/minis.js') ? t.replaceAll('im grünen Bereich','im gelben Bereich').replaceAll('Im grünen Bereich','Im gelben Bereich').replace('.bal i{position:absolute;top:0;bottom:0;background:#4f9a58}', '.bal i{position:absolute;top:0;bottom:0;background:#f4cf4f}') : t);
})();
