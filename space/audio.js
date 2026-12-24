// 효과음·배경음악·말하기. 음원 파일 없이 브라우저가 직접 소리를 만든다.
window.Sound = (() => {
  let ac, out, musicBus, on = true, step = 0, next = 0, playing = false, boss = false, wave = 'triangle';
  const unlock = () => {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ac = new A(); out = ac.createGain(); out.gain.value = on ? .5 : 0;
      const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = .32; musicBus.connect(out);
    }
    if (ac.state === 'suspended') ac.resume();
  };
  const tone = (f, t, d, type, v, f2, bus) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(bus || out); o.start(t); o.stop(t + d + .02);
  };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  let lastShot = 0;
  const fx = {
    shot: t => { if (t - lastShot < .09) return; lastShot = t; tone(900, t, .07, 'triangle', .06, 1500); },
    pop: (t, c = 0) => { const b = hz(67 + [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, c)]); tone(b, t, .12, wave, .2, b * 1.5); tone(b * 2, t + .04, .1, 'sine', .12); },
    tink: t => tone(700, t, .06, 'square', .06, 500),
    coin: t => { tone(1318, t, .06, 'sine', .12); tone(1760, t + .05, .1, 'sine', .12); },
    power: t => [60, 64, 67, 72, 76].forEach((n, i) => tone(hz(n), t + i * .06, .16, wave, .18)),
    friend: t => [67, 72, 76, 79, 84].forEach((n, i) => tone(hz(n), t + i * .09, .25, 'triangle', .22)),
    hurt: t => { tone(420, t, .3, 'triangle', .3, 130); tone(300, t + .12, .25, 'sine', .2, 90); },
    storm: t => { for (let i = 0; i < 14; i++) tone(hz(60 + i * 2), t + i * .045, .3, wave, .13, hz(72 + i * 2)); },
    boss: t => [0, .28, .56].forEach(d => tone(180, t + d, .24, 'triangle', .3, 110)),
    clear: t => [72, 72, 72, 76, 79, 84].forEach((n, i) => tone(hz(n), t + [0, .12, .24, .36, .5, .66][i], .3, wave, .2)),
    over: t => [72, 69, 65, 67].forEach((n, i) => tone(hz(n), t + i * .2, .35, 'triangle', .2)),
    tap: t => tone(660, t, .07, 'triangle', .16, 990),
  };
  // 직접 만든 짧은 멜로디 (32박 반복)
  const mel = [72, 0, 76, 79, 0, 76, 74, 0, 71, 0, 74, 79, 0, 74, 71, 0, 69, 0, 72, 76, 0, 81, 79, 0, 77, 0, 76, 74, 0, 72, 74, 76];
  const bas = [48, 43, 45, 41];
  const bmel = [64, 0, 64, 67, 0, 64, 70, 69, 62, 0, 62, 65, 0, 62, 69, 67];
  const tick = () => {
    if (!ac || !playing) return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const d = boss ? .135 : .16, i = step % 32, b = boss ? [40, 38][(i >> 3) % 2] : bas[i >> 3];
      const m = boss ? bmel[step % 16] : mel[i];
      if (m) tone(hz(m), next, d * 1.6, wave, .17, 0, musicBus);
      if (i % 2 === 0) tone(hz(b + (i % 4 ? 12 : 0)), next, d * 1.5, 'triangle', .3, 0, musicBus);
      if (i % 4 === 2) tone(5200, next, .03, 'square', .025, 0, musicBus);
      next += d; step++;
    }
  };
  const hush = () => { try { speechSynthesis.cancel(); } catch {} };
  return {
    unlock, tick, hush,
    play: (n, a) => { if (ac && on) fx[n](ac.currentTime, a); },
    music: (p, b = false) => { playing = p; if (b !== boss) step = 0; boss = b; },
    skin: w => { wave = w; },
    set: v => { on = v; if (out) out.gain.value = v ? .5 : 0; if (!v) hush(); },
    say: t => { if (!on || !window.speechSynthesis) return; hush(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .95; u.pitch = 1.25; speechSynthesis.speak(u); },
  };
})();
