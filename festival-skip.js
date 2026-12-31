(() => {
  function boot(){
    if(window.__maiSkip||typeof beginMini!=='function'||typeof beginLocal!=='function')return;window.__maiSkip=true;
    const fries=i=>i===0||i===2;
    const labels={bench:'Bierbänke',fries:'Pommes-Schlange',wc:'Toiletten-Minispiel',order:'Getränkebestellung',local:'Ortsaufgabe',rhythm:'DJ-Pult',memory:'Brotzeit-Memory',fest:'Fest'};
    function consequence(key,withFries=false){
      const d={adult:key==='fest'?-18:-7},t=['Laune '+d.adult];
      if(key==='fries'||(key==='fest'&&withFries)){d.hunger=key==='fest'?20:16;t.push('Hunger +'+d.hunger);}
      if(key==='order'||key==='fest'){d.heat=8;d.water=-12;t.push('Pegel +8','Wasser −12');}
      if(key==='wc'||key==='fest'){d.bladder=key==='fest'?18:15;t.push('Klo +'+d.bladder);}
      return {deltas:d,summary:t.join(' · ')};
    }
    let pending=null;
    const css=document.createElement('style');
    css.textContent='#meters{grid-template-columns:repeat(2,minmax(0,1fr))!important;column-gap:10px}.meter{grid-template-columns:minmax(0,auto) minmax(28px,1fr) 26px!important}.meterLegend{font-size:10px;opacity:.8;margin:2px 0}[data-decline-mini]{margin-top:8px;background:#5b3b3b;border:2px solid #8f5a5a;color:#fff;padding:8px;width:100%;font-size:12px}';
    document.head.append(css);
    const side=document.querySelector('.side'),legend=document.createElement('div');
    legend.className='meterLegend';legend.textContent='Zusammenhalt: Gruppe bleibt beisammen · Kinderlaune: wie zufrieden die 5 Kinder sind';
    document.getElementById('meters')?.after(legend);
    function skip(key){
      const f=s.fest[s.stage],withFries=fries(s.stage)&&!f.fries;
      f.skipped=f.skipped||{};if(f.skipped[key]&&key!=='fest'){closePanel();return;}
      const {deltas,summary}=consequence(key,withFries);
      if(key==='bench'||key==='fest'){if(!f.bench)f.skipped.bench=true;f.bench=true;}
      if(key==='fries'||key==='fest'){if(!f.fries)f.skipped.fries=true;f.fries=true;}
      if(key==='local'||key==='order'||key==='fest'){if(!f.task)f.skipped.local=true;f.task=true;}
      if(key==='rhythm'||key==='memory'){f.skipped[key]=true;(s[key+'Done']=s[key+'Done']||[]).push(s.stage);}
      closePanel();pending=null;apply(deltas);
      if(key==='fest'){s.leg=true;s.via=false;party();}
      paintHUD();sayLine('Hans',labels[key]+' ausgelassen: '+summary+'. Dafür gibt’s keine Punkte.');save();
    }
    const l0=beginLocal;beginLocal=function(){pending=s.stage===1?'order':'local';return l0.apply(this,arguments);};
    const m0=beginMini;beginMini=function(k){pending=k;return m0.apply(this,arguments);};
    const scope=new Set(['mini','local','order','new-task']);
    function decorate(){
      if(!s||s.finished||!pending||!scope.has(panel)||box.querySelector('[data-decline-mini]'))return;
      const b=document.createElement('button');b.type='button';b.dataset.declineMini=pending;
      b.textContent='Auslassen und weiter · '+consequence(pending).summary+' · keine Punkte';box.append(b);
    }
    new MutationObserver(decorate).observe(box,{childList:true,subtree:false});
    box.addEventListener('click',e=>{
      const b=e.target.closest('[data-decline-mini]');if(!b||!s||s.finished)return;
      e.stopPropagation();skip(b.dataset.declineMini);
    },true);
    const leave=document.createElement('button');leave.type='button';leave.textContent='Fest auslassen';
    leave.style.cssText='pointer-events:auto;font-size:11px;padding:4px 8px;display:none';side.append(leave);
    const avail=()=>!!(s&&!s.finished&&!s.prologue&&!s.leg&&!panel&&s.fest[s.stage].park&&(!s.fest[s.stage].task||!s.fest[s.stage].bench||(fries(s.stage)&&!s.fest[s.stage].fries)));
    const showLeave=()=>{leave.style.display=avail()?'':'none';};
    leave.onclick=()=>{if(!avail())return;const f=s.fest[s.stage];
      show('skip-fest',`<h2>Fest auslassen?</h2><p>${consequence('fest',fries(s.stage)&&!f.fries).summary}. Für offene Aufgaben gibt es keine Punkte. Bereits verdiente Punkte bleiben.</p><button type="button" data-decline-mini="fest">Ohne Fest weiterwandern</button> ${button('play','Auf dem Fest bleiben')}`);
    };
    setInterval(showLeave,300);

    const ui=document.createElement('style');
    ui.textContent=`#needsToggle,#needsSummary,#trailBanner,#scoreToast{font:inherit}
#needsToggle{pointer-events:auto;font-size:inherit;padding:5px 8px;min-height:32px;margin:2px 0}
#needsSummary{color:#ffd7a0;margin-left:6px}#trailBanner{border-left:3px solid #d97460;padding:3px 7px;margin:3px 0;background:#392c29;color:#fff4db;pointer-events:none}
#trailBanner b{display:inline-block;width:1em;text-align:center;margin-right:6px}#scoreToast{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:max-content;max-width:95%;padding:4px 8px;color:#dcf4ce;background:#182f27;border:1px solid #729785;border-radius:6px;text-align:center;pointer-events:none}
#scoreToast.neg{color:#ffd0c4}#pointFeed{visibility:hidden!important}.mai-repeat{display:none!important}
.box.menu button{font-size:clamp(11px,3.3vw,14px);line-height:1.2;min-height:44px;padding-inline:6px;overflow-wrap:anywhere;white-space:normal}
.box.menu .row:has(>[data-cmd=resume]){flex-wrap:wrap}.box.menu .row>[data-cmd=resume]{flex:0 0 100%}
@media(max-width:720px),(pointer:coarse){
 .touch .mai-dock{position:absolute;inset:auto 0 calc(100% + 5px);display:flex;gap:4px;justify-content:center;pointer-events:none}.touch #quick{position:static;inset:auto;gap:4px}
 .touch #quick button,.touch #maiRecall{min-height:44px;min-width:0;padding:4px;border:1px solid #739382;border-radius:7px;background:#304e43;color:#fff1cf;font:inherit;line-height:1.12;box-shadow:none;overflow-wrap:anywhere}
 .touch #quick button small{display:none}.touch #quick button[data-k=wc]{order:-2;background:#65443b}.touch #maiRecall{order:-1;pointer-events:auto}
 .touch #interact,.touch #talk{min-height:44px;overflow-wrap:anywhere;white-space:normal}
}`;
    document.head.append(ui);
    const meters=document.getElementById('meters'),objective=document.getElementById('objective'),route=document.getElementById('route');
    const mobile=matchMedia('(max-width:720px),(pointer:coarse)'),touch=document.querySelector('.touch');
    const toggle=document.createElement('button'),summary=document.createElement('span');
    toggle.id='needsToggle';toggle.type='button';toggle.setAttribute('aria-controls','meters');summary.id='needsSummary';meters.before(toggle,summary);
    let open=false;try{open=localStorage.getItem('mai-needs-open')==='1';}catch{}
    toggle.onclick=()=>{open=!open;try{localStorage.setItem('mai-needs-open',open?'1':'0');}catch{}paint();};
    const banner=document.createElement('div'),arrow=document.createElement('b'),label=document.createElement('span');
    banner.id='trailBanner';banner.hidden=true;arrow.textContent='➤';arrow.setAttribute('aria-hidden','true');banner.append(arrow,label);side.append(banner);
    const toast=document.createElement('div');toast.id='scoreToast';toast.hidden=true;toast.setAttribute('role','status');side.append(toast);
    const dock=document.createElement('div');dock.className='mai-dock';touch?.append(dock);
    const recall=document.createElement('button');recall.id='maiRecall';recall.type='button';recall.textContent='DJ Inge rufen';recall.hidden=true;dock.append(recall);
    const bar=document.getElementById('quick'),feed=document.getElementById('pointFeed'),interact=document.getElementById('interact');
    const score=()=>{
      const entries=[...(feed?.children||[])],last=entries.slice(-3);
      if(!last.length){toast.hidden=true;return;}
      const regular=last.filter(e=>/^\+8 · (DJ Inge zufrieden|Kinder zufrieden|Stimmung top bei guter Musik)$/.test(e.textContent));
      const items=last.at(-1),bundle=regular.length>1&&regular.includes(items);
      const text=bundle?'+'+(8*regular.length)+' · '+regular.map(e=>e.textContent.split(' · ')[1].replace(' zufrieden','').replace(' bei guter Musik','')).join(' & '):items.textContent;
      if(toast.textContent!==text)toast.textContent=text;
      toast.classList.toggle('neg',items.classList.contains('neg'));toast.hidden=!s||!!panel;
    };
    if(feed)new MutationObserver(score).observe(feed,{childList:true});
    function paint(){
      const playing=!!(s&&!s.finished&&!panel),p=playing&&s.leg&&(s.trailMissing||s.trailLoot),m=mobile.matches;
      toggle.hidden=!playing;toggle.textContent=open?'▾ Bedürfnisse':'▸ Bedürfnisse';toggle.setAttribute('aria-expanded',String(open));
      meters.style.display=playing&&open?'':'none';legend.style.display=playing&&open?'':'none';
      const w=[];if(playing&&!open){const hi=(n,v)=>{if(v>=70)w.push(n+' '+Math.round(v));},lo=(n,v)=>{if(v<=30)w.push(n+' '+Math.round(v));};
      hi('Hunger',s.hunger);hi('Klo',s.bladder);hi('Pegel',s.heat);lo('Wasser',s.water);lo('Zusammenhalt',s.cohesion);lo('Kinderlaune',s.kids);lo('Laune',s.adult);lo('DJ Inge',s.dj);}
      summary.textContent=w.slice(0,2).join(' · ');
      const goal=objective.textContent.trim(),line=route.textContent.trim();
      objective.classList.toggle('mai-repeat',!!(playing&&goal&&line.startsWith(goal+' ·')));
      banner.hidden=!p;if(p){const a=Math.atan2(p.y-s.y,p.x-s.x)*180/Math.PI;arrow.style.transform=`rotate(${a}deg)`;arrow.style.visibility=d(s,p)<40?'hidden':'visible';label.textContent=p.text;}
      const call=[...side.querySelectorAll('button')].find(e=>e.textContent==='DJ Inge zurückrufen');
      const strip=call?.parentElement,oldHint=strip?.querySelector('span');oldHint?.classList.toggle('mai-repeat',!!p);
      const proxy=!!(m&&playing&&bar&&touch&&call&&!call.hidden&&strip.style.display!=='none');
      call?.classList.toggle('mai-repeat',proxy);recall.hidden=!proxy;recall.onclick=proxy?()=>call.click():null;
      if(bar){const host=m&&touch?dock:document.body;if(bar.parentElement!==host)host.append(bar);
        bar.querySelector('[data-k=gather]')?.classList.toggle('mai-repeat',proxy);}
      if(interact&&m)interact.textContent=interact.textContent.replace(/ \(E\)$/,'');
      score();
    }
    const hud=paintHUD;paintHUD=function(){hud();paint();};
    setInterval(paint,200);paint();
  }
  if(document.readyState==='complete')setTimeout(boot,0);else addEventListener('load',()=>setTimeout(boot,0),{once:true});
})();
