// Two independent channels. A first user gesture unlocks audio on mobile.
const GameAudio = (() => {
  const song = new Audio();
  song.loop = true;
  song.preload = 'none';
  song.src = 'assets/klyuvograd.mp3';
  let ctx, musicBus, effectsBus, noise, unlocked = false;
  let music = 0, effects = 0;

  function connect() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return;
    try {
      ctx = new AudioEngine();
      effectsBus = ctx.createGain();
      effectsBus.connect(ctx.destination);
      // Local file URLs cannot be routed through MediaElementSource in some browsers.
      if (location.protocol !== 'file:') {
        musicBus = ctx.createGain();
        musicBus.connect(ctx.destination);
        ctx.createMediaElementSource(song).connect(musicBus);
      }
    } catch { musicBus = null; } // Native music playback still works without Web Audio.
  }

  function sync() {
    if (!unlocked) return;
    if (document.hidden) {
      song.pause();
      ctx?.suspend().catch(() => {});
      return;
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (effectsBus) effectsBus.gain.value = effects;
    if (musicBus) musicBus.gain.value = music;
    else song.volume = music;
    if (!music) song.pause();
    else if (song.paused) song.play().catch(() => {}); // Retry on the next gesture.
  }
  function setVolumes(musicLevel, effectsLevel) {
    music = musicLevel / 100;
    effects = effectsLevel / 100;
    sync();
  }
  function unlock() {
    if (!unlocked) {
      unlocked = true;
      connect();
      sync();
    } else if (ctx?.state === 'suspended' || ctx?.state === 'interrupted' || (music && song.paused)) sync();
  }

  // Every cue draws from a shared short noise buffer or a pitched oscillator.
  function voice(source, output, delay, attack, duration, level) {
    const t = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    output.connect(gain).connect(effectsBus);
    source.start(t);
    source.stop(t + duration);
  }
  function note(hz, endHz, delay, duration, level) {
    const osc = ctx.createOscillator();
    const t = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + duration * .7);
    voice(osc, osc, delay, .005, duration, level);
  }
  function rush(hz, endHz, delay, attack, duration, level) {
    if (!noise) {
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .5), ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0; i<data.length; ++i) data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .72;
    const t = ctx.currentTime + delay;
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(endHz, t + duration * .64);
    source.connect(filter);
    voice(source, filter, delay, attack, duration, level);
  }
  function play(cue) {
    if (!effects || !effectsBus || document.hidden) return;
    switch (cue) {
      case 'click':
        note(710, 370, 0, .068, .14);
        rush(3200, 1300, 0, .002, .055, .23);
        break;
      case 'flap':
        rush(480, 2100, 0, .035, .165, .48);
        rush(1440, 330, .088, .027, .18, .38);
        break;
      case 'hit':
        note(176, 54, 0, .19, .45);
        rush(2900, 420, 0, .003, .13, .68);
        break;
      case 'skill':
        note(390, 584, 0, .16, .15);
        note(784, 880, .055, .25, .11);
        break;
      case 'win':
      case 'loss':
        (cue === 'win' ? [392,494,587,784] : [392,349,294,220])
          .forEach((hz,i) => note(hz, hz, i * .12, i === 3 ? .75 : .36, .21));
        break;
    }
  }

  document.addEventListener('visibilitychange', sync);
  document.addEventListener('click', event => {
    unlock();
    if (event.target.closest('button:not(:disabled), .board-target')) play('click');
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') unlock();
  }, true);
  return {setVolumes, play};
})();
