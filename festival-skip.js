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
    ui.textContent='.box button{font-size:clamp(11px,3.3vw,14px)!important;line-height:1.2;padding-left:6px!important;padding-right:6px!important;overflow-wrap:anywhere;hyphens:auto}#needsToggle{pointer-events:auto;width:100%;text-align:left;font-size:12px;padding:5px 8px;margin:4px 0}#needsSummary{font-size:11px;color:#ffd7a0;margin:2px 0}#trailBanner{position:fixed;left:8px;right:8px;z-index:30;display:none;align-items:center;gap:12px;padding:10px 14px;background:rgba(150,40,40,.94);border:3px solid #ffe08a;border-radius:12px;color:#fff;font-weight:700;font-size:clamp(16px,5vw,22px);pointer-events:none;box-shadow:0 4px 0 #3a1414}#trailBanner b{display:inline-block;font-size:34px;line-height:1;transition:transform .15s}';
    document.head.append(ui);
    const meters=document.getElementById('meters'),KEYN='mai-needs-open';
    let open=localStorage.getItem(KEYN)==='1';
    const toggle=document.createElement('button'),summary=document.createElement('div');
    toggle.id='needsToggle';toggle.type='button';summary.id='needsSummary';
    meters.before(toggle);toggle.after(summary);
    const setOpen=v=>{open=v;try{localStorage.setItem(KEYN,v?'1':'0');}catch{}paintNeeds();};
    toggle.onclick=()=>setOpen(!open);
    function paintNeeds(){
      toggle.textContent=(open?'▾ Bedürfnisse einklappen':'▸ Bedürfnisse anzeigen');
      meters.style.display=open?'':'none';legend.style.display=open?'':'none';summary.style.display=open?'none':'';
      if(!s||open)return;
      const w=[];const hi=(n,v)=>{if(v>=70)w.push('⚠ '+n+' '+Math.round(v));},lo=(n,v)=>{if(v<=30)w.push('⚠ '+n+' '+Math.round(v));};
      hi('Hunger',s.hunger);hi('Klo',s.bladder);hi('Pegel',s.heat);lo('Wasser',s.water);lo('Zusammenhalt',s.cohesion);lo('Kinderlaune',s.kids);lo('Laune',s.adult);lo('DJ Inge',s.dj);
      summary.textContent=w.length?w.slice(0,4).join(' · '):'Alles im grünen Bereich';
    }
    const banner=document.createElement('div');banner.id='trailBanner';
    const arrow=document.createElement('b'),label=document.createElement('span');banner.append(arrow,label);document.body.append(banner);
    arrow.textContent='➤';
    function paintBanner(){
      const p=s&&!s.finished&&!s.prologue&&s.leg&&!panel&&(s.trailMissing||s.trailLoot);
      if(!p){banner.style.display='none';return;}
      const a=Math.atan2(p.y-s.y,p.x-s.x)*180/Math.PI,close=d(s,p)<40;
      banner.style.display='flex';banner.style.top=(side.getBoundingClientRect().bottom+6)+'px';
      arrow.style.transform='rotate('+a+'deg)';arrow.style.visibility=close?'hidden':'visible';
      label.textContent=close?'Da! '+p.text:(p.kind==='straggler'?'Zurück zum Fest: ':'Verloren: ')+p.text;
    }
    setInterval(()=>{paintNeeds();paintBanner();},200);paintNeeds();
  }
  if(document.readyState==='complete')setTimeout(boot,0);else addEventListener('load',()=>setTimeout(boot,0),{once:true});
})();
