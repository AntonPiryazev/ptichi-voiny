const SchoolGame=(()=>{
const E=Yard,Q=s=>document.querySelector(s);
let g=null,chosen=null,first=null,planned=null,inspected=null,busy=false,manual=false,test=false,speed=1,timer=0,rev=0,dev=false,edit=0,notice='',teams=null,scrollX=0,scrollY=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
const a=()=>g.units[g.active], human=()=>manual||!a().side, allowed=()=>g&&!g.result&&!busy&&human();
const point=p=>({x:61+(p%15+Math.floor(p/15)%2*.5)*97,y:317+Math.floor(p/15)*48.6});

function resetChoice(){chosen=first=planned=inspected=null;notice=''}
function start(sandbox=false){
 if(B)return;
 const left=S.lineup.filter(k=>Number.isInteger(k)&&E.base[k]);
 if(!left.length&&!sandbox){show(xbtn+'<h2>Кого отправить во двор?</h2><p>Выбери голубя, воробья, ворону или сороку.</p><button class="yellow" onclick="closeD();tab(&quot;gang&quot;)">К стае</button>');return}
 teams=[left.length?left:[0,1],[0,1]];manual=sandbox;speed=1;dev=sandbox;restart(sandbox)
}
function restart(sandbox=true){clearTimeout(timer);rev++;busy=false;test=sandbox;edit=0;g=E.create(teams);B={schoolTactics:true};resetChoice();paint();schedule()}
function wrap(result){clearTimeout(timer);if(result==='win'&&!test&&!S.own.includes(selected)){S.own.push(selected);S.money+=reward(selected);save()}
 g=B=null;busy=false;render();show(xbtn+'<h2>'+(result==='win'?'Победа в школьном дворе':result==='loss'?'Двор удержал соперник':'Стая отступила')+'</h2><button class="yellow" onclick="closeD()">На карту</button>')}
function legalPaths(){return chosen===null&&a().move&&human()?E.routes(g,a()):new Map()}
function choices(){return chosen===null?[]:E.options(g,a(),chosen)}
function lines(path){
 const group=Q('#sy-route');if(!group)return;
 group.innerHTML=path.length?'<polyline points="'+path.map(i=>{let p=point(i);return p.x+','+p.y}).join(' ')+'" fill="none" stroke="#fff4b7" stroke-width="6" stroke-dasharray="9 7" stroke-linecap="round"/>':'';
}

function hover(p){
 const path=legalPaths().get(p)||choices().find(o=>o.p===first&&o.extra===p)?.path;
 lines(path?[a().pos,...path]:[]);
 if(chosen===1&&a().k===2)markRain(first??p)
}
function markRain(p){Q('.sy-grid')?.querySelectorAll('[data-p]').forEach(n=>n.classList.toggle('rain-area',p!==null&&E.distance(a().pos,p)<=6&&E.distance(p,+n.dataset.p)<=1))}
function hint(){
 if(notice)return notice;if(!human())return 'Противник выбирает действие.';
 if(chosen===null)return 'Выбери клетку для движения или действие.';
 if(first===null)return E.skill(a(),chosen).text+' Выбери цель.';
 const options=choices().filter(o=>o.p===first);
 if(options[0]?.extra!==undefined&&planned===null)return a().k===3?'Выбери второго противника.':'Выбери клетку для завершения разгона.';
 const u=a(),v=E.spot(g,first),o=options.find(opt=>opt.extra===(planned??undefined));
 let forecast='';
 if(v&&chosen===0)forecast=' · Урон '+E.damage(u,v);
 if(v&&chosen===1&&u.k===0)forecast=' · Два удара по '+E.damage(u,v,.9);
 if(v&&chosen===1&&u.k===1&&o)forecast=' · '+o.path.length+' кл. · Урон '+E.damage(u,v,1+o.path.length*.1);
 return E.skill(u,chosen).name+forecast+' · Подтверди действие.';
}
function detail(u){const s=E.base[u.k];return '<b>'+s.name+' · '+s.role+'</b><br>Здоровье '+u.hp+'/'+s.hp+' · Защита '+s.def+'%<br>Атака '+s.atk+' · Ход '+s.move+' · Инициатива '+s.init+' · Дальность '+s.range+(u.shield?'<br>Щит '+u.shield:'')+(u.hidden?' · Скрытность':'')+(u.locked?' · Блокировка '+u.locked:'')}
function birdUI(u){
 const p=point(u.pos),s=E.base[u.k],tags=[u.shield?'Щит '+u.shield:'',u.hidden?'Скрыт':'',u.locked?'Замок '+u.locked:''].filter(Boolean).join(' · ');
 return '<g data-u="'+u.id+'" class="sy-unit '+(u.side?'foe':'ally')+'" transform="translate('+p.x+' '+p.y+')" onclick="SchoolGame.pick('+u.pos+')"><title>'+E.who(u)+' · '+u.hp+' / '+s.hp+' · '+tags+'</title><ellipse rx="39" ry="12" fill="#331b37" stroke="'+(a()===u?'#ffd645':u.side?'#ff755c':'#72dff3')+'" stroke-width="5"/><foreignObject x="-45" y="-86" width="90" height="84"><div xmlns="http://www.w3.org/1999/xhtml" class="school-bird bird-'+u.k+'"></div></foreignObject><rect x="-33" y="-99" width="66" height="9" rx="4" fill="#2b1324"/><rect x="-32" y="-98" width="'+(64*u.hp/s.hp)+'" height="7" rx="3" fill="'+(u.side?'#fc765c':'#78e0a4')+'"/><text y="-103">'+tags+'</text><text y="9">'+u.hp+'</text></g>';
}
function grid(){
 const path=legalPaths(),opts=choices(),ts=new Set(opts.map(o=>o.p)),land=opts.filter(o=>o.p===first).map(o=>o.extra);let html='';
 for(let i=0;i<E.size;i++){
 const p=point(i),v=E.spot(g,i),block=E.blocks.has(i);
 const cl=land.includes(i)?'landing':ts.has(i)?'target':block?'blocked':path.has(i)&&human()?'reachable':'';
 html+='<g data-p="'+i+'" role="button" aria-label="'+(block?'Бетонная тумба':v?E.who(v):'Клетка '+(i+1))+'" tabindex="'+(human()&&(cl==='target'||cl==='landing'||cl==='reachable')?0:-1)+'" class="sy-cell '+cl+'" transform="translate('+p.x+' '+p.y+')" onpointerenter="SchoolGame.hover('+i+')" onfocus="SchoolGame.hover('+i+')" onclick="SchoolGame.pick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;){SchoolGame.pick('+i+')}"><polygon points="0,-32.4 48.5,-16.2 48.5,16.2 0,32.4 -48.5,16.2 -48.5,-16.2"/>'+(block?'<path d="M-32 10l5-31 45-6 13 9 2 28-48 7z" fill="#84606a" stroke="#311d32" stroke-width="4"/><path d="M-27-21l14 9 44-6M-13-12l-2 29" fill="none" stroke="#d19e88" stroke-width="3"/>':'')+'</g>';
 }
 return '<svg class="sy-grid" viewBox="0 0 1536 880" aria-label="Школьный двор: 15 на 11 клеток">'+html+'<g id="sy-route" pointer-events="none"></g>'+g.units.filter(u=>u.hp>0).sort((a,b)=>a.pos-b.pos).map(birdUI).join('')+'</svg>';
}
function button(label,command,ok=true){return '<button '+(!ok?'disabled ':'')+'onclick="SchoolGame.'+command+'">'+label+'</button>'}
function paint(){
 if(!g)return;const old=Q('.sy-scroll');if(old){scrollX=old.scrollLeft;scrollY=old.scrollTop}
 const u=a(),viewer=g.units[inspected]||a(),enabled=allowed();
 const upcoming=[g.active,...g.queue];const queue=[...upcoming,...g.units.filter(v=>v.hp&&!upcoming.includes(v.id)).map(v=>v.id)].filter(id=>g.units[id].hp).map((id,i)=>'<span class="'+(g.units[id].side?'red':'blue')+(i===0?' current':!upcoming.includes(id)?' done':'')+'">'+E.base[g.units[id].k].name+' '+(id+1)+'</span>').join('');
 const panel=[0,1,2].map(i=>{const s=E.skill(u,i);return '<button class="sy-ability '+(chosen===i?'sel':'')+'" '+(!enabled||!E.available(g,u,i)?'disabled':'')+' title="'+s.text+'" onclick="SchoolGame.select('+i+')">'+s.name+'<small>'+(u.cd[i]?'Ещё '+u.cd[i]+' х.':i?'Способность':'Атака')+'</small></button>'}).join('');
 show('<section class="school-arena sy-arena"><div class="sy-top"><div class="yard-title" aria-label="Школьный двор"></div><strong>Раунд '+g.round+'</strong><div class="turn-banner '+(u.side?'hostile':'')+'">'+(u.side?'<b>Ход врага</b>':'')+'</div></div><div class="sy-queue">'+queue+'</div><div class="sy-scroll">'+grid()+'</div><div class="sy-dock"><div class="sy-stat">'+detail(viewer)+'</div><div class="sy-skills">'+panel+'</div><div class="sy-end">'+button('Ждать','wait()',enabled&&u.move&&u.action&&!u.waited&&g.queue.some(id=>g.units[id].hp))+button('Завершить ход','endTurn()',enabled)+button('Отступить','leave()',!busy)+'</div></div><div class="sy-actions"><span id="sy-hint">'+hint()+'</span>'+ (chosen!==null?button('Отмена','cancel()'):'')+(first!==null&&(choices().find(o=>o.p===first)?.extra===undefined||planned!==null)?button('Применить','confirm()'):'')+'</div><details class="sy-dev" '+(dev?'open':'')+' ontoggle="SchoolGame.fold(this.open)"><summary>Панель разработчика'+(test?' · тестовый бой':'')+'</summary>'+devHTML()+'</details></section>');
 const view=Q('.sy-scroll');view.scrollLeft=scrollX;view.scrollTop=scrollY;if(chosen===1&&a().k===2&&first!==null)markRain(first);
}


function select(i){if(!allowed()||!E.available(g,a(),i))return;resetChoice();chosen=i;if(E.skill(a(),i).range===0)first=a().pos;paint()}
function cancel(){if(allowed()){resetChoice();paint()}}
function pick(p){
 if(!allowed())return;
 const opts=choices(),v=E.spot(g,p);
 if(first!==null&&opts.some(o=>o.p===first&&o.extra===p)){planned=p;paint();hover(p);return}
 if(opts.some(o=>o.p===p)){first=p;planned=null;notice='';paint();hover(p);return}
 if(chosen===null&&!v&&legalPaths().has(p)){run(()=>E.step(g,a(),p));return}
 if(v){inspected=v.id;paint()}
}
function confirm(){if(allowed()&&chosen!==null&&first!==null)run(()=>E.cast(g,a(),chosen,first,planned??undefined))}
function endTurn(){if(allowed())run(()=>E.end(g))}
function wait(){if(allowed())run(()=>E.end(g,true))}
function leave(){if(!busy&&g)wrap('retreat')}
function fold(open){dev=open}
function devHTML(){
 if(!test)return '<p>Тестовая копия боя. Состав и результаты не записываются в кампанию.</p>'+button('Начать тестовый бой','sandbox()',!busy);
 const u=g.units[edit]||a();
 const opt=(value,text,sel)=>'<option value="'+value+'" '+(sel?'selected':'')+'>'+text+'</option>';
 const teamSelect=(side)=>'<label>'+(side?'Красные':'Синие')+' '+Array.from({length:5},(_,i)=>'<select aria-label="Место '+(i+1)+'" onchange="SchoolGame.team('+side+','+i+',this.value)">'+[-1,0,1,2,3].map(k=>opt(k,k<0?'Пусто':E.base[k].name,k===(teams[side][i]??-1))).join('')+'</select>').join('')+'</label>';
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
 if(!g||busy||g.result||human())return;
 timer=setTimeout(()=>{if(g&&!busy&&!human())run(()=>{E.ai(g);return true})},Math.max(120,500/speed));
}

function settle(){if(E.outcome(g)){wrap(g.result);return}resetChoice();paint();schedule()}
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
return {start,select,pick,confirm,cancel,endTurn,wait,hover,leave,fold,sandbox,team,reboot,switchAI,rate,inspectDev,setDev,clearCD};
})();