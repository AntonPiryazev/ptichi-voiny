'use strict';
const openHomeYard = (() => {
  const structures = [
    {key:'nest', name:'Скворечник', x:12, y:39, art:`
      <path fill="#9a5125" d="M24 37L74 17 95 39V95L65 107 24 99Z"/>
      <path fill="#f3ac4e" d="M24 37L45 13 67 37V106L24 99Z"/>
      <path fill="#e44a23" d="M8 41L42 6 76 4 109 33 71 42 43 18 17 48Z"/>
      <path fill="#9c201b" d="M42 6L76 4 109 33 71 42Z"/>
      <path stroke="#803e1f" stroke-width="2" d="M26 48L64 53M26 78L65 82M69 62L93 54M69 84L93 76"/>
      <circle cx="45" cy="58" r="13" fill="#341a20" stroke="#ffe096"/>
      <path d="M44 79L29 85" stroke-width="8"/><path stroke="#ffd574" d="M44 78L29 84"/>`},
    {key:'food',name:'Кормушка',x:51,y:51,art:`
      <path fill="#cd8648" d="M50 68H64V111H50Z M18 36H26V76H18Z M91 36H99V76H91Z"/>
      <path fill="#ffb534" d="M4 35L47 7H78L114 38 68 45Z"/>
      <path fill="#ac5724" d="M47 7L78 7 114 38 68 45Z"/>
      <path fill="#ffe185" d="M8 77Q35 53 69 70L105 70 68 86Z"/>
      <path fill="#ea7828" d="M7 72L67 78 109 66V79L67 92 7 84Z"/>
      <path fill="none" stroke="#7e401e" d="M68 79V90M32 80L55 83M32 69L35 67M45 71L48 72"/>`},
    {key:'water',name:'Поилка',x:88,y:54,art:`
      <path fill="#5c819a" d="M47 56H69Q57 94 87 98L92 109H24L28 98Q59 88 47 56Z"/>
      <path fill="#83c2ce" d="M8 44Q14 79 58 79T109 44Z"/>
      <ellipse cx="58" cy="44" rx="51" ry="14" fill="#f0ebc2"/>
      <ellipse cx="58" cy="45" rx="43" ry="9" fill="#13bce5"/>
      <path fill="#39ccff" d="M58 6Q37 34 58 35Q77 34 58 6Z"/>
      <path stroke="white" fill="none" d="M31 45L47 46M54 26L56 22M30 64L43 70"/>`}
  ];
  const icon = item => `<svg aria-hidden="true" viewBox="0 0 116 116" stroke="#34151b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${item.art}</svg>`;

  // Use the same unlocked collection as flockBook, independent of the combat lineup.
  function stroll(field, scene) {
    const guests = species.map((name,k)=>{
      const el=document.createElement('div');
      el.className='yard-guest';
      el.setAttribute('role','img');
      el.setAttribute('aria-label',name);
      el.innerHTML=`<i class="school-bird bird-${k}"></i>`;
      field.append(el);
      return {el,x:15+k*17,y:[78,89,76,85,78][k],pause:k*.38,walking:false};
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
  return function open(){
    if(document.querySelector('#home-yard'))return;
    const scene=document.createElement('dialog');
    scene.id='home-yard';
    scene.setAttribute('aria-label','Родной двор');
    scene.innerHTML=`<div class="home-field school-arena">
      <button class="home-back" autofocus>‹ К доске</button>
      <h2>Родной двор</h2>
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
      function renderSite(){
        const built=!!S.buildings?.[item.key];
        site.classList.toggle('built',built);
        site.setAttribute('aria-label',item.name+(built?' — построено':' — построить'));
        site.innerHTML=(built?icon(item):'<b>+</b>')+'<span>'+item.name+'</span>';
      }
      site.onclick=()=>{
        const built=!!S.buildings?.[item.key];
        card.innerHTML=`${icon(item)}<h3 id="build-name">${item.name}</h3>
          <p>${built?'Постройку можно убрать и вернуть в любой момент.':'Строительство бесплатно.'} Бонусы появятся позже.</p>
          <div><button autofocus>Назад</button><button>${built?'Убрать':'Построить'}</button></div>`;
        card.querySelector('button').onclick=()=>card.close();
        card.querySelector('button:last-child').onclick=()=>{
          S.buildings={...S.buildings,[item.key]:!built};
          save();
          renderSite();
          card.close();
        };
        card.showModal();
      };
      field.append(site);
      renderSite();
    }
    scene.showModal();
    stroll(field,scene);
  };
})();
