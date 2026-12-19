// Settings belong to this browser and survive a new campaign.
const preferences = (() => {
  const key = 'klyuvograd-options';
  const dialog = document.querySelector('#settings');
  const form = dialog.querySelector('form');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { music:35, effects:65, tempo:'normal', graphics:'max', large:false, still:false };
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}

  function showVolume(input) {
    const value = input.value + '%';
    input.style.setProperty('--level', value);
    input.setAttribute('aria-valuetext', value);
    input.nextElementSibling.value = value;
  }
  for (const input of form.querySelectorAll('input')) {
    const {name, type} = input;
    const value = saved?.[name];
    if (type === 'range') {
      if (Number.isFinite(value)) state[name] = Math.max(0, Math.min(100, Math.round(value)));
      input.value = state[name];
      showVolume(input);
    } else if (type === 'checkbox') {
      input.checked = state[name] = value === true;
    } else if (type === 'radio' && input.value === value) {
      state[name] = value;
    }
  }
  for (const name of ['tempo', 'graphics']) form.elements[name].value = state[name];

  function apply() {
    document.body.classList.toggle('large-ui', state.large);
    document.body.classList.toggle('still', state.still);
    if (document.body.dataset.graphics !== state.graphics) document.body.dataset.graphics = state.graphics;
    form.querySelector('.tempo-note').hidden = !(motion.matches || state.still);
    GameAudio.setVolumes(state.music, state.effects);
  }
  form.addEventListener('input', ({target}) => {
    const {name, type} = target;
    if (type === 'range') {
      state[name] = target.valueAsNumber;
      showVolume(target);
    } else {
      state[name] = type === 'checkbox' ? target.checked : target.value;
    }
    apply();
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  });
  form.addEventListener('change', ({target}) => {
    if (target.name === 'effects') GameAudio.play('flap');
    else if (target.type !== 'range') GameAudio.play('click');
  });
  motion.addEventListener('change', apply);
  apply();
  return state;
})();

function openOptions() {
  const dialog = document.querySelector('#settings');
  dialog.showModal();
  dialog.scrollTop = 0;
}
