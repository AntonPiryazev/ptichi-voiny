'use strict';
const Yard = (() => {
const cols=15, rows=11, size=cols*rows;
const balance={turnEnergy:10,intercept:8,provoke:5,raidHit:6,escape:4,maxEnergy:100,levelCap:10};
const blocks=new Set([39,40,65,66,98,99,124]);
const base=[
 {name:'Голубь',role:'Защитник',hp:150,atk:20,def:40,move:3,init:30,crit:.05,critPower:1.5,range:1},
 {name:'Воробей',role:'Убийца',hp:75,atk:30,def:10,move:6,init:90,crit:.15,critPower:1.5,range:1}
];
const books=[
 [['Бастион','Районная закалка|Базовая защита +10%.',['Крепкие перья|Здоровье +15%.','Железное оперение|Базовая защита +15%.'],'Тяжеловес|Принудительное перемещение короче на клетку.',['Железная стойка|В стойке защита +60%.','Закалённый улицей|Ослабления короче на ход, минимум один.'],'Непробиваемый|Ниже 30% здоровья входящий урон −25%.'],
 ['Уличный громила','Уличная школа|Атака +10%.',['Тяжёлый клюв|Обычная атака наносит на 20% больше урона.','Грязный приём|Шанс критического удара +10 п.п.'],'С дороги!|Толчок на три клетки.',['Двойная расплата|В стойке доступны две контратаки.','Бетонный аргумент|Столкновение наносит 100% атаки.'],'Хозяин района|На 30% больше урона по спровоцированным этим голубем.'],
 ['Защитник стаи','Один за всех|Принимает 30% урона союзника.',['Крепкое плечо|Перенаправленный урон −20%.','Верный товарищ|Радиус пассивной защиты две клетки.'],'Весь район меня знает|Радиус провокации три клетки.',['Грудью за своих|Ультимейт перенаправляет 65% урона.','Несокрушимый дух|Ультимейт лечит на 50% максимального здоровья.'],'Последнее перо|Раз за бой оставляет союзнику 1 здоровье и принимает предотвращённый урон.']],
 [['Уличная молния','Быстрее ветра|Передвижение +1.',['Реактивные крылья|Инициатива +20%.','Скользкий тип|Дополнительное передвижение на три клетки.'],'Короткий путь|Дальность налёта шесть клеток.',['Ловкач|Отпрыгивание до четырёх клеток.','Неуловимый|Игнорирует зоны контроля при обычном движении.'],'Призрак района|Раз за ход победа над врагом возвращает передвижение.'],
 ['Мелкий хищник','Острый клюв|Атака +15%.',['Точный удар|Шанс критического удара +15 п.п.','Болевой приём|Критический урон ×2.'],'Хищный налёт|Налёт наносит 180% атаки.',['Слабых не жалко|На 30% больше урона по целям ниже 35% здоровья.','Клюв против брони|Атаки игнорируют 25% защиты.'],'Мелкий, да смертельный|Раз за ход победа возвращает действие и даёт 20 энергии.'],
 ['Диверсант','Мелкий пакостник|Песок перезаряжается два хода.',['Грязная игра|Песок снижает урон цели на 70%.','Песчаное облако|Соседние враги теряют 25% урона на ход.'],'Внезапное нападение|Налёт снижает защиту на 25% на два хода.',['Подрезанные крылья|Налёт сокращает передвижение вдвое на ход.','Сбитый с толку|Налёт отключает контратаку до конца следующего хода цели.'],'Хаос на районе|Ультимейт блокирует активные способности и ультимейт целей на ход.']]
];
const skills=[
 [['Удар клювом',1,1,0,'Обычная ближняя атака.'],['Своих не бросаем',1,0,0,'Принимает часть урона соседних союзников.'],['Плечом с района',1,1.2,3,'Толчок на 2 клетки. При столкновении ещё 50% атаки.'],['Ну давай, попробуй!',2,0,4,'Провокация на ход каждой цели. Собственная защита +20%.'],['За стаю!',99,0,0,'Лечение 30%, перехват 50%, снижение урона 25% на два хода голубя.'],['Получишь в ответ',1,1,0,'Защита +30% и одна ближняя контратака до следующего хода.']],
 [['Удар клювом',1,1,0,'Обычная ближняя атака.'],['Не поймаешь!',2,0,0,'Раз за ход после попадания можно отдельно переместиться.'],['Мелкий налётчик',4,1.3,3,'Перелёт через препятствия и приземление рядом с целью.'],['Песок в глаза',1,.5,3,'Урон цели снижен на 50% на один её ход.'],['Пернатый беспредел',5,1.2,0,'До пяти разных целей. Между целями до трёх клеток. Выбери место посадки.'],['Держи дистанцию',2,0,0,'Защита +30%. После удара можно один раз отпрыгнуть.']]
];
const effects={stance:'Стойка',taunt:'Провокация',bold:'Вызов',shield:'За стаю',blind:'Ослепление',armor:'Брешь',slow:'Подрезаны крылья',disarm:'Без ответа',silence:'Замешательство'};
const fresh=()=>({level:1,tree:[[],[],[]]});
const spent=p=>p.tree.reduce((n,r)=>n+r.length,0);
function learn(p,k,b,t,opt){
 const tier=books[k]?.[b]?.[t+1], choices=[].concat(tier||[]);
 if(!tier||p.tree[b].length!==t||!choices[opt]||spent(p)>=p.level-1)return false;
 p.tree[b].push(opt);return true;
}
const has=(u,b,t,opt)=>u.build.tree[b].length>=t&&(opt===undefined||u.build.tree[b][t-1]===opt);
function stats(u){
 const s={...base[u.k]}, h=(b,t,o)=>has(u,b,t,o);
 if(!u.k){s.def*=1+.1*h(0,1)+.15*h(0,2,1);s.hp=Math.round(s.hp*(1+.15*h(0,2,0)));s.atk*=1+.1*h(1,1);s.crit+=.1*h(1,2,1)}
 else{s.move+=Number(h(0,1));s.init*=1+.2*h(0,2,0);s.atk*=1+.15*h(1,1);s.crit+=.15*h(1,2,0);if(h(1,2,1))s.critPower=2}
 s.def*=1+(u.fx.stance?(!u.k&&h(0,4,0)?.6:.3):0)+(u.fx.bold?.value||0);
 s.def*=1-(u.fx.armor?.value||0);s.move=Math.max(1,Math.floor(s.move*(1-(u.fx.slow?.value||0))));return s;
}
function skill(u,i){
 let [name,range,power,cd,description]=skills[u.k][i];
 if(u.k){if(i===2){if(has(u,0,3))range=6;if(has(u,1,3))power=1.8}
 if(i===3&&has(u,2,1))cd=2;if(i===1&&has(u,0,2,1))range=3;if(i===5&&has(u,0,4,0))range=4}
 else{if(i===3&&has(u,2,3))range=3;if(i===1&&has(u,2,2,1))range=2;if(i===0&&has(u,1,2,0))power=1.2}
 if(!u.k){
 if(i===1)description='Перехват '+(has(u,2,1)?30:25)+'% урона союзников в радиусе '+range+'.';
 if(i===2)description='Отталкивание на '+(has(u,1,3)?3:2)+' кл. Столкновение: '+(has(u,1,4,1)?100:50)+'% атаки.';
 if(i===4)description='Лечение '+(has(u,2,4,1)?50:30)+'%, перехват '+(has(u,2,4,0)?65:50)+'%, входящий урон −25% на два собственных хода.';
 if(i===5)description='Защита +'+(has(u,0,4,0)?60:30)+'%, контратак: '+(has(u,1,4,0)?2:1)+'. До начала своего хода.';
 }else if(i===3)description='Урон цели −'+(has(u,2,2,0)?70:50)+'% на ход.'+(has(u,2,2,1)?' Соседним врагам −25%.':'');
 return {name,range,power,cd,cost:i===4?100:0,description};
}
function cube(i){let z=Math.floor(i/cols),x=i%cols-Math.floor(z/2);return [x,-x-z,z]}
function cell(x,z){const c=x+Math.floor(z/2);return c>=0&&c<cols&&z>=0&&z<rows?z*cols+c:-1}
const distance=(a,b)=>Math.max(...cube(a).map((v,i)=>Math.abs(v-cube(b)[i])));
const neighbors=Array.from({length:size},(_,i)=>{const [x,,z]=cube(i);return [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]].map(([a,b])=>cell(x+a,z+b)).filter(n=>n>=0)});
function sight(a,b){const A=cube(a),C=cube(b),d=distance(a,b);for(let n=1;n<d;n++){
 let f=A.map((v,i)=>v+(C[i]-v)*n/d),r=f.map(Math.round),e=f.map((v,i)=>Math.abs(v-r[i])),k=e.indexOf(Math.max(...e));r[k]=-r[(k+1)%3]-r[(k+2)%3];if(blocks.has(cell(r[0],r[2])))return false}return true}
const spot=(g,p)=>g.units.find(u=>u.hp>0&&u.pos===p);
const free=(g,p)=>p>=0&&p<size&&!blocks.has(p)&&!spot(g,p);
const enemies=(g,u)=>g.units.filter(v=>v.hp>0&&v.side!==u.side);
const who=u=>(u.side?'Красные':'Синие')+' · '+base[u.k].name+' №'+(u.id+1);
const record=(g,s)=>g.log.push(s);
function energy(g,u,n,reason){let prev=u.energy;u.energy=Math.min(100,u.energy+n);record(g,who(u)+' · '+reason+' · энергия +'+(u.energy-prev))}
function applyFx(g,u,id,turns,value=1,source=null){
 if(!u.k&&has(u,0,4,1)&&['taunt','blind','armor','slow','disarm','silence'].includes(id))turns=Math.max(1,turns-1);
 u.fx[id]={turns,value,source};record(g,who(u)+' · '+effects[id]+' ('+turns+' х.)');
}
function clearFx(g,u,id){delete u.fx[id];record(g,who(u)+' · завершён эффект «'+effects[id]+'»')}
function create(teams,random=Math.random){
 const g={units:[],queue:[],round:0,log:[],events:[],reaction:null,reactions:[],result:null,random};
 teams.forEach((team,side)=>team.slice(0,5).forEach(({k,build},i)=>{
 let u={k,build:structuredClone(build||fresh()),side,id:g.units.length,pos:(team.length<3?3+i*4:1+i*2)*cols+(side?13:1),energy:0,cd:{},fx:{},tie:random(),saved:false};
 u.hp=stats(u).hp;g.units.push(u);
 for(let b=0;b<3;b++)u.build.tree[b].forEach((opt,t)=>record(g,who(u)+' · изучен талант «'+[].concat(books[k][b][t+1])[opt].split('|')[0]+'»'));
 }));next(g);return g;
}
function next(g){
 if(!g.units.some(u=>u.side===0&&u.hp>0)||!g.units.some(u=>u.side===1&&u.hp>0)){g.result=g.units.some(u=>!u.side&&u.hp>0)?'win':'loss';return}
 g.queue=g.queue.filter(id=>g.units[id].hp>0);
 if(!g.queue.length){g.round++;g.queue=g.units.filter(u=>u.hp>0).sort((a,b)=>stats(b).init-stats(a).init||a.tie-b.tie||a.id-b.id).map(u=>u.id)}
 const u=g.units[g.queue.shift()];g.active=u.id;if(u.round===g.round)return;
 u.round=g.round;u.move=true;u.action=true;u.used=false;u.waited=false;u.bonus=0;u.escaped=false;u.killMove=false;u.killAction=false;
 for(const id of ['stance','shield','bold'])if(u.fx[id]&&--u.fx[id].turns<=0)clearFx(g,u,id);
 for(const id in u.cd)u.cd[id]=Math.max(0,u.cd[id]-1);
 energy(g,u,balance.turnEnergy,'Начало хода');
}
function end(g,wait=false){
 if(g.result||g.reaction)return false;const u=g.units[g.active];
 if(wait){if(u.used||u.waited||!g.queue.some(id=>g.units[id].hp>0))return false;u.waited=true;g.queue.push(u.id);record(g,who(u)+' ждёт')}
 else for(const id of Object.keys(u.fx))if(!['stance','bold','shield'].includes(id)&&--u.fx[id].turns<=0)clearFx(g,u,id);
 next(g);return true;
}
function provoker(g,u){const v=g.units[u.fx.taunt?.source];return v?.hp>0?v:null}
function routes(g,u,limit,ignore=false,forced=false){
 const paths=new Map([[u.pos,[]]]),todo=[u.pos],foes=enemies(g,u);
 for(let i=0;i<todo.length;i++){const p=todo[i],path=paths.get(p);
 if(path.length>=limit||(!ignore&&path.length&&foes.some(v=>distance(v.pos,p)===1)))continue;
 for(const n of neighbors[p])if(!paths.has(n)&&free(g,n)){paths.set(n,[...path,n]);todo.push(n)}
 }paths.delete(u.pos);
 const target=forced?null:provoker(g,u);if(target){const old=distance(u.pos,target.pos),best=Math.min(old,...Array.from(paths.keys(),p=>distance(p,target.pos)));for(const p of paths.keys())if(distance(p,target.pos)!==best||best===old)paths.delete(p)}
 return paths;
}
const emit=(g,type,u,extra={})=>g.events.push({type,id:u.id,pos:u.pos,...extra});
function step(g,u,p,mode='move'){
 const react=mode==='react',bonus=mode==='bonus';
 if(g.result||(!react&&(g.reaction||u.id!==g.active))||(react?g.reaction!==u.id:bonus?!u.bonus:!u.move))return false;
 const path=routes(g,u,react?skill(u,5).range:bonus?u.bonus:stats(u).move,react||bonus||!!(u.k&&has(u,0,4,1)),react).get(p);if(!path)return false;
 emit(g,react?'dodge':'move',u,{path});record(g,who(u)+' · '+(react?'Отпрыгивание':bonus?'Не поймаешь!':'Передвижение')+' · клетка '+(u.pos+1)+' → '+(p+1));u.pos=p;
 if(react)g.reaction=g.reactions.shift()??null;else{u.used=true;if(bonus){u.bonus=0;energy(g,u,balance.escape,'Не поймаешь!')}else u.move=false}
 return true;
}
function available(g,u,i){return !g.result&&!g.reaction&&u.hp>0&&u.id===g.active&&u.action&&i!==1&&!(u.cd[i]>0)&&u.energy>=skill(u,i).cost&&!(u.fx.silence&&i>=2&&i<=4)&&!(provoker(g,u)&&(!u.k&&(i===3||i===4)||i===5))}
const lands=(g,u,v)=>neighbors[v.pos].filter(p=>free(g,p));
function targets(g,u,i){
 if(!available(g,u,i))return [];const a=skill(u,i),prov=provoker(g,u);
 if(i===5||(!u.k&&(i===3||i===4)))return [u];
 return enemies(g,u).filter(v=>(!prov||v===prov)&&distance(u.pos,v.pos)<=a.range&&((u.k&&(i===2||i===4))?lands(g,u,v).length:sight(u.pos,v.pos)));
}
function chain(g,u,v){
 const seq=[v];if(provoker(g,u))return seq;
 while(seq.length<5){const last=seq.at(-1),n=enemies(g,u).filter(t=>!seq.includes(t)&&distance(last.pos,t.pos)<=3&&lands(g,u,t).length).sort((a,b)=>distance(last.pos,a.pos)-distance(last.pos,b.pos)||a.hp-b.hp)[0];if(!n)break;seq.push(n)}return seq;
}

function estimate(u,v,power){
 const a=stats(u),s=stats(v);
 let raw=a.atk*power*(1-(u.fx.blind?.value||0));
 if(u.k&&has(u,1,4,0)&&v.hp<s.hp*.35)raw*=1.3;
 if(!u.k&&has(u,1,5)&&v.fx.taunt?.source===u.id)raw*=1.3;
 const armor=s.def*(u.k&&has(u,1,4,1)?.75:1);
 return {raw,net:raw*100/(100+armor)};
}
function absorb(u,amount){return Math.max(0,Math.round(amount*(u.fx.shield?.75:1)*(!u.k&&has(u,0,5)&&u.hp<stats(u).hp*.3?.75:1)))}
function wound(g,v,n,crit){
 n=Math.min(v.hp,n);v.hp-=n;emit(g,'hurt',v,{n,crit});
 if(!v.hp){emit(g,'out',v);record(g,who(v)+' выбывает');if(g.reaction===v.id)g.reaction=null}
 return n;
}
function strike(g,u,v,power,name,react=true,contact=u.pos){
 const usedTalent=(t,b,step,opt)=>{if(has(t,b,step,opt)){const entry=books[t.k][b][step];record(g,who(t)+' · талант «'+[].concat(entry)[t.build.tree[b][step-1]].split('|')[0]+'»')}};
 if(u.k&&v.hp<stats(v).hp*.35)usedTalent(u,1,4,0);
 if(u.k)usedTalent(u,1,4,1);
 if(!u.k&&v.fx.taunt?.source===u.id)usedTalent(u,1,5);
 if(!v.k&&v.hp<stats(v).hp*.3)usedTalent(v,0,5);
 const a=stats(u),roll=estimate(u,v,power),crit=g.random()<a.crit;
 let raw=roll.raw*(.9+.2*g.random())*(crit?a.critPower:1),total=Math.max(1,Math.round(raw*roll.net/(roll.raw||1)));
 const guards=g.units.filter(h=>h!==v&&!h.k&&h.side===v.side&&h.hp>0);
 const radius=h=>skill(h,1).range, fraction=h=>h.fx.shield?(has(h,2,4,0)?.65:.5):(has(h,2,1)?.3:.25);
 const guard=guards.filter(h=>h.fx.shield||distance(h.pos,v.pos)<=radius(h)).sort((a,b)=>fraction(b)-fraction(a)||a.id-b.id)[0];
 let redirected=guard?Math.round(total*fraction(guard)):0, direct=absorb(v,total-redirected);
 const savior=guards.find(h=>has(h,2,5)&&!h.saved&&distance(h.pos,v.pos)<=radius(h));
 let rescue=0;if(savior&&direct>=v.hp){rescue=direct-v.hp+1;direct=v.hp-1;savior.saved=true;record(g,who(savior)+' · Последнее перо')}
 record(g,who(u)+' → '+who(v)+' · '+name+' · исходный '+raw.toFixed(1)+' · защитой снято '+(raw-total).toFixed(1)+(crit?' · КРИТ!':'')+' · перехват '+redirected+' · итог '+Math.min(direct,v.hp));
 const otherAlive=[guard,savior].filter(h=>h&&h.hp>0);
 const dealt=wound(g,v,direct,crit);
 if(redirected){record(g,who(guard)+' · '+(guard.fx.shield?'За стаю!':'Своих не бросаем')+' · перехват '+redirected);energy(g,guard,balance.intercept,'Прикрытие союзника');wound(g,guard,absorb(guard,redirected*(has(guard,2,2,0)?.8:1)),false)}
 if(rescue&&savior.hp)wound(g,savior,rescue,false);
 const knockout=!v.hp||otherAlive.some(h=>!h.hp);
 if(u.k&&knockout&&has(u,0,5)&&!u.killMove){u.move=true;u.killMove=true;record(g,'Призрак района · передвижение восстановлено')}
 if(u.k&&knockout&&has(u,1,5)&&!u.killAction){u.action=true;u.killAction=true;energy(g,u,20,'Мелкий, да смертельный')}
 if(react&&v.hp&&v.fx.stance?.value>0&&u.hp){
 if(!v.k&&!v.fx.disarm&&!(u.k&&name===skill(u,2).name&&has(u,2,4,1))&&distance(contact,v.pos)===1){v.fx.stance.value--;emit(g,'counter',v,{at:u.pos});strike(g,v,u,1,'Контратака',false)}
 else if(v.k&&routes(g,v,skill(v,5).range,true,true).size){v.fx.stance.value--;g.reactions.push(v.id)}
 }return dealt+redirected;
}
function push(g,u,v){
 const a=cube(u.pos),b=cube(v.pos),dx=b[0]-a[0],dz=b[2]-a[2];
 const amount=2+Number(has(u,1,3))-Number(!v.k&&has(v,0,3));let path=[];
 for(let n=0;n<amount;n++){const q=cube(v.pos),p=cell(q[0]+dx,q[2]+dz);
 if(!free(g,p)){if(path.length)emit(g,'push',v,{from:path[0],path:path.slice(1).concat(v.pos)});if(p>=0){emit(g,'crash',v);strike(g,u,v,has(u,1,4,1)?1:.5,'Столкновение',false)}break}
 path.push(v.pos);v.pos=p;if(n===amount-1)emit(g,'push',v,{from:path[0],path:path.slice(1).concat(p)});
 }record(g,who(v)+' · отталкивание на '+path.length);
}
function cast(g,u,i,v,landing){
 if(!targets(g,u,i).includes(v))return false;
 const a=skill(u,i),seq=u.k&&i===4?chain(g,u,v):[v];
 if(u.k&&(i===2||i===4)&&!lands(g,u,seq.at(-1)).includes(landing))return false;
 u.used=true;u.action=false;u.energy-=a.cost;u.cd[i]=a.cd;g.reactions=[];
 record(g,who(u)+' · '+a.name+' → '+who(v));
 let damage=0;
 if(i===5){applyFx(g,u,'stance',1,!u.k&&has(u,1,4,0)?2:1);emit(g,'stance',u)}
 else if(!u.k&&i===3){
 applyFx(g,u,'bold',1,.2);emit(g,'taunt',u);
 for(const t of enemies(g,u).filter(t=>distance(u.pos,t.pos)<=a.range)){applyFx(g,t,'taunt',1,1,u.id);energy(g,u,balance.provoke,'Провокация')}
 }else if(!u.k&&i===4){
 applyFx(g,u,'shield',2);const old=u.hp;u.hp=Math.min(stats(u).hp,old+Math.round(stats(u).hp*(has(u,2,4,1)?.5:.3)));emit(g,'wave',u,{n:u.hp-old});record(g,'Лечение +'+(u.hp-old));
 }else{
 let lastFlight=u.pos;
 for(const t of seq){if(!u.hp||!t.hp)continue;
 if(u.k&&i===2){emit(g,'raid',u,{path:[landing]});u.pos=landing}
 if(u.k&&i===4){const approach=lands(g,u,t).sort((a,b)=>distance(lastFlight,a)-distance(lastFlight,b))[0];if(approach!==undefined){emit(g,'sweep',u,{from:lastFlight,path:[approach]});lastFlight=approach}}
 emit(g,u.k&&i===4?'whirl':u.k&&i===3?'dust':!u.k&&i===2?'shoulder':'attack',u,{at:t.pos,from:u.k&&i===4?lastFlight:u.pos});
 damage+=strike(g,u,t,a.power,a.name,true,u.k&&i===4?lastFlight:u.pos);
 if(!u.hp)break;
 if(!u.k&&i===2&&t.hp)push(g,u,t);
 if(u.k&&i===3){if(t.hp)applyFx(g,t,'blind',1,has(u,2,2,0)?.7:.5);if(has(u,2,2,1))for(const other of enemies(g,u).filter(e=>e!==t&&distance(e.pos,t.pos)===1))applyFx(g,other,'blind',1,.25)}
 if(u.k&&i===2&&t.hp){if(has(u,2,3))applyFx(g,t,'armor',2,.25);if(has(u,2,4,0))applyFx(g,t,'slow',1,.5);if(has(u,2,4,1))applyFx(g,t,'disarm',1)}
 if(u.k&&i===4&&t.hp&&has(u,2,5))applyFx(g,t,'silence',1);
 }
 if(u.k&&i===4&&u.hp){emit(g,'raid',u,{from:lastFlight,path:[landing]});u.pos=landing}
 if(u.k&&damage>0&&u.hp&&i!==4&&!u.escaped){u.escaped=true;u.bonus=skill(u,1).range;record(g,who(u)+' · Не поймаешь!');energy(g,u,balance.raidHit,'Результативный удар')}
 }
 g.reaction=g.reactions.shift()??null;
 return true;
}
function ai(g){
 const u=g.units[g.reaction??g.active],foes=enemies(g,u).sort((a,b)=>a.hp/stats(a).hp-b.hp/stats(b).hp||a.hp-b.hp);
 const gap=p=>Math.min(...foes.map(v=>distance(v.pos,p)));
 function walk(mode,away=false){
 const r=routes(g,u,mode==='react'?skill(u,5).range:mode==='bonus'?u.bonus:stats(u).move,mode!=='move'||!!(u.k&&has(u,0,4,1)),mode==='react');
 const ally=g.units.find(v=>v!==u&&v.side===u.side&&v.hp);
 const score=p=>away?-gap(p):Math.min(...foes.map((v,i)=>distance(p,v.pos)+i*.45))+(!u.k&&ally?distance(p,ally.pos)*.18:0);
 const p=[...r.keys()].sort((a,b)=>score(a)-score(b))[0];return p!==undefined&&(score(p)<score(u.pos)||provoker(g,u))&&step(g,u,p,mode);
 }
 if(g.reaction!==null){if(!walk('react',true))g.reaction=g.reactions.shift()??null;return}
 const close=foes.filter(v=>distance(u.pos,v.pos)<=2);
 const order=u.k?[4,3,2,0]:[4,3,2,0];
 for(const i of order){
 const ts=targets(g,u,i);if(!ts.length)continue;
 if(!u.k&&i===4&&u.hp>stats(u).hp*.8&&!g.units.some(v=>v!==u&&v.side===u.side&&v.hp&&v.hp<stats(v).hp*.65))continue;
 if(!u.k&&i===3&&(!close.length||close.every(t=>t.fx.taunt)))continue;
 let t=foes.find(v=>ts.includes(v))||u;
 if(u.k&&i===4){t=ts.sort((a,b)=>chain(g,u,b).length-chain(g,u,a).length)[0];if(chain(g,u,t).length<2)continue}
 if(u.k&&i===3&&t.fx.blind)continue;
 const last=u.k&&i===4?chain(g,u,t).at(-1):t;
 const land=lands(g,u,last).sort((a,b)=>gap(b)-gap(a))[0];
 if(cast(g,u,i,t,land))return;
 }
 if(u.bonus){if(walk('bonus',true))return;u.bonus=0}
 if(u.move&&walk('move'))return;
 if(available(g,u,5)&&cast(g,u,5,u))return;
 end(g);
}
return {cols,rows,size,blocks,balance,books,base,skills,effects,fresh,spent,learn,stats,skill,has,distance,neighbors,sight,create,step,end,cast,available,targets,chain,lands,routes,spot,free,who,ai,estimate,next,provoker};
})();