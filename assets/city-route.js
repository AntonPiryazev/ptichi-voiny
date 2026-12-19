// Метки стоят на тропинках, отдельно от кнопок над домами.
// У каждого шага есть номер территории из сохранения, координаты и изгибы
// дороги от предыдущей метки. Размеры заданы в системе координат SVG карты.
const CityRoute = (() => {
  const stops = [
    [8,  258,264],  // Школьный двор
    [15, 219,493, 'C215 283 159 323 162 374 C165 414 247 411 245 460 Q244 478'],  // Старый мост
    [6,  267,746, 'Q249 515 230 536 C193 593 341 614 379 664 Q398 687 383 695 C350 721 311 724'],  // Сквер у фонтана
    [18, 496,667, 'C311 724 350 721 383 695 C406 689 461 682'],  // Тихий двор
    [16, 836,693, 'C566 639 632 637 669 612 C692 591 729 625 750 645 Q790 678'],  // Площадь часов
    [3,  524,544, 'C924 728 1032 702 933 594 C899 495 788 515 707 571 C637 613 592 581'],  // Старая мусорка
    [12, 436,405, 'C480 517 418 512 441 449 Q455 426'],  // Гаражи
    [9,  449,195, 'C404 384 360 378 363 352 C366 320 339 293 353 263 C369 225 340 229 369 209 Q393 187'],  // Булочная
    [1,  643,289, 'C515 204 482 272 538 282 C568 289 609 283'],  // Детская площадка
    [10, 859,190, 'C674 300 677 336 699 318 Q741 277 762 253 Q800 205'],  // Чердак
    [13, 936,302, 'Q854 224 885 243 Q923 265'],  // Крыша магазина
    [4, 1076,327, 'C956 337 976 369 998 357 Q1038 318'],  // Подворотня
    [2, 1247,299, 'C1115 333 1114 370 1131 348 Q1169 299'],  // Рыночная площадь
    [11,1420,370, 'C1301 299 1382 342'],  // Автостанция
    [14,1406,569, 'C1463 407 1494 437 1471 519 C1467 537 1440 523'],  // Переулок
    [17,1091,626, 'Q1386 591 1377 588 Q1326 570 1265 579 C1205 586 1129 587'],  // Кафе
    [5, 1212,746, 'C1097 673 1070 704 1095 709 Q1166 722'],  // Набережная
    [19,1342,662, 'Q1191 691 1282 675 Q1314 673']  // Промзона
  ];
  const school = stops[0][0];
  const next = own => stops.findIndex(([id]) => !own.includes(id));
  const last = own => {
    const index = next(own);
    return index < 0 ? stops.length - 1 : index;
  };
  let pending = null;

  // Старые сохранения могут содержать захваты в любом порядке.
  function canVisit(id) {
    return id === 0 || S.own.includes(id) || (!pending && stops[next(S.own)]?.[0] === id);
  }

  function capture(id, bonus = 0) {
    const from = next(S.own);
    if (pending || from < 0 || stops[from][0] !== id) return;
    S.own.push(id);
    S.money += reward(id) + bonus;
    save();
    const to = last(S.own);
    if (to > from) {
      pending = {from, to};
      // И кнопка «На карту», и крестик, и Escape закрывают одно и то же окно.
      document.querySelector('#modal').addEventListener('close', reveal, {once:true});
    }
  }

  function road(i) {
    const [,x,y,via] = stops[i];
    const [,sx,sy] = stops[i-1];
    return `M${sx} ${sy} ${via} ${x} ${y}`;
  }
  function leg(i, masked = false) {
    return `<path class="route-leg" d="${road(i)}" ${masked ? 'mask="url(#ink-reveal)"' : ''}/>`;
  }
  function mark(i) {
    const [,x,y] = stops[i];
    const shape = i === stops.length-1
      ? '<path d="M-13 -6 14 5 M4 -15 -3 15" fill="none" stroke="currentColor" stroke-width="8"/>'
      : '<circle r="12"/>';
    return `<g transform="translate(${x} ${y})"><g class="route-mark">${shape}</g></g>`;
  }
  function paint() {
    if (pending?.playing) return;
    const end = pending?.from ?? last(S.own);
    const layer = document.querySelector('#city-route');
    let html = mark(0);
    for (let i=1; i<=end; i++) html += leg(i) + mark(i);
    layer.innerHTML = html;
    layer.querySelectorAll('.route-leg').forEach((path, index) => spaceDashes(path, index+1));
  }

  // Укладываем целое число штрихов между метками. У сквера две дороги
  // совпадают до развилки, поэтому шаг там одинаковый в обе стороны.
  function spaceDashes(path, i) {
    const length = path.getTotalLength();
    const atFountain = stops[i][0] === 6;
    if (!atFountain && stops[i-1][0] !== 6) {
      path.setAttribute('pathLength', Math.max(1, Math.round(length/40)) * 40);
    }
    path.setAttribute('stroke-dashoffset', atFountain ? 9-length : 9);
    return length;
  }

  function reveal() {
    if (!pending) return;
    const job = pending;
    const layer = document.querySelector('#city-route');
    const reduced = document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (zoom > 1) {
      zoom = 1;
      panX = panY = 0;
      transform();
    }
    function finish() {
      pending = null;
      paint();
      renderPins();
      if (!reduced) {
        layer.lastElementChild.classList.add('route-arrival');
        document.querySelector(`[data-town="${stops[job.to][0]}"]`).classList.add('route-open');
      }
    }
    if (reduced) return finish();
    job.playing = true;
    function trace(i) {
      const d = road(i);
      layer.insertAdjacentHTML('beforeend', `<g>
        <mask id="ink-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="1532" height="874">
          <path d="${d}" fill="none" stroke="white" stroke-width="14" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
        </mask>
        ${leg(i,true)}
        <circle r="5" stroke="#ffe697" stroke-width="2" visibility="hidden"/>
      </g>`);
      const group = layer.lastElementChild;
      const path = group.querySelector('.route-leg');
      const ink = group.querySelector('mask path');
      const tip = group.querySelector('circle');
      const length = spaceDashes(path, i);
      const duration = Math.min(1500, 480 + length * 1.65) / (job.to - job.from);
      let start;
      function frame(now) {
        if (pending !== job) return;
        start ??= now;
        const t = Math.min(1, (now-start)/duration);
        const point = path.getPointAtLength(t * length);
        ink.setAttribute('stroke-dashoffset', 1-t);
        tip.setAttribute('transform', `translate(${point.x} ${point.y})`);
        tip.removeAttribute('visibility');
        if (t < 1) requestAnimationFrame(frame);
        else if (i === job.to) finish();
        else {
          path.removeAttribute('mask');
          group.replaceWith(path);
          layer.insertAdjacentHTML('beforeend', mark(i));
          trace(i+1);
        }
      }
      requestAnimationFrame(frame);
    }
    trace(job.from+1);
  }
  return {school, canVisit, capture, paint, cancelReveal() { pending = null; }};
})();
