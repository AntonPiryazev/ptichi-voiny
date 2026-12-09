// Запуск: node tests/school-tactics.cjs
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../assets/school-rules.js'),'utf8');
const Yard=vm.runInNewContext(source+'\nYard',{structuredClone});

const assert=(v,msg)=>{if(!v)throw Error(msg)};
let n=0;
function check(name,fn){fn();n++}
const build=(b,t,o=0)=>{const p=Yard.fresh();p.level=10;for(let i=0;i<t;i++)assert(Yard.learn(p,0,b,i,i===1||i===3?o:0),'learn');return p};
const U=(k,build)=>({k,build});
function match(left=[U(0),U(1)],right=[U(0),U(1)]){
 const g=Yard.create([left,right],()=>.5);g.units.forEach((v,i)=>{v.pos=[48,49,50,51,52,53,54,55,56,57][i];v.energy=0});return g}
function activate(g,id){const u=g.units[id];g.active=id;u.action=u.move=true;u.bonus=0;u.cd={};u.round=g.round;g.reaction=null;return u}
check('165 клеток и геометрия',()=>{assert(Yard.size===165,'size');for(let i=0;i<165;i++)for(let j of Yard.neighbors[i])assert(Yard.distance(i,j)===1&&Yard.neighbors[j].includes(i),'hex')});
check('Дерево и очки',()=>{for(let k=0;k<2;k++)for(let b=0;b<3;b++)for(let o=0;o<2;o++){let p=Yard.fresh();assert(!Yard.learn(p,k,b,0,0),'no points');p.level=10;for(let t=0;t<5;t++){assert(Yard.learn(p,k,b,t,t===1||t===3?o:0),'stage');assert(!Yard.learn(p,k,b,t,1-o),'exclusive')}for(let t=0;t<4;t++)assert(Yard.learn(p,k,(b+1)%3,t,0),'mixed');assert(!Yard.learn(p,k,(b+1)%3,4,0),'cap')}})
check('Ожидание без повторной энергии и перезарядки',()=>{let g=Yard.create([[U(0),U(1)],[U(0)]],()=>.5),u=g.units[g.active];assert(u.k===1&&u.energy===10,'initiative');u.cd[2]=2;assert(Yard.end(g,true),'wait');while(g.active!==u.id)Yard.end(g);assert(u.energy===10&&u.cd[2]===2&&!Yard.end(g,true),'duplicate tick')});
check('Основное и дополнительное перемещение',()=>{let g=match([U(1)],[U(0)]),u=activate(g,0),v=g.units[1];assert(Yard.cast(g,u,0,v),'attack');assert(!u.action&&u.move&&u.bonus===2,'budget');let p=[...Yard.routes(g,u,2,true).keys()][0];assert(Yard.step(g,u,p,'bonus')&&u.move&&!u.bonus,'bonus move');p=[...Yard.routes(g,u,6).keys()][0];assert(Yard.step(g,u,p)&&!u.move,'regular move')});
check('Столкновение',()=>{let g=match([U(0)],[U(1)]),u=activate(g,0),v=g.units[1];u.pos=37;v.pos=38;assert(Yard.cast(g,u,2,v)&&v.pos===38&&g.events.some(e=>e.type==='crash'),'collision');u.action=true;assert(!Yard.cast(g,u,2,v),'cd')});
check('Контратака только в стойке',()=>{let g=match([U(0)],[U(0)]),u=activate(g,0),v=g.units[1];Yard.cast(g,u,5,u);activate(g,1);Yard.cast(g,v,0,u);assert(v.hp<150&&u.fx.stance.value===0,'counter');let h=v.hp;v.action=true;Yard.cast(g,v,0,u);assert(v.hp===h,'limit')});
check('Перенаправление и Последнее перо',()=>{let g=match([U(0,build(2,5)),U(1)],[U(0)]),[guard,v,u]=g.units;activate(g,2);v.hp=2;guard.hp=2;Yard.cast(g,u,0,v);assert(v.hp===1&&guard.hp===0&&guard.saved,'rescue')});
check('Ультимейт голубя',()=>{let g=match(),u=activate(g,0);u.hp=60;assert(!Yard.cast(g,u,4,u),'energy gate');u.energy=100;assert(Yard.cast(g,u,4,u)&&u.energy===0&&u.hp===105&&u.fx.shield.turns===2,'shield ult')});
check('Налёт через препятствие и дальняя видимость',()=>{let g=match([U(1)],[U(0)]),u=activate(g,0),v=g.units[1];u.pos=38;v.pos=41;assert(!Yard.sight(38,41),'los');let p=Yard.lands(g,u,v)[0];assert(Yard.cast(g,u,2,v,p)&&u.pos===p&&u.move,'raid')});
check('Пять целей цепочки и посадка',()=>{let g=match([U(1)],[U(0),U(1),U(0),U(1),U(0)]),u=activate(g,0);u.energy=100;let chain=Yard.chain(g,u,g.units[1]);assert(chain.length===5&&new Set(chain).size===5,'five');let p=Yard.lands(g,u,chain.at(-1))[0];assert(Yard.cast(g,u,4,chain[0],p)&&u.pos===p&&g.units.slice(1).every(v=>v.hp<Yard.stats(v).hp),'all hits')});
check('Дебаффы и отпрыгивание',()=>{let g=match([U(1,build(2,5,1))],[U(1)]),u=activate(g,0),v=g.units[1];activate(g,1);Yard.cast(g,v,5,v);activate(g,0);const p=Yard.lands(g,u,v)[0];Yard.cast(g,u,2,v,p);assert(v.fx.armor&&v.fx.disarm,'debuffs');});
check('ИИ, команда из пяти, границы, занятость',()=>{for(let i=0;i<30;i++){const team=Array.from({length:1+i%5},(_,j)=>U(j%2,build((i+j)%3,5,i%2)));let seed=i+1;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);let g=Yard.create([team,team],rng);let m=0;while(!g.result&&m++<1800){Yard.ai(g);g.events=[];const alive=g.units.filter(u=>u.hp>0);assert(alive.every(u=>u.pos>=0&&u.pos<165&&!Yard.blocks.has(u.pos)&&u.energy>=0&&u.energy<=100)&&new Set(alive.map(u=>u.pos)).size===alive.length,'invalid state')}assert(g.result,'stalled '+i)}})
console.log('Проверено групп сценариев: '+n);
