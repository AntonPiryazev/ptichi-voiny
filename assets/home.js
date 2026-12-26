'use strict';
const openHomeYard = (() => {
  const structures = [
    {key:'nest', name:'Скворечник', x:12, y:59, row:0},
    {key:'food', name:'Кормушка', x:51, y:59, row:1},
    {key:'water', name:'Поилка', x:88, y:61, row:2}
  ];
  const maxLevel=5;
  const icon = (item,level) => `<i class="building-art" aria-hidden="true"
    style="background-position:${(level-1)*25}% ${item.row*50}%"></i>`;

  // Use the same unlocked collection as flockBook, independent of the combat lineup.
  function stroll(field, scene) {
    CampaignProgress.ensure(S);
    const residents=species.map((name,k)=>({name,k})).filter(({k})=>CampaignProgress.owned(S,k));
    const guests = residents.map(({name,k},i)=>{
      const el=document.createElement('div');
      el.className='yard-guest';
      el.setAttribute('role','img');
      el.setAttribute('aria-label',name);
      el.innerHTML=`<i class="school-bird bird-${k}"></i>`;
      field.append(el);
      return {el,x:10+(i%7)*13,y:72+Math.floor(i/7)*9+(i%2)*4,pause:i*.38,walking:false};
    });
    let last=0,id;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function frame(t){
      const dt=Math.min(.06,(t-last)/1000);
      last=t;
      if(!scene.open)return;
      const moving=!reduced.matches && !scene.querySelector("dialog[open]");
      for(const b of guests){
        if(!moving && t)continue;
        if(moving){
          if(b.walking){
            const f=Math.min(1,b.progress+=dt/b.duration);
            b.x=b.fromX+b.dx*f;
            b.y=b.fromY+b.dy*f;
            if(f===1){
              b.walking=false;
              b.pause=.7+Math.random()*2.2;
              b.el.classList.remove('hopping');
            }
          }else if((b.pause-=dt)<=0){
            const x=Math.max(10,Math.min(90,b.x+Math.random()*46-23));
            const y=75+Math.random()*17;
            const dx=x-b.x,dy=y-b.y;
            // Keep resting spots and the route to them clear of other birds.
            const near=guests.some(c=>{
              if(c===b)return false;
              const u=Math.max(0,Math.min(1,((c.x-b.x)*dx+(c.y-b.y)*dy)/(dx*dx+dy*dy||1)));
              return Math.hypot(c.x-b.x-u*dx,c.y-b.y-u*dy)<12 ||
                (c.walking && Math.hypot(c.fromX+c.dx-x,c.fromY+c.dy-y)<13);
            });
            if(near||Math.abs(dx)<5){b.pause=.25;continue}
            Object.assign(b,{walking:true,fromX:b.x,fromY:b.y,dx,dy,progress:0,duration:Math.hypot(dx,dy*.65)/10});
            b.el.style.setProperty('--face',dx<0?-1:1);
            b.el.classList.add('hopping');
          }
        }
        b.el.style.left=b.x+'%';
        b.el.style.top=b.y+'%';
        b.el.style.zIndex=Math.round(b.y);
        b.el.style.setProperty('--size',.83+(b.y-68)/95);
      }
      id=requestAnimationFrame(frame);
    }
    frame(0);
    scene.addEventListener('close',()=>cancelAnimationFrame(id),{once:true});
  }
  return function open(source="board"){
    if(document.querySelector('#home-yard'))return;
    const scene=document.createElement('dialog');
    scene.id='home-yard';
    scene.setAttribute('aria-label','Родной двор');
    scene.innerHTML=`<div class="home-field school-arena">
      <button class="home-back" autofocus>‹ ${source==="map"?"На карту":"К доске"}</button>
      <h2><img src="assets/home-title.webp" alt="Родной двор"></h2>
      <dialog class="build-card" aria-labelledby="build-name"></dialog>
    </div>`;
    document.body.append(scene);
    const field=scene.firstElementChild,card=field.querySelector('dialog');
    field.querySelector('.home-back').onclick=()=>scene.close();
    scene.addEventListener('close',()=>scene.remove(),{once:true});
    for(const item of structures){
      const site=document.createElement('button');
      site.className='yard-site site-'+item.key;
      site.style.left=item.x+'%';
      site.style.top=item.y+'%';
      // Old saves used true for a completed level-one building.
      function getLevel(){
        const value=Number(S.buildings?.[item.key]);
        return Number.isInteger(value) ? Math.min(maxLevel,Math.max(0,value)) : 0;
      }
      function renderSite(){
        const level=getLevel();
        site.classList.toggle('built',level>0);
        site.setAttribute('aria-label',item.name+(level?' — уровень '+level:' — построить'));
        site.innerHTML=level
          ? icon(item,level)+`<strong>${level}</strong><span>${item.name}</span>`
          : '<b>+</b><span>'+item.name+'</span>';
      }
      function apply(level,hidden=false,price=0){
        if(S.money<price)return;S.money-=price;
        S.buildings={...S.buildings,[item.key]:hidden?0:level};
        S.storedBuildings={...S.storedBuildings,[item.key]:hidden?level:0};
        save();
        renderSite();
        card.close();
      }
      site.onclick=()=>{
        const level=getLevel();
        const stored=S.storedBuildings?.[item.key];
        const restore=!level && Number.isInteger(stored) && stored>0 && stored<=maxLevel;
        const next=restore?stored:level+1;
        const full=level===maxLevel;
        const action=restore?'Вернуть':level?'Улучшить':'Построить';
        const price=restore?0:CampaignProgress.buildingPrice(next);
        card.innerHTML=`<h3 id="build-name">${item.name}</h3>
          <div class="build-preview">
            ${level?icon(item,level):''}
            ${level&&!full?'<b>➜</b>':''}
            ${full?'':icon(item,next)}
          </div>
          <strong>Уровень ${level||next}${level&&!full?' → '+next:''} из ${maxLevel}</strong>
          <p>${full?'Достигнут максимальный уровень.':restore?'Уровень сохранён.':price+' крошек.'} ${CampaignProgress.buildingBenefit(item.key,full?level:next)}. Баланс: ${S.money} крошек.</p>
          <div><button autofocus>Назад</button>${full?'':'<button class="upgrade" '+(S.money<price?'disabled':'')+'>'+action+'</button>'}</div>
          ${level?'<button class="store-site">Убрать с сохранением уровня</button>':''}`;
        card.querySelector('button').onclick=()=>card.close();
        if(!full)card.querySelector('.upgrade').onclick=()=>apply(next,false,price);
        if(level)card.querySelector('.store-site').onclick=()=>apply(level,true);
        card.showModal();
      };
      field.append(site);
      renderSite();
    }
    scene.showModal();
    stroll(field,scene);
  };
})();
