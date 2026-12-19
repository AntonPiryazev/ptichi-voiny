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
        <span class="skill-emblem" aria-hidden="true"></span>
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
    const bird = Yard.base[k], active = S.lineup.includes(k);
    panel.dataset.species = k;
    panel.innerHTML = `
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
        <button type="button" class="card-lineup" data-active="${active}">
          ${symbol(active ? 'M9 17H60L55 35H4Z' : 'M29 4H45L41 18H58L54 34H37L33 48H17L21 34H5L9 18H25Z')}
          <span class="ink">${active?'Убрать из стаи':'Добавить в стаю'}</span>
        </button>
        <button type="button" class="card-back" autofocus>
          ${symbol('M3 26L30 4L28 16H61L56 36H24L22 48Z')}
          <span class="ink">Назад</span>
        </button>
      </div>`;
    panel.querySelector('.card-lineup').onclick = () => toggleBird(k);
    panel.querySelector('.card-back').onclick = hideBird;
    layer.showModal();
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
