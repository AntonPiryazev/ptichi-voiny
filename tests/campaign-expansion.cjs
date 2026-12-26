// Run with node tests/campaign-expansion.cjs; no browser/storage dependencies.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const context=vm.createContext({console,Math,Set,Map});
for(const f of ['campaign-content','campaign-progress','yard-simple'])vm.runInContext(fs.readFileSync('assets/'+f+'.js','utf8'),context);
vm.runInContext(`
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
assert(Yard.base.length===20&&Yard.skills.length===20,'20 birds, 40 skills');
assert(CampaignContent.districts.length===18,'18 battle districts');
let total=0;
for(const d of CampaignContent.districts){
 const team=[0,5,11,13,19], g=Yard.create([team,d[1]],()=>.5,{blocks:d[3],levels:[team.map(()=>4),d[1].map(()=>3)]});
 assert(new Set(g.units.map(u=>u.pos)).size===g.units.length,'spawn collision '+d[0]);
 assert(!g.units.some(u=>g.blocks.has(u.pos)),'blocked spawn '+d[0]);
 assert(g.units.every(u=>u.hp===Yard.stat(u).hp),'level health');
 for(let i=0;i<1300&&!g.result;i++){Yard.ai(g);g.events=[];assert(g.units.every(u=>Number.isFinite(u.hp)&&u.hp>=0),'bad hp');assert(new Set(g.units.filter(u=>u.hp>0).map(u=>u.pos)).size===g.units.filter(u=>u.hp>0).length,'overlap')}
 assert(g.result,'battle stalls at '+d[0]); total++;
}
for(let k=5;k<20;k++){
 const g=Yard.create([[k],[0]],()=>.5,{blocks:[]}),u=g.units[0],v=g.units[1];g.active=u.id;u.pos=82;v.pos=83;
 for(let i=1;i<=2;i++){u.cd=[0,0,0];u.locked=0;u.shield=0;u.hidden=0;v.hp=Yard.stat(v).hp;g.result=null;g.active=u.id;const o=Yard.options(g,u,i)[0];assert(o,'Missing option '+k+':'+i);assert(Yard.cast(g,u,i,o.p,o.extra),'Uncastable '+k+':'+i)}
}
let S={own:[0],lineup:[0,1,null,null,null],money:1000};const reward=id=>CampaignProgress.crumbs(id);
const CityRoute={capture(id,bonus){S.own.push(id);S.money+=reward(id)+bonus}};const save=()=>{},render=()=>{};
CampaignProgress.ensure(S);assert(Object.keys(S.birds).length===5,'migration');assert(!CampaignProgress.recruit(5),'locked recruit');
const receipt=CampaignProgress.victory(8,[{k:0,side:0},{k:1,side:0}],'win',true);
assert(receipt.cash===35&&S.money===1035&&S.badges===1&&S.birds[0].xp===65,'first victory');
assert(CampaignProgress.recruit(5)&&!CampaignProgress.recruit(5),'recruit duplicate');
assert(CampaignProgress.upgrade(0)&&S.birds[0].level===2,'upgrade');
const prior=S.badges;CampaignProgress.victory(8,[{k:0,side:0}],'win',false);assert(S.badges===prior,'repeat badge');
console.log('Campaign: '+total+' simulated battles, 30 casts, migration, capture, recruitment, upgrade, repeat rewards OK.');
`,context)
