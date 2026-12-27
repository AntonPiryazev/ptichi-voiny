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

  function training(k, bird) {
    const {level, xp} = S.birds[k];
    const {maxLevel, need, upgradeCost, badgeCost} = CampaignProgress;
    if (level >= maxLevel) return `
      <div class="training-row">Уровень ${level} · Максимальный уровень</div>
      <div class="training-row">Обучение завершено</div>`;
    const target = need(level), cost = upgradeCost(S,level), badges = badgeCost(level);
    const next = Yard.stats(k,level+1);
    const gains = stats.filter(([,key])=>next[key]>bird[key])
      .map(([label,key])=>label+' +'+(next[key]-bird[key])+(key==='def'?'%':'')).join(' · ');
    const crumbs = n=>count(n,'крошка','крошки','крошек');
    const marks = n=>count(n,'значок','значка','значков');
    const price = crumbs(cost)+(badges?' + '+marks(badges):'');
    const missing = [];
    if (xp < target) missing.push((target-xp)+' опыта');
    if (S.money < cost) missing.push(crumbs(cost-S.money));
    if (S.badges < badges) missing.push(marks(badges-S.badges));
    return `
      <div class="training-row">
        <div class="training-head"><strong class="ink">Уровень ${level} → ${level+1}</strong>
          <span>Опыт ${xp} / ${target}</span></div>
        <div class="training-bar"><i style="width:${Math.min(100,xp*100/target)}%"></i></div>
        <span>${gains}</span>
      </div>
      <div class="training-row training-cost">
        <div>В наличии<br>${crumbs(S.money)} · ${marks(S.badges)}</div>
        <button type="button" class="campaign-upgrade" ${missing.length?'disabled':''}>
          <strong class="ink">Обучить</strong><span>${price}</span>
        </button>
        <small>${missing.length?'Не хватает · '+missing.join(' · '):'Можно повысить уровень'}</small>
      </div>`;
  }

  function open(k, learning = false) {
    if(!Yard.base[k])return;
    CampaignProgress.ensure(S);
    const have=CampaignProgress.owned(S,k),ready=CampaignProgress.eligible(S,k),progress=S.birds[k],lv=progress?.level||1;
    const bird=Yard.stats(k,lv),active=S.lineup.includes(k);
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
      <div class="card-skills" id="bird-details" aria-live="polite">
        ${learning ? training(k,bird) : Yard.skills[k].map(ability).join('')}
      </div>
      <div class="card-actions">
        <button type="button" class="card-lineup" data-active="${active}" ${have?(lineFull?'disabled':''):(ready&&S.money>=price?'':'disabled')}>
          ${symbol(active ? 'M9 17H60L55 35H4Z' : 'M29 4H45L41 18H58L54 34H37L33 48H17L21 34H5L9 18H25Z')}
          <span class="ink">${have?(active?'Убрать из стаи':lineFull?'Стая полна':'Добавить в стаю'):ready?'Нанять · '+price:'Закрыто'}</span>
        </button>
        <button type="button" class="card-training" aria-controls="bird-details" ${have?'':'disabled'}>
          <span class="ink">${learning?'Способности':'Обучение'}</span>
        </button>
        <button type="button" class="card-back" autofocus>
          ${symbol('M3 26L30 4L28 16H61L56 36H24L22 48Z')}
          <span class="ink">Назад</span>
        </button>
      </div></div>
      ${have?'':`<section class="campaign-development">
        ${CampaignProgress.wallet()}
        <p>${ready?'Птица готова вступить в стаю.':'Откроется после захвата '+(k-4)+' территорий.'}</p>
      </section>`}`;
    panel.querySelector('.card-lineup').onclick = () => {if(have)toggleBird(k);else if(CampaignProgress.recruit(k))open(k)};
    const toggle = panel.querySelector('.card-training');
    toggle.onclick = () => {
      learning = !learning;
      panel.querySelector('#bird-details').innerHTML = learning ? training(k,bird) : Yard.skills[k].map(ability).join('');
      toggle.querySelector('span').textContent = learning ? 'Способности' : 'Обучение';
    };
    panel.querySelector('#bird-details').onclick = e => {
      if (e.target.closest('.campaign-upgrade') && CampaignProgress.upgrade(k)) {
        open(k,true);
        panel.querySelector('.card-training').focus({preventScroll:true});
      }
    };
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
