(() => {
  function boothChoice(){
    const hasFries=i=>i===0||i===2;
    const labels={bench:'Bierbänke',fries:'Pommes-Schlange',wc:'Toiletten-Minispiel',order:'Getränkebestellung',local:'Ortsaufgabe',rhythm:'DJ-Pult',memory:'Brotzeit-Memory',fest:'Fest'};
    function consequence(key,withFries=false){
      const deltas={adult:key==='fest'?-18:-7};
      const summary=['Laune '+deltas.adult];
      if(key==='fries'||(key==='fest'&&withFries)){deltas.hunger=key==='fest'?20:16;summary.push('Hunger +'+deltas.hunger);}
      if(key==='order'||key==='fest'){deltas.heat=-8;deltas.water=-12;summary.push('mehr Bier-Durst und Durst');}
      if(key==='wc'||key==='fest'){deltas.bladder=key==='fest'?18:15;summary.push('Klodruck +'+deltas.bladder);}
      return {deltas,summary:summary.join(' · ')};
    }
    const stamp=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(/^1\.8\.1$/.test(n.nodeValue.trim()))n.nodeValue=n.nodeValue.replace('1.8.1','1.9.0');};
    setInterval(stamp,800);stamp();
    let pending=null;
    const bonusDone=(k)=>k==='rhythm'?s.rhythmDone:k==='memory'?s.memoryDone:null;
    function skip(key){
      const f=s.fest[s.stage], withFries=hasFries(s.stage)&&!f.fries;
      if(!f.skipped)f.skipped={};
      if(f.skipped[key]){closePanel();return;}
      f.skipped[key]=true;
      if(key==='bench'||key==='fest'){if(!f.bench)f.skipped.bench=true; f.bench=true; (s.benchPaid||={})[s.stage]=true;}
      if(key==='fries'||key==='fest'){if(!f.fries)f.skipped.fries=true; f.fries=true;(s.benchPaid||={})[s.stage+'f']=true;}
      if(key==='local'||key==='order'||key==='fest'){if(!f.task)f.skipped.local=true;f.task=true;}
      const done=bonusDone(key);if(done&&!done.includes(s.stage))done.push(s.stage);
      if(panel==='mini'&&mini?.k==='wc'){
        const wc=window.__maiMinis?.G;if(wc?.keyfn)removeEventListener('keydown',wc.keyfn);
      }
      closePanel();pending=null; const {deltas,summary}=consequence(key,withFries);
      apply(deltas);
      if(key==='fest'){s.leg=true;s.via=false;party();}
      paintHUD();sayLine('Hans',labels[key]+' ausgelassen: '+summary+'. Dafür gibt’s keine Punkte.');save();
    }
    const local=beginLocal;beginLocal=function(){pending=s.stage===1?'order':'local';return local();};
    const miniStart=beginMini;beginMini=function(k){if(s?.fest[s.stage]?.skipped?.[k]&&(k==='memory'||k==='rhythm'))return;pending=k;return miniStart(k);};
    const scope=new Set(['mini','local','order','new-task']);
    function decorate(){
      if(!s||s.finished||!scope.has(panel)||!pending||!labels[pending]||box.querySelector('[data-decline-mini]'))return;
      const b=document.createElement('button');b.type='button';b.dataset.declineMini=pending;
      b.textContent='Auslassen und weiter · '+consequence(pending).summary+' · keine Punkte';box.append(b);
    }
    new MutationObserver(decorate).observe(box,{childList:true});
    box.addEventListener('click',e=>{
      const b=e.target.closest('[data-decline-mini]');if(!b||!s||s.finished)return;
      const key=b.dataset.declineMini;
      if((scope.has(panel)&&key===pending)||(panel==='skip-fest'&&key==='fest'))skip(key);
    });
    const leave=document.createElement('button');leave.type='button';leave.textContent='Fest auslassen';
    leave.style.cssText='pointer-events:auto;font-size:11px;padding:4px 8px;';document.querySelector('.side').append(leave);
    const availability=()=>!!(s&&!s.finished&&!s.prologue&&!s.leg&&!panel&&s.fest[s.stage].park&&(!s.fest[s.stage].task||!s.fest[s.stage].bench||(hasFries(s.stage)&&!s.fest[s.stage].fries)));
    function showLeave(){leave.style.display=availability()?'':'none';}
    leave.onclick=()=>{if(!availability())return;const f=s.fest[s.stage];
      show('skip-fest',`<h2>Fest auslassen?</h2><p>${consequence('fest',hasFries(s.stage)&&!f.fries).summary}. Für offene Aufgaben bekommst du keine Punkte. Bereits verdiente Punkte behältst du.</p><button type="button" data-decline-mini="fest">Ohne Fest weiterwandern</button> ${button('play','Auf dem Fest bleiben')}`);
      showLeave();
    };
    const hud=paintHUD;paintHUD=function(){
      hud();showLeave();
      const labels=[['Zusammenhalt','Wie gut die Wandergruppe zusammenbleibt. Schlechter Beat, Stress und Zurückbleiben drücken den Wert.'],['Kinderlaune','Wie zufrieden die Kinder gerade sind. Schorle, Brotzeit und eine Fahrt im Bollerwagen helfen.']];
      document.querySelectorAll('#meters .meter').forEach((el,i)=>{if(!labels[i])return;const [name,text]=labels[i],caption=el.firstElementChild,track=el.querySelector('[role=meter]');caption.textContent=name;el.title=text;if(track){track.setAttribute('aria-label',name);track.setAttribute('aria-description',text);}});
    };
    const css=document.createElement('style');css.textContent='.meter:nth-child(-n+2){grid-template-columns: minmax(0,1.35fr) minmax(0,1fr) 18px !important}.meter:nth-child(-n+2)>span:first-child{font-size:clamp(7px,2.2vw,10px);overflow-wrap:anywhere}';document.head.append(css);
    const oldFinish=finish;finish=function(){oldFinish();const e=box.querySelector('.result');if(e){const count=k=>s.fest.filter((f,i)=>f[k]&&!f.skipped?.[k==='task'?'local':k]&&(k!=='fries'||hasFries(i))).length;e.textContent=e.textContent.replace(/4 Ortsaufgaben · 8 Bierbänke · \d+ Pommes-Bons/,`${count('task')} Ortsaufgaben · ${2*count('bench')} Bierbänke · ${count('fries')} Pommes-Bons`);}};
  }
  self.maiSkipMarkup=()=>'<script>addEventListener("load",'+boothChoice.toString()+',{once:true});</script>';
})();
