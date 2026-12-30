const taskDecks=[
 {title:'Die Girlande am Maibaum',who:'Festwart',intro:'Steck die Wimpel nach Vorlage an die Schnur. Heut wird der Maibaum nicht nach Bauchgefühl dekoriert.',seq:[0,1,2,1],picks:[['rot','Rot'],['gold','Gold'],['blue','Blau']],ok:'Sauber. Die Girlande hängt. Wer hat die Wasserwaage fürs Foto?'},
 {title:'Hofladen: Kisten verladen',who:'Hofladen',intro:'Auf dem Hof sind drei offene Bestellungen. Tippe auf die Ware, die jeweils auf dem Lieferschein steht.',seq:[2,0,1,2],picks:[['milk','Milch'],['egg','Eier'],['apple','Äpfel']],prompts:['Für den Apfelkuchen: Obst','Für den Kaffee: Milch','Für den Pfannkuchen: Eier','Fürs Vesper: Äpfel'],ok:'Alle Kisten richtig. So schnell war die Hof-App noch nie.'},
 {title:'Pferdekoppel: Tor sichern',who:'Reitwartin',intro:'Das Pferd will Ruhe, keine Boombox. Führe die drei Schritte in der richtigen Reihenfolge aus.',seq:[2,0,1],picks:[['close','Tor schließen'],['bolt','Riegel schieben'],['clear','Abstand nehmen']],sequence:['1 · Abstand schaffen','2 · Tor schließen','3 · Riegel schieben'],ok:'Die Koppel isch zu. Das Pferd ist jetzt offiziell entspannter als ihr.'},
 {title:'AVL: Mülltrennung für Fortgeschrittene',who:'AVL-Team',intro:'Der Festbetrieb hat ein paar Restposten. In welche Tonne gehört das jeweils?',seq:[1,0,2,1],picks:[['paper','Altpapier'],['bio','Bio'],['rest','Restmüll']],prompts:['Bananenschale','Saubere leere Papiertüte','Benutztes Taschentuch','Apfelbutzen'],ok:'Alles getrennt. Nur eure WhatsApp-Gruppe bleibt gemischt.'}
];
let local=null;
const taskIcon=k=>`<span aria-hidden="true" class="taskIcon ${k}"></span>`;
function beginLocal(){local={pos:0,errors:0};paintLocal();}
function paintLocal(text=''){const d=taskDecks[s.stage], step=local.pos, seq=d.seq;
 const cards=s.stage===0?`<div class="taskCards">${seq.map((j,i)=>`<span class="${i===step?'current':i<step?'done':''}">${taskIcon(d.picks[j][0])}<small>${d.picks[j][1]}</small></span>`).join('')}</div>`:s.stage===2?`<div class="gateArt ${step>1?'closed':''} ${step>2?'latched':''}" aria-hidden="true"><i></i><b></b><em></em></div><div class="taskCards">${d.sequence.map((word,i)=>`<span class="${i===step?'current':i<step?'done':''}">${word}</span>`).join('')}</div>`:`<div class="taskTicket"><small>${s.stage===1?'LIEFERSCHEIN':'FUNDSTÜCK'}</small><br>${d.prompts[step]}</div>`;
 show('local',`<small>${places[s.stage].name} · Ortsaufgabe</small><h2>${d.title}</h2><p>${d.intro}</p>${cards}<div class="row taskAnswers">${d.picks.map(([id,label],i)=>button('loc-'+i,taskIcon(id)+' '+label)).join('')}</div><p class="fine hint" aria-live="polite">${step}/${seq.length} erledigt${text?' · '+text:''}</p>${button('abort','Zurück zur Karte')}`);
}
function localPick(i){if(panel!=='local'||!local)return;const d=taskDecks[s.stage];if(Number(i)!==d.seq[local.pos]){local.errors++;tone(135,.12);paintLocal(local.errors>1?'Schau auf den aktuell markierten Auftrag. Kein Zeitlimit.':'Ned ganz. Versuch’s noch mal.');return}local.pos++;tone(480+local.pos*70,.17,'triangle');if(local.pos<d.seq.length){paintLocal('Passt!');return}s.fest[s.stage].task=true;points(Math.max(28,85-local.errors*10));apply({adult:6,kids:8,dj:5});closePanel();sayLine(d.who,d.ok);success();save();}
function animateParty(kind,duration){playerAct={kind,until:now+duration};for(let i=0;i<people.length;i++){if((kind==='beer'||kind==='limes')&&i>=10)continue;const a=people[i];if(a.act?.dest)continue;a.act={kind,until:now+duration-(i%3)*.13};}}
function nearestBush(a){return [...bushes].sort((b,c)=>d(a,b)-d(a,c))[0];}
const compliments=[['Nadine','Inge, der Übergang war sauber. Geile Musik!'],['Tobi','Des isch a Bass! Inge, genau so!'],['Kira','Starker Drop, Inge. Sogar Hans tanzt im Takt.'],['Miri','Yeah, geiles Lied. Lass des noch laufa!'],['Hans','Inge, dein Beat zieht den Wagen fast von selber!']];
let complimentI=0, ingeAsked=0;
function updateAutonomy(parked){if(s.prologue||s.finished)return;if(idle>.65&&!danced&&options.music&&!playerAct){danced=true;if(!say&&s.elapsed>2){const [n,t]=compliments[complimentI++%compliments.length];if(s.signal){sayLine(n,t);apply({dj:2});}}}
if(now>=ingeAsked&&s.dj<62&&!say){ingeAsked=now+18;sayLine('Inge',s.dj<35?'Hallooo vorne? Ein „geiles Lied“ kostet nix. Q reicht!':'Und, Hans? Kommt mein Set an oder hört ihr bloß die Räder?');}
if(now<nextAutonomy)return;nextAutonomy=now+4+Math.random()*3;
if(idle>3&&s.signal&&options.music&&!say&&!playerAct&&Math.random()<.58){const [n,t]=compliments[complimentI++%compliments.length];sayLine(n,t);apply({dj:2,adult:1});return}
if(people.some(a=>a.act?.dest))return;
const candidates=people.map((a,i)=>({a,i})).filter(({a,i})=>i!==0&&i!==2&&i!==3&&a.need>29&&(!a.act||a.act.until<now));
if(candidates.length&&(parked||s.leg)&&Math.random()<.86){const {a,i}=candidates.sort((b,c)=>c.a.need-b.a.need)[0];let loc=parked?spots(s.stage)[4]:nearestBush(a);if(!parked&&(i>=10||d(a,loc)>120))loc=null;
if(loc&&d(a,loc)<152){a.act={kind:parked?'wc':'pee',dest:{x:loc.x+(parked?4:0),y:loc.y-(parked?1:6)},until:now+13,arrived:false};if(!say)sayLine(names[i],parked?'I geh kurz zum Klo. Haltet mer a Platz frei.':'I bin glei wieder do. Nur kurz hinter’n Busch.');return;}}
const hans=people[0];if(idle>1.3&&!hans.act&&s.hunger>38&&s.rations&&ready('hans-vesper')){hans.act={kind:'vesper',until:now+2.7};s.rations--;apply({hunger:-10,adult:4});cool('hans-vesper',44);if(!say)sayLine('Hans','Ein Stück Vesper muss sein. Bin vorne schon wieder auf Kurs.');return;}
if(idle>1.2&&!hans.act&&s.heat<58&&s.water>28&&ready('hans-bier')&&s.elapsed>25){hans.act={kind:'beer',until:now+2.25};apply({heat:2,bladder:3,adult:3});cool('hans-bier',39);hans.need+=8;if(!say)sayLine('Hans','I nehm a Schlückle. Und dann gang i wieder vorneweg.');}
}


