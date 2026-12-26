const BirdCard = (() => {
  const layer = document.getElementById('bird-layer');
  const panel = document.getElementById('bird-panel');
  const stories = [
    'Старожил городских крыш. Первым выходит навстречу чужой стае и стойко держит удар.',
    'Мелкий, но дерзкий. Налетает из-за угла и исчезает, пока враг замахивается.',
    'С крыш метко бросает вишнёвые косточки. Всегда знает, куда отступить.',
    'Стоит Сороке отвлечь чужую стаю, и каждый оказывается не на своём месте.',
    'Когда стая падает духом, Снегирь ставит на крыло даже самых потрёпанных бойцов.'
  ];
  stories.push(...CampaignContent.extra.map(b=>b.story));
  const stats = [
    ['Здоровье','hp'], ['Атака','atk'], ['Защита','def'],
    ['Передвижение','move'], ['Инициатива','init'], ['Дальность','range']
  ];
  const plural = new Intl.PluralRules('ru');
  function count(n, one, few, many) {
    return n + ' ' + ({one, few, many}[plural.select(n)] || many);
  }

  // The card and the battlefield share the full text, range and cooldown.
  function ability(s) {
    const range = s.range === Infinity ? 'Всё поле' : s.range ? count(s.range,'клетка','клетки','клеток') : 'На себя';
    return `<section class="card-skill">
      <div class="skill-heading">
        <span class="skill-emblem" data-effect="${s.effect||'original'}" aria-hidden="true">${s.effect?({boost:'↑',heal:'✚',healArea:'✚',shield:'◆',shieldAlly:'◆',lock:'×',weaken:'↓',slow:'↓',fly:'↗',raid:'➤',hidden:'◐',area:'✷',strike:'⚡',double:'Ⅱ',push:'➜'}[s.effect]||'✦'):''}</span>
        <h3 class="ink">${s.name}</h3>
        <span class="skill-range">
          <svg viewBox="0 0 24 24" role="img" aria-label="Дальность">
            <circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>
            <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
          </svg>${range}
        </span>
        <span class="card-cooldown">
          <svg viewBox="0 0 24 24" role="img" aria-label="Перезарядка">
            <circle cx="12" cy="12" r="9.5"/><path d="M12 6v6h5"/>
          </svg>${count(s.cd,'ход','хода','ходов')}
        </span>
      </div>
      <p class="skill-copy">${s.text}</p>
    </section>`;
  }

  function symbol(path) {
    return `<svg viewBox="0 0 64 52" aria-hidden="true"><path d="${path}"/></svg>`;
  }

  function open(k) {
    if(!Yard.base[k])return;
    CampaignProgress.ensure(S);
    const have=CampaignProgress.owned(S,k),ready=CampaignProgress.eligible(S,k),progress=S.birds[k],lv=progress?.level||1;
    const bird=Yard.stats(k,lv),active=S.lineup.includes(k);
    const need=CampaignProgress.need(lv),cost=CampaignProgress.upgradeCost(S,lv),badges=CampaignProgress.badgeCost(lv);
    const enough=have&&lv<10&&progress.xp>=need&&S.money>=cost&&S.badges>=badges;
    const lineFull=!active&&S.lineup.every(k=>k!==null);
    const price=CampaignProgress.price(k);
    panel.dataset.species = k;panel.classList.toggle('campaign-card-new',k>=5);
    panel.innerHTML = `<div class="card-sheet">
      <div class="card-banner">
        <div class="card-portrait" aria-hidden="true"></div>
        <h2 class="ink" id="card-name">${bird.name}</h2>
        <strong class="card-role ink">${bird.role}</strong>
      </div>
      <p class="card-story">${stories[k]}</p>
      <dl class="card-stats">
        ${stats.map(([label, key]) => `<div class="ink"><dt>${label}</dt><dd>${bird[key]}${key==='def'?'%':''}</dd></div>`).join('')}
      </dl>
      <div class="card-skills">
        ${Yard.skills[k].map(ability).join('')}
      </div>
      <div class="card-actions">
        <button type="button" class="card-lineup" data-active="${active}" ${have?(lineFull?'disabled':''):(ready&&S.money>=price?'':'disabled')}>
          ${symbol(active ? 'M9 17H60L55 35H4Z' : 'M29 4H45L41 18H58L54 34H37L33 48H17L21 34H5L9 18H25Z')}
          <span class="ink">${have?(active?'Убрать из стаи':lineFull?'Стая полна':'Добавить в стаю'):ready?'Нанять · '+price:'Закрыто'}</span>
        </button>
        <button type="button" class="card-back" autofocus>
          ${symbol('M3 26L30 4L28 16H61L56 36H24L22 48Z')}
          <span class="ink">Назад</span>
        </button>
      </div></div>
      <section class="campaign-development">
       ${CampaignProgress.wallet()}
       ${have?'<div class="campaign-dev-title"><b>Уровень '+lv+' / 10</b><span>'+(lv===10?'Максимальный ранг':progress.xp+' / '+need+' опыта')+'</span></div><div class="campaign-xp"><i style="width:'+(lv===10?100:Math.min(100,100*progress.xp/need))+'%"></i></div>': '<p>'+(ready?'Птица готова вступить в стаю.':'Откроется после захвата '+(k-4)+' территорий.')+'</p>'}
       ${have&&lv<10?'<p>Следующий уровень: рост здоровья и атаки, каждые два уровня — +1 защита.</p><button class="campaign-upgrade" '+(enough?'':'disabled')+'>Обучить · '+cost+' крошек'+(badges?' и '+badges+' знач.':'')+'</button>':''}
      </section>`;
    panel.querySelector('.card-lineup').onclick = () => {if(have)toggleBird(k);else if(CampaignProgress.recruit(k))open(k)};
    panel.querySelector('.campaign-upgrade')?.addEventListener('click',()=>{if(CampaignProgress.upgrade(k))open(k)});
    panel.querySelector('.card-back').onclick = hideBird;
    if(!layer.open)layer.showModal();
    layer.scrollTop = 0;
  }

  layer.addEventListener('click', e => {
    if (e.target === layer) hideBird();
  });
  layer.addEventListener('close', () => {
    if (layer.open) return;
    panel.replaceChildren();
    // Changing the team redraws the folder and replaces the original button.
    document.querySelector(`.collection-bird[data-species="${panel.dataset.species}"]`)?.focus({preventScroll:true});
  });
  return {open, close: () => layer.close()};
})();

function info(k) { BirdCard.open(k); }
function hideBird() { BirdCard.close(); }
