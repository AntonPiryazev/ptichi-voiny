// Ambient animation for the headquarters illustration (1672 × 941).
(() => {
  const stage = document.querySelector('#hq .hq-stage');
  const layer = document.createElement('div');
  layer.className = 'hq-motion ambient-motion';
  layer.setAttribute('aria-hidden', 'true');

  // Trace only the visible opening of each eye. Both irises share the bird's
  // timing, but their travel differs with perspective and the angle of the lids.
  function eye(id, outline, iris, shift, palette, angle, depth) {
    const [x,y,rx,ry] = iris;
    const [ax,ay,bx,by] = shift;
    const [light,base,shade,lid] = palette;
    const chief = id === 'chief';
    const amber = chief || id === 'crow';
    const edge = depth * .36;
    return `
      <defs>
        <clipPath id="hq-cut-${id}"><path d="${outline}"/></clipPath>
        <linearGradient id="hq-white-${id}" x1="0" y1=".36" x2="0" y2="1"
          gradientTransform="rotate(${angle} .5 .5)">
          <stop stop-color="${shade}"/><stop offset=".48" stop-color="${base}"/>
          <stop offset=".8" stop-color="${light}"/><stop offset="1" stop-color="${base}"/>
        </linearGradient>
        <linearGradient id="hq-feather-${id}" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#1b0e1a"/><stop offset=".43" stop-color="${lid}"/>
          <stop offset=".62" stop-color="${shade}"/><stop offset=".94" stop-color="${lid}"/>
          <stop offset="1" stop-color="#2a141a"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#hq-cut-${id})">
        <g class="hq-glance">
          <ellipse cx="${x}" cy="${y}" rx="${rx+1.3}" ry="${ry+1.3}" fill="url(#hq-white-${id})"/>
          <g transform="translate(${x} ${y})">
            <g class="hq-iris" style="--ax:${ax}px;--ay:${ay}px;--bx:${bx}px;--by:${by}px">
              <g transform="scale(${rx} ${ry})">
                <circle r="1" fill="${amber ? 'url(#hq-amber)' : '#2c1711'}" stroke="#34160b" stroke-width=".08"/>
                <circle r=".69" cy="-.06" fill="#130c0a"/>
                <ellipse cx="${chief ? -.76 : -.37}" cy="${chief ? .14 : .05}" rx="${chief ? .34 : .19}" ry=".145" fill="#fff5cb" opacity="${amber ? .92 : .65}"/>
              </g>
            </g>
          </g>
        </g>
        ${depth ? `<g transform="translate(${x} ${y}) rotate(${angle})">
          <path class="hq-lid" style="--depth:${edge+8}px"
            d="M-52 ${-depth-8}H52V-11Q0 -5 -52 -11Z" fill="url(#hq-feather-${id})"/>
          <path class="hq-lid" style="--depth:${edge-depth-1}px"
            d="M-52 ${depth-4}q52 6 104 0v${depth}h-104Z"
            fill="url(#hq-feather-${id})" stroke="#291516" stroke-width="${Math.max(1.4,depth*.084)}"/>
        </g>` : ''}
      </g>`;
  }
  function bird(period, offset, blink, start, eyes) {
    return `<g style="--period:${period}s;--offset:${offset}s;--blink:${blink}s;--start:${start}s">${eyes}</g>`;
  }
  const pigeon = ['#ffc888','#ffd791','#995738','#754f46'];
  const bruise = ['#f3bf97','#bd775d','#5f2d30','#793646'];
  const crow = ['#ffce99','#e9ad83','#884f42','#301f1e'];
  const sparrow = ['#ffd897','#e9aa72','#814430','#744121'];
  const gull = ['#eac095','#c59774','#5e3b39','#79565b'];
  const glasses = ['#f9ba72','#ffda99','#f7c589','#5a362b'];
  const eyes = [
    bird(9.7,0,8.8,-6.84,
      eye('chief','M625 153.7 Q659 163.2 687 168.2 C677 188.5 621 191 625 153.7Z',
        [667.3,165.4,10.1,10.1],[-7.4,1.6,4.5,1.2],pigeon,13,28) +
      eye('bruise','M750 165.2 Q772 160.7 788 154.7 Q772 168.7 750 165.2Z',
        [765.6,160.8,7.2,5.2],[-5.3,1.1,3.8,.7],bruise,-15,15)),
    bird(11.9,-4.6,9.1,-3.96,
      eye('crow','M212.2 191 Q236 202.4 257.9 212.5 C247 222 215 214.7 212.2 191Z',
        [244.9,205.6,7.5,7.4],[-5.7,1.2,2.3,-1.4],crow,24,24)),
    bird(8.35,-6.18,7.2,-2.62,
      eye('sparrow','M175.4 420.5 Q197 422.1 217.1 425 Q211 434.2 199.4 433.8 Q182 433 175.4 420.5Z',
        [204.3,424.5,6.6,6.4],[-5.4,-1.2,2.6,1.5],sparrow,6,19) +
      eye('sparrow-far','M253 410 Q259 403 262.3 397 Q266 406 257.6 413Z',
        [257.5,406.3,4.5,4.8],[-.8,-1.1,.9,.8],sparrow,-49,17)),
    bird(13.45,-1.85,10.7,-.99,
      eye('gull','M1052 116 Q1065 119 1079.5 123.3 Q1062 128.7 1052 116Z',
        [1060.7,117.7,5.1,5.1],[4.4,1.1,-1.6,1.6],gull,15,16) +
      eye('gull-far','M1003.6 100.6 Q1012 101.8 1018.3 104.7 Q1009.8 106 1003.6 100.6Z',
        [1011,101.7,2.9,2.8],[2.5,.75,-1.2,.9],gull,13,13)),
    bird(12.1,-9.6,0,0,
      eye('reader','M872.7 812 Q869 792 879 785.5 Q885 790 885.3 807.7 L878.4 811.6Z',
        [879.3,804.4,4.4,6.8],[-1.1,-3.6,-.6,1.6],glasses,0,0))
  ].join('');

  // A few motes drifting with the warm air, in the beam and away from the menu.
  const dust = [
    [360,258,1.45,22,-58,7,5.9,-1.1], [402,232,1.1,-11,-56,-10,7.8,-6.2],
    [426,290,1.8,-15,-62,4,8.5,-4.7], [476,221,1.35,25,-67,6,6.4,-3.4],
    [535,179,1.25,8,-66,-3,6.9,-5.7], [384,305,1.15,27,-71,9,7.4,-1.8],
    [475,346,1.65,-22,-73,-16,9.2,-4.1], [332,280,1.05,-10,-54,4,7.1,-5.2],
    [562,235,1.3,-25,-70,-5,8.7,-1.1], [456,193,1.25,16,-53,12,6.1,-4.9],
    [511,275,1.65,8,-64,10,8.1,-2.6], [404,369,1.1,-28,-72,-19,8.3,-6.6]
  ].map(([x,y,r,dx,dy,bend,time,phase]) => `
    <circle class="hq-mote" cx="${x}" cy="${y}" r="${r*2.7}" fill="url(#hq-speck)"
      style="--dx:${dx}px;--dy:${dy}px;--bend:${bend}px;--drift:${time}s;--phase:${phase}s"/>`).join('');

  layer.innerHTML = `
    <svg viewBox="0 0 1672 941" preserveAspectRatio="none" focusable="false">
      <defs>
        <radialGradient id="hq-amber" cx=".49" cy=".22" r=".82">
          <stop offset=".56" stop-color="#4f2308"/><stop offset=".82" stop-color="#e48c1e"/>
          <stop offset=".97" stop-color="#6c300b"/>
        </radialGradient>
        <radialGradient id="hq-honey">
          <stop stop-color="#fff5a8" stop-opacity=".47"/>
          <stop offset=".44" stop-color="#ffac33" stop-opacity=".22"/>
          <stop offset="1" stop-color="#ff931c" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="hq-shadow">
          <stop stop-color="#280e0f" stop-opacity=".2"/>
          <stop offset="1" stop-color="#210c10" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="hq-speck">
          <stop stop-color="#ffffde"/><stop offset=".29" stop-color="#ffe9a7" stop-opacity=".93"/>
          <stop offset=".53" stop-color="#ffe68a" stop-opacity=".25"/>
          <stop offset="1" stop-color="#ffbc46" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${eyes}
      <g class="lamp-warmth" fill="url(#hq-honey)">
        <ellipse cx="461" cy="111" rx="211" ry="80" transform="rotate(-31 461 111)"/>
        <ellipse cx="443" cy="208" rx="188" ry="159" opacity=".56"/>
        <ellipse cx="511" cy="395" rx="291" ry="163" opacity=".4"/>
      </g>
      <g class="hq-dust">${dust}</g>
      <g class="lamp-shade">
        <path d="M328 192 C330 176 394 116 471 73 C528 42 591 19 594 33
                 C598 46 540 102 468 145 C415 176 331 206 328 192Z" fill="#763211" opacity=".27"/>
        <ellipse cx="461" cy="110" rx="215" ry="98" transform="rotate(-31 461 110)" fill="url(#hq-shadow)"/>
        <ellipse cx="457" cy="231" rx="349" ry="319" fill="url(#hq-shadow)" opacity=".72"/>
        <ellipse cx="577" cy="464" rx="537" ry="288" fill="url(#hq-shadow)" opacity=".58"/>
      </g>
    </svg>`;
  stage.prepend(layer);
  const pause = () => document.body.toggleAttribute('data-motion-paused', document.hidden);
  document.addEventListener('visibilitychange', pause);
  pause();
})();
