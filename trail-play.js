(() => {
  const begin = beginLocal;
  let order = [], pos = 0, errors = 0;
  const drinks = ['Kaffee','Bier','Wasser'];
  beginLocal = function () {
    if (s.stage !== 1) return begin();
    order = drinks.slice();
    for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    pos=0;errors=0;
    show('order', `<h2>Bestellung merken</h2><p>Merk dir, was du holen sollst – und in welcher Reihenfolge:</p><p><strong>${order.join(' → ')}</strong></p><button class="primary" data-order="start">Hab ich im Kopf</button> ${button('play','Zurück zur Karte')}`);
  };
  function pickOrder(message='') {
    show('order', `<h2>Bestellung merken</h2><p>${pos} von 3 eingepackt. Was kommt als Nächstes?</p><div class="row">${[...drinks,'Limo','Tee'].map(x=>`<button data-order="${x}">${x}</button>`).join('')}</div><p role="status">${message}</p>${button('play','Zurück zur Karte')}`);
  }
  let pause = null;
  window.maiTrailBreak = () => show('trail-break', `<h2>Pause auf der Obstwiese</h2><p>Alle setzen sich. Es gibt Schengaworschd gegen den Hunger. Was trinken die Erwachsenen? Für die Kinder gibt es Schorle.</p><div class="row"><button data-break="beer">Bier</button><button data-break="limes">Limes</button><button data-break="schorle">Schorle</button></div>`);
  box.addEventListener('click', e => {
    const o=e.target.closest('[data-order]');
    if(panel==='order'&&o){
      unlock(); if(o.dataset.order==='start')return pickOrder();
      if(o.dataset.order!==order[pos]){errors++;return pickOrder('Des war’s ned. Versuch den nächsten Artikel noch mal.');}
      if(++pos<3)return pickOrder('Passt!');
      s.fest[1].task=true;points(Math.max(28,85-errors*10),'Bestellung richtig gemerkt');apply({adult:6,kids:8,dj:5});closePanel();sayLine('Festwart','Kaffee, Bier und Wasser – alles da.');success();save();return;
    }
    const b=e.target.closest('[data-break]');
    if(panel!=='trail-break'||!b||s.trailBreak)return;
    unlock();closePanel();s.trailBreak=true;const drink=s.heat>=65?'schorle':b.dataset.break;
    if(drink!=='schorle'){apply({heat:drink==='limes'?19:14,bladder:8});s.rounds++;}else apply({water:18,heat:-6});
    apply({hunger:-45,kids:20,adult:14,cohesion:12});points(35,'Schengaworschd-Pause');
    pause={run:s,until:now+5,drink};
    people.forEach((p,i)=>{if(i===3)return;const a=(i/people.length)*Math.PI*2;p.x=s.x+Math.cos(a)*25;p.y=s.y+Math.sin(a)*16;p.act=null;});
    sayLine('Hans','Hocket na. Schengaworschd isch da!');save();
  });
  const updateBefore=update;
  update=function(dt){if(pause?.run===s&&now<pause.until){moving=false;return;}updateBefore(dt);};
  const draw=person;
  person=function(c,x,y,i,t,walk,player,act,dance,face){
    if(pause?.run===s&&now<pause.until&&(player||people.some(p=>p.x===x&&p.y===y))){
      const kind=t<pause.until-2.5?'vesper':i>=10?'schorle':pause.drink;
      draw(c,x,y+3,i,t,false,player,{kind},false,face);
      rect(c,x-4,y,8,2,'#303240');rect(c,x-5,y+2,3,2,'#303240');rect(c,x+2,y+2,3,2,'#303240');return;
    }
    draw(c,x,y,i,t,walk,player,act,dance,face);
  };
})();
