const SchoolGame=(()=>{
const E=Yard,Q=s=>document.querySelector(s);
let g=null,chosen=null,first=null,planned=null,inspected=null,busy=false,manual=false,test=false,speed=1,timer=0,rev=0,dev=false,edit=0,notice='',teams=null,menu=false;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
const a=()=>g.units[g.active], human=()=>manual||!a().side, allowed=()=>g&&!g.result&&!busy&&human();
const point=p=>({x:61+(p%15+Math.floor(p/15)%2*.5)*97,y:317+Math.floor(p/15)*48.6});

function resetChoice(){chosen=first=planned=inspected=null;menu=false;notice=''}
function start(sandbox=false){
 if(B)return;
 const left=S.lineup.filter(k=>Number.isInteger(k)&&E.base[k]);
 if(!left.length&&!sandbox){show(xbtn+'<h2>Кого отправить во двор?</h2><p>Добавь птицу в действующую стаю.</p><button class="yellow" onclick="closeD();tab(&quot;gang&quot;)">К стае</button>');return}
 teams=[left.length?left:[0,1],[0,1]];manual=sandbox;speed=1;dev=sandbox;restart(sandbox)
}
function restart(sandbox=true){clearTimeout(timer);rev++;busy=false;test=sandbox;edit=0;g=E.create(teams);B={schoolTactics:true};resetChoice();paint();schedule()}
function wrap(result){clearTimeout(timer);if(result==='win'&&!test&&!S.own.includes(selected)){S.own.push(selected);S.money+=reward(selected);save()}
 g=B=null;busy=false;render();show(xbtn+'<h2>'+(result==='win'?'Победа в школьном дворе':result==='loss'?'Двор удержал соперник':'Стая отступила')+'</h2><button class="yellow" onclick="closeD()">На карту</button>')}
function legalPaths(){return chosen===null&&!a().walked&&human()?E.routes(g,a()):new Map()}
function choices(){return chosen===null?[]:E.options(g,a(),chosen)}
function lines(path){
 const group=Q('#sy-route');if(!group)return;
 group.innerHTML=path.length?'<polyline points="'+path.map(i=>{let p=point(i);return p.x+','+p.y}).join(' ')+'" fill="none" stroke="#fff4b7" stroke-width="6" stroke-dasharray="9 7" stroke-linecap="round"/>':'';
}

function hover(p){
 const path=legalPaths().get(p)||(chosen===null&&E.spot(g,p)?E.options(g,a(),0).find(o=>o.p===p)?.path:null)||choices().find(o=>o.p===first&&o.extra===p)?.path;
 lines(path?[a().pos,...path]:[]);
 if(chosen===1&&a().k===2)markRain(first??p)
}
function markRain(p){Q('.sy-grid')?.querySelectorAll('[data-p]').forEach(n=>n.classList.toggle('rain-area',p!==null&&E.distance(a().pos,p)<=6&&E.distance(p,+n.dataset.p)<=1))}
const number=n=>Number(n.toFixed(2));
function birdUI(u){
 const p=point(u.pos),s=E.base[u.k],shield=u.shield?'<rect x="-32" y="-89" width="'+(64*u.shield/(s.hp*.25))+'" height="5" rx="2" fill="#82dcff"/>':'',tags=[u.shield?'Щит '+number(u.shield):'',u.hidden?'Скрыт':'',u.locked?'Замок '+u.locked:'',u.boost?'↑ '+u.boost:'',u.regen?'✚ '+u.regen:''].filter(Boolean).join(' · ');
 return '<g data-u="'+u.id+'" class="sy-unit '+(u.side?'foe':'ally')+'" transform="translate('+p.x+' '+p.y+')" onpointerenter="SchoolGame.hover('+u.pos+')" onclick="SchoolGame.pick('+u.pos+')"><title>'+E.who(u)+' · '+number(u.hp)+' / '+s.hp+' · '+tags+'</title><ellipse rx="39" ry="12" fill="#331b37" stroke="'+(a()===u?'#ffd645':u.side?'#ff755c':'#72dc94')+'" stroke-width="5"/><foreignObject x="-45" y="-86" width="90" height="84"><div xmlns="http://www.w3.org/1999/xhtml" class="school-bird bird-'+u.k+'"></div></foreignObject><rect x="-33" y="-99" width="66" height="9" rx="4" fill="#2b1324"/><rect x="-32" y="-98" width="'+(64*u.hp/s.hp)+'" height="7" rx="3" fill="'+(u.side?'#fc765c':'#78e0a4')+'"/>'+shield+'<text y="-103">'+tags+'</text><text y="9">'+number(u.hp)+'</text></g>';
}
function grid(){
 const path=legalPaths(),opts=chosen===null&&human()?E.options(g,a(),0):choices(),ts=new Set(opts.map(o=>o.p)),land=opts.filter(o=>o.p===first).map(o=>o.extra);let html='';
 for(let i=0;i<E.size;i++){
 const p=point(i),v=E.spot(g,i),block=E.blocks.has(i);
 const cl=v===a()?'active':land.includes(i)?'landing':ts.has(i)?'target':block?'blocked':path.has(i)&&human()?'reachable':'';
 html+='<g data-p="'+i+'" role="button" aria-label="'+(block?'Бетонная тумба':v?E.who(v):'Клетка '+(i+1))+'" tabindex="'+(human()&&(cl==='active'||cl==='target'||cl==='landing'||cl==='reachable')?0:-1)+'" class="sy-cell '+cl+'" transform="translate('+p.x+' '+p.y+')" onpointerenter="SchoolGame.hover('+i+')" onfocus="SchoolGame.hover('+i+')" onclick="SchoolGame.pick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;){SchoolGame.pick('+i+')}"><polygon points="0,-32.4 48.5,-16.2 48.5,16.2 0,32.4 -48.5,16.2 -48.5,-16.2"/>'+(block?'<path d="M-32 10l5-31 45-6 13 9 2 28-48 7z" fill="#84606a" stroke="#311d32" stroke-width="4"/><path d="M-27-21l14 9 44-6M-13-12l-2 29" fill="none" stroke="#d19e88" stroke-width="3"/>':'')+'</g>';
 }
 return '<svg class="sy-grid" viewBox="0 0 1536 866" aria-label="Школьный двор: 15 на 11 клеток"><foreignObject width="1536" height="866" pointer-events="none"><div xmlns="http://www.w3.org/1999/xhtml" class="sy-backdrop"></div></foreignObject>'+html+'<g id="sy-route" pointer-events="none"></g>'+g.units.filter(u=>u.hp>0).sort((a,b)=>a.pos-b.pos).map(birdUI).join('')+'</svg>';
}
function button(label,command,ok=true){return '<button '+(!ok?'disabled ':'')+'onclick="SchoolGame.'+command+'">'+label+'</button>'}
function positionMenu(){
 const pop=Q('.sy-popup'),arena=Q('.sy-arena'),bird=Q('[data-u="'+g?.active+'"]');
 if(!pop||!bird)return;
 const b=bird.getBoundingClientRect(),r=arena.getBoundingClientRect();
 if(chosen!==null){pop.style.left='4px';pop.style.top=(Q('.sy-top').offsetHeight+4)+'px';return}
 pop.style.left=clamp(b.right+pop.offsetWidth+4<=r.right?b.right-r.left+4:b.left-r.left-pop.offsetWidth-4,4,r.width-pop.offsetWidth-4)+'px';
 pop.style.top=clamp(b.top-r.top,4,r.height-pop.offsetHeight-4)+'px';
}
window.addEventListener('resize',positionMenu);
function paint(advance=false){
 if(!g)return;
 const u=a(),turn=u.side?'Ход врага':'Твой ход';
 const portraits=E.preview(g).map((id,i)=>{
   const v=g.units[id],label=(v.side?'Противник':'Союзник')+' · '+E.base[v.k].name;
   return '<span class="sy-portrait '+(v.side?'enemy ':'')+(i===0?'current':'')+'" title="'+label+'" aria-label="'+label+'"><i class="bird-'+v.k+'"></i></span>';
 }).join('');
 const tiles=[0,1,2].map(i=>{
   const skill=E.skill(u,i);
   const name=i?skill.name:'Атака',mark=i?'0'+i:'⚔';
   return button('<b aria-hidden="true">'+mark+'</b><span>'+name+(u.cd[i]?' · '+u.cd[i]+' х.':'')+'</span>','select('+i+')',E.available(g,u,i)&&choicesFor(i));
 }).join('')+button('<b aria-hidden="true">⌛</b><span>Ждать</span>','wait()');
 const pop=menu?tiles:chosen!==null?
   '<strong>'+E.skill(u,chosen).name+'</strong><small>'+(u.k===3&&chosen===2?(first===null?'Выбери первого противника':'Выбери второго противника'):u.k===1&&chosen===1&&first!==null?'Выбери клетку для разгона':u.k===2&&chosen===1?'Выбери область удара':'Выбери цель')+'</small>'+
   (u.k===2&&chosen===1&&first!==null?button('Ударить','confirm()'):'')+button('Отмена','cancel()'):'';
 show('<section class="school-arena sy-arena"><div class="sy-top"><button class="yard-title" aria-label="Школьный двор, раунд '+g.round+'. Меню боя" onclick="SchoolGame.toolsMenu()"><span>Раунд '+g.round+'</span></button><div class="sy-queue '+(advance?'advance':'')+'" aria-label="Очередь ходов">'+portraits+'</div><div class="turn-banner '+(u.side?'hostile':'')+'" aria-label="'+turn+'">'+(u.side?'<b>Ход врага</b>':'')+'</div></div><div class="sy-scroll">'+grid()+'</div>'+(pop?'<div class="sy-popup '+(menu?'sy-tiles':'')+'">'+pop+'</div>':'')+(dev?'<aside class="sy-tools">'+button('Закрыть','toolsMenu()')+button('Отступить','leave()',!busy)+devHTML()+'</aside>':'')+'</section>');
 positionMenu();if(u.k===2&&chosen===1&&first!==null)markRain(first);
}
function choicesFor(i){return E.options(g,a(),i).length>0}
function toolsMenu(){if(!busy){dev=!dev;paint();schedule()}}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&allowed()&&(menu||chosen!==null)){e.preventDefault();cancel()}
});
function select(i){
 if(!allowed()||!E.available(g,a(),i))return;
 resetChoice();chosen=i;
 if((a().k<=1&&i===2)||(a().k===4&&i===1)){run(()=>E.cast(g,a(),i,a().pos));return}
 paint();
}
function cancel(){if(allowed()){const reopen=chosen!==null||!!a().walked;resetChoice();menu=reopen;paint()}}
function pick(p){
 if(!allowed()||dev)return;
 const u=a();
 if(chosen===null){
   if(p===u.pos){menu=!!u.walked||!menu;paint();return}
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
 const teamSelect=(side)=>'<label>'+(side?'Красные':'Синие')+' '+Array.from({length:5},(_,i)=>'<select aria-label="Место '+(i+1)+'" onchange="SchoolGame.team('+side+','+i+',this.value)">'+[-1,0,1,2,3,4].map(k=>opt(k,k<0?'Пусто':E.base[k].name,k===(teams[side][i]??-1))).join('')+'</select>').join('')+'</label>';
 return '<fieldset '+(busy?'disabled':'')+'><legend>Тестовая копия</legend>'+teamSelect(0)+teamSelect(1)+button('Перезапустить с этим составом','reboot()')+'<label><input type="checkbox" '+(manual?'checked':'')+' onchange="SchoolGame.switchAI(this.checked)"> Ручное управление обеими стаями</label><label>Скорость <select onchange="SchoolGame.rate(this.value)">'+[.5,1,2,4,10].map(v=>opt(v,'×'+v,v===speed)).join('')+'</select></label><label>Птица <select onchange="SchoolGame.inspectDev(this.value)">'+g.units.map(v=>opt(v.id,E.who(v),u===v)).join('')+'</select></label><label>Здоровье <input id="sy-life" type="number" min="0" max="'+E.base[u.k].hp+'" value="'+u.hp+'"></label>'+button('Применить значения','setDev()')+button('Сбросить перезарядки','clearCD()')+'</fieldset><details><summary>Журнал боя ('+g.log.length+')</summary><pre class="sy-log">'+g.log.join('\n')+'</pre></details>';
}
function sandbox(){if(!busy&&g){dev=true;manual=true;restart(true)}}
function canEdit(){return !!g&&test&&!busy}
function team(side,i,value){if(canEdit())teams[side][i]=Number(value)}
function reboot(){if(!canEdit())return;const next=teams.map(t=>t.filter(k=>E.base[k]));if(next.some(t=>!t.length)){notice='Нужна хотя бы одна птица с каждой стороны.';paint();return}teams=next;restart()}
function switchAI(on){if(canEdit()){manual=on;clearTimeout(timer);resetChoice();paint();schedule()}}
function rate(v){if(canEdit())speed=clamp(v,.5,10)}
function inspectDev(v){if(canEdit()){edit=Number(v);paint()}}
function setDev(){if(!canEdit())return;const u=g.units[edit];if(!u.hp){notice='Выбывшую птицу можно вернуть при перезапуске боя.';paint();return}
 u.hp=clamp(Math.round(Q('#sy-life').value),0,E.base[u.k].hp);
 g.log.push('Тест · параметры '+E.who(u)+' обновлены');if(!u.hp&&g.active===u.id)E.next(g);settle()}
function clearCD(){if(canEdit()){g.units[edit].cd=[0,0,0];paint()}}
function schedule(){
 clearTimeout(timer);
 if(!g||busy||dev||g.result||human())return;
 timer=setTimeout(()=>{if(g&&!busy&&!human())run(()=>{E.ai(g);return true})},Math.max(120,500/speed));
}

function settle(advance=false){if(E.outcome(g)){wrap(g.result);return}resetChoice();menu=human()&&!!a().walked;paint(advance&&!a().walked);schedule()}
async function run(command){
 if(busy||!g)return;const token=rev,old=g;busy=true;clearTimeout(timer);
 let success=false;
 try{
   success=command()!==false;
   if(success){
     Q('.sy-popup')?.remove();
     Q('.sy-arena')?.setAttribute('aria-busy','true');
     for(const e of g.events.splice(0)){if(token!==rev)return;await animate(e)}
   }
 }finally{if(g===old&&token===rev){busy=false;if(success)settle(true);else schedule()}}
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
 if(e.type==='heal'){if(e.n)await burst('+'+number(e.n),'#9affab',p.x,p.y-78);return}
 if(e.type==='hurt'){await Promise.all([play(sprite,[{filter:'brightness(2)'},{transform:xy(-8,0)},{transform:xy(7,0)},{transform:'none'}],230),burst((e.crit?'КРИТ! ':'')+'−'+number(e.n),e.crit?'#ffbf35':'#fff0cc',p.x,p.y-78)]);return}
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
return {start,select,pick,confirm,cancel,toolsMenu,wait,hover,leave,fold,sandbox,team,reboot,switchAI,rate,inspectDev,setDev,clearCD};
})();
