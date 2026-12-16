async function playBatonIntro(showBoard) {
  const scene = document.querySelector('#baton');
  const stage = scene.querySelector('.baton-stage');
  const copy = stage.querySelector('.baton-copy');
  const action = stage.querySelector('button');
  const map = scene.querySelector('.baton-map');
  const yard = scene.querySelector('.baton-yard');
  const greeting = copy.textContent;
  const tour = 'Видишь двор слева под стрелкой? Это наш Родной двор. Здесь собирается вся стая! А теперь глянь на остальные точки. Их держат другие стаи. За каждую территорию придётся побороться!';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('still');
  const fade = (from,to,ms) => scene.animate([{opacity:from},{opacity:to}],
    {duration:reduced ? 0 : ms,easing:'ease-in-out'}).finished;

  // Keep the entire tutorial modal, including the click on the board.
  scene.oncancel = event => event.preventDefault();
  stage.hidden = true;
  scene.style.background = '#080509';
  scene.showModal();
  await fade(0,1,420);
  showBoard();
  scene.style.background = 'rgba(17,7,19,.49)';
  await scene.animate([{backgroundColor:'#080509'}, {backgroundColor:'rgba(17,7,19,.49)'}],
    {duration:reduced ? 0 : 490}).finished;

  function speak(speech) {
    return new Promise(resolve => {
      const printed = document.createTextNode('');
      const pending = document.createElement('span');
      pending.style.visibility = 'hidden';
      pending.textContent = speech;
      copy.setAttribute('aria-label',speech);
      copy.setAttribute('role','group');
      copy.replaceChildren(printed,pending);
      action.textContent = 'Пропустить »';
      stage.hidden = false;
      action.focus({preventScroll:true});
      let timer,index = 0;
      function type() {
        index = reduced ? speech.length : index+1;
        printed.data = speech.slice(0,index);
        pending.textContent = speech.slice(index);
        if (index === speech.length) {
          action.textContent = 'Закрыть';
          return;
        }
        const last = speech[index-1];
        timer = setTimeout(type, /[.!?]/.test(last) ? 320 : last === ',' ? 155 : 39);
      }
      action.onclick = () => {
        clearTimeout(timer);
        action.onclick = null;
        resolve();
      };
      timer = setTimeout(type,reduced ? 0 : 280);
    });
  }

  // Follow the actual artwork and map hit areas across orientation changes.
  function highlight(element,target) {
    function align() {
      const r = target.getBoundingClientRect();
      Object.assign(element.style,{left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px'});
    }
    element.hidden = false;
    align();
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    observer.observe(scene);
    window.addEventListener('scroll',align);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll',align);
      element.hidden = true;
    };
  }

  await speak(greeting);
  stage.hidden = true;
  scene.style.background = 'transparent';
  const clearMap = highlight(map,document.querySelector('.board-target[data-panel="map"] > path'));
  map.focus({preventScroll:true});
  await new Promise(resolve => map.onclick = resolve);
  map.onclick = null;
  const curtain = document.createElement('div');
  curtain.style.cssText = 'position:absolute;inset:0;background:#080509;z-index:5';
  scene.append(curtain);
  const transition = (from,to,ms) => curtain.animate([{opacity:from},{opacity:to}],
    {duration:reduced ? 0 : ms,easing:'ease-in-out'}).finished;
  await transition(0,1,420);
  clearMap();
  visitPanel('map');
  const home = document.querySelector('#pins .map-stop');
  const clearYard = highlight(yard,home);
  await transition(1,0,490);
  curtain.remove();
  await speak(tour);
  await fade(1,0,260);
  clearYard();
  scene.close();
  copy.textContent = greeting;
  if (home.getBoundingClientRect().bottom > innerHeight * .75) document.querySelector(".city-sheet").scrollIntoView();
  home.focus({preventScroll:true});
}
