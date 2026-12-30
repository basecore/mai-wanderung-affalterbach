function update(dt){s.elapsed+=dt;s.ride=Math.max(0,s.ride-dt);s.boost=Math.max(0,s.boost-dt);let x=Number(held('right'))-Number(held('left')),y=Number(held('down'))-Number(held('up'));if(playerAct?.until>now&&playerAct.kind==='pee'){x=0;y=0;}else if(playerAct&&playerAct.until<now)playerAct=null;moving=!!(x||y);idle=moving?0:idle+dt;if(moving)danced=false;const mode=modes[s.mode],parked=!s.prologue&&!s.leg&&s.fest[s.stage].park;const len=Math.hypot(x,y)||1, speed=(road()?72:49)*(s.bladder>94?.85:1)*(.92+s.cohesion*.001);if(x)s.face=x<0?-1:1;if(moving){s.hx=x/len;s.hy=y/len;}
if(moving){s.x=clamp(s.x+x*speed*dt/len,22,978);s.y=clamp(s.y+y*speed*dt/len,25,707);}
const k=mode.drain*dt*(moving?1:.32);apply({hunger:k*(s.leg?.25:.12),bladder:k*(s.leg?.24:.11),water:-k*.11,heat:-dt*.16,adult:k*((s.hunger>60?-0.43:-0.07)+(s.heat>55?-.23:0)+(s.water<25?-.23:0)),kids:k*(s.ride>0?.30:s.hunger>58?-.55:-.18),dj:k*(s.signal?-.10:-.72),cohesion:k*((s.kids<45?-.29:.05)+(s.heat>47?-.31:.03)+(s.signal?0:-.42)+(s.bladder>90?-.46:0))});
const dx=s.hx??1,dy=s.hy??0;
for(let i=0;i<people.length;i++){const a=people[i];if(i===3){a.x=s.x;a.y=s.y;continue;}a.need=Math.min(100,a.need+dt*(i>=10?.22:.32));
if(a.act&&now>=a.act.until){if(a.act.dest){a.need=a.act.arrived?7:Math.max(14,a.need-12);if(a.act.arrived)a.wait=now+2;}a.act=null;}
if(a.act?.dest){if(d(a,a.act.dest)>4)toward(a,a.act.dest,2,68,dt);else if(!a.act.arrived){a.act.arrived=true;a.act.until=now+(a.act.kind==='wc'?3.2:2.55);if(a.act.kind==='wc'&&!say)sayLine(names[i],'Ha, des ging schneller als bei de Pommes.');}continue;}
if(i>=10&&i<=11&&s.ride>0&&!parked){a.x=wheels[1].x+(i-10)*6-3;a.y=wheels[1].y-4;continue}
const wobble=i<10?s.heat/100:0,bx=((i%3)-1)*8,by=6+Math.floor(i/5)*2;
let base;
if(parked){const p=i===0||i===2?{x:s.x+dx*(i===0?20:-19),y:s.y+8}:{x:s.x+bx+(i%5-2)*9,y:s.y+by};base=p;}
else if(i===0)base={x:s.x+dx*30+dy*10,y:s.y+dy*30-dx*10};
else if(i===2)base={x:s.x-dx*(moving?40:23)-dy*6,y:s.y-dy*(moving?40:23)+dx*6};
else {const prev=people[i===3?1:i-1];const behind=i<5?9:12+(i-5)*2;base=i<5?{x:s.x-dx*behind+dy*bx,y:s.y-dy*behind+dx*bx+by}:{x:prev.x-dx*4+dy*bx*.4,y:prev.y-dy*4+dx*bx*.4+1};}
const walk=(i===0?80:i===2?47+s.dj*.30:62+s.cohesion*.20)+(s.boost>0?32:0)+(moving?0:19)+(a.wait>now?38:0)-(i>=10&&!s.ride?(100-s.kids)*.13:0)-wobble*12;
if(!(a.act&&idle>0))toward(a,base,parked?7+i%4*3:i===0||i===2?3:6+i%3*3,walk,dt);}
if(parked){const p=spots(s.stage)[0];wheels[0]=P(p.x-16,p.y+9);wheels[1]=P(p.x+17,p.y+9);}else{const h=people[0];toward(wheels[0],{x:h.x-dx*14-dy*2,y:h.y-dy*14+dx*2},2,105,dt);toward(wheels[1],people[4],12,84,dt);}
const dist=d(people[2],wheels[0]);if(parked||s.boost>0||dist<mode.range*.80){if(!s.signal){s.signal=true;sayLine('Inge','Wieder verbunden. Die Box hat sich entschuldigt. Vermutlich.');tone(750);}}else if(dist>mode.range&&s.signal){s.signal=false;sayLine('Fremdes Handy','Bluetooth übernommen! Jetzt: Blockflöten-Techno, Extended Mix.');burst(wheels[0].x,wheels[0].y-12,'#fc7c8b');tone(140,.25);}
if(!parked&&moving&&d(people.at(-1),s)>105)apply({cohesion:-k*.75});
if(s.leg&&!s.via&&d(s,midway(s.stage))<23)action();
updateAutonomy(parked);near=getNear();
if(say&&now>=say.until)say=null;
if(now>clock){clock=now+10+Math.random()*6;if(!say&&s.elapsed>16){if(s.bladder>77)sayLine('Hans','Nächstes Klo oder der passende Busch wär jetzt a Konzept.');else if(s.cohesion<43)sayLine('Miri','Halt. Mir laufen in drei verschiedenen Tarifen. Q: Zusammenrufen!');else if(!s.leg&&d(s,places[s.stage])<55)sayLine('Festgast',['No a Rote? I frag für mei Weckle.','Des isch koi Stau, des isch Schlange mit Tradition.','Die Band isch laut. Der Nachbar isch lauter.'][s.stage%3]);else talk();}}
if(now-lastSave>8){save();lastSave=now;}if(now-lastHUD>.15){paintHUD();lastHUD=now;}}
function paintHUD(){if(!s){$('location').textContent='Affalterbach · 1. Mai';$('objective').textContent='Eine Runde, vier Feste, fünfzehn Leute.';$('route').textContent='PENNY → Dorf → Bauernhof → Reiterhof → AVL → PENNY';$('meters').textContent='';$('interact').disabled=true;$('say').hidden=true;return}
const f=s.fest[s.stage],t=target(), done=legs.slice(0,s.stage).reduce((a,l)=>a+l.km,0)+(s.leg&&s.via?legs[s.stage].km/2:0);
$('location').textContent=(s.prologue?'PENNY-Parkplatz':s.leg?'Feldweg → '+(s.stage===3?'PENNY-Parkplatz':places[s.stage+1].name):places[s.stage].name+' · '+places[s.stage].genre)+' · '+(s.signal?'BT OK':'BT FREMD');
$('objective').textContent=s.prologue||s.leg?'→ '+t.text:!f.park?'→ Wagen am Parkplatz abstellen':!f.task?'→ '+localTasks[s.stage].name:!f.bench?'→ Zwei Bierbänke sichern':!f.fries?'→ In die Pommes-Schlange':'→ Wagen abholen und weiter';
$('route').textContent=`${s.finished?'7,0':done.toFixed(1).replace('.',',')} / 7,0 km · Fest ${s.stage+1}/4 · ${s.score} P`;
const meters=[['Gruppe',s.cohesion,'#91d987'],['Kinder',s.kids,'#f1bf83'],['Laune',s.adult,'#ef97ad'],['Inge',s.dj,'#99c5ec'],['Hunger',s.hunger,'#eea466'],['Klo',s.bladder,'#cbb1f0'],['Pegel',s.heat,'#f3d37e'],['Wasser',s.water,'#81cee2']];$('meters').innerHTML=meters.map(([n,v,c])=>`<div class="meter"><span>${n}</span><div class="track" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}"><i style="width:${v}%;--bar:${c}"></i></div><span>${Math.round(v)}</span></div>`).join('');
$('interact').textContent=near?near.text+' (E)':'Aktion (E)';$('interact').disabled=s.finished;$('say').hidden=!say||now>say.until;}
