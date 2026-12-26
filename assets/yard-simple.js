'use strict';
const Yard=(()=>{
const cols=15, rows=11, size=cols*rows;
// Each wide block spans two base hexes and the centered hex one row above.
const wideBlocks=[39,65,98];
const blocks=new Set([124,...wideBlocks.flatMap(p=>[p,p+1,p-cols])]);
const base=[
 {name:'Голубь',role:'Боец',hp:140,atk:28,def:35,move:4,init:45,range:1},
 {name:'Воробей',role:'Налётчик',hp:85,atk:36,def:5,move:6,init:90,range:1},
 {name:'Ворона',role:'Стрелок',hp:75,atk:38,def:5,move:2,init:40,range:6},
 {name:'Сорока',role:'Диверсант',hp:100,atk:24,def:15,move:4,init:60,range:1},
 {name:'Снегирь',role:'Заводила',hp:135,atk:15,def:40,move:2,init:50,range:1}
];
if(typeof CampaignContent!=='undefined')base.push(...CampaignContent.extra);
const skills=[
 [{name:'Двойной клевок',cd:3,range:1,text:'Два удара по одному противнику. Каждый наносит 90% атаки и отдельно проходит через защиту и щит. Усиление атаки действует на оба удара.'},
  {name:'Пернатый щит',cd:4,range:0,text:'Голубь получает щит на 25% текущего здоровья. Щит поглощает урон после защиты до полного разрушения. Пока щит действует, создать новый нельзя.'}],
 [{name:'С разгону',cd:3,range:6,text:'Пройди до 6 клеток по свободному маршруту и ударь соседнего противника. Каждая пройденная клетка добавляет 10% к силе удара, максимум 60%.'},
  {name:'Не поймаешь!',cd:4,range:0,text:'До конца следующего собственного хода Воробья нельзя выбрать целью вражеского действия. Можно двигаться. Собственная атака завершает скрытность, урон по области проходит сквозь неё.'}],
 [{name:'Косточковый дождь',cd:4,range:6,text:'Обстреливает клетку и шесть соседних. Каждый противник в области получает 80% атаки. Достаёт за укрытиями и поражает скрытых птиц. Союзники в безопасности.'},
  {name:'Запасной аэродром',cd:3,range:6,text:'Перелёт на свободную клетку через птиц и препятствия. Перелёт завершает ход.'}],
 [{name:'Клюв на замок',cd:4,range:1,text:'На 2 собственных хода цели блокирует обе её способности. Передвижение, обычная атака, действующие щиты и перезарядки сохраняются. Очищение снимает эффект. Повторное применение обновляет длительность.'},
  {name:'Подмена',cd:5,range:Infinity,text:'Два разных видимых противника в любой точке поля одновременно меняются местами. Урон отсутствует. Здоровье, эффекты, передвижение и место в очереди сохраняются.'}],
 [{name:'За район!',cd:4,range:2,text:'Атака ближайших союзников повышается на 25% на два их хода.'},
  {name:'Залечим раны',cd:4,range:3,text:'Снимает отрицательные эффекты. В начале трёх следующих ходов союзник восстанавливает по 15% максимального здоровья.'}]
];
if(typeof CampaignContent!=='undefined')skills.push(...CampaignContent.extra.map(b=>b.skills));
function stats(k,level=1){const b=base[k],l=Math.max(1,Math.min(10,Number(level)||1)),m=1+.065*(l-1);return {...b,hp:Math.round(b.hp*m),atk:Math.round(b.atk*m),def:Math.min(60,b.def+Math.floor((l-1)/2)),level:l}}
const stat=u=>u.stats||base[u.k];
const moveLimit=u=>Math.max(1,stat(u).move-(u.slow?2:0));
function skill(u,i){return i===0?{name:'Обычная атака',cd:0,range:base[u.k].range,text:'Урон равен атаке с учётом защиты цели.'}:skills[u.k][i-1]}
function cube(i){let z=Math.floor(i/cols),x=i%cols-Math.floor(z/2);return [x,-x-z,z]}
function cell(x,z){const c=x+Math.floor(z/2);return c>=0&&c<cols&&z>=0&&z<rows?z*cols+c:-1}
const distance=(a,b)=>Math.max(...cube(a).map((v,i)=>Math.abs(v-cube(b)[i])));
const neighbors=Array.from({length:size},(_,i)=>{const [x,,z]=cube(i);return [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]].map(([a,b])=>cell(x+a,z+b)).filter(n=>n>=0)});
function sight(a,b,obstacles=blocks){const A=cube(a),C=cube(b),d=distance(a,b);for(let n=1;n<d;n++){
 let f=A.map((v,i)=>v+(C[i]-v)*n/d),r=f.map(Math.round),e=f.map((v,i)=>Math.abs(v-r[i])),k=e.indexOf(Math.max(...e));r[k]=-r[(k+1)%3]-r[(k+2)%3];if(obstacles.has(cell(r[0],r[2])))return false}return true}
const spot=(g,p)=>g.units.find(u=>u.hp>0&&u.pos===p);
const free=(g,p)=>p>=0&&p<size&&!(g.blocks||blocks).has(p)&&!spot(g,p);
const enemies=(g,u)=>g.units.filter(v=>v.hp>0&&v.side!==u.side);
const who=u=>(u.side?'Противники':'Союзники')+' · '+base[u.k].name+' №'+(u.id+1);

function create(teams,random=Math.random,config={}){
 const g={units:[],queue:[],round:0,log:[],events:[],result:null,blocks:config.blocks?new Set(config.blocks):blocks};
 teams.forEach((team,side)=>team.slice(0,5).forEach((k,i)=>g.units.push({
   k,id:g.units.length,side,pos:(team.length<3?3+i*4:1+i*2)*cols+(side?13:1),tie:random(),
   stats:stats(k,config.levels?.[side]?.[i]||1),hp:stats(k,config.levels?.[side]?.[i]||1).hp,shield:0,hidden:0,locked:0,boost:0,boostPower:.25,regen:0,weak:0,slow:0,cd:[0,0,0]
 })));
 next(g);return g;
}
function outcome(g){if(!g.units.some(u=>u.hp>0&&!u.side))g.result='loss';else if(!g.units.some(u=>u.hp>0&&u.side))g.result='win';return !!g.result}
function order(g){return g.units.filter(u=>u.hp>0).sort((a,b)=>stat(b).init-stat(a).init||a.tie-b.tie||a.id-b.id).map(u=>u.id)}
function preview(g){const ids=[g.active,...g.queue].filter(id=>g.units[id].hp>0),round=order(g);while(round.length&&ids.length<6)ids.push(...round);return ids.slice(0,6)}
function next(g){
 if(outcome(g))return;
 g.queue=g.queue.filter(id=>g.units[id].hp>0);
 if(!g.queue.length){g.round++;g.queue=order(g)}
 const u=g.units[g.active=g.queue.shift()];
 if(u.round===g.round)return;
 u.round=g.round;
 if(u.regen){const before=u.hp;u.hp=Math.min(stat(u).hp,u.hp+stat(u).hp*.15);u.regen--;g.events.push({type:'heal',id:u.id,pos:u.pos,n:u.hp-before})}
 u.walked=0;u.cd=u.cd.map(n=>Math.max(0,n-1));
}
function end(g,wait=false){
 if(g.result)return false;
 const u=g.units[g.active];
 if(wait)g.events.push({type:'wait',id:u.id,pos:u.pos});
 u.hidden=Math.max(0,u.hidden-1);u.locked=Math.max(0,u.locked-1);u.boost=Math.max(0,u.boost-1);u.weak=Math.max(0,(u.weak||0)-1);u.slow=Math.max(0,(u.slow||0)-1);
 next(g);return true;
}
function routes(g,u,limit=moveLimit(u)){
 const paths=new Map([[u.pos,[]]]);
 for(const [p,path] of paths){
   if(path.length>=limit)continue;
   for(const n of neighbors[p])if(free(g,n)&&!paths.has(n))paths.set(n,[...path,n]);
 }
 return paths;
}
function travel(g,u,path,type){if(!path.length)return;g.events.push({id:u.id,type,from:u.pos,path});u.pos=path.at(-1)}
function step(g,u,p){
 if(g.result||g.active!==u.id||!u.hp||u.walked||u.pos===p)return false;
 const path=routes(g,u).get(p);if(!path)return false;
 travel(g,u,path,'move');u.walked=path.length;return true;
}
function available(g,u,i){return !g.result&&g.active===u.id&&u.hp>0&&(!i||(!u.locked&&!u.cd[i]&&!((u.k===0&&i===2||skill(u,i).effect==='shield')&&u.shield)))}
function options(g,u,i){
 if(!available(g,u,i))return [];
 const s=skill(u,i),visible=enemies(g,u).filter(v=>!v.hidden);
 if(!i){
   const paths=routes(g,u,u.walked?0:moveLimit(u));
   return visible.flatMap(v=>{
     for(const [p,path] of paths)if(distance(p,v.pos)<=s.range&&sight(p,v.pos,g.blocks))return [{p:v.pos,path}];
     return [];
   });
 }
 if(u.k>=5){
   const all=g.units.filter(v=>v.hp>0&&v.side===u.side&&distance(u.pos,v.pos)<=s.range);
   const near=visible.filter(v=>distance(u.pos,v.pos)<=s.range&&sight(u.pos,v.pos,g.blocks));
   if(['boost','healArea','shield','hidden'].includes(s.effect))return [{p:u.pos}];
   if(['heal','shieldAlly'].includes(s.effect))return all.map(v=>({p:v.pos}));
   if(s.effect==='fly')return Array.from({length:size},(_,p)=>p).filter(p=>distance(u.pos,p)<=s.range&&free(g,p)).map(p=>({p}));
   if(s.effect==='area')return Array.from({length:size},(_,p)=>p).filter(p=>distance(u.pos,p)<=s.range&&!g.blocks.has(p)).map(p=>({p}));
   if(s.effect==='raid'){const paths=routes(g,u,Math.max(0,s.range-(u.walked||0)-(u.slow?2:0)));return visible.flatMap(v=>neighbors[v.pos].filter(p=>paths.has(p)).map(p=>({p:v.pos,extra:p,path:paths.get(p)})))}
   return near.map(v=>({p:v.pos}));
 }
 if(u.k===4)return i===1?[{p:u.pos}]:g.units.filter(v=>v.hp>0&&v.side===u.side&&distance(u.pos,v.pos)<=3).map(v=>({p:v.pos}));
 if((u.k===0||u.k===1)&&i===2)return [{p:u.pos}];
 if(u.k===1){const paths=routes(g,u,Math.max(0,6-(u.walked||0)-(u.slow?2:0)));return visible.flatMap(v=>neighbors[v.pos].filter(p=>paths.has(p)).map(p=>({p:v.pos,extra:p,path:paths.get(p)})))}
 if(u.k===2)return Array.from({length:size},(_,p)=>p).filter(p=>distance(u.pos,p)<=s.range&&(i===1?!g.blocks.has(p):free(g,p))).map(p=>({p}));
 const near=visible.filter(v=>distance(u.pos,v.pos)<=s.range);
 if(u.k===3&&i===2)return near.flatMap(v=>near.filter(w=>v!==w).map(w=>({p:v.pos,extra:w.pos})));
 return near.map(v=>({p:v.pos}));
}
function damage(u,v,m=1){return Math.round(stat(u).atk*(u.boost?1+(u.boostPower||.25):1)*(u.weak?.75:1)*m*(1-Math.min(60,stat(v).def)/100))}
function hit(g,u,v,m){
 if(!v.hp)return;
 const d=damage(u,v,m),blocked=Math.min(v.shield,d);
 v.shield-=blocked;v.hp=Math.max(0,v.hp-(d-blocked));
 g.events.push({type:'hurt',id:v.id,pos:v.pos,n:d-blocked,blocked,hp:v.hp,shield:v.shield});if(!v.hp)g.events.push({type:'out',id:v.id,pos:v.pos});
 g.log.push(who(v)+' · урон '+(d-blocked)+(blocked?' · щит '+blocked:''));
}
function cleanse(u){u.locked=0;u.weak=0;u.slow=0}
function heal(g,u,power){const before=u.hp;u.hp=Math.min(stat(u).hp,u.hp+Math.round(stat(u).hp*power));g.events.push({type:'heal',id:u.id,pos:u.pos,n:u.hp-before})}
function cast(g,u,i,p,extra){
 const choice=options(g,u,i).find(o=>o.p===p&&o.extra===extra);if(!choice)return false;
 const v=spot(g,p),s=skill(u,i);u.cd[i]=s.cd;g.log.push(who(u)+' · '+s.name);
 if(!i||i===1&&u.k<=2||['strike','double','area','raid','push','weaken','slow'].includes(s.effect))u.hidden=0;
 if(choice.path)travel(g,u,choice.path,'move');
 g.events.push({type:'act',id:u.id,pos:u.pos,at:p,skill:i,extra});
 if(!i)hit(g,u,v,1);
 else if(u.k>=5){
   const allies=g.units.filter(w=>w.side===u.side&&w.hp>0&&distance(u.pos,w.pos)<=s.range);
   const power=s.power;
   switch(s.effect){
     case 'strike':case 'raid':hit(g,u,v,power);break;
     case 'double':hit(g,u,v,power);hit(g,u,v,power);break;
     case 'area':for(const w of enemies(g,u))if(distance(p,w.pos)<=1)hit(g,u,w,power);break;
     case 'fly':travel(g,u,[p],'raid');break;
     case 'shield':u.shield=Math.round(stat(u).hp*power);break;
     case 'shieldAlly':v.shield=Math.max(v.shield,Math.round(stat(v).hp*power));break;
     case 'heal':cleanse(v);heal(g,v,power);break;
     case 'healArea':for(const w of allies)heal(g,w,power);break;
     case 'boost':for(const w of allies){w.boost=w===u?3:2;w.boostPower=power}break;
     case 'weaken':hit(g,u,v,power);v.weak=2;break;
     case 'lock':v.locked=power;break;
     case 'slow':hit(g,u,v,power);v.slow=2;break;
     case 'hidden':u.hidden=power;break;
     case 'push':hit(g,u,v,power);if(v.hp){const dest=neighbors[v.pos].filter(n=>free(g,n)&&distance(u.pos,n)>distance(u.pos,v.pos))[0];if(dest!==undefined)travel(g,v,[dest],'move')}break;
   }
 }
 else if(u.k===0){if(i===1){hit(g,u,v,.9);hit(g,u,v,.9)}else u.shield=u.hp*.25}
 else if(u.k===1){if(i===1)hit(g,u,v,1+((u.walked||0)+choice.path.length)*.1);else u.hidden=2}
 else if(u.k===2){if(i===1){for(const enemy of enemies(g,u))if(distance(p,enemy.pos)<=1)hit(g,u,enemy,.8)}else travel(g,u,[p],'raid')}
 else if(u.k===4){
   if(i===1){for(const ally of g.units)if(ally!==u&&ally.side===u.side&&ally.hp>0&&distance(u.pos,ally.pos)<=2){ally.boost=2;ally.boostPower=.25}}
   else{cleanse(v);v.regen=3}
 }
 else if(i===1)v.locked=2;
 else{const w=spot(g,extra);[v.pos,w.pos]=[w.pos,v.pos]}
 end(g);return true;
}
function ai(g){
 const u=g.units[g.active],foes=enemies(g,u);
 const score=(i,o)=>{
 const v=spot(g,o.p);
 if(!i)return 30+damage(u,v)/v.hp;
 if(u.k>=5){
   const s=skill(u,i),allies=g.units.filter(w=>w.side===u.side&&w.hp>0&&distance(u.pos,w.pos)<=s.range);
   if(s.effect==='heal')return v.hp<stat(v).hp*.75||v.locked||v.slow||v.weak?45:0;
   if(s.effect==='healArea')return allies.filter(w=>w.hp<stat(w).hp*.8).length*24;
   if(s.effect==='boost')return allies.filter(w=>!w.boost).length*18;
   if(s.effect==='shieldAlly')return v.shield?0: v.hp<stat(v).hp*.7?35:10;
   if(s.effect==='shield')return u.shield?0:22;
   if(s.effect==='area')return foes.filter(w=>distance(w.pos,o.p)<=1).length*24;
   if(s.effect==='fly'||s.effect==='hidden')return 0;
   if(s.effect==='lock')return v.locked?0:32;
   return 36+(s.effect==='raid'?o.path.length:0);
 }
 if(u.k===4){
   if(i===1)return g.units.some(w=>w!==u&&w.side===u.side&&w.hp>0&&!w.boost&&distance(w.pos,u.pos)<=2)?38:0;
   return v.locked||(!v.regen&&v.hp<stat(v).hp*.8)?42:0;
 }
 if(u.k===2&&i===1)return foes.filter(v=>distance(v.pos,o.p)<=1).length*27;
 if(u.k===2&&i===2)return 0;
 if(u.k===3&&i===2)return 1;
 if(u.k===1&&i===1)return 35+o.path.length;
 if(i===2)return u.k===0&&!u.shield?12:0;
 return 36;
 };
 const choices=[0,1,2].flatMap(i=>options(g,u,i).map(o=>({i,o,value:score(i,o)}))).sort((a,b)=>b.value-a.value);
 const best=choices[0];
 if(best&&best.value>1)return cast(g,u,best.i,best.o.p,best.o.extra);
 {const seen=foes.filter(v=>!v.hidden);if(!u.walked&&seen.length){
 const gap=p=>Math.min(...seen.map(v=>distance(p,v.pos)));const p=[...routes(g,u).keys()].sort((a,b)=>gap(a)-gap(b))[0];if(gap(p)<gap(u.pos))return step(g,u,p)}}
 return end(g);
}
return {preview,base,skills,skill,stats,stat,size,blocks,spot,distance,neighbors,sight,who,create,next,end,step,cast,available,options,routes,damage,cleanse,ai,outcome};
})();
