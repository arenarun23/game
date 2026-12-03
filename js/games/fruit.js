// 과일 썰기: 날아오르는 과일을 손가락(마우스)으로 쓱 그어서 자르는 게임
//  쉬움: 느리게 떠오르고 폭탄 거의 없음 / 어려움: 빠르고 폭탄 많음. 폭탄을 잘라도 끝나지 않고 점수만 깎인다.
//  그림은 이모지와 캔버스 그리기뿐(원본 앱의 이미지·소리·이름·코드는 쓰지 않는다)
(function () {
  'use strict';
  const FRUITS = [
    { e: '🍎', c: '#ff5a5a' }, { e: '🍊', c: '#ffa63d' }, { e: '🍉', c: '#ff6f91' }, { e: '🍌', c: '#ffe066' },
    { e: '🍇', c: '#a06bd6' }, { e: '🍓', c: '#ff4f6d' }, { e: '🍑', c: '#ffb08a' }, { e: '🍍', c: '#ffd23f' },
    { e: '🥝', c: '#9ad94b' }, { e: '🍐', c: '#c5e063' }, { e: '🍋', c: '#fff06a' }, { e: '🍒', c: '#e0334f' },
  ];
  const TIME = 40;
  const MODE = {
    easy: { g: 0.95, gap: 1250, wave: [1, 2], bomb: 0.06, thr: [20, 10] },
    hard: { g: 1.5, gap: 820, wave: [1, 3], bomb: 0.2, thr: [34, 18] },
  };

  G.register({
    id: 'fruit', name: '과일 썰기', desc: '쓱쓱 그어서 과일을 잘라요', icon: '🍉', cat: 'play', color: 'lemon',
    start(root, { hard }) {
      const M = MODE[hard ? 'hard' : 'easy'];
      let W = 300, H = 300, dpr = 1, running = false, score = 0, left = TIME, raf = 0, last = 0, nextWave = 0, clock = 0, shake = 0;
      let fruits = [], halves = [], bits = [], pops = [], trail = [];
      let drawing = false, swipeHits = 0, swipeTimer = 0;
      const sc = G.h('span', {}, '⭐ 0'), tm = G.h('span', {}, '⏰ ' + TIME);
      const cv = G.h('canvas', { class: 'fncv', 'aria-label': '과일 썰기 판' });
      const ctx = cv.getContext('2d');
      const box = G.h('div', { class: 'fitbox' }, cv);
      const startBtn = G.h('button', { class: 'btn', onclick: begin }, '시작!');
      const over = G.h('div', { class: 'over' }, G.h('h2', {}, '🍉 과일 썰기'),
        G.h('div', { class: 'hint must' }, `${TIME}초 동안 과일을 쓱쓱 그어서 잘라요`), G.h('div', { class: 'hint must' }, '💣은 피해요!'), startBtn);

      function resize() {
        const r = box.getBoundingClientRect();
        W = Math.max(120, Math.floor(r.width)); H = Math.max(120, Math.floor(r.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const R = () => Math.max(26, Math.min(56, Math.min(W, H) * 0.1)); // 과일 반지름

      function launch(bomb) {
        const r = R() * (0.9 + Math.random() * 0.25), g = M.g * H * (0.9 + Math.random() * 0.2);
        const apex = H * (0.55 + Math.random() * 0.3), vy = -Math.sqrt(2 * g * apex);
        const x = W * (0.15 + Math.random() * 0.7), T = (2 * -vy) / g;
        const tx = W * (0.25 + Math.random() * 0.5);
        const f = G.pick(FRUITS);
        fruits.push({ x, y: H + r, vx: (tx - x) / T, vy, g, r, a: Math.random() * 6, w: (Math.random() - 0.5) * 6, bomb, e: bomb ? '💣' : f.e, c: bomb ? '#555' : f.c });
      }
      function spawnWave() {
        const n = M.wave[0] + ((Math.random() * (M.wave[1] - M.wave[0] + 1)) | 0);
        let bombUsed = false;
        for (let i = 0; i < n; i++) {
          const b = !bombUsed && Math.random() < M.bomb; if (b) bombUsed = true;
          setTimeout(() => { if (running) launch(b); }, i * 140);
        }
      }
      function slice(f) {
        f.dead = true;
        if (f.bomb) {
          score = Math.max(0, score - 3); G.sfx.bad(); shake = 0.35;
          for (let i = 0; i < 16; i++) bits.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 520, vy: (Math.random() - 0.7) * 520, life: 0.6, c: i % 2 ? '#ffb02e' : '#777', s: 4 + Math.random() * 5 });
          pops.push({ x: f.x, y: f.y, t: '💥 -3', life: 0.9, c: '#fff' });
        } else {
          score++; swipeHits++; G.sfx.pop();
          const dx = (trail.length > 1 ? trail[trail.length - 1].x - trail[trail.length - 2].x : 1) || 1;
          const dy = (trail.length > 1 ? trail[trail.length - 1].y - trail[trail.length - 2].y : 0);
          const ang = Math.atan2(dy, dx);
          [-1, 1].forEach((s) => halves.push({ x: f.x, y: f.y, vx: f.vx + s * 90 * -Math.sin(ang), vy: f.vy * 0.3 + s * 90 * Math.cos(ang), g: f.g, r: f.r, a: f.a, w: f.w + s * 2, e: f.e, side: s, life: 1.2 }));
          for (let i = 0; i < 14; i++) bits.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 420, vy: (Math.random() - 0.8) * 420, life: 0.7, c: f.c, s: 3 + Math.random() * 5 });
          pops.push({ x: f.x, y: f.y - f.r * 0.6, t: '+1', life: 0.7, c: '#fff' });
        }
        sc.textContent = '⭐ ' + score;
        clearTimeout(swipeTimer);
        swipeTimer = setTimeout(() => { // 한 번 그은 동안 3개 이상 자르면 콤보 보너스
          if (swipeHits >= 3) { score += swipeHits; sc.textContent = '⭐ ' + score; pops.push({ x: W / 2, y: H * 0.3, t: `콤보 ${swipeHits}! +${swipeHits}`, life: 1.1, c: '#ffe066', big: 1 }); G.sfx.ok(); }
          swipeHits = 0;
        }, 260);
      }
      // 선분(a→b)이 원(f)에 닿는지
      function hit(f, a, b) {
        const vx = b.x - a.x, vy = b.y - a.y, l2 = vx * vx + vy * vy;
        const t = l2 ? Math.max(0, Math.min(1, ((f.x - a.x) * vx + (f.y - a.y) * vy) / l2)) : 0;
        const px = a.x + vx * t - f.x, py = a.y + vy * t - f.y;
        return px * px + py * py <= f.r * f.r * 1.15;
      }
      function addPoint(e) {
        const r = cv.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top, t: clock };
        const a = trail[trail.length - 1] || p;
        trail.push(p); if (trail.length > 14) trail.shift();
        if (!running) return;
        for (const f of fruits) if (!f.dead && hit(f, a, p)) slice(f);
      }
      cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drawing = true; trail = []; try { cv.setPointerCapture(e.pointerId); } catch (x) {} addPoint(e); });
      cv.addEventListener('pointermove', (e) => { if (!drawing) return; e.preventDefault(); const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (list.length ? list : [e]).forEach(addPoint); });
      const up = () => { drawing = false; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);

      function emoji(e, x, y, r, a) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.font = `${r * 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(e, 0, r * 0.08); ctx.restore();
      }
      function drawHalf(h) {
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
        ctx.beginPath(); ctx.rect(h.side < 0 ? -h.r * 1.3 : 0, -h.r * 1.3, h.r * 1.3, h.r * 2.6); ctx.clip();
        ctx.globalAlpha = Math.min(1, h.life * 1.5);
        ctx.font = `${h.r * 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(h.e, 0, h.r * 0.08); ctx.restore();
      }
      function draw() {
        const sx = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2e3f73'); bg.addColorStop(1, '#5a72b8');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(sx, sy);
        halves.forEach(drawHalf);
        fruits.forEach((f) => { if (!f.dead) emoji(f.e, f.x, f.y, f.r, f.a); });
        bits.forEach((b) => { ctx.globalAlpha = Math.max(0, b.life * 1.4); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.s, 0, 6.3); ctx.fill(); });
        ctx.globalAlpha = 1;
        pops.forEach((p) => { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.strokeStyle = '#2e3f73'; ctx.lineWidth = 4; ctx.font = `${p.big ? R() * 0.9 : R() * 0.6}px Jua, sans-serif`; ctx.textAlign = 'center'; ctx.strokeText(p.t, p.x, p.y - (1 - p.life) * 30); ctx.fillText(p.t, p.x, p.y - (1 - p.life) * 30); });
        ctx.globalAlpha = 1;
        // 칼자국: 오래된 점일수록 가늘고 흐리게
        for (let i = 1; i < trail.length; i++) {
          const age = Math.max(0, 1 - (clock - trail[i].t) / 0.22); if (age <= 0) continue;
          ctx.globalAlpha = age; ctx.lineCap = 'round';
          ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 10 * age + 2; ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 * age + 1; ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.restore();
      }
      function step(ts) {
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; clock += dt;
        if (running) { nextWave -= dt * 1000; if (nextWave <= 0) { spawnWave(); nextWave = M.gap * (0.8 + Math.random() * 0.5); } }
        const mv = (o) => { o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt; };
        fruits.forEach(mv); halves.forEach((h) => { mv(h); h.life -= dt; });
        bits.forEach((b) => { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; });
        pops.forEach((p) => { p.life -= dt; });
        shake = Math.max(0, shake - dt);
        fruits = fruits.filter((f) => !f.dead && !(f.vy > 0 && f.y > H + f.r * 1.5));
        halves = halves.filter((h) => h.life > 0 && h.y < H + h.r * 2);
        bits = bits.filter((b) => b.life > 0); pops = pops.filter((p) => p.life > 0);
        trail = trail.filter((p) => clock - p.t < 0.25);
        draw(); raf = requestAnimationFrame(step);
      }
      let tick = 0;
      function begin() {
        over.remove(); running = true; G.sfx.tap(); score = 0; left = TIME; nextWave = 300;
        sc.textContent = '⭐ 0'; tm.textContent = '⏰ ' + TIME;
        tick = setInterval(() => { left--; tm.textContent = '⏰ ' + left; if (left <= 0) end(); }, 1000);
      }
      function end() {
        running = false; clearInterval(tick); drawing = false;
        G.win({ stars: score >= M.thr[0] ? 3 : score >= M.thr[1] ? 2 : 1, text: score + '점!' });
      }
      root.append(G.h('div', { class: 'ask hint must' }, '과일을 쓱쓱 그어서 잘라요! 💣은 피해요'), G.h('div', { class: 'hud' }, sc, tm), box, over);
      resize(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null; if (ro) ro.observe(box); else addEventListener('resize', resize);
      raf = requestAnimationFrame(step);
      return () => { running = false; clearInterval(tick); clearTimeout(swipeTimer); cancelAnimationFrame(raf); if (ro) ro.disconnect(); else removeEventListener('resize', resize); };
    },
  });
})();
