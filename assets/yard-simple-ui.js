const SchoolGame=(()=>{
const E=Yard,Q=s=>document.querySelector(s);
let g=null,chosen=null,first=null,planned=null,inspected=null,busy=false,manual=false,test=false,speed=1,timer=0,rev=0,dev=false,edit=0,notice='',teams=null,levelId=8,config=null;
const stage=()=>Math.max(0,CampaignContent.level(levelId));
const location=()=>CampaignContent.district(levelId);
const state=u=>E.stat(u);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
const a=()=>g.units[g.active], human=()=>manual||!a().side, allowed=()=>g&&!g.result&&!busy&&human();
const point=p=>({x:176+(p%15+Math.floor(p/15)%2*.5)*86,y:317+Math.floor(p/15)*48.6});

function resetChoice(){chosen=first=planned=inspected=null;notice=''}
function start(sandbox=false){
 if(B||selected===0||!CityRoute.canVisit(selected))return;
 levelId=selected;CampaignProgress.ensure(S);
 const left=S.lineup.filter(k=>Number.isInteger(k)&&E.base[k]&&CampaignProgress.owned(S,k));
 if(!left.length&&!sandbox){show(xbtn+'<h2>Кого отправить во двор?</h2><p>Добавь птицу в действующую стаю.</p><button class="yellow" onclick="closeD();tab(&quot;gang&quot;)">К стае</button>');return}
 teams=[left.length?left:[0,1],location()[1].slice()];
 const enemyLevel=Math.min(10,1+Math.floor(stage()/2.4));
 config={blocks:levelId===CityRoute.school?[...E.blocks]:location()[3],levels:[teams[0].map(k=>S.birds[k]?.level||1),teams[1].map((k,i)=>Math.max(1,enemyLevel-(i>2?1:0)))]};
 manual=sandbox;speed=1;dev=sandbox;restart(sandbox)
}
function restart(sandbox=true){clearTimeout(timer);rev++;busy=false;test=sandbox;edit=0;g=E.create(teams,Math.random,sandbox?{blocks:config.blocks}:config);B={schoolTactics:true};resetChoice();paint();schedule()}
function wrap(result){clearTimeout(timer);
 if(result!=='retreat')GameAudio.play(result);
 const first=!S.own.includes(levelId),victory=!test?CampaignProgress.victory(levelId,g.units,result,first):{cash:0,badges:0,xp:0};
 g=B=null;busy=false;render();
 show(xbtn+'<section class="campaign-result"><h2>'+(result==='win'?'Победа!':result==='loss'?'Район удержал соперник':'Стая отступила')+'</h2><p>'+towns[levelId][0]+(test?' · тестовый бой':result==='win'&&first?' · территория захвачена':'')+'</p>'+
 (test?'<p>Результаты теста не влияют на сохранение.</p>':result==='retreat'?'': '<div class="campaign-wallet"><span>🌾 +'+victory.cash+' крошек</span><span>✦ +'+victory.badges+' значков</span><span>+'+victory.xp+' опыта участникам</span></div>')+
 '<button class="yellow" onclick="closeD()">На карту</button></section>')}
function legalPaths(){return chosen===null&&!a().walked&&human()?E.routes(g,a()):new Map()}
function choices(){return chosen===null?[]:E.options(g,a(),chosen)}
function lines(path){
 const group=Q('#sy-route');if(!group)return;
 group.innerHTML=path.length?'<polyline points="'+path.map(i=>{let p=point(i);return p.x+','+p.y}).join(' ')+'" fill="none" stroke="#fff4b7" stroke-width="6" stroke-dasharray="9 7" stroke-linecap="round"/>':'';
}

function hover(p){if(busy||!g)return;
 const path=legalPaths().get(p)||(chosen===null&&E.spot(g,p)?E.options(g,a(),0).find(o=>o.p===p)?.path:null)||choices().find(o=>o.p===first&&o.extra===p)?.path;
 lines(path?[a().pos,...path]:[]);
 if(chosen===1&&a().k===2)markRain(first??p)
}
function markRain(p){Q('.sy-grid')?.querySelectorAll('[data-p]').forEach(n=>n.classList.toggle('rain-area',p!==null&&E.distance(a().pos,p)<=6&&E.distance(p,+n.dataset.p)<=1))}
const number=n=>Number(n.toFixed(2));
function birdTags(u){
 return [u.shield?'Щит '+number(u.shield):'',u.hidden?'Скрыт':'',u.locked?'Замок '+u.locked:'',u.boost?'↑ '+u.boost:'',u.regen?'✚ '+u.regen:'',u.weak?'↓ АТК':'',u.slow?'↓ ХОД':''].filter(Boolean).join(' · ');
}
function birdTitle(u){
 return [E.who(u),number(u.hp)+' / '+state(u).hp,birdTags(u)].filter(Boolean).join(' · ');
}
function birdUI(u){
 const p=point(u.pos),s=state(u),shield=u.shield?'<rect x="-32" y="-70" width="'+Math.min(64,64*u.shield/s.hp)+'" height="5" rx="2" fill="#82dcff"/>':'',tags=birdTags(u);
 return '<g data-u="'+u.id+'" class="sy-unit '+(u.side?'foe':'ally')+'" transform="translate('+p.x+' '+p.y+')"><ellipse rx="33" ry="8" fill="#21162688"/><foreignObject x="-46" y="-69" width="92" height="70"><div xmlns="http://www.w3.org/1999/xhtml" style="opacity:'+(u.hidden?.5:1)+'" class="school-bird bird-'+u.k+'"></div></foreignObject><rect x="-33" y="-81" width="66" height="9" rx="4" fill="#2b1324"/><rect x="-32" y="-80" width="'+(64*u.hp/s.hp)+'" height="7" rx="3" fill="'+(u.side?'#ff2939':'#00bdff')+'"/>'+shield+'<text y="-85">'+tags+'</text></g>';
}
// Source rectangles and silhouettes in the supplied 1536 × 864 artwork.
const props=[
 [39,142,99,'687 106 139 107','689 187 689 151 717 140 717 118 756 107 819 123 825 193 754 212'],
 [65,144,114,'821 237 175 131','827 340 845 303 850 253 903 238 923 247 923 261 957 253 990 271 990 335 906 365 853 353'],
 [98,150,110,'839 455 191 148','844 529 855 520 855 497 878 488 869 468 895 480 938 456 973 477 1024 493 1026 565 923 600 861 581'],
 [124,83,74,'839 455 191 148','844 529 855 520 855 497 878 488 869 468 895 480 938 456 973 477 1024 493 1026 565 923 600 861 581']
];
function scenery(){
 if(levelId!==CityRoute.school)return [...g.blocks].map(cell=>{
  const {x,y}=point(cell);const theme=location()[2],tone={bridge:'#81939a',park:'#547c50',quiet:'#6b853e',clock:'#9e8a77',trash:'#49766b',garage:'#a56a46',bakery:'#be8855',play:'#d8a44a',attic:'#825e4c',roof:'#72858f',alley:'#966447',market:'#bd8b59',station:'#618598',lane:'#8f6e5d',cafe:'#a87449',waterfront:'#7799aa',factory:'#7d7076'}[theme]||'#bba48a';
  return '<g pointer-events="none" transform="translate('+x+' '+y+')"><ellipse rx="39" ry="15" fill="#24172b88"/><path d="M-31 -40L7 -55 33 -39 31 -2 0 10 -31 -3Z" fill="'+tone+'" stroke="#2a1826" stroke-width="4"/><path d="M-31 -40L0 -25 33 -39 7 -55Z" fill="#f3d9a9" stroke="#291828" stroke-width="3"/><path d="M0 -25V10M-22 -18L-8 -11M10 -12L24 -20" fill="none" stroke="#362430" stroke-width="3"/><title>'+location()[4]+'</title></g>';
 }).join('');
 return props.map(([cell,w,h,box,shape])=>{
  const {x,y}=point(cell);
  return `<g pointer-events="none" transform="translate(${x+(cell===124?0:43)} ${y})">
   <ellipse rx="${w*.54}" ry="16" cx="-10" fill="#25192870"/>
   <svg x="${-w/2}" y="${18-h}" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="none">
    <clipPath id="prop${cell}"><polygon points="${shape}"/></clipPath>
    <image href="assets/yard-atlas.jpg" width="1536" height="864" clip-path="url(#prop${cell})"/>
   </svg></g>`;
 }).join('');
}
function grid(){
 const path=legalPaths(),opts=chosen===null&&human()?E.options(g,a(),0):choices(),ts=new Set(opts.map(o=>o.p)),land=opts.filter(o=>o.p===first).map(o=>o.extra);let html='';
 for(let i=0;i<E.size;i++){
 const p=point(i),v=E.spot(g,i),block=g.blocks.has(i);
 const cl=v===a()?'active':land.includes(i)?'landing':ts.has(i)?'target':block?'blocked':path.has(i)&&human()?'reachable':'';
 html+='<g data-p="'+i+'" role="button" aria-label="'+(block?location()[4]:v?E.who(v):'Клетка '+(i+1))+'" tabindex="'+(human()&&(cl==='active'||cl==='target'||cl==='landing'||cl==='reachable')?0:-1)+'" class="sy-cell '+cl+'" transform="translate('+p.x+' '+p.y+')" onpointerenter="SchoolGame.hover('+i+')" onfocus="SchoolGame.hover('+i+')" onclick="SchoolGame.pick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;){SchoolGame.pick('+i+')}">'+(v?'<title>'+birdTitle(v)+'</title>':'')+'<polygon points="0,-32.4 43,-16.2 43,16.2 0,32.4 -43,16.2 -43,-16.2"/>'+'</g>';
 }
 return '<svg class="sy-grid" preserveAspectRatio="none" viewBox="0 145 1536 710" aria-label="'+towns[levelId][0]+': 15 на 11 клеток">'+html+scenery()+'<g id="sy-route" pointer-events="none"></g>'+g.units.filter(u=>u.hp>0).sort((a,b)=>a.pos-b.pos).map(birdUI).join('')+'</svg>';
}
function button(label,command,ok=true){return '<button '+(!ok?'disabled ':'')+'onclick="SchoolGame.'+command+'">'+label+'</button>'}
function panel(u){
 const b=state(u), active=allowed()&&!dev;
 const cards=[1,2].map(i=>{
   const skill=E.skill(u,i),selected=i===chosen;
   const reason=u.locked?'Блокировка · '+u.locked:u.cd[i]?'Откат · '+u.cd[i]:
     (u.k===0&&i===2||skill.effect==='shield')&&u.shield?'Щит активен':!E.options(g,u,i).length?'Нет цели':'';
   const hint=skill.text+' Перезарядка — '+skill.cd+' х.';
   return `<button class="sy-card move-${i} ${u.k>=5?'campaign-ability':''}" aria-pressed="${selected}" title="${hint}"
     aria-label="${skill.name}. ${hint} ${reason}" style="--row:${u.k*25}%"
     ${active&&!reason?'':'disabled'} onclick="SchoolGame.${selected?'cancel()':'select('+i+')'}">
     ${u.k>=5?'<strong>'+skill.name+'</strong><span>'+skill.text+'</span><small>Откат '+skill.cd+' · '+(skill.range===0?'на себя':skill.range+' кл.')+'</small>':''}
     ${u.k===3&&i===2?'<span class="swap-info">Меняет местами двух врагов на всём поле<br>Откат — '+skill.cd+' ходов</span>':''}
     ${reason?'<em>'+reason+'</em>':''}</button>`;
 }).join('');
 const aim=u.k===3&&chosen===2?(first===null?'Выбери первого врага':'Выбери второго врага'):
   (u.k===1||E.skill(u,chosen||1).effect==='raid')&&first!==null?'Выбери клетку разгона':u.k===2?(chosen===2?'Куда летим?':first===null?'Выбери область':'Ударить здесь?'):'Выбери цель';
 const controls=chosen===null?button(human()?'Завершить<br>ход':'Ход врага','wait()',active):
   '<small>'+aim+'</small>'+(u.k===2&&chosen===1&&first!==null?button('Ударить','confirm()',active):'')+button('Отмена','cancel()',active);
 return `<footer class="sy-panel" aria-label="Действия птицы">
   <div class="sy-hero"><i class="school-bird bird-${u.k}"></i><div>
   <strong>${b.name}</strong><b>${b.role} · ур. ${b.level||1}</b>
   <span>${number(u.hp)} / ${b.hp}</span><div class="sy-health"><div style="width:${100*u.hp/b.hp}%"></div></div>
   </div></div>${cards}<div class="sy-end" aria-live="polite">${controls}</div></footer>`;
}
// Match occurrences in order: a short roster can appear several times in six slots.
function scrollQueue(previous){
 const track=Q('.sy-line'),slots=[...track.children];
 if(preferences.graphics==='low'||!previous.length||slots.length<2||!track.animate||document.body.classList.contains('still')||
    matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const step=slots[1].offsetTop-slots[0].offsetTop;
 const timing={duration:380,easing:'cubic-bezier(.35,0,.2,1)'};
 const slide=y=>({translate:'0 '+y+'px'});
 let next=0;
 previous.forEach((old,i)=>{
   const slot=slots[next];
   if(i>0&&slot&&slot.dataset.id===old.dataset.id){
     const from=slide((i-next)*step);
     if(!next)Object.assign(from,{scale:1,outlineColor:'transparent',boxShadow:'none'});
     slot.animate([from,slide(0)],timing);
     next++;
   }else{
     // The outgoing leader and any defeated birds leave without taking up a slot.
     old.setAttribute('aria-hidden','true');
     Object.assign(old.style,{position:'absolute',top:slots[i].offsetTop+'px',height:slots[i].offsetHeight+'px'});
     track.append(old);
     const exit=old.animate([slide(0),{...slide(-step),opacity:0,scale:1}],timing);
     exit.onfinish=exit.oncancel=()=>old.remove();
   }
 });
 const distance=(slots.length-next)*step;
 for(const slot of slots.slice(next))slot.animate([slide(distance),slide(0)],timing);
}
function paint(advance=false){
 const oldSlots=advance?[...document.querySelectorAll(".sy-line > :not([aria-hidden])")]:[];
 if(!g)return;
 const previous=Q(".sy-scroll"),offset=previous?[previous.scrollLeft,previous.scrollTop]:null;
 const u=a(),turn=u.side?'Ход врага':'Твой ход';
 const portraits=E.preview(g).map((id,i)=>{
   const v=g.units[id],label=(v.side?'Противник':'Союзник')+' · '+E.base[v.k].name;
   return '<span data-id="'+id+'" class="sy-portrait '+(v.side?'enemy ':'')+(i===0?'current':'')+'" title="'+label+'" aria-label="'+label+'"><i class="bird-'+v.k+'"></i></span>';
 }).join('');
 show('<section class="school-arena sy-arena campaign-arena" data-theme="'+location()[2]+'"><div class="sy-top"><div class="yard-logo" aria-label="Птичьи войны. '+towns[levelId][0]+'"></div>'+(levelId===CityRoute.school?'':'<div class="campaign-location">'+towns[levelId][0]+'</div>')+'<div class="sy-queue" aria-label="Очередь ходов"><div class="sy-line">'+portraits+'</div></div><div class="yard-turn '+(u.side?'hostile':'')+'" aria-label="'+turn+'"></div><div class="yard-nav"><span>Раунд '+g.round+'</span><button aria-label="Как играть" onclick="SchoolGame.help()">?</button><button aria-label="Меню боя" onclick="SchoolGame.toolsMenu()">⚙</button></div></div><div class="sy-scroll">'+grid()+'</div>'+panel(u)+(dev?'<aside class="sy-tools">'+button('Закрыть','toolsMenu()')+button('Отступить','leave()',!busy)+devHTML()+'</aside>':'')+'</section>');
 if(advance)scrollQueue(oldSlots);
 const board=Q(".sy-scroll");
 if(offset)board.scrollTo(...offset);
 if((advance||!offset)&&board.scrollWidth>board.clientWidth)board.scrollLeft=point(u.pos).x*board.scrollWidth/1536-board.clientWidth/2;
 if(u.k===2&&chosen===1&&first!==null)markRain(first);
}
function choicesFor(i){return E.options(g,a(),i).length>0}
function help(){
 if(busy||dev)return;
 clearTimeout(timer);
 const dialog=document.createElement('dialog');
 dialog.className='yard-help';
 dialog.innerHTML='<strong>Как играть</strong><p>Золотая клетка отмечает активную птицу. Слева показана очередь ходов.</p><p>Нажми на синюю клетку для движения или на красную цель для атаки. Для особого приёма выбери карточку внизу.</p><p>«Завершить ход» передаёт ход следующей птице.</p><form method="dialog"><button>К бою</button></form>';
 dialog.onclose=()=>{dialog.remove();schedule()};
 Q('.sy-arena').append(dialog);dialog.showModal();
}
function toolsMenu(){if(!busy){dev=!dev;paint();schedule()}}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&allowed()&&chosen!==null){e.preventDefault();cancel()}
});
function select(i){
 if(!allowed()||!E.available(g,a(),i))return;
 resetChoice();chosen=i;
 if((a().k<=1&&i===2)||(a().k===4&&i===1)||['boost','healArea','shield','hidden'].includes(E.skill(a(),i).effect)){run(()=>E.cast(g,a(),i,a().pos));return}
 paint();
}
function cancel(){if(allowed()){resetChoice();paint()}}
function pick(p){
 if(!allowed()||dev)return;
 const u=a();
 if(chosen===null){
   if(p===u.pos)return;
   if(E.spot(g,p))run(()=>E.cast(g,u,0,p));
   else run(()=>E.step(g,u,p));
   return;
 }
 const opts=choices();
 if(first!==null&&opts.some(o=>o.p===first&&o.extra===p)){run(()=>E.cast(g,u,chosen,first,p));return}
 const match=opts.find(o=>o.p===p);if(!match)return;
 if(match.extra!==undefined||(u.k===2&&chosen===1)){first=p;paint();hover(p);return}
 run(()=>E.cast(g,u,chosen,p));
}
function confirm(){if(allowed()&&chosen!==null&&first!==null)run(()=>E.cast(g,a(),chosen,first))}
function wait(){if(allowed())run(()=>E.end(g,true))}
function leave(){if(!busy&&g)wrap('retreat')}
function fold(open){dev=open}
function devHTML(){
 if(!test)return '<p>Тестовая копия боя. Состав и результаты не записываются в кампанию.</p>'+button('Начать тестовый бой','sandbox()',!busy);
 const u=g.units[edit]||a();
 const opt=(value,text,sel)=>'<option value="'+value+'" '+(sel?'selected':'')+'>'+text+'</option>';
 const teamSelect=(side)=>'<label>'+(side?'Красные':'Синие')+' '+Array.from({length:5},(_,i)=>'<select aria-label="Место '+(i+1)+'" onchange="SchoolGame.team('+side+','+i+',this.value)">'+[-1,...E.base.map((_,k)=>k)].map(k=>opt(k,k<0?'Пусто':E.base[k].name,k===(teams[side][i]??-1))).join('')+'</select>').join('')+'</label>';
 return '<fieldset '+(busy?'disabled':'')+'><legend>Тестовая копия</legend>'+teamSelect(0)+teamSelect(1)+button('Перезапустить с этим составом','reboot()')+'<label><input type="checkbox" '+(manual?'checked':'')+' onchange="SchoolGame.switchAI(this.checked)"> Ручное управление обеими стаями</label><label>Скорость <select onchange="SchoolGame.rate(this.value)">'+[.5,1,2,4,10].map(v=>opt(v,'×'+v,v===speed)).join('')+'</select></label><label>Птица <select onchange="SchoolGame.inspectDev(this.value)">'+g.units.map(v=>opt(v.id,E.who(v),u===v)).join('')+'</select></label><label>Здоровье <input id="sy-life" type="number" min="0" max="'+state(u).hp+'" value="'+u.hp+'"></label>'+button('Применить значения','setDev()')+button('Сбросить перезарядки','clearCD()')+'</fieldset><details><summary>Журнал боя ('+g.log.length+')</summary><pre class="sy-log">'+g.log.join('\n')+'</pre></details>';
}
function sandbox(){if(!busy&&g){dev=true;manual=true;restart(true)}}
function canEdit(){return !!g&&test&&!busy}
function team(side,i,value){if(canEdit())teams[side][i]=Number(value)}
function reboot(){if(!canEdit())return;const next=teams.map(t=>t.filter(k=>E.base[k]));if(next.some(t=>!t.length)){notice='Нужна хотя бы одна птица с каждой стороны.';paint();return}teams=next;restart()}
function switchAI(on){if(canEdit()){manual=on;clearTimeout(timer);resetChoice();paint();schedule()}}
function rate(v){if(canEdit())speed=clamp(v,.5,10)}
function inspectDev(v){if(canEdit()){edit=Number(v);paint()}}
function setDev(){if(!canEdit())return;const u=g.units[edit];if(!u.hp){notice='Выбывшую птицу можно вернуть при перезапуске боя.';paint();return}
 u.hp=clamp(Math.round(Q('#sy-life').value),0,state(u).hp);
 g.log.push('Тест · параметры '+E.who(u)+' обновлены');if(!u.hp&&g.active===u.id)E.next(g);settle()}
function clearCD(){if(canEdit()){g.units[edit].cd=[0,0,0];paint()}}
function schedule(){
 clearTimeout(timer);
 if(!g||busy||dev||g.result||human())return;
 timer=setTimeout(()=>{if(g&&!busy&&!human())run(()=>{E.ai(g);return true})},Math.max(120,500/speed));
}

function settle(advance=false){if(E.outcome(g)){wrap(g.result);return}resetChoice();paint(advance);schedule()}
async function run(command){
 if(busy||!g)return;const token=rev,old=g,actor=g.active,round=g.round;busy=true;clearTimeout(timer);
 let success=false;
 try{
   success=command()!==false;
   if(success){
     Q('.sy-panel')?.setAttribute('inert','');
     Q('.sy-arena')?.setAttribute('aria-busy','true');
     lines([]);await replay(g.events.splice(0),token);
   }
 }finally{if(g===old&&token===rev){busy=false;if(success)settle(actor!==g.active||round!==g.round);else schedule()}}
}
// Effects live in board coordinates. The engine has already resolved the turn.
async function replay(events,token){
 const svg=Q('.sy-grid');
 // Keep sound independent of the motion preference. Play a single cue for an instant action.
 if(!svg?.animate||document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(events.some(e=>e.type==='hurt'))GameAudio.play('hit');
   else if(events.some(e=>e.path))GameAudio.play('flap');
   else if(events.some(e=>e.type==='act'||e.type==='heal'))GameAudio.play('skill');
   return;
 }
 const low=preferences.graphics==='low';
 const particles=low?0:preferences.graphics==='medium'?3:7;
 const labels=[];
 const ink='#30162d',gold='#ffd043',mint='#71ffad',ice='#70edff',violet='#de91ff';
 const unit=id=>svg.querySelector('[data-u="'+id+'"]');
 const bird=id=>unit(id).querySelector('foreignObject');
 const xy=(x,y)=>'translate('+x+'px,'+y+'px)';
 const play=(el,frames,ms,delay=0,easing='ease-out')=>el.animate(frames,{duration:ms/speed,delay:delay/speed,fill:'backwards',easing}).finished.catch(()=>{});
 function draw(parent,tag,attrs){
   const el=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   parent.append(el);return el;
 }
 function effect(p){
   const root=draw(svg,'g',{transform:'translate('+p.x+' '+p.y+')','pointer-events':'none','aria-hidden':'true'});
   const el=draw(root,'g',{'stroke-linejoin':'round',stroke:ink,'stroke-width':4});
   return {el,go:(...args)=>play(el,...args).finally(()=>root.remove())};
 }
 function label(p,msg,color,delay=0){
   const {el,go}=effect({x:clamp(p.x,110,1426),y:p.y-92});
   draw(el,'text',{class:'sy-pop',fill:color}).textContent=msg;
   const job=go([{transform:'scale(.55)',opacity:0},{transform:'translateY(-13px) scale(1.13)',opacity:1,offset:.24},{transform:'translateY(-22px)',opacity:1,offset:.72},{transform:'translateY(-47px)',opacity:0}],470,delay);labels.push(job);return job;
 }
 function ring(p,color,r=65){
   if(low)return;
   const {el,go}=effect(p);
   draw(el,'ellipse',{rx:r,ry:r*.46,stroke:color,'stroke-width':7,fill:color,'fill-opacity':.2});
   return go([{transform:'scale(.24)',opacity:1},{transform:'scale(1.2)',opacity:0}],320);
 }
 function sparks(p,color,feathers=false){
   for(let j=0;j<particles;j++){
     const {el,go}=effect(p),angle=(j*2+1)*Math.PI/particles,r=65+23*(j%2);
     draw(el,'path',{d:feathers?'M0 0Q-8 -22 12 -30L9 -21L15 -25Q18 -8 0 0Z':'M-5 0L0 -16L5 0L0 10Z',fill:j%2?color:'#fff8cb','stroke-width':2.5});
     go([{transform:'scale(.3)'},{transform:xy(Math.cos(angle)*r,Math.sin(angle)*r*.75-16)+' rotate('+(j*51)+'deg)',opacity:1,offset:.65},{transform:xy(Math.cos(angle)*r*1.2,Math.sin(angle)*r*.85+3)+' rotate('+(j*51+38)+'deg)',opacity:0}],feathers?470:290);
   }
 }
 function crest(p,color,d){
   const center={x:p.x,y:p.y-42},{el,go}=effect(center);
   ring(p,color);sparks(center,color);
   draw(el,'path',{d,fill:color,'stroke-width':5});
   return go([{transform:'scale(.2) rotate(-16deg)'},{transform:'scale(1.18)',offset:.3},{transform:'scale(1)',opacity:1,offset:.72},{transform:'translateY(-24px) scale(.8)',opacity:0}],460);
 }
 const plus='M-10 -31H10V-10H31V10H10V31H-10V10H-31V-10H-10Z';
 async function travel(id,path,high=false){
   const node=unit(id),sprite=bird(id),shadow=node.querySelector('ellipse'),last=path.at(-1);
   // Speed up only the route, including approach moves, swaps and flights.
   const ms=(high?440:Math.min(690,90+116*(path.length-1)))/(preferences.tempo==='fast'?2:1);
   const arc=high?104:24;
   if(high)sparks(path[0],ice,true);
   const frames=path.map(p=>({transform:xy(p.x,p.y)}));
   if(low)await play(node,frames,ms,0,'ease-in-out');
   else await Promise.all([play(node,frames,ms,0,'ease-in-out'),
     play(sprite,[{transform:'scale(1.08,.88)'},{transform:xy(0,-arc)+' rotate(-7deg)',offset:.36},{transform:xy(0,-arc*.82)+' rotate(6deg)',offset:.64},{transform:'scale(1.12,.85)',offset:.92},{transform:'none'}],ms),
     play(shadow,[{opacity:1},{opacity:.4},{opacity:1}],ms)]);
   node.setAttribute('transform','translate('+last.x+' '+last.y+')');
   ring(last,high?ice:'#ffdea2',39);
 }
 function pit(from,to,delay=0){
   const {el,go}=effect(from),dx=to.x-from.x,dy=to.y-from.y;
   draw(el,'path',{d:'M-68 0L-6 -7V7Z',fill:'#ffde65',stroke:'none'});
   draw(el,'circle',{r:10,fill:'#c34636'});
   draw(el,'circle',{cx:-3,cy:-3,r:3,fill:'#fff8c9',stroke:'none'});
   const h=Math.min(100,Math.hypot(dx,dy)*.26);
   return go(Array.from({length:13},(_,i)=>{
     const t=i/12,angle=Math.atan2(dy-4*h*(1-2*t),dx);
     return {transform:xy(dx*t,dy*t-4*h*t*(1-t))+' rotate('+angle+'rad)'};
   }),300,delay,'linear');
 }
 async function strike(e){
   const p=point(e.pos),q=point(e.at),dx=q.x-p.x,dy=q.y-p.y,dir=Math.sign(dx)||1;
   const sprite=bird(e.id),k=g.units[e.id].k,i=e.skill;
   sprite.firstElementChild.style.opacity=1;
   if(k>=5&&i){
     const effect=E.skill(g.units[e.id],i).effect;
     if(['fly'].includes(effect))return;
     if(['boost','heal','healArea','shield','shieldAlly','hidden','lock','slow','weaken'].includes(effect)){
       const color=['boost','heal','healArea'].includes(effect)?mint:['shield','shieldAlly'].includes(effect)?ice:violet;
       return crest(q,color,['heal','healArea'].includes(effect)?plus:'M0 -34L10 -10 32 0 10 10 0 34 -10 10 -32 0 -10 -10Z');
     }
     if(effect==='area'||E.distance(e.pos,e.at)>1){return pit({x:p.x,y:p.y-50},{x:q.x,y:q.y-38}).then(()=>ring(q,gold,48))}
   }
   if(k===2&&i===2)return; // The following raid event carries the flight.
   if(i)GameAudio.play(k===3&&i===2?'flap':'skill');
   if((k===2&&(i===1||E.distance(e.pos,e.at)>1))||(!i&&E.distance(e.pos,e.at)>1)){
     await play(sprite,[{transform:'none'},{transform:'rotate('+(-dir*15)+'deg) scale(1.12,.86)'},{transform:'rotate('+(dir*9)+'deg)'}],165);
     if(!i)return pit({x:p.x+dir*27,y:p.y-50},{x:q.x,y:q.y-38});
     const cells=[e.at,...E.neighbors[e.at]].map(point);
     await Promise.all(cells.map((c,j)=>pit({x:p.x,y:p.y-53},{x:c.x,y:c.y-29},j*12).then(()=>{ring(c,gold,42)})));
     return;
   }
   if(i&&k===4){
     if(i===2){label(q,'Лечение',mint);return crest(q,mint,plus)}
     ring(p,gold,188);
     for(const v of g.units)if(v.hp&&v.side===g.units[e.id].side&&v.id!==e.id&&E.distance(e.pos,v.pos)<=2)label(point(v.pos),'↑ 25%',gold);
     return crest(p,gold,'M0 -36L33 0H14V29H-14V0H-33Z');
   }
   if(i===2&&k===3){
     const r=point(e.extra);
     return Promise.all([travel(E.spot(g,e.extra).id,[q,r],true),travel(E.spot(g,e.at).id,[r,q])]);
   }
   if(i===1&&k===3)return crest(q,violet,'M-23 -5H-15V-16A15 15 0 0 1 15 -16V-5H23V26H-23ZM-6 -5H6V-16A6 6 0 0 0 -6 -16Z M-2 6H2V15H-2Z');
   if(i===2&&k===0)return crest(p,ice,'M0 -36L31 -24Q31 20 0 37Q-31 20 -31 -24ZM0 -22V21Q16 10 18 -15Z');
   if(i===2&&k===1){
     sparks({x:p.x,y:p.y-32},violet,true);label(p,'Скрыт',violet);
     sprite.firstElementChild.style.opacity=.5;
     return play(sprite,[{opacity:1},{opacity:.05},{opacity:1}],410);
   }
   // Contact coincides with the start of the target recoil.
   const reach=k===1&&i===1?.79:.59;
   await play(sprite,[{transform:'none'},{transform:xy(-dir*16,3)+' scale(1.1,.85) rotate('+(-12*dir)+'deg)',offset:.57},{transform:xy(dx*reach,dy*reach-8)+' rotate('+(dir*18)+'deg)'}],190,0,'ease-in');
   play(sprite,[{transform:xy(dx*reach,dy*reach-8)+' rotate('+(dir*18)+'deg)'},{transform:'none'}],170);
 }
 function hurt(e,source){
   const p=point(e.pos),center={x:p.x,y:p.y-37},color=e.blocked?ice:gold;
   const dir=Math.sign(p.x-point(source.pos).x)||1,node=unit(e.id);
   const bars=node.querySelectorAll('rect');
   bars[1].setAttribute('width',64*e.hp/state(g.units[e.id]).hp);
   bars[2]?.setAttribute('width',Math.min(64,64*e.shield/state(g.units[e.id]).hp));
   node.querySelector('text:last-child').textContent=number(e.hp);
   sparks(center,color);
   const {el,go}=effect(center);
   draw(el,'path',{d:'M-61 -17L-23 -19L-30 -54L2 -27L29 -47L24 -16L62 -22L35 2L55 27L16 20L5 47L-13 22L-51 37L-30 6Z',fill:color});
   draw(el,'path',{d:'M-27 -12L-7 -8L4 -21L9 -5L33 0L12 7L5 24L-7 9L-26 13L-16 0Z',fill:'#fffbea',stroke:'none'});
   go([{transform:'scale(.32)'},{transform:'scale(1.1)',offset:.32},{transform:'scale(.73) rotate(14deg)',opacity:0}],210);
   label(p,e.n?'−'+number(e.n):'Щит!',e.n?'#fff4c2':ice);
   return play(bird(e.id),[low?{}:{filter:'brightness(3)'},{transform:xy(dir*20,-8)+' rotate('+(dir*15)+'deg)',offset:.32},{transform:xy(-dir*4,1)},{transform:'none'}],280);
 }
 let action;
 for(let j=0;j<events.length&&token===rev;j++){
   const e=events[j],node=unit(e.id);if(!node)continue;
   const p=point(e.pos??e.from);
   if(e.path){GameAudio.play('flap');await travel(e.id,[p,...e.path.map(point)],e.type==='raid')}
   else if(e.type==='act'){action=e;await strike(e)}
   else if(e.type==='hurt'){
     if(events[j-1]?.type==='hurt'&&events[j-1].id===e.id)await strike(action);
     GameAudio.play('hit');
     const hits=[hurt(e,action)];
     while(events[j+1]?.type==='hurt'&&events[j+1].id!==e.id)hits.push(hurt(events[++j],action));
     await Promise.all(hits);
   }else if(e.type==='out'){
     sparks({x:p.x,y:p.y-38},'#ffc170',true);
     await play(node,[{opacity:1},{opacity:0,transform:xy(p.x,p.y-40)}],320);
     node.style.opacity=0;
   }else if(e.type==='heal'&&e.n){GameAudio.play('skill');label(p,'+'+number(e.n),mint);await crest(p,mint,plus)}
   else if(e.type==='wait'){ring(p,gold);await label(p,'Ход окончен',gold)}
 }
 await Promise.all(labels);
}
return {help,start,select,pick,confirm,cancel,toolsMenu,wait,hover,leave,fold,sandbox,team,reboot,switchAI,rate,inspectDev,setDev,clearCD};
})();
