/* Economy and character development. One local save remains the source of truth. */
const CampaignProgress=(()=>{
  const maxLevel=10;
  const finite=(v,f=0)=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):f;
  function ensure(s){
    s.money=finite(s.money,25);s.badges=finite(s.badges);s.birds=s.birds&&typeof s.birds==='object'?s.birds:{};
    const owned=new Set([0,1,2,3,4,...(Array.isArray(s.lineup)?s.lineup.filter(k=>Number.isInteger(k)&&k>=0&&k<20):[])]);
    for(const k of owned)s.birds[k]??={level:1,xp:0};
    for(const [k,v] of Object.entries(s.birds)){
      if(!/^\d+$/.test(k)||+k>=20||!v||typeof v!=='object'){delete s.birds[k];continue}
      v.level=Math.min(maxLevel,Math.max(1,finite(v.level,1)));v.xp=finite(v.xp);
    }
    return s;
  }
  const captured=s=>CampaignContent.districts.filter(d=>s.own.includes(d[0])).length;
  const eligible=(s,k)=>k<5||captured(s)>=k-4;
  const owned=(s,k)=>!!ensure(s).birds[k];
  const price=k=>k<5?0:30+5*(k-5);
  const need=l=>60+45*(l-1);
  function upgradeCost(s,l){return Math.max(1,Math.ceil((25+16*l)*(1-.03*Math.min(5,finite(s.buildings?.water)))))}
  const badgeCost=l=>l===4?1:l===9?2:0;
  function recruit(k){
    if(!Number.isInteger(k)||k<5||k>=20||owned(S,k)||!eligible(S,k)||S.money<price(k))return false;
    S.money-=price(k);S.birds[k]={level:1,xp:0};save();render();return true;
  }
  function upgrade(k){
    if(!owned(S,k))return false;const b=S.birds[k],l=b.level,cost=upgradeCost(S,l),bc=badgeCost(l);
    if(l>=maxLevel||b.xp<need(l)||S.money<cost||S.badges<bc)return false;
    b.xp-=need(l);b.level++;S.money-=cost;S.badges-=bc;save();render();return true;
  }
  function crumbs(id){return 35+Math.max(0,CampaignContent.level(id))*5;}
  function victory(id,units,result,first){
    ensure(S);
    const stage=Math.max(0,CampaignContent.level(id)),won=result==='win';
    if(result==='retreat')return {cash:0,badges:0,xp:0};
    const food=Math.min(5,finite(S.buildings?.food)),nest=Math.min(5,finite(S.buildings?.nest));
    const cash=won?Math.floor(crumbs(id)*(first?1:.30)*(1+.05*food)):0;
    const badges=won&&first?1+(stage%3===2?1:0):0;
    const xp=Math.floor((won?(first?65+8*stage:30+3*stage):15)*(1+.05*nest));
    if(won&&first)CityRoute.capture(id,cash-crumbs(id));else S.money+=cash;
    S.badges+=badges;
    for(const k of new Set(units.filter(u=>!u.side).map(u=>u.k))){if(owned(S,k)&&S.birds[k].level<maxLevel)S.birds[k].xp+=xp}
    save();return {cash,badges,xp};
  }
  const wallet=()=>{ensure(S);return '<div class="campaign-wallet"><span>🌾 '+S.money+' крошек</span><span>✦ '+S.badges+' значков стаи</span></div>'};
  function shop(){
    ensure(S);
    show(xbtn+'<section class="campaign-shop"><h2>Лавка Сороки</h2>'+wallet()+'<p>Позови новых птиц в свою стаю. Каждая победа открывает возможность нанять следующую птицу.</p><div class="campaign-shop-grid">'+
      CampaignContent.extra.map(b=>{
        const have=owned(S,b.id),ready=eligible(S,b.id),cost=price(b.id);
        return '<article><i class="campaign-sprite bird-'+b.id+'"></i><div><h3>'+b.name+'</h3><span>'+b.role+'</span><small>'+(have?'В коллекции':ready?cost+' крошек':'После захвата '+(b.id-4)+' территорий')+'</small></div><button class="yellow" '+(have||!ready||S.money<cost?'disabled':'')+' onclick="CampaignProgress.buy('+b.id+')">'+(have?'Нанят':ready?'Нанять':'Закрыто')+'</button></article>'
      }).join('')+'</div><button class="alt" onclick="closeD()">К доске</button></section>');
  }
  function buy(k){recruit(k);shop()}
  function buildingPrice(level){return 35+35*(level-1)}
  const buildingBenefit=(key,l)=>key==='nest'?'+'+(5*l)+'% опыта за бой':key==='food'?'+'+(5*l)+'% крошек за победу':'−'+(3*l)+'% цены обучения';
  return {ensure,captured,eligible,owned,price,need,upgradeCost,badgeCost,recruit,upgrade,crumbs,victory,shop,buy,wallet,maxLevel,buildingPrice,buildingBenefit};
})();
