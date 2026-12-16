async function playBatonIntro(showBoard) {
  const scene = document.querySelector('#baton');
  const stage = scene.querySelector('.baton-stage');
  const copy = scene.querySelector('.baton-copy');
  const skip = scene.querySelector('button');
  const map = document.querySelector('.board-target[data-panel="map"]');
  const speech = copy.textContent;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fade = (element, from, to, duration) => element.animate(
    [{opacity:from}, {opacity:to}], {duration:reduced ? 0 : duration, easing:'ease-in-out'}
  ).finished;

  map.classList.remove('baton-hint');
  scene.oncancel = event => event.preventDefault();
  stage.style.display = 'none';
  scene.style.background = '#080509';
  scene.showModal();
  await fade(scene, 0, 1, 420);
  showBoard();
  scene.style.background = 'rgba(17,7,19,.49)';
  await scene.animate([{backgroundColor:'#080509'}, {backgroundColor:'rgba(17,7,19,.49)'}],
    {duration:reduced ? 0 : 490}).finished;

  // Reserve the entire line layout so words never jump while being typed.
  const printed = document.createTextNode('');
  const pending = document.createElement('span');
  pending.style.visibility = 'hidden';
  pending.textContent = speech;
  copy.setAttribute('aria-label',speech);
  copy.setAttribute('role','group');
  copy.replaceChildren(printed,pending);
  stage.style.display = '';
  skip.focus({preventScroll:true});
  let timer, index = 0;
  async function finish() {
    clearTimeout(timer);
    skip.onclick = null;
    await fade(scene,1,0,260);
    scene.close();
    copy.textContent = speech;
    map.classList.add('baton-hint');
    map.focus({preventScroll:true});
    map.addEventListener('click',()=>map.classList.remove('baton-hint'),{once:true});
  }
  function type() {
    index = reduced ? speech.length : index + 1;
    printed.data = speech.slice(0,index);
    pending.textContent = speech.slice(index);
    const last = speech[index-1];
    const delay = /[.!?]/.test(last) ? 320 : last === ',' ? 155 : 39;
    timer = setTimeout(index === speech.length ? finish : type,
      index === speech.length ? (reduced ? 12500 : 2400) : delay);
  }
  skip.onclick = finish;
  timer = setTimeout(type,reduced ? 0 : 280);
}
