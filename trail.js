(() => {
  const keepDJ=t=>t.replaceAll('DJ Inge','DJ\\x20Inge');
  function walkUpdate(){
    const dj='DJ '+'Inge';names[2]=dj;
    const active=()=>s&&!s.finished&&!s.prologue&&s.leg;
    const slow=()=>active()&&s.trailSlow;
    const used=()=>Math.min(2,s?.djCalls??(s?.trailRecalled?1:0));
    window.maiPace=()=>slow()?.75:1;
    window.maiRadio=()=>!!(active()&&(slow()||used()>=2));
    const strip=document.createElement('div'), info=document.createElement('span');
    strip.style.cssText='display:flex;flex-wrap:wrap;gap:4px;pointer-events:auto;font-size:11px';
    const tempo=document.createElement('button'), call=document.createElement('button');
    tempo.type=call.type='button';strip.append(tempo,call,info);document.querySelector('.side').append(strip);
    call.textContent=dj+' zurückrufen';
    const task=()=>active()&&(s.trailMissing||s.trailLoot);
    function paint(){
      strip.style.display=active()&&!panel?'flex':'none';if(!active()||panel)return;
      tempo.textContent=slow()?'Tempo: gemütlich':'Tempo: flott';
      call.hidden=!!slow()||used()>=2||(used()>0&&s.signal);
      const p=task();
      if(p){const a=Math.atan2(p.y-s.y,p.x-s.x),dir=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(a/(Math.PI/4))+8)%8];info.textContent=(d(s,p)<27?'Jetzt: ':dir+' Zurück: ')+p.text;}
      else if(wish&&!wish.done)info.textContent='Wunsch: '+wish.title+' ('+wish.who+')';
      else info.textContent=slow()?'Kein Rückruf nötig':used()+' von 2 Rückrufen';
    }
    tempo.onclick=()=>{if(!active()||panel)return;s.trailSlow=!s.trailSlow;paint();save();};
    call.onclick=()=>{if(!active()||panel)return;unlock();groupAction('gather');};
    const oldGroup=groupAction;groupAction=function(k){if(k!=='gather')return oldGroup(k);if(!active()||slow()||used()>=2)return; s.djCalls=used()+1;s.trailRecalled=true;oldGroup(k);save();paint();};
    const oldNear=getNear;getNear=function(){const p=task();return p&&d(s,p)<40?p:oldNear();};
    window.maiHold=n=>{const p=active()&&s.trailMissing;if(!p||n.name!==p.who)return false;n.x=p.x;n.y=p.y;n.walking=false;return true;};
    const oldAction=action;action=function(){
      if(!s||panel||s.finished)return oldAction();const was=active(),n=getNear();
      if(was&&n?.kind==='straggler'){
        const p=s.trailMissing;s.trailMissing=null;points(20,p.who+' vom Fest abgeholt');apply({cohesion:4});sayLine(p.who,'Wie, ihr laufet scho? I komm ja!');save();paint();return;
      }
      if(was&&n?.kind==='trail-loot'){s.trailLoot=null;points(15,'Klamotten vom Weg aufgehoben');sayLine('Hans','Wieder im Wagen. Jetzt aber richtig verstauen!');save();paint();return;}
      if(was&&(n?.kind==='park'||n?.kind==='finish')){
        if(s.trailMissing){sayLine('Hans',s.trailMissing.who+' steht noch am Fest. Geh zurück und hol die Person ab!');return;}
        if(!slow()&&used()===0){sayLine('Hans','Einmal '+dj+' zurückrufen oder gemütlich weiterlaufen.');return;}
      }
      const leave=was&&(n?.kind==='park'||n?.kind==='finish'), loot=leave&&s.trailLoot;
      if(loot)s.trailLoot=null;
      oldAction();
      if(loot){if(active())s.trailLoot=loot;else if(!s.finished)save();}
      if(!was&&active()&&(s.stage===0||s.stage===2)){
        const who=s.stage===0?'Allen':(Math.random()<.5?'Lina':'Basti'), p=spots(s.stage)[0];
        s.trailMissing={x:p.x+32,y:p.y+6,who,kind:'straggler',text:who+' abholen',until:(s.elapsed||0)+110};
        sayLine('Hans',who+' hat sich verratscht. Hol mer die Person noch ab!');save();paint();
      }
    };
    const songPool=[
      ['Backstreet Boys','Everybody'],['Blümchen','Herz an Herz'],['Blümchen','Boomerang'],
      ['Abbrunzati Boys','La Dolce Vita'],['Abbrunzati Boys','Mamma Maria'],
      ['Worakls','Porto'],['Worakls','Salzburg'],['Backstreet Boys','I Want It That Way']
    ];
    let wishAt=now+14,wish=null,wishLine=null;
    const clothes=[['🧢','Cappie'],['👕','T-Shirt'],['🧥','Jacke'],['🧣','Schal']];
    let run=null,nap=null,walked=0,idleT=0;
    function findNap(x,y,hx,hy){
      const routes=[...paths,access];
      const grass=p=>{
        if(p.x<28||p.y<28||p.x>land.width-28||p.y>land.height-28)return false;
        if(routes.some(r=>r.slice(1).some((b,i)=>pathDistance(p,r[i],b)<29)))return false;
        if(d(p,penny)<75||places.some(f=>d(p,f)<128)||props.some(o=>d(p,o)<25))return false;
        const px=bg.getImageData(Math.round(p.x)-4,Math.round(p.y)-4,9,9).data;
        let count=0;
        for(let i=0;i<px.length;i+=4){const r=px[i],g=px[i+1],b=px[i+2];if(r>=104&&r<=125&&g>=132&&g<=156&&b>=77&&b<=98)count++;}
        return count>=48;
      };
      for(const gap of [46,62,80,100])for(const side of [1,-1])for(const ahead of [0,22,-22]){
        const mat={x:x-hy*gap*side+hx*ahead,y:y+hx*gap*side+hy*ahead};
        if(!grass(mat))continue;
        const left={x:mat.x-33,y:mat.y},right={x:mat.x+33,y:mat.y};
        if(grass(left)&&grass(right))return {...mat,carts:[left,right]};
        for(const sign of [1,-1]){
          const near={x:mat.x+33*sign,y:mat.y},far={x:mat.x+62*sign,y:mat.y};
          if(grass(near)&&grass(far))return {...mat,carts:[near,far]};
        }
      }
      return null;
    }
    const oldUpdate=update;update=function(dt){
      oldUpdate(dt);if(s!==run){run=s;nap=null;walked=0;idleT=0;}
      if(!active()||panel){nap=null;return;}
      if(moving){walked+=dt;s.trailWalk=(s.trailWalk||0)+dt;
        if(!task()&&s.trailWalk>=(s.trailNextDrop??9)&&wheels[1]&&d(s,wheels[1])<110){
          const [emoji,text]=clothes[Math.floor(Math.random()*clothes.length)],w=wheels[1];
          s.trailLoot={x:clamp(w.x,25,land.width-25),y:clamp(w.y+9,28,land.height-28),kind:'trail-loot',text:emoji+' '+text+' aufsammeln'};
          s.trailNextDrop=s.trailWalk+24+Math.random()*12;sayLine('Hans','Ups, '+text+' vom Bollerwagen gefallen!');save();
        }
      }
      if(s.trailMissing){const m=s.trailMissing;
        if(d(s,m)<22){s.trailMissing=null;points(20,m.who+' vom Fest abgeholt');apply({cohesion:4});sayLine(m.who,'Wie, ihr laufet scho? I komm ja!');save();}
        else if((s.elapsed||0)>m.until){s.trailMissing=null;points(-10,m.who+' ist allein nachgelaufen');apply({cohesion:-5});sayLine(m.who,'Ihr hent mi vergesse! I bin halt selber hinterher.');save();}
      }
      if(s.trailLoot&&d(s,s.trailLoot)<18){s.trailLoot=null;points(15,'Klamotten vom Weg aufgehoben');sayLine('Hans','Wieder im Wagen. Jetzt aber richtig verstauen!');save();}
      const h=people[0];if(!h)return;
      const hx=s.hx??1,hy=s.hy??0;
      if(now>=wishAt&&!wish&&people.length>2){
        const [band,title]=songPool[Math.floor(Math.random()*songPool.length)];
        const who=names[2+1+Math.floor(Math.random()*(Math.min(9,people.length-2)))];
        wish={band,title,who,until:now+11};
        wishLine=who+' wünscht sich „'+title+'“ von '+band+'!';
        sayLine('Hans','DJ '+ 'Inge, '+who+' will „'+title+'“ von '+band+'!');
        if(!slow()&&used()===0)apply({cohesion:-1});
        wishAt=now+26+Math.random()*20;
      }
      if(wish&&now>=wish.until){wish=null;}
      if(wish&&!wish.done&&(window.maiRadio?.()||slow())){wish.done=true;points(7,'Musikwunsch erfüllt: '+wish.title);apply({dj:6,cohesion:3});}
      if(nap&&now>=nap.until)nap=null;
      if(nap){if(moving){nap=null;idleT=0;}else{h.x=nap.x;h.y=nap.y;nap.carts.forEach((p,i)=>{if(wheels[i])Object.assign(wheels[i],p);});}}
      else if(!moving){idleT=(idleT||0)+dt;
        if(idleT>6&&!nap){idleT=0;const spot=findNap(s.x,s.y,hx,hy);if(spot){nap={...spot,until:now+6};h.x=nap.x;h.y=nap.y;nap.carts.forEach((p,i)=>{if(wheels[i])Object.assign(wheels[i],p);});sayLine('Hans','Mir wartn a bissle. I leg mi auf d’ Decke.');}}
      }else{idleT=0;
        const goal={x:clamp(s.x+hx*58,25,land.width-25),y:clamp(s.y+hy*58,28,land.height-28)};
        toward(h,goal,0,176,dt);
      }
    };
    let lastPee=0;
    function peeNow(){
      if(s.bladder<25){sayLine('Hans','Alles gut. Des isch a Busch, net a Verpflichtung.');return;}
      s.bladder=7;playerAct={kind:'pee',until:now+2.55,x:s.x,y:s.y-6};
      sayLine('Hans','I bin kurz hinder’m Busch. Des isch kei Programmpunkt.');apply({cohesion:4});tone(240,.12,'triangle');save();
    }
    for(const ev of ['pointerdown','touchstart','mousedown','click'])document.addEventListener(ev,e=>{
      const b=e.target.closest&&e.target.closest('button,[role=button]');
      if(!b||!/Pinkelpause/.test(b.textContent)||!s||!s.leg||panel||s.finished)return;
      e.stopImmediatePropagation();e.preventDefault();
      const ms=Date.now();if(ms-lastPee<600)return;lastPee=ms;peeNow();
    },true);
    setInterval(paint,250);
    const oldPerson=person;person=function(c,x,y,i,t,walk,player,act,dance,face){
      if(i===0&&nap&&now<nap.until&&active()&&x===nap.x&&y===nap.y){
        rect(c,x-11,y-7,24,14,'#754a53');rect(c,x-10,y-6,22,12,'#ca7880');
        for(let j=-8;j<11;j+=4)rect(c,x+j,y-6,1,12,'#e7b08c');
        rect(c,x-8,y-3,6,6,'#edb68d');rect(c,x-8,y-3,2,6,'#705a42');rect(c,x-2,y-2,9,5,'#80533a');rect(c,x+6,y-2,4,2,'#303341');rect(c,x+6,y+1,4,2,'#303341');
        tag(c,x,y-21,'Zzz','#fff3cf');return;
      }return oldPerson(c,x,y,i,t,walk,player,act,dance,face);
    };
    const draw=render;render=function(dt){draw(dt);const p=task();if(!p||panel)return;
      const x=p.x-camera.x,y=p.y-camera.y;g.save();if(p.kind==='trail-loot'){rect(g,x-6,y-5,12,10,'#ffe095');rect(g,x-3,y-3,6,6,'#ad5176');}else{rect(g,x-3,y-12,6,6,'#edb68d');rect(g,x-4,y-6,8,9,'#e08a4a');rect(g,x-3,y+3,3,5,'#3b4262');rect(g,x+1,y+3,3,5,'#3b4262');}tag(g,x,y-26,p.text);g.restore();
    };
  }
  self.patchTrail=h=>{
    const edits=[
      ['function target(){','const hasFries = i => i === 0 || i === 2; function target(){'],
      ['(f.fries?0:2)','(f.fries||!hasFries(s.stage)?0:2)'],
      ['f.task&&f.bench&&f.fries','f.task&&f.bench&&(f.fries||!hasFries(s.stage))'],
      ["return spots(s.stage).filter(t=>d(s,t)<30)","return spots(s.stage).filter(t=>(t.kind!=='fries'||hasFries(s.stage))&&d(s,t)<30)"],
      ["!f.fries?'→ In die Pommes-Schlange'","!f.fries&&hasFries(s.stage)?'→ In die Pommes-Schlange'"],
      ['4 Pommes-Bons','${s.fest.filter((v,i)=>hasFries(i)&&v.fries).length} Pommes-Bons'],
      ['47+s.dj*.30','44+s.dj*.18'],['moving?40:23','moving?46:23'],
      ['speed=(road()?72:49)*','speed=(road()?72:49)*(window.maiPace?window.maiPace():1)*'],
      ['if(parked||s.boost>0||dist','if(parked||window.maiRadio?.()||s.boost>0||dist'],
      ["if(peeing){","if(peeing){const dir=face===-1?-1:1;for(let j=0;j<7;j++){const drop=options.motion?0:Math.floor(t*22+j)%2;rect(c,x+dir*(5+j*2),y-6+Math.floor(j*j/7)+drop,2,1,j<4?'#ffe75a':'#e9b738');}"],
      ['s.via=true;points(55,','s.via=true;if(s.stage===1&&!s.trailBreak)window.maiTrailBreak?.();points(55,'],
      ['Hofladen: Kisten','Bestellung merken'],
      ['<h1>Mai-Marsch</h1>', "<h1>Mai-Marsch</h1>${home?'<p class=\"fine\">Alle Figuren dieses Spiels sind frei erfunden. Etwaige Ähnlichkeiten mit Personen oder mit tatsächlichen Ereignissen sind rein zufällig. 😉</p>':''}"]
    ];
    for(const [a,b] of edits)h=h.replace(a,b);
    h=h.replace(/\['Gruppe',/,"['Zusammenhalt',").replace(/\['Kinder',/,"['Kinderlaune',");
    return h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,keepDJ).replace(/1\.7\.[01]/g,'1.10.2').replace('</body>','<script>addEventListener("DOMContentLoaded",'+walkUpdate.toString()+',{once:true});</script><script src="festival-skip.js"></script></body>');
  };
  self.patchTrailJs=(url,t)=>{
    if(url.endsWith('/minis.js'))t=t.replaceAll('im grünen Bereich','im gelben Bereich').replaceAll('Im grünen Bereich','Im gelben Bereich').replace('.bal i{position:absolute;top:0;bottom:0;background:#4f9a58}', '.bal i{position:absolute;top:0;bottom:0;background:#f4cf4f}');
    if(url.endsWith('/fixes.js'))t=t.replace('function stepNpc(n, dt) {','function stepNpc(n, dt) { if(window.maiHold?.(n))return;');
    if(/(?:features|scoring)\.js$/.test(url))t=t.replace('if (s.prologue || s.boost > 0','if (window.maiRadio?.() || s.prologue || s.boost > 0');
    return keepDJ(t);
  };
})();
