// 레이싱 미니게임 5가지: 타이어 갈기 · 주유하기 · 장애물 피하기 · 신호등 셈 · 불빛 기억.
// 끝내면 별(⭐)을 받고, 별이 모이면 새 친구·스킬이 열린다. 그림 파일 없이 이모지·CSS·WebAudio 로만.
(function () {
  'use strict';
  const rnd = (n) => Math.floor(Math.random() * n), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const log = (tag) => { window.aieduLog && aieduLog('use', tag); }; // 낱말·정답 같은 내용은 넘기지 않는다
  let stopCur = null; // 지금 하고 있는 미니게임을 멈추는 함수
  function stop() { if (stopCur) { const f = stopCur; stopCur = null; try { f(); } catch (e) {} } }

  // ───────── 1. 🛞 타이어 갈기: 반짝이는 타이어만 톡톡 ─────────
  function tire(box, fin) {
    const h = G.h, N = 10, t0 = performance.now(); let done = 0, cur = -1, timer = 0;
    const info = h('div', { class: 'hint must mgi' }), pads = [];
    const grid = h('div', { class: 'mggrid', style: '--c:3;--r:2' }, [0, 1, 2, 3, 4, 5].map((i) => { const b = h('button', { class: 'mgb', 'aria-label': '타이어 ' + (i + 1) + '번' }, '⚫'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(i); }); pads.push(b); return b; }));
    box.append(info, h('div', { class: 'fitbox' }, grid));
    const say = () => { info.textContent = `🛞 반짝이는 타이어를 눌러요 · ${done}/${N} · ${((performance.now() - t0) / 1000).toFixed(0)}초`; };
    const pickNext = () => { let n; do { n = rnd(6); } while (n === cur); cur = n; pads.forEach((b, i) => { b.textContent = i === n ? '🛞' : '⚫'; b.classList.toggle('glow', i === n); }); };
    function tap(i) {
      if (i !== cur) { G.sfx.bad(); return; }
      G.sfx.pop(); done++; if (done >= N) { clearInterval(timer); const sec = (performance.now() - t0) / 1000; fin({ stars: sec <= 14 ? 3 : sec <= 24 ? 2 : 1, text: `🛞 타이어 ${N}개를 ${sec.toFixed(1)}초 만에 갈았어요!` }); return; }
      pickNext(); say();
    }
    pickNext(); say(); timer = setInterval(say, 500);
    return () => clearInterval(timer);
  }

  // ───────── 2. ⛽ 주유하기: 꾹 눌러 채우고 초록 칸에서 떼요 ─────────
  function fuel(box, fin) {
    const h = G.h, R = 5; let round = 0, hits = 0, lvl = 0, hold = false, raf = 0, last = 0, lo = 0, hi = 0, wait = false;
    const info = h('div', { class: 'hint must mgi' }), bar = h('div', { class: 'fbar' }, h('i', { class: 'fzone' }), h('i', { class: 'ffill' })), zone = bar.firstChild, fill = bar.lastChild;
    const btn = h('button', { class: 'btn fbtn', 'aria-label': '꾹 눌러서 채우기' }, '⛽ 꾹 눌러요!');
    const car = h('div', { class: 'fcar' }, '🚗');
    box.append(info, h('div', { class: 'fuelw' }, car, bar), btn);
    function newRound() { lvl = 0; wait = false; const w = 0.26 - round * 0.015; lo = 0.35 + Math.random() * (0.62 - w - 0.35); hi = lo + w; zone.style.left = lo * 100 + '%'; zone.style.width = w * 100 + '%'; fill.style.width = '0%'; info.textContent = `⛽ 초록 칸에서 손을 떼요 · ${round + 1}/${R} · 성공 ${hits}번`; }
    const press = (e) => { e.preventDefault(); if (wait) return; hold = true; };
    const rel = () => {
      if (!hold || wait) return; hold = false; wait = true;
      const ok = lvl >= lo && lvl <= hi; if (ok) { hits++; G.sfx.ok(); car.textContent = '🚀'; } else { G.sfx.bad(); car.textContent = lvl > hi ? '💦' : '🐌'; }
      info.textContent = ok ? '✅ 딱 맞아요!' : lvl > hi ? '넘쳤어요!' : '조금 모자라요';
      setTimeout(() => { if (!stopCur) return; round++; car.textContent = '🚗'; if (round >= R) fin({ stars: hits >= 4 ? 3 : hits >= 2 ? 2 : 1, text: `⛽ ${R}번 중 ${hits}번 딱 맞게 채웠어요!` }); else newRound(); }, 800);
    };
    btn.addEventListener('pointerdown', press); ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => btn.addEventListener(t, rel));
    btn.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'Enter') press(e); }); btn.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'Enter') rel(); });
    const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; if (hold && !wait) { lvl = Math.min(1, lvl + dt * (0.4 + round * 0.05)); fill.style.width = lvl * 100 + '%'; if (lvl >= 1) rel(); } raf = requestAnimationFrame(loop); };
    newRound(); raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }

  // ───────── 3. 🚧 장애물 피하기: 길 3칸, 별은 모으고 🚧는 피해요 ─────────
  function dodge(box, fin) {
    const h = G.h, TOTAL = 30; let lane = 1, lives = 3, got = 0, time = TOTAL, raf = 0, last = 0, spawn = 0, over = false; const obs = [];
    const info = h('div', { class: 'hint must mgi' }), cv = h('canvas', { class: 'dcv', 'aria-label': '길 3칸, 왼쪽·오른쪽을 눌러 옮겨요' });
    const bl = h('button', { class: 'btn mgd', 'aria-label': '왼쪽 길' }, '◀'), br = h('button', { class: 'btn mgd', 'aria-label': '오른쪽 길' }, '▶');
    const go = (d) => { lane = clamp(lane + d, 0, 2); G.sfx.flip(); };
    bl.addEventListener('pointerdown', (e) => { e.preventDefault(); go(-1); }); br.addEventListener('pointerdown', (e) => { e.preventDefault(); go(1); });
    const onKey = (e) => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') go(-1); else if (e.code === 'ArrowRight' || e.code === 'KeyD') go(1); };
    addEventListener('keydown', onKey);
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; lane = clamp(Math.floor(x * 3), 0, 2); });
    box.append(info, h('div', { class: 'fitbox dbox' }, cv), h('div', { class: 'palette' }, bl, br));
    const ctx = cv.getContext('2d');
    const fit = () => { const r = cv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(60, Math.round(r.width * d)); cv.height = Math.max(60, Math.round(r.height * d)); };
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();
    const em = (t, x, y, px) => { ctx.font = `${px}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
    const say = () => { info.textContent = `🚧는 피하고 ⭐을 모아요 · ⭐ ${got} · ${'❤️'.repeat(lives) || '💔'} · ${Math.ceil(time)}초`; };
    function loop(t) {
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; const W = cv.width, H = cv.height, lw = W / 3, sz = Math.min(lw * 0.62, H * 0.16);
      time -= dt; spawn -= dt;
      if (spawn <= 0) { spawn = 0.55 + Math.random() * 0.45 - (TOTAL - time) * 0.006; const l = rnd(3), bad = Math.random() < 0.62; obs.push({ l, y: -sz, bad }); }
      const sp = H * (0.42 + (TOTAL - time) * 0.012), py = H - sz * 1.25;
      ctx.fillStyle = '#6b7a8f'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#7d8ca1'; for (let i = 0; i < 3; i++) if (i % 2 === 0) ctx.fillRect(i * lw, 0, lw, H);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(2, W * 0.008); ctx.setLineDash([H * 0.06, H * 0.05]); for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(i * lw, ((TOTAL - time) * sp * 0.6) % (H * 0.11) - H * 0.11); ctx.lineTo(i * lw, H); ctx.stroke(); } ctx.setLineDash([]);
      for (let i = obs.length - 1; i >= 0; i--) {
        const o = obs[i]; o.y += sp * dt; em(o.bad ? '🚧' : '⭐', o.l * lw + lw / 2, o.y, sz);
        if (o.l === lane && Math.abs(o.y - py) < sz * 0.75) { if (o.bad) { lives--; G.sfx.bad(); } else { got++; G.sfx.pop(); } obs.splice(i, 1); if (lives <= 0) over = true; } else if (o.y > H + sz) obs.splice(i, 1);
      }
      em('🚗', lane * lw + lw / 2, py, sz * 1.1); say();
      if (over || time <= 0) { fin({ stars: lives > 0 && got >= 10 ? 3 : got >= 5 ? 2 : 1, text: lives > 0 ? `🚧 끝까지 달리며 ⭐ ${got}개를 모았어요!` : `🚧 ⭐ ${got}개를 모았어요. 다음엔 더 멀리 가 봐요!` }); return; }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', onKey); };
  }

  // ───────── 4. 🚦 신호등 셈: 맞는 답을 누르면 초록불, 차가 앞으로 ─────────
  function signal(box, fin) {
    const h = G.h, Q = 8, hard = !!G.hard; let n = 0, wrong = 0, ans = 0, locked = false;
    const info = h('div', { class: 'hint must mgi' }), q = h('div', { class: 'sq' }), lights = h('div', { class: 'sl' }, '🔴'), track = h('div', { class: 'strack' }), car = h('span', { class: 'scar' }, '🏎️'), choices = h('div', { class: 'sch' });
    track.append(car, h('span', { class: 'sflag' }, '🏁'));
    box.append(info, h('div', { class: 'sbody' }, lights, q), track, choices);
    function make() {
      let a, b, op, r;
      if (hard) { if (Math.random() < 0.6) { a = 2 + rnd(8); b = 2 + rnd(8); op = '×'; r = a * b; } else { a = 40 + rnd(60); b = 10 + rnd(a - 10); op = Math.random() < 0.5 ? '+' : '−'; r = op === '+' ? a + b : a - b; } }
      else { a = 5 + rnd(30); b = 3 + rnd(Math.min(a, 20)); op = Math.random() < 0.55 ? '+' : '−'; r = op === '+' ? a + b : a - b; }
      const set = new Set([r]); while (set.size < 3) { const d = (1 + rnd(3)) * (Math.random() < 0.5 ? -1 : 1) * (op === '×' ? 1 + rnd(a) : 1); const v = r + d; if (v >= 0) set.add(v); }
      return { text: `${a} ${op} ${b} = ?`, r, opts: [...set].sort(() => Math.random() - 0.5) };
    }
    function next() {
      locked = false; lights.textContent = '🔴'; const m = make(); ans = m.r; q.textContent = m.text; info.textContent = `🚦 맞는 답을 눌러요 · ${n}/${Q}`;
      choices.replaceChildren(...m.opts.map((v) => { const b = h('button', { class: 'btn sbtn' }, String(v)); b.addEventListener('click', () => pick(b, v)); return b; }));
    }
    function pick(b, v) {
      if (locked) return;
      if (v === ans) { locked = true; G.sfx.ok(); lights.textContent = '🟢'; n++; car.style.left = (n / Q * 86) + '%'; setTimeout(() => { if (!stopCur) return; if (n >= Q) fin({ stars: wrong <= 1 ? 3 : wrong <= 4 ? 2 : 1, text: `🚦 ${Q}문제를 틀린 ${wrong}번만에 끝까지 달렸어요!` }); else next(); }, 650); }
      else { wrong++; G.sfx.bad(); lights.textContent = '🟡'; b.disabled = true; b.classList.add('no'); }
    }
    next();
    return () => {};
  }

  // ───────── 5. 🎵 불빛 기억: 반짝이는 순서를 기억해서 눌러요 ─────────
  function memory(box, fin) {
    const h = G.h, ROUNDS = 5, COL = [['🔴', 330], ['🟡', 392], ['🟢', 494], ['🔵', 587]]; let seq = [], pos = 0, accept = false, alive = true; const tms = [];
    const info = h('div', { class: 'hint must mgi' }), pads = COL.map(([e, f], i) => { const b = h('button', { class: 'mgb mp p' + i, 'aria-label': ['빨강', '노랑', '초록', '파랑'][i] }, e); b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(i); }); return b; });
    box.append(info, h('div', { class: 'fitbox' }, h('div', { class: 'mggrid', style: '--c:2;--r:2' }, pads)));
    const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); tms.push(t); };
    const flash = (i, ms = 420) => { pads[i].classList.add('glow'); if (G.sfx.note) G.sfx.note(COL[i][1], ms / 1000); later(() => pads[i].classList.remove('glow'), ms); };
    function play() { accept = false; pos = 0; info.textContent = `👀 잘 봐요! · ${seq.length}/${ROUNDS}번째`; seq.forEach((s, k) => later(() => flash(s), 700 + k * 650)); later(() => { accept = true; info.textContent = `👆 순서대로 눌러요 · ${seq.length}/${ROUNDS}번째`; }, 700 + seq.length * 650); }
    function press(i) {
      if (!accept) return; flash(i, 240);
      if (i !== seq[pos]) { accept = false; G.sfx.bad(); const reach = seq.length - 1; later(() => fin({ stars: reach >= 3 ? 2 : 1, text: `🎵 ${reach}번째까지 기억했어요. 또 해 봐요!` }), 600); return; }
      pos++;
      if (pos >= seq.length) { accept = false; G.sfx.ok(); if (seq.length >= ROUNDS) later(() => fin({ stars: 3, text: `🎵 ${ROUNDS}번째까지 모두 기억했어요!` }), 600); else { seq.push(rnd(4)); later(play, 900); } }
    }
    seq = [rnd(4)]; later(play, 500);
    return () => { alive = false; tms.forEach(clearTimeout); };
  }

  const GAMES = [
    { id: 'tire', ic: '🛞', n: '타이어 갈기', d: '반짝이는 타이어를 톡톡!', color: 'sky', run: tire },
    { id: 'fuel', ic: '⛽', n: '주유하기', d: '초록 칸에서 손을 떼요', color: 'lemon', run: fuel },
    { id: 'dodge', ic: '🚧', n: '장애물 피하기', d: '별은 모으고 🚧는 피해요', color: 'orange', run: dodge },
    { id: 'signal', ic: '🚦', n: '신호등 셈', d: '맞는 답이면 초록불!', color: 'mint', run: signal },
    { id: 'memory', ic: '🎵', n: '불빛 기억', d: '반짝인 순서를 기억해요', color: 'lilac', run: memory },
  ];

  // 목록 화면
  function page(root, o) {
    stop();
    const h = G.h, land = innerWidth > innerHeight * 1.05, c = land ? 3 : 2, r = Math.ceil(GAMES.length / c);
    const cards = GAMES.map((g) => h('button', { class: 'card pk c-' + g.color, onclick: (e) => { G.sfx.tap(); G.pressThen(e.currentTarget, () => play(root, o, g)); } },
      h('span', { class: 'ic' }, g.ic), h('span', { class: 'nm' }, g.n), h('span', { class: 'ds' }, h('span', { class: 'ln' }, g.d))));
    root.replaceChildren(h('div', { class: 'mgpage' }, h('div', { class: 'hint must' }, `🎮 미니게임 · ⭐ ${G.starCount | 0} · 끝내면 별을 받아요`),
      h('div', { class: 'fitbox' }, h('div', { class: 'pickgrid', style: `--c:${c};--r:${r}` }, cards)),
      h('div', { class: 'palette' }, h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); stop(); o.onBack(); } }, '◀ 돌아가기'))));
  }
  function play(root, o, g) {
    stop(); log('racemini-' + g.id);
    const h = G.h, box = h('div', { class: 'mgplay mg-' + g.id });
    root.replaceChildren(h('div', { class: 'mgpage' }, box, h('div', { class: 'palette' }, h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); page(root, o); } }, '◀ 그만하기'))));
    let ended = false;
    const fin = (res) => {
      if (ended) return; ended = true; stop();
      G.win({ stars: res.stars, text: res.text, bonus: 0, ask: { q: '또 할까요?', yes: { label: '🔁 다시', fn: () => play(root, o, g) }, no: { label: '◀ 미니게임 목록', fn: () => page(root, o) } } });
    };
    stopCur = g.run(box, fin) || (() => {});
  }
  window.RaceMini = { page, stop, GAMES };
})();
