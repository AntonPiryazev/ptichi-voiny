// The descriptions here are the short captions printed on the collection cards.
// Names, stats, cooldowns and full rules come from the same data as the battle.
const BirdCard = (() => {
  const layer = document.getElementById('bird-layer');
  const panel = document.getElementById('bird-panel');
  const copy = [
    {
      story: 'Старожил городских крыш. Первым выходит навстречу чужой стае и стойко держит удар.',
      skills: ['Два удара по одной цели. <br>Каждый наносит 90% атаки.', 'Получает щит на 25% <br>текущего здоровья.']
    },
    {
      story: 'Мелкий, но дерзкий. Налетает из-за угла и исчезает, пока враг замахивается.',
      skills: ['+10% к силе удара за клетку. <br>Максимум +60%.', 'Скрыт до конца своего <br>следующего хода или до атаки.']
    },
    {
      story: 'С крыш метко бросает вишнёвые косточки. Всегда знает, куда отступить.',
      skills: ['Бьёт по 7 клеткам. Урон <br>по каждому врагу — 80% атаки.', 'Перелёт до 6 клеток через <br>препятствия и птиц.']
    },
    {
      story: 'Стоит Сороке отвлечь чужую стаю, и каждый оказывается не на своём месте.',
      skills: ['Блокирует обе способности <br>врага на 2 его хода.', 'Меняет двух врагов местами <br>в любой точке поля.']
    },
    {
      story: 'Когда стая падает духом, Снегирь ставит на крыло даже самых потрёпанных бойцов.',
      skills: ['+25% к атаке союзникам <br>в радиусе 2 клеток на 2 хода.', 'Снимает ослабления. Лечит <br>по 15% за ход 3 хода подряд.']
    }
  ];
  const stats = [
    ['Здоровье','hp'], ['Атака','atk'], ['Защита','def'],
    ['Передвижение','move'], ['Инициатива','init'], ['Дальность','range']
  ];
  const plural = new Intl.PluralRules('ru');
  function count(n, one, few, many) {
    return n + ' ' + ({one, few, many}[plural.select(n)] || many);
  }

  function ability(s, i, k) {
    const range = s.range === Infinity ? 'Всё поле' : s.range ? 'Дальность — ' + count(s.range,'клетка','клетки','клеток') : 'На себя';
    return `<button class="card-skill" type="button" aria-expanded="false" aria-controls="rule-${i}">
      <span class="skill-emblem" aria-hidden="true"></span>
      <span class="skill-copy">
        <strong class="ink">${s.name}</strong>
        <span>${copy[k].skills[i]}</span>
      </span>
      <span class="card-cooldown ink"><span>Перезарядка</span><b>${count(s.cd,'ход','хода','ходов')}</b></span>
    </button>
    <div class="card-rule" id="rule-${i}" hidden>
      <strong>${s.name} · ${range}</strong>${s.text}
    </div>`;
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
      <p class="card-story">${copy[k].story}</p>
      <dl class="card-stats">
        ${stats.map(([label, key]) => `<div class="ink"><dt>${label}</dt><dd>${bird[key]}${key==='def'?'%':''}</dd></div>`).join('')}
      </dl>
      <div class="card-skills">
        ${Yard.skills[k].map((s, i) => ability(s, i, k)).join('')}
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
    for (const button of panel.querySelectorAll('.card-skill')) {
      button.onclick = () => showRule(button.nextElementSibling.hidden ? button : null);
      button.onblur = () => showRule(null);
      // Only movement over a skill starts a preview. Opening a profile under
      // the mouse must leave its stats visible.
      button.onpointermove = e => {
        if (e.pointerType === 'mouse' && button.nextElementSibling.hidden && !preview) {
          preview = setTimeout(() => showRule(button), 320);
        }
      };
      button.onpointerleave = e => {
        if (e.pointerType === 'mouse') showRule(null);
      };
    }
    layer.showModal();
    layer.scrollTop = 0;
  }

  let preview;
  function showRule(selected) {
    clearTimeout(preview);
    preview = null;
    for (const button of panel.querySelectorAll('.card-skill')) {
      button.setAttribute('aria-expanded', button === selected);
      button.nextElementSibling.hidden = button !== selected;
    }
  }
  layer.addEventListener('click', e => {
    if (e.target === layer) hideBird();
    else if (!e.target.closest('.card-skill')) showRule(null);
  });
  layer.addEventListener('cancel', e => {
    if (panel.querySelector('.card-rule:not([hidden])')) {
      e.preventDefault();
      showRule(null);
    }
  });
  layer.addEventListener('close', () => {
    if (layer.open) return;
    showRule(null);
    panel.replaceChildren();
    // Changing the team redraws the folder and replaces the original button.
    document.querySelector(`.collection-bird[data-species="${panel.dataset.species}"]`)?.focus({preventScroll:true});
  });
  return {open, close: () => layer.close()};
})();

function info(k) { BirdCard.open(k); }
function hideBird() { BirdCard.close(); }
