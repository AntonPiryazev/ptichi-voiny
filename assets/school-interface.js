
const SchoolGame=(()=>{
const E=Yard, Q=s=>document.querySelector(s);
let g=null, mode='move', chosen=null, first=null, planned=null, inspected=null, busy=false, manual=false, test=false, speed=1, timer=0, rev=0, dev=false, edit=0, devTree=false, treeBird=0, notice='', preview='', teams=null,scrollX=0,scrollY=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
const a=()=>g.units[g.active], subject=()=>g.units[g.reaction??g.active];
const human=()=>manual||!subject().side;
const allowed=()=>g&&!g.result&&!busy&&human();
const fmt=n=>Number(n.toFixed(1));
const point=p=>({x:61+(p%15+Math.floor(p/15)%2*.5)*97,y:317+Math.floor(p/15)*48.6});
function profile(k){return S.schoolBuilds?.[k]||E.fresh()}
function saveBuild(k,p){S.schoolBuilds||={};S.schoolBuilds[k]=p;save()}
function treeHTML(k,p,lab){
 const cb=lab?'labTalent':'talent';
 return '<div class="sy-tree"><h2>'+E.base[k].name+' · Специализации</h2><p>Уровень '+p.level+' / 10 · Очки '+(p.level-1-E.spent(p))+' / '+(p.level-1)+'</p><div class="sy-branches">'+E.books[k].map((branch,b)=>'<section><h3>'+branch[0]+'</h3>'+branch.slice(1).map((tier,t)=>'<div class="sy-tier"><b>'+['I','II','III','IV','V'][t]+'</b>'+[].concat(tier).map((entry,o)=>{
 const [name,desc]=entry.split('|'),owned=p.tree[b][t]===o,ready=p.tree[b].length===t&&E.spent(p)<p.level-1;
 return '<details class="'+(owned?'learned':ready?'learnable':'locked')+'"><summary title="'+desc+'">'+(owned?'✓ ':'')+name+'</summary><p>'+desc+'</p>'+(ready?'<button onclick="SchoolGame.'+cb+'('+b+','+t+','+o+')">Изучить</button>':'<small>'+(owned?'Изучен':'Заблокирован')+'</small>')+'</details>'
 }).join('')+'</div>').join('')+'</section>').join('')+'</div><button onclick="SchoolGame.'+(lab?'labReset':'resetTree')+'()">Сбросить таланты</button></div>';
}
function tree(k){if(B)return;treeBird=k;hideBird();show(treeHTML(k,profile(k),false)+'<button class="yellow" onclick="closeD();info('+k+')">К карточке</button>')}
function talent(b,t,o){if(B)return;let p=structuredClone(profile(treeBird));if(E.learn(p,treeBird,b,t,o))saveBuild(treeBird,p);tree(treeBird)}
function resetTree(){if(B)return;saveBuild(treeBird,{...E.fresh(),level:profile(treeBird).level});tree(treeBird)}
function start(sandbox=false){
 if(B&&!g)return;
 const left=[0,1].filter(k=>flightCount(k)>0);
 if(!left.length&&!sandbox){show(xbtn+'<h2>Кого отправить во двор?</h2><p>Для боя нужен голубь или воробей. Обеих птиц можно нанять в редакторе стаи.</p><button class="yellow" onclick="closeD();tab(&quot;gang&quot;)">К стае</button>');return}
 teams=[(left.length?left:[0,1]),[0,1]];manual=false;speed=1;dev=sandbox;restart(sandbox);
}
function restart(sandbox=true){
 clearTimeout(timer);rev++;busy=false;test=sandbox;devTree=false;edit=0;scrollX=scrollY=0;
 g=E.create(teams.map((team,side)=>team.map(k=>({k,build:side?E.fresh():profile(k)}))));B={schoolTactics:true};resetChoice();paint();schedule();
}
function resetChoice(){mode='move';chosen=first=planned=inspected=null;notice='';preview=''}
function wrap(result){
 clearTimeout(timer);rev++;const old=g,practice=S.own.includes(selected);
 if(result==='win'&&!test){for(const k of new Set(old.units.filter(u=>!u.side).map(u=>u.k))){const p=structuredClone(profile(k));p.level=Math.min(10,p.level+1);saveBuild(k,p)}
 if(!practice){S.own.push(selected);S.money+=reward(selected);save()}}
 const sandbox=test,log=old.log.join('\n');g=null;B=null;busy=false;render();
 show(xbtn+'<h2>'+(result==='win'?'Победа в школьном дворе':result==='loss'?'Двор удержал соперник':'Стая отступила')+'</h2><p>'+(sandbox?'Тестовый бой завершён.':result==='win'?(practice?'Тренировка окончена.':'Двор захвачен. Крошки +'+reward(selected)+'.')+' Участники получили уровень вплоть до десятого.':'Птицы вернулись в стаю.')+'</p><details><summary>Журнал боя</summary><pre class="sy-log">'+log+'</pre></details><button class="yellow" onclick="closeD()">На карту</button>')
}
function legalPaths(){
 const u=subject(),r=g.reaction!==null,b=mode==='bonus';
 if(!r&&(chosen!==null||(!b&&!u.move)||(b&&!u.bonus)))return new Map();
 return E.routes(g,u,r?E.skill(u,5).range:b?u.bonus:E.stats(u).move,r||b||!!(u.k&&E.has(u,0,4,1)),r)
}
function targetList(){return chosen===null?[]:E.targets(g,a(),chosen)}
function landingCells(){
 if(first===null||chosen===null||!a().k||![2,4].includes(chosen))return [];
 const v=g.units[first];return E.lands(g,a(),chosen===4?E.chain(g,a(),v).at(-1):v);
}
function lines(path){
 const group=Q('#sy-route');if(!group)return;
 group.innerHTML=path.length?'<polyline points="'+path.map(i=>{let p=point(i);return p.x+','+p.y}).join(' ')+'" fill="none" stroke="#fff4b7" stroke-width="6" stroke-dasharray="9 7" stroke-linecap="round"/>':'';
}
function forecast(u,v,i){
 const n=E.estimate(u,v,E.skill(u,i).power).net;return E.who(v)+' · базовый прогноз '+Math.max(1,Math.round(n*.9))+'–'+Math.max(1,Math.round(n*1.1))+' до перехвата · крит '+fmt(E.stats(u).crit*100)+'%';
}
function hover(p){
 if(!allowed())return;
 const path=legalPaths().get(p),v=E.spot(g,p);if(path)lines([subject().pos,...path]);else lines([]);
 const box=Q('#sy-hint');if(box)box.textContent=v&&chosen!==null&&v.side!==a().side&&targetList().includes(v)?forecast(a(),v,chosen):hint();
}
function aim(i,on){
 if(!g||busy)return;const u=a(),range=E.skill(u,i).range;
 Q('.sy-grid')?.querySelectorAll('[data-p]').forEach(n=>{const p=Number(n.dataset.p);n.classList.toggle('aim',on&&E.distance(u.pos,p)<=range&&((u.k&&(i===2||i===4))||E.sight(u.pos,p)))});
}
function hint(){
 if(notice)return notice;if(busy)return 'Выполняется действие…';
 if(g.reaction!==null)return 'Держи дистанцию · выбери клетку для отпрыгивания или пропусти его.';
 if(!human())return 'Противник выбирает действие.';
 if(first!==null&&chosen!==null){const v=g.units[first];return (a().k&&chosen===4?'Цепочка: '+E.chain(g,a(),v).map(t=>E.who(t)).join(' → '):v===a()?E.skill(a(),chosen).name:forecast(a(),v,chosen))+(landingCells().length&&planned===null?' · Выбери клетку приземления.':' · Подтверди действие.')}
 return chosen!==null?'Выбери красную цель.':mode==='bonus'?'Выбери клетку дополнительного перемещения.':'Выбери синюю клетку для движения или способность для действия.';
}
function detail(u){const s=E.stats(u);return '<b>'+E.who(u)+'</b><br>Здоровье '+u.hp+'/'+s.hp+' · Энергия '+u.energy+'/100<br>Атака '+fmt(s.atk)+' · Защита '+fmt(s.def)+' · Полёт '+s.move+' · Инициатива '+fmt(s.init)+'<br>Дальность '+s.range+' · Крит '+fmt(s.crit*100)+'% ×'+s.critPower+(Object.keys(u.fx).length?'<br>'+Object.entries(u.fx).map(([id,f])=>E.effects[id]+' ('+f.turns+' х.)').join(' · '):'')}
function skillText(u,i){
 const s=E.skill(u,i);return s.description+' Дальность '+(s.range===99?'всё поле':s.range)+' · Урон '+Math.round(s.power*100)+'% · Энергия '+s.cost+' · Перезарядка '+(u.cd[i]||0)+' / '+s.cd+'.';
}
function birdUI(u){
 const p=point(u.pos),s=E.stats(u),tags=Object.keys(u.fx).map(id=>({stance:'Щ',taunt:'!',bold:'↑',shield:'★',blind:'П',armor:'↓З',slow:'↓П',disarm:'×К',silence:'×У'})[id]).join(' ');
 return '<g data-u="'+u.id+'" class="sy-unit '+(u.side?'foe':'ally')+'" transform="translate('+p.x+' '+p.y+')" onclick="SchoolGame.pick('+u.pos+')"><title>'+E.who(u)+' · '+u.hp+' / '+s.hp+' · '+Object.keys(u.fx).map(k=>E.effects[k]).join(', ')+'</title><ellipse rx="39" ry="12" fill="#331b37" stroke="'+(a()===u?'#ffd645':u.side?'#ff755c':'#72dff3')+'" stroke-width="5"/><foreignObject x="-45" y="-86" width="90" height="84"><div xmlns="http://www.w3.org/1999/xhtml" class="school-bird bird-'+u.k+'"></div></foreignObject><rect x="-33" y="-99" width="66" height="9" rx="4" fill="#2b1324"/><rect x="-32" y="-98" width="'+(64*u.hp/s.hp)+'" height="7" rx="3" fill="'+(u.side?'#fc765c':'#78e0a4')+'"/><text y="-103">'+tags+'</text><text y="9">'+u.hp+'</text></g>';
}
function grid(){
 const path=legalPaths(),ts=targetList(),land=landingCells();let html='';
 for(let i=0;i<E.size;i++){
 const p=point(i),v=E.spot(g,i),block=E.blocks.has(i);
 const cl=block?'blocked':land.includes(i)?'landing':v&&ts.includes(v)?'target':path.has(i)&&human()?'reachable':'';
 html+='<g data-p="'+i+'" role="button" aria-label="'+(block?'Бетонная тумба':v?E.who(v):'Клетка '+(i+1))+'" tabindex="'+(human()&&(cl==='target'||cl==='landing'||cl==='reachable')?0:-1)+'" class="sy-cell '+cl+'" transform="translate('+p.x+' '+p.y+')" onpointerenter="SchoolGame.hover('+i+')" onfocus="SchoolGame.hover('+i+')" onclick="SchoolGame.pick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;){SchoolGame.pick('+i+')}"><polygon points="0,-32.4 48.5,-16.2 48.5,16.2 0,32.4 -48.5,16.2 -48.5,-16.2"/>'+(block?'<path d="M-32 10l5-31 45-6 13 9 2 28-48 7z" fill="#84606a" stroke="#311d32" stroke-width="4"/><path d="M-27-21l14 9 44-6M-13-12l-2 29" fill="none" stroke="#d19e88" stroke-width="3"/>':'')+'</g>';
 }
 return '<svg class="sy-grid" viewBox="0 0 1536 880" aria-label="Школьный двор: 15 на 11 клеток">'+html+'<g id="sy-route" pointer-events="none"></g>'+g.units.filter(u=>u.hp>0).sort((a,b)=>a.pos-b.pos).map(birdUI).join('')+'</svg>';
}
function button(label,command,ok=true){return '<button '+(!ok?'disabled ':'')+'onclick="SchoolGame.'+command+'">'+label+'</button>'}
function paint(){
 if(!g)return;const old=Q('.sy-scroll');if(old){scrollX=old.scrollLeft;scrollY=old.scrollTop}
 const u=a(),viewer=g.units[inspected]||subject(),enabled=allowed()&&g.reaction===null;
 const upcoming=[g.active,...g.queue];const queue=[...upcoming,...g.units.filter(v=>v.hp&&!upcoming.includes(v.id)).map(v=>v.id)].filter(id=>g.units[id].hp).map((id,i)=>'<span class="'+(g.units[id].side?'red':'blue')+(i===0?' current':!upcoming.includes(id)?' done':'')+'">'+E.base[g.units[id].k].name+' '+(id+1)+'</span>').join('');
 const panel=E.skills[u.k].map((s,i)=>'<button class="sy-ability '+(chosen===i?'sel':'')+(!E.available(g,u,i)&&i!==1?' dim':'')+'" title="'+skillText(u,i)+'" onmouseenter="SchoolGame.aim('+i+',true)" onmouseleave="SchoolGame.aim('+i+',false)" onclick="SchoolGame.select('+i+')">'+s[0]+'<small>'+(i===1?'Пассивная':i===4?'100 энергии':u.cd[i]?'Ещё '+u.cd[i]+' х.':i===5?'Стойка':i===0?'Атака':'Способность')+'</small></button>').join('');
 show('<section class="school-arena sy-arena"><div class="sy-top"><div class="yard-title" aria-label="Школьный двор"></div><strong>Раунд '+g.round+'</strong><div class="turn-banner '+(u.side?'hostile':'')+'">'+(u.side?'<b>Ход врага</b>':'')+'</div></div><div class="sy-queue">'+queue+'</div><div class="sy-scroll">'+grid()+'</div><div class="sy-dock"><div class="sy-stat">'+detail(viewer)+'</div><div class="sy-skills">'+panel+'</div><div class="sy-end">'+button('Ждать','wait()',enabled&&!u.used&&!u.waited&&g.queue.some(id=>g.units[id].hp))+button('Завершить ход','endTurn()',enabled)+button('Отступить','leave()',!busy)+'</div></div><div class="sy-actions"><span id="sy-hint">'+hint()+'</span>'+ (enabled&&u.bonus?button(mode==='bonus'?'Обычное движение':'Не поймаешь!','toggleBonus()')+button('Пропустить скачок','skipBonus()'):'')+(g.reaction!==null&&human()?button('Пропустить отпрыгивание','skipReact()'):'')+(chosen!==null?button('Отмена','cancel()'):'')+(first!==null&&(!landingCells().length||planned!==null)?button('Применить','confirm()'):'')+'</div><details class="sy-dev" '+(dev?'open':'')+' ontoggle="SchoolGame.fold(this.open)"><summary>Панель разработчика'+(test?' · тестовый бой':'')+'</summary>'+devHTML()+'</details></section>');
 const view=Q('.sy-scroll');view.scrollLeft=scrollX;view.scrollTop=scrollY;
}

function select(i){
 if(!allowed()||g.reaction!==null)return;const u=a();
 if(i===1||!E.available(g,u,i)){notice=E.skill(u,i).name+' · '+skillText(u,i);paint();return}
 chosen=i;first=planned=null;notice=skillText(u,i);const ts=targetList();if(ts.length===1&&ts[0]===u){first=u.id;notice=''}paint()
}
function cancel(){if(!allowed())return;resetChoice();paint()}
function pick(p){
 if(!g||busy)return;const v=E.spot(g,p);
 if(!allowed()){if(v){inspected=v.id;paint()}return}
 if(landingCells().includes(p)){planned=p;notice='';paint();lines([subject().pos,...(chosen===4?E.chain(g,a(),g.units[first]).map(v=>v.pos):[g.units[first].pos]),p]);return}
 if(chosen!==null&&v&&targetList().includes(v)){first=v.id;planned=null;notice='';paint();if(a().k&&chosen===4)lines([a().pos,...E.chain(g,a(),v).map(t=>t.pos)]);return}
 if(v){inspected=v.id;notice=detail(v).replace(/<[^>]+>/g,' ');paint();return}
 if(legalPaths().has(p))run(()=>E.step(g,subject(),p,g.reaction!==null?'react':mode));
}
function confirm(){if(allowed()&&chosen!==null&&first!==null)run(()=>E.cast(g,a(),chosen,g.units[first],planned))}
function mustProvoke(){
 const u=a(),v=E.provoker(g,u);return v&&((u.action&&[0,2,3,4].some(i=>E.targets(g,u,i).includes(v)))||(u.move&&E.routes(g,u,E.stats(u).move,false).size));
}
function endTurn(){if(allowed()&&g.reaction===null){if(mustProvoke()){notice='Провокация: атакуй голубя или приблизься к нему.';paint();return}run(()=>E.end(g))}}
function wait(){if(allowed()&&g.reaction===null)run(()=>E.end(g,true))}
function toggleBonus(){if(!allowed()||!a().bonus)return;const b=mode==='bonus';resetChoice();mode=b?'move':'bonus';paint()}
function skipBonus(){if(!allowed())return;a().bonus=0;cancel()}
function skipReact(){if(allowed()&&g.reaction!==null)run(()=>{g.reaction=g.reactions.shift()??null;return true})}
function leave(){if(!busy&&g)wrap('retreat')}
function fold(open){dev=open}
function devHTML(){
 if(!test)return '<p>Тестовая копия боя. Состав и результаты не записываются в кампанию.</p>'+button('Начать тестовый бой','sandbox()',!busy);
 const u=g.units[edit]||a();
 const opt=(value,text,sel)=>'<option value="'+value+'" '+(sel?'selected':'')+'>'+text+'</option>';
 const teamSelect=(side)=>'<label>'+(side?'Красные':'Синие')+' '+Array.from({length:5},(_,i)=>'<select aria-label="Место '+(i+1)+'" onchange="SchoolGame.team('+side+','+i+',this.value)">'+[-1,0,1].map(k=>opt(k,k<0?'Пусто':E.base[k].name,k===(teams[side][i]??-1))).join('')+'</select>').join('')+'</label>';
 return '<fieldset '+(busy?'disabled':'')+'><legend>Тестовая копия</legend>'+teamSelect(0)+teamSelect(1)+button('Перезапустить с этим составом','reboot()')+'<label><input type="checkbox" '+(manual?'checked':'')+' onchange="SchoolGame.switchAI(this.checked)"> Ручное управление обеими стаями</label><label>Скорость <select onchange="SchoolGame.rate(this.value)">'+[.5,1,2,4,10].map(v=>opt(v,'×'+v,v===speed)).join('')+'</select></label><label>Птица <select onchange="SchoolGame.inspectDev(this.value)">'+g.units.map(v=>opt(v.id,E.who(v),u===v)).join('')+'</select></label><label>Здоровье <input id="sy-life" type="number" min="0" max="'+E.stats(u).hp+'" value="'+u.hp+'"></label><label>Энергия <input id="sy-energy" type="number" min="0" max="100" value="'+u.energy+'"></label><label>Уровень <input id="sy-level" type="number" min="1" max="10" value="'+u.build.level+'"></label>'+button('Применить значения','setDev()')+button('Сбросить перезарядки','clearCD()')+button('Выдать очко','grant()')+button('Дерево талантов','labOpen()')+(devTree?treeHTML(u.k,u.build,true):'')+'</fieldset><details><summary>Журнал боя ('+g.log.length+')</summary><pre class="sy-log">'+g.log.join('\n')+'</pre></details>';
}
function sandbox(){if(!busy&&g){dev=true;manual=true;restart(true)}}
function canEdit(){return !!g&&test&&!busy}
function team(side,i,value){if(canEdit())teams[side][i]=Number(value)}
function reboot(){if(!canEdit())return;const next=teams.map(t=>t.filter(k=>[0,1].includes(k)));if(next.some(t=>!t.length)){notice='Нужна хотя бы одна птица с каждой стороны.';paint();return}teams=next;restart()}
function switchAI(on){if(canEdit()){manual=on;clearTimeout(timer);resetChoice();paint();schedule()}}
function rate(v){if(canEdit())speed=clamp(v,.5,10)}
function inspectDev(v){if(canEdit()){edit=Number(v);paint()}}
function setDev(){if(!canEdit())return;const u=g.units[edit];if(!u.hp){notice='Выбывшую птицу можно вернуть при перезапуске боя.';paint();return}
 const lvl=clamp(Math.trunc(Q('#sy-level').value),1,10);if(E.spent(u.build)>lvl-1)u.build=E.fresh();u.build.level=lvl;u.energy=clamp(Math.round(Q('#sy-energy').value),0,100);u.hp=clamp(Math.round(Q('#sy-life').value),0,E.stats(u).hp);
 g.log.push('Тест · параметры '+E.who(u)+' обновлены');if(!u.hp&&g.reaction===u.id)g.reaction=null;if(!u.hp&&g.active===u.id)E.next(g);settle()}
function clearCD(){if(canEdit()){g.units[edit].cd={};paint()}}
function grant(){if(canEdit()){const p=g.units[edit].build;p.level=Math.min(10,p.level+1);paint()}}
function labOpen(){if(canEdit()){devTree=!devTree;paint()}}
function labTalent(b,t,o){if(canEdit()){const u=g.units[edit];E.learn(u.build,u.k,b,t,o);paint()}}
function labReset(){if(canEdit()){const u=g.units[edit];u.build={...E.fresh(),level:u.build.level};u.hp=Math.min(u.hp,E.stats(u).hp);paint()}}
function schedule(){
 clearTimeout(timer);
 if(!g||busy||g.result||human())return;
 timer=setTimeout(()=>{if(g&&!busy&&!human())run(()=>{E.ai(g);return true})},Math.max(120,500/speed));
}
function settle(){
 if(!g)return;
 while(g.reaction!==null&&(!g.units[g.reaction].hp||!E.routes(g,g.units[g.reaction],E.skill(g.units[g.reaction],5).range,true,true).size))g.reaction=g.reactions.shift()??null;
 if(g.units.filter(u=>u.hp>0).every(u=>!u.side))g.result='win';
 if(g.units.filter(u=>u.hp>0).every(u=>u.side))g.result='loss';
 if(g.result){wrap(g.result);return}
 if(!a().hp&&g.reaction===null)E.next(g);
 resetChoice();paint();schedule();
}
async function run(command){
 if(busy||!g)return;const token=rev,old=g;busy=true;clearTimeout(timer);
 try{const id=g.active;
 if(command()!==false){if(g.units[id].waited&&id!==g.active&&g.units[id].round===g.round&&!g.units[id].used&&!g.events.length)g.events.push({type:'wait',id,pos:g.units[id].pos});
 Q('.sy-arena')?.setAttribute('aria-busy','true');for(const e of g.events.splice(0)){if(token!==rev)return;await animate(e)}
 }}finally{if(g===old&&token===rev){busy=false;settle()}}
}
async function animate(e){
 const svg=Q('.sy-grid'),node=svg?.querySelector('[data-u="'+e.id+'"]');if(!node||document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const p=point(e.from??e.pos),target=point(e.at??e.pos),sprite=node.querySelector('foreignObject');
 const xy=(x,y)=>'translate('+x+'px,'+y+'px)';
 const play=(el,frames,ms,extra={})=>el.animate(frames,{duration:ms/speed,easing:'ease-in-out',...extra}).finished.catch(()=>{});
 const burst=(txt,color,x,y)=>{const label=document.createElementNS(svg.namespaceURI,'text');label.setAttribute('x',x);label.setAttribute('y',y);label.setAttribute('class','sy-pop');label.style.fill=color;label.textContent=txt;svg.append(label);return play(label,[{opacity:0,transform:xy(0,8)},{opacity:1,offset:.18},{opacity:1,offset:.72},{opacity:0,transform:xy(0,-38)}],450).finally(()=>label.remove())};
 if(e.path){
 let origin=p;for(const cell of e.path){const dest=point(cell),high=['raid','sweep'].includes(e.type)?64:e.type==='push'?8:22;
 if(['raid','sweep','dodge'].includes(e.type)){
 const trail=document.createElementNS(svg.namespaceURI,'path');trail.setAttribute('d','M'+origin.x+' '+(origin.y-26)+' Q'+((origin.x+dest.x)/2)+' '+(Math.min(origin.y,dest.y)-85)+' '+dest.x+' '+(dest.y-26));trail.setAttribute('class','sy-trail');svg.append(trail);
 play(trail,[{opacity:.9},{opacity:0}],360).finally(()=>trail.remove());
 for(let j=0;j<3;j++){const feather=document.createElementNS(svg.namespaceURI,'path');feather.setAttribute('d','M0 0Q-5 -14 14 -21Q17 -7 0 0Z');feather.setAttribute('class','sy-feather');svg.append(feather);play(feather,[{transform:xy(origin.x+j*7,origin.y-15),opacity:1},{transform:xy(origin.x-15+j*17,origin.y-48+j*8)+' rotate(35deg)',opacity:0}],350).finally(()=>feather.remove())}
 }
 await play(node,[{transform:xy(origin.x,origin.y)},{transform:xy((origin.x+dest.x)/2,(origin.y+dest.y)/2-high)},{transform:xy(dest.x,dest.y)}],e.type==='push'?135:['raid','sweep'].includes(e.type)?300:150);
 node.setAttribute('transform','translate('+dest.x+' '+dest.y+')');origin=dest}return;
 }
 if(e.type==='hurt'){await Promise.all([play(sprite,[{filter:'brightness(2)'},{transform:xy(-8,0)},{transform:xy(7,0)},{transform:'none'}],230),burst((e.crit?'КРИТ! ':'')+'−'+e.n,e.crit?'#ffbf35':'#fff0cc',p.x,p.y-78)]);return}
 if(e.type==='out'){await play(node,[{opacity:1},{opacity:0}],260);node.style.opacity=0;return}
 if(e.type==='wait'){await Promise.all([play(sprite,[{transform:'none'},{transform:'translateY(-8px) rotate(5deg)'},{transform:'none'}],340),burst('Жду!', '#ffc85b',p.x,p.y-80)]);return}
 const words={taunt:'Ну давай!',wave:'За стаю! +'+(e.n||0),crash:'БАХ!',stance:'Стойка',counter:'Ответ!',wait:'Жду!',dust:'ПШШ!',whirl:'ШУХ!',shoulder:'БУМ!'};
 const dx=target.x-p.x,dy=target.y-p.y;
 const frames=e.type==='wave'||e.type==='taunt'?[{transform:'scale(1)'},{transform:'scale(1.24) rotate(-8deg)'},{transform:'scale(1)'}]:e.type==='stance'?[{transform:'none'},{transform:'scale(1.14,.86)'},{transform:'none'}]:[{transform:'none'},{transform:xy(-dx*.06,-6)+' rotate(-5deg)'},{transform:xy(dx*(e.type==='whirl'?.95:.48),dy*(e.type==='whirl'?.95:.48))},{transform:'none'}];
 const jobs=[play(sprite,frames,300)];
 if(words[e.type])jobs.push(burst(words[e.type],e.type==='wave'?'#ffdf67':'#ffb96a',target.x,target.y-65));
 if(e.type==='wave'||e.type==='dust'||e.type==='whirl'||e.type==='taunt'){
 const ring=document.createElementNS(svg.namespaceURI,'ellipse');ring.setAttribute('cx',target.x);ring.setAttribute('cy',target.y-18);ring.setAttribute('rx',e.type==='wave'?400:90);ring.setAttribute('ry',e.type==='wave'?190:44);ring.setAttribute('class','sy-wave '+e.type);svg.append(ring);jobs.push(play(ring,[{transform:'scale(.1)',opacity:.95},{transform:'scale(1)',opacity:0}],420).finally(()=>ring.remove()))}
 if(['crash','shoulder'].includes(e.type))jobs.push(play(svg,[{transform:'none'},{transform:xy(4,-2)},{transform:xy(-4,1)},{transform:'none'}],180));
 await Promise.all(jobs);
}
return {start,tree,talent,resetTree,select,pick,confirm,cancel,endTurn,wait,toggleBonus,skipBonus,skipReact,hover,aim,leave,fold,sandbox,team,reboot,switchAI,rate,inspectDev,setDev,clearCD,grant,labOpen,labTalent,labReset};
})();
