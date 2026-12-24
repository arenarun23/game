// 스킨 3종(스티커 만화 / 색종이 / 도트)의 그림을 SVG 글자로 만들어 두는 파일.
// 게임 규칙은 game.js 에만 있고, 여기서는 "어떻게 보이는가"만 정한다.
(() => {
const T = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const star = (r, f, e = '', n = 5, k = .5) => {
  const q = [];
  for (let i = 0; i < n * 2; i++) {
    const a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? r * k : r;
    q.push((rr * Math.cos(a)).toFixed(1) + ' ' + (rr * Math.sin(a)).toFixed(1));
  }
  return P('M' + q.join(' L') + ' Z', f, e);
};
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const S = (w, h, body, extra = '') => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 3}" height="${h * 3}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" ${extra}>${body}</svg>` });
const PETS = ['rabbit', 'cat', 'bear', 'chick'];
const HEART = 'M0 11 C-16 0 -13 -11 -6 -11 Q-1 -11 0 -5 Q1 -11 6 -11 C13 -11 16 0 0 11 Z';

// 행성 색: [밝은 면, 어두운 면, 고리]
const PLANET = [
  ['#ffd94a', '#f3b71f'], ['#d6c4b2', '#b09a86'], ['#ffb35c', '#ec8d2f'], ['#ff7a55', '#dd4d30'],
  ['#f4ae78', '#d98249'], ['#ffe08a', '#e6b548', '#fff3c4'], ['#8ff0e6', '#55cfc6', '#e4fffb'], ['#6f9bff', '#4169e0'],
];

/* ───────────── A. 스티커 만화 ───────────── */
const sticker = (() => {
  const K = '#1b1b5e', O = `stroke="${K}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const eyes = (d = 7, y = -2, r = 5.5) => [-1, 1].map(s => C(s * d, y, r, '#fff', `stroke="${K}" stroke-width="2"`) + C(s * d + .5, y + 1.5, r * .52, K) + C(s * d - 1, y - .5, 1.3, '#fff')).join('');
  const smile = y => P(`M-5 ${y} Q0 ${y + 7} 5 ${y} Z`, '#a3163f', `stroke="${K}" stroke-width="2" stroke-linejoin="round"`);
  const cheek = (y, d = 13) => E(-d, y, 3, 2, '#ff5d7e', 'opacity=".75"') + E(d, y, 3, 2, '#ff5d7e', 'opacity=".75"');
  const jelly = (c, d) => P('M-20 14 Q-22 -20 0 -20 Q22 -20 20 14 Q15 21 10 14 Q5 21 0 14 Q-5 21 -10 14 Q-15 21 -20 14 Z', c, O) + P('M12 -12 Q19 -2 18 13 Q15 18 11 13 Q14 0 8 -14 Z', d) + E(-10, -12, 5, 3, '#fff', 'opacity=".8" transform="rotate(-35 -10 -12)"') + eyes() + smile(6) + cheek(6, 14);
  const bee = (c, d) => E(-20, -8, 11, 8, '#dff6ff', O + ' transform="rotate(25 -20 -8)"') + E(20, -8, 11, 8, '#dff6ff', O + ' transform="rotate(-25 20 -8)"') + P('M-7 -16 Q-10 -26 -15 -26 M7 -16 Q10 -26 15 -26', 'none', O) + C(-15, -26, 3, c, O) + C(15, -26, 3, c, O) + C(0, 0, 18, c, O) + P('M-15 8 Q0 15 15 8 Q12 14 7 16.5 Q0 18 -7 16.5 Q-12 14 -15 8 Z', d) + eyes(7, -3) + smile(4) + cheek(4);
  const octo = (c, d) => [-14, -5, 5, 14].map(x => { const p = `M${x} 8 Q${x * 1.5} 16 ${x * 1.3 + Math.sign(x) * 4} 22`; return P(p, 'none', `stroke="${K}" stroke-width="11" stroke-linecap="round"`) + P(p, 'none', `stroke="${c}" stroke-width="5" stroke-linecap="round"`); }).join('') + P('M-19 8 Q-24 -22 0 -22 Q24 -22 19 8 Q0 17 -19 8 Z', c, O) + C(12, -12, 3, d) + C(16, -5, 2, d) + C(-14, -10, 2.5, d) + eyes(7, -4, 6) + smile(5) + cheek(4);
  const dots = C(-5, -1, 2.3, K) + C(5, -1, 2.3, K);
  const pet = {
    rabbit: P('M-9 -10 Q-15 -33 -7 -32 Q-1 -30 -3 -11 Z', '#fff', O) + P('M9 -10 Q15 -33 7 -32 Q1 -30 3 -11 Z', '#fff', O) + P('M-7 -14 Q-10 -28 -6 -27 Q-4 -24 -5 -14 Z', '#ff9bb5') + P('M7 -14 Q10 -28 6 -27 Q4 -24 5 -14 Z', '#ff9bb5') + C(0, 0, 13, '#fff', O) + dots + E(0, 4, 2, 1.5, '#ff5d7e') + cheek(4, 8.5),
    cat: P('M-12 -3 L-13 -19 L-3 -12 Z', '#ff9d3c', O) + P('M12 -3 L13 -19 L3 -12 Z', '#ff9d3c', O) + C(0, 0, 13, '#ff9d3c', O) + P('M-3 -12 L-2 -7 M3 -12 L2 -7', 'none', 'stroke="#d86a12" stroke-width="2.5" stroke-linecap="round"') + dots + P('M-3 3 L3 3 L0 6 Z', '#ff5d7e') + P('M-8 4 L-13 3 M-8 6 L-12 8 M8 4 L13 3 M8 6 L12 8', 'none', `stroke="${K}" stroke-width="1.3" stroke-linecap="round"`),
    bear: C(-9, -10, 5, '#b9743f', O) + C(9, -10, 5, '#b9743f', O) + C(0, 0, 13, '#b9743f', O) + E(0, 5, 6, 4.5, '#ffe6c4') + dots + E(0, 3.5, 2.2, 1.6, K) + cheek(4, 9.5),
    chick: P('M-3 -12 Q-4 -20 2 -18 M1 -12 Q5 -20 8 -15', 'none', O) + C(0, 0, 13, '#ffe04a', O) + dots + P('M-4 3 L4 3 L0 8 Z', '#ff8a1f', `stroke="${K}" stroke-width="1.5"`) + cheek(4, 9),
  };
  const shipC = { rabbit: ['#ff3f5f', '#c81e45'], cat: ['#8a4dff', '#6427d6'], bear: ['#22c78a', '#0f9866'], chick: ['#ff8a1f', '#d85f00'] };
  const ship = n => { const [c, d] = shipC[n]; return P('M-9 34 Q-12 52 0 62 Q12 52 9 34 Z', '#ff8a1f', O) + P('M-4 36 Q-5 47 0 52 Q5 47 4 36 Z', '#ffe04a') + P('M-20 6 Q-42 18 -38 36 L-18 30 Z', c, O) + P('M20 6 Q42 18 38 36 L18 30 Z', d, O) + P('M0 -52 Q26 -28 23 16 Q22 30 16 36 L-16 36 Q-22 30 -23 16 Q-26 -28 0 -52 Z', '#fff', O) + P('M8 -42 Q25 -22 21.5 16 Q20 29 15 34 L6 34 Q16 0 8 -42 Z', '#cfe0ff') + P('M0 -52 Q12 -43 17 -31 Q0 -38 -17 -31 Q-12 -43 0 -52 Z', c, O) + C(0, 0, 18, '#7ddcff', O) + T(0, 3, .95, pet[n]) + P('M-14 27 L14 27', 'none', `stroke="${c}" stroke-width="5" stroke-linecap="round"`); };
  const crown = P('M-14 0 L-17 -20 L-7 -10 L0 -23 L7 -10 L17 -20 L14 0 Z', '#ffd21f', O) + C(0, -5, 2.5, '#ff3f5f');
  const brow = P('M-14 -13 L-3 -9 M14 -13 L3 -9', 'none', `stroke="${K}" stroke-width="3.5" stroke-linecap="round"`);
  const ufo = P('M-20 10 L-38 82 Q0 96 38 82 L20 10 Z', '#fff36b', 'opacity=".4"') + P('M-24 -4 Q-24 -36 0 -36 Q24 -36 24 -4 Z', '#bff3ff', O) + T(0, -12, .72, octo('#a4ec3a', '#5fb51a')) + T(0, -37, .75, crown) + E(0, 4, 44, 14, '#ff4f8b', O) + P('M8 -8 Q42 -4 41 5 Q36 15 4 16 Q28 8 8 -8 Z', '#d42a72') + [[-28, 4], [-10, 9], [10, 9], [28, 4]].map(p => C(p[0], p[1], 3.5, '#ffe04a', `stroke="${K}" stroke-width="2"`)).join('');
  const item = (c, ic) => S(48, 48, C(0, 0, 19, c, O) + E(-7, -10, 5, 3, '#fff', 'opacity=".7" transform="rotate(-35 -7 -10)"') + ic);
  const w = 'stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const sky = [['#1436b8', '#1b9bea'], ['#3a1f9e', '#5f6bf0'], ['#0b4f8f', '#17b3c9'], ['#1c2a8a', '#7a55e6']];
  const sprites = {
    j: S(56, 56, jelly('#ff5fa2', '#d42a72')), b: S(76, 68, bee('#a4ec3a', '#5fb51a')), o: S(68, 68, octo('#ff8a1f', '#d85f00')),
    u: S(100, 170, ufo), bubble: S(60, 60, C(0, 0, 25, '#bff3ff', 'stroke="#fff" stroke-width="3" opacity=".45"') + P('M-17 -8 Q-13 -17 -4 -19', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"')),
    boss0: S(230, 230, T(0, 22, 3.7, octo('#ff4f6d', '#c81e45')) + T(0, -58, 1.9, crown)), boss0a: S(230, 230, T(0, 22, 3.7, octo('#ff3030', '#a80f2b') + brow) + T(0, -58, 1.9, crown)),
    boss1: S(250, 230, T(0, 18, 3.5, bee('#a873ff', '#6427d6')) + T(0, -42, 1.9, crown)), boss1a: S(250, 230, T(0, 18, 3.5, bee('#ff5a3c', '#b3200f') + brow) + T(0, -42, 1.9, crown)),
    shot: S(30, 30, star(11, '#ffe04a', O)), big: S(64, 64, star(26, '#ff5fa2', O) + star(13, '#fff')), wshot: S(24, 24, star(8, '#8dffce', O)),
    bad: S(28, 28, C(0, 0, 9, '#ff3f5f', O) + C(-3, -3, 2.5, '#fff')), coin: S(34, 34, star(12, '#ffd21f', O) + C(-2, -2, 2, '#fff')),
    triple: item('#2c7bff', P('M0 8 L0 -10 M-7 8 L-11 -6 M7 8 L11 -6', 'none', w)), bigp: item('#ff5fa2', star(12, '#fff')), rapid: item('#ff8a1f', P('M3 -13 L-7 2 L0 2 L-3 13 L8 -3 L1 -3 Z', '#fff')),
    shield: item('#17b3c9', P('M0 -12 L10 -8 Q11 6 0 13 Q-11 6 -10 -8 Z', '#fff')), heart: item('#fff', T(0, 1, .95, P(HEART, '#ff3f5f'))),
    boom: S(90, 90, star(38, '#ffe04a', O, 9, .62) + star(20, '#fff', '', 9, .6)), aura: S(150, 150, C(0, 0, 66, '#8deaff', 'opacity=".25"') + C(0, 0, 66, 'none', 'stroke="#fff" stroke-width="5"')),
  };
  PETS.forEach(n => { sprites['ship_' + n] = S(100, 136, ship(n)); sprites['pet_' + n] = S(52, 76, T(0, 8, 1, pet[n])); });
  const bg = (W, H, p) => {
    const [a, b, ring] = PLANET[p], [s0, s1] = sky[p % 4], r = rng(77 + p), cx = W / 2, R0 = Math.max(340, W * .7), cy = H + R0 - 135;
    let s = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient><clipPath id="c"><circle cx="${cx}" cy="${cy}" r="${R0}"/></clipPath></defs>` + R(0, 0, W, H, 'url(#g)');
    s += P(`M0 ${H * .4} Q${W * .25} ${H * .33} ${W * .5} ${H * .39} T${W} ${H * .36} L${W} ${H * .55} Q${W * .75} ${H * .5} ${W * .5} ${H * .56} T0 ${H * .53} Z`, '#fff', 'opacity=".08"');
    const q = PLANET[(p + 5) % 8];
    s += T(W * .87, H * .64, .9, C(0, 0, 34, q[0], O) + P('M8 -32 A33 33 0 0 1 8 32 Q26 0 8 -32 Z', q[1]) + E(0, 2, 56, 11, 'none', `stroke="${K}" stroke-width="10" transform="rotate(-18)"`) + E(0, 2, 56, 11, 'none', 'stroke="#fff3c4" stroke-width="5" transform="rotate(-18)"') + P('M-32 -8 A33 33 0 0 1 32 -14 L30 -2 Q0 8 -31 8 Z', q[0]));
    if (ring) s += E(cx, H - 60, W * .75, 34, 'none', `stroke="${K}" stroke-width="22" transform="rotate(-6 ${cx} ${H})"`) + E(cx, H - 60, W * .75, 34, 'none', `stroke="${ring}" stroke-width="15" transform="rotate(-6 ${cx} ${H})"`);
    s += C(cx, cy, R0, a, O) + '<g clip-path="url(#c)">';
    for (let i = 0; i < 6 + W / 90; i++) s += E(r() * W, H - 100 + r() * 100, 18 + r() * 42, 6 + r() * 9, b);
    return s + '</g>';
  };
  return { id: 'sticker', name: '스티커', sprites, bg, stars: ['#ffffff'], font: 'Jua', ink: '#fff', edge: K, bits: ['#ffe04a', '#ff5fa2', '#8dffce', '#ffffff'], bit: 'star', wave: 'triangle' };
})();

/* ───────────── B. 색종이 우주 ───────────── */
const paper = (() => {
  const I = '#17323c', W1 = '#fffaf0', W2 = '#e3d9c4';
  const sh = (b, dx = 4, dy = 6, o = .3) => `<g transform="translate(${dx} ${dy})" opacity="${o}">${b.replace(/fill="(?!none)[^"]*"/g, 'fill="#06222c"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#06222c"')}</g>` + b;
  const eye = (d = 7, y = -3) => [-1, 1].map(q => C(q * d, y, 5.5, W1) + C(q * d, y + 1, 2.8, I)).join('');
  const jelly = (c, d) => P('M-21 16 L-19 -8 L-11 -20 L10 -21 L20 -9 L21 15 L14 10 L8 18 L0 10 L-7 18 L-14 10 Z', c) + P('M10 -21 L20 -9 L21 15 L14 10 L6 -4 Z', d) + eye() + P('M-5 5 L5 5 L0 9 Z', I);
  const bee = (c, d) => P('M-10 -4 L-34 -20 L-30 6 Z', W1) + P('M10 -4 L34 -20 L30 6 Z', W2) + P('M0 -20 L17 -8 L15 12 L0 21 L-15 12 L-17 -8 Z', c) + P('M0 -20 L17 -8 L15 12 L0 21 Z', d) + P('M-16 4 L16 4 L15 11 L-15 11 Z', I) + eye(6.5, -4);
  const octo = (c, d) => P('M0 -24 L20 -6 L24 18 L12 9 L6 22 L0 10 L-6 22 L-12 9 L-24 18 L-20 -6 Z', c) + P('M0 -24 L20 -6 L24 18 L12 9 L6 22 L0 10 Z', d) + eye(6.5, -3) + P('M-4 5 L4 5 L0 9 Z', I);
  const dots = C(-5, -2, 2.2, I) + C(5, -2, 2.2, I);
  const pet = {
    rabbit: P('M-11 -8 L-10 -31 L-4 -31 L-2 -9 Z', W1) + P('M11 -8 L10 -31 L4 -31 L2 -9 Z', W2) + P('M-8 -12 L-8 -27 L-6 -27 L-5 -12 Z M8 -12 L8 -27 L6 -27 L5 -12 Z', '#ee8aa0') + P('M-12 -7 L0 -12 L12 -7 L11 7 L0 13 L-11 7 Z', W1) + P('M0 -12 L12 -7 L11 7 L0 13 Z', '#f0e8d6') + dots + P('M-2.5 3 L2.5 3 L0 6 Z', '#e4573d'),
    cat: P('M-13 -6 L-13 -21 L-3 -13 L3 -13 L13 -21 L13 -6 L10 9 L0 13 L-10 9 Z', '#f3a83b') + P('M3 -13 L13 -21 L13 -6 L10 9 L0 13 Z', '#de8d22') + dots + P('M-3 3 L3 3 L0 6 Z', W1),
    bear: C(-9, -10, 5, '#b87345') + C(9, -10, 5, '#99592f') + C(0, 0, 13, '#b87345') + P('M0 -13 A13 13 0 0 1 0 13 Z', '#a5643a') + dots + E(0, 5, 5, 3.5, W1) + C(0, 4, 1.6, I),
    chick: P('M-4 -11 L0 -20 L4 -11 Z', '#e4573d') + P('M-12 -5 L-5 -13 L5 -13 L12 -5 L11 7 L0 13 L-11 7 Z', '#ffd45c') + P('M5 -13 L12 -5 L11 7 L0 13 L0 -13 Z', '#f0bd3a') + dots + P('M-4 2 L4 2 L0 8 Z', '#e4573d'),
  };
  const shipC = { rabbit: ['#ee8aa0', '#d66c85'], cat: ['#e4573d', '#c23f29'], bear: ['#f4b942', '#d99a22'], chick: ['#8d6bb8', '#74539e'] };
  const ship = n => { const [c, d] = shipC[n]; return P('M-9 34 L-13 50 L-5 46 L0 60 L5 46 L13 50 L9 34 Z', '#f4b942') + P('M-18 2 L-46 34 L-16 28 Z', c) + P('M18 2 L46 34 L16 28 Z', d) + P('M0 -54 L20 -20 L22 20 L14 36 L-14 36 L-22 20 L-20 -20 Z', W1) + P('M0 -54 L20 -20 L22 20 L14 36 L0 36 Z', W2) + P('M0 -54 L16 -27 L-16 -27 Z', c) + P('M0 -54 L16 -27 L0 -27 Z', d) + C(0, 2, 18, '#7fc6c2') + T(0, 4, .92, pet[n]); };
  const crown = P('M-14 0 L-17 -20 L-7 -9 L0 -23 L7 -9 L17 -20 L14 0 Z', '#f4b942') + P('M0 -23 L7 -9 L17 -20 L14 0 L0 0 Z', '#d99a22');
  const brow = P('M-15 -15 L-2 -9 L-3 -6 L-15 -11 Z M15 -15 L2 -9 L3 -6 L15 -11 Z', I);
  const ufo = P('M-20 8 L-42 86 L42 86 L20 8 Z', '#fbe29a', 'opacity=".5"') + P('M-22 0 L-17 -26 L0 -36 L17 -26 L22 0 Z', '#7fc6c2') + T(0, -10, .7, octo('#e4573d', '#c23f29')) + T(0, -34, .7, crown) + P('M-50 4 L-22 -8 L22 -8 L50 4 L24 17 L-24 17 Z', '#ee8aa0') + P('M0 -8 L22 -8 L50 4 L24 17 L0 17 Z', '#d66c85');
  const item = (c, ic) => S(48, 48, sh(P('M-19 -17 L18 -19 L20 17 L-17 19 Z', c) + ic, 2, 4));
  const w = `stroke="${W1}" stroke-width="4" stroke-linejoin="bevel"`;
  const dia = (r, c) => sh(P(`M0 ${-r * 2} L${r} 0 L0 ${r * 2} L${-r} 0 Z`, c), 2, 3);
  const g = [['#0f4a57', '#13586a', '#18697a', '#1f7c8b'], ['#3d2f5e', '#4a3a70', '#594884', '#6a5899'], ['#17406e', '#1d4d82', '#255c97', '#3070ad'], ['#5b2a45', '#6c3452', '#7e4061', '#924e72']];
  const cl = [['#2b8f96', '#7fc6c2', W1], ['#7a68ad', '#b3a4d6', W1], ['#3c84bd', '#93c4e3', W1], ['#b05f7f', '#e2a5b6', W1]];
  const sprites = {
    j: S(60, 60, sh(jelly('#f4b942', '#d99a22'))), b: S(86, 60, sh(bee('#ee8aa0', '#d66c85'))), o: S(66, 66, sh(octo('#9f7fcb', '#8260ae'))),
    u: S(116, 190, sh(ufo)), bubble: S(60, 60, C(0, 0, 25, 'none', `stroke="${W1}" stroke-width="3" stroke-dasharray="8 6"`)),
    boss0: S(230, 230, sh(T(0, 22, 3.7, octo('#e4573d', '#c23f29')) + T(0, -58, 1.9, crown), 7, 11)), boss0a: S(230, 230, sh(T(0, 22, 3.7, octo('#d8342a', '#a82119') + brow) + T(0, -58, 1.9, crown), 7, 11)),
    boss1: S(270, 230, sh(T(0, 18, 3.5, bee('#5ba7d6', '#3c86b5')) + T(0, -44, 1.9, crown), 7, 11)), boss1a: S(270, 230, sh(T(0, 18, 3.5, bee('#d8342a', '#a82119') + brow) + T(0, -44, 1.9, crown), 7, 11)),
    shot: S(26, 40, dia(8, W1)), big: S(64, 70, sh(star(27, '#f4b942', '', 8, .6) + C(0, 0, 9, W1), 3, 5)), wshot: S(22, 32, dia(6, '#fbe29a')),
    bad: S(32, 32, sh(star(12, '#ff5a3d', `stroke="${W1}" stroke-width="2.5"`, 6, .65), 2, 3)), coin: S(36, 36, sh(star(13, '#fbe29a') + P('M0 -13 L3 -4 L12 -4 L0 0 Z', W1), 2, 3)),
    triple: item('#255c97', P('M0 9 L0 -10 M-7 9 L-11 -6 M7 9 L11 -6', 'none', w)), bigp: item('#d66c85', star(12, W1)), rapid: item('#d99a22', P('M3 -13 L-7 2 L0 2 L-3 13 L8 -3 L1 -3 Z', W1)),
    shield: item('#2b8f96', P('M0 -12 L10 -8 L9 5 L0 13 L-9 5 L-10 -8 Z', W1)), heart: item(W1, T(0, 1, .95, P(HEART, '#e4573d'))),
    boom: S(90, 90, sh(star(36, '#ef7a55', '', 8, .6) + star(20, '#fbe29a', '', 8, .6))), aura: S(150, 150, C(0, 0, 66, W1, 'opacity=".16"') + C(0, 0, 66, 'none', `stroke="${W1}" stroke-width="4" stroke-dasharray="14 9"`)),
  };
  PETS.forEach(n => { sprites['ship_' + n] = S(110, 146, sh(ship(n), 5, 8)); sprites['pet_' + n] = S(52, 76, sh(T(0, 8, 1, pet[n]), 2, 3)); });
  const bg = (W, H, p) => {
    const [a, b, ring] = PLANET[p], c = g[p % 4], k = cl[p % 4], r = rng(31 + p), px = W / 2 + 105, py = H * .28;
    let s = R(0, 0, W, H, c[0]);
    [330, 245, 160].forEach((q, i) => s += sh(C(px, py, q * Math.max(1, W / 620), c[i + 1]), 0, 7, .18));
    s += `<defs><clipPath id="c"><circle cx="${px}" cy="${py}" r="74"/></clipPath></defs>` + sh(C(px, py, 74, a), 5, 8) + `<g clip-path="url(#c)">` + P(`M${px} ${py - 74} A74 74 0 0 1 ${px} ${py + 74} Q${px + 50} ${py} ${px} ${py - 74} Z`, b) + R(px - 80, py - 26, 160, 13, '#fff', 'opacity=".22"') + R(px - 80, py + 22, 160, 17, '#fff', 'opacity=".22"') + '</g>';
    if (ring) s += sh(P(`M${px - 118} ${py + 34} L${px + 112} ${py - 44} L${px + 118} ${py - 30} L${px - 112} ${py + 48} Z`, ring), 3, 5);
    const cloud = (y, col, amp, step) => { let d = `M-20 ${y}`, x = -20; while (x < W + 20) { const w = step * (.8 + r() * .4); d += ` a${w / 2} ${amp * (.8 + r() * .4)} 0 0 1 ${w} 0`; x += w; } return sh(P(d + ` L${x} ${H + 60} L-20 ${H + 60} Z`, col), 0, -7, .2); };
    return s + cloud(H - 130, k[0], 26, 80) + cloud(H - 90, k[1], 26, 95) + cloud(H - 42, k[2], 28, 110);
  };
  return { id: 'paper', name: '색종이', sprites, bg, stars: ['#fbe29a'], font: 'Do Hyeon', ink: W1, edge: '#0b2f3a', bits: ['#e4573d', '#fbe29a', '#7fc6c2', '#ee8aa0'], bit: 'scrap', wave: 'sine' };
})();

/* ───────────── C. 도트 오락실 ───────────── */
const pixel = (() => {
  const W0 = '#ffffff', D = '#0b0d2a', cr = 'shape-rendering="crispEdges"';
  const px = (rows, pal, x, y, k, mirror = true) => {
    const by = {};
    rows.forEach((r, j) => [...(mirror ? r + [...r].reverse().join('') : r)].forEach((c, i) => { if (pal[c]) (by[pal[c]] ||= []).push(`M${i * k} ${j * k}h${k}v${k}h-${k}z`); }));
    const w = rows[0].length * (mirror ? 2 : 1) * k, h = rows.length * k;
    return `<g transform="translate(${Math.round(x - w / 2)} ${Math.round(y - h / 2)})">` + Object.entries(by).map(([c, v]) => P(v.join(''), c)).join('') + '</g>';
  };
  const crab = ['..a....', '...a...', '..aaaaa', '.aaaaaa', 'aawwaaa', 'aawdaaa', 'aaaaaaa', 'a.aaapp', 'a.a....', '...aa..'];
  const squid = ['.....aa', '...aaaa', '..aaaaa', '.aaaaaa', '.awwaaa', '.awdaaa', '.aaaaap', '..aaaaa', '.a.a.a.', 'a.a.a..'];
  const wing = ['b......', 'bb...aa', 'bbb.aaa', 'bbbaaaa', '.bawwaa', '.bawdaa', '..aaaap', '..aaaaa', '...a.aa', '..a....'];
  const shipR = ['......r', '......r', '.....ww', '.....ww', '....www', '....ccc', 'r...ccc', 'r..wccc', 'w..wccc', 'w.wwwww', 'wwwwrww', 'wwrrwww', 'w.rrwww', 'r..wwoo', '.....yy', '.....y.'];
  const saucer = ['......y.y', '......yyy', '....gggg.', '...gmmmmm', '..ggmwdmm', '..ggmmmmm', 'aaaaaaaaa', 'ayyaayyaa', '.aaaaaaaa', '...aaaaaa'];
  const A = { w: W0, d: D };
  const face = {
    rabbit: [['.aa..', '.ap..', '.ap..', '.aaaa', 'aaaaa', 'aadaa', 'aaaaa', 'apaao', '.aaaa'], { a: '#ffffff', p: '#ff9bc0', d: D, o: '#ff4d5e' }],
    cat: [['a....', 'aa...', 'aaaaa', 'aaaap', 'aadaa', 'aaaaa', 'waaao', '.aaaa'], { a: '#ff9d3c', p: '#c9601a', d: D, o: '#ff4d8e', w: '#ffffff' }],
    bear: [['aa...', 'aaaaa', '.aaaa', 'aaaaa', 'aadaa', 'aaaww', 'aaawd', '.aaww'], { a: '#c07a44', w: '#ffe6c4', d: D }],
    chick: [['....r', '..aaa', '.aaaa', 'aaaaa', 'aadaa', 'aaaaa', 'paaoo', '.aaaa'], { a: '#ffe14d', d: D, o: '#ff8a1f', p: '#ff9bc0', r: '#ff4d5e' }],
  };
  const shipC = { rabbit: '#ff4d5e', cat: '#8f7bff', bear: '#35d07f', chick: '#ff8a1f' };
  const ship = n => px(shipR, { r: shipC[n], w: W0, c: '#1789c9', o: '#ff8a1f', y: '#ffe14d' }, 0, 0, 6) + px(...face[n], 0, -9, 3);
  const crown = ['y..y', 'yy.y', 'yyyy', 'yryy'];
  const cp = { y: '#ffe14d', r: '#ff4d5e' };
  const brow = (x, y, k) => [-1, 1].map(s => [0, 1, 2].map(i => R(s * (x - i * k) - k / 2, y + i * k * .7, k, k, D)).join('')).join('');
  const ic = {
    triple: ['...a...', 'a..a..a', 'a..a..a', '.a.a.a.', '..aaa..', '...a...'], bigp: ['...a...', '...a...', 'aaaaaaa', '.aaaaa.', '.aa.aa.', 'aa...aa'], rapid: ['..aa.', '.aa..', 'aaaaa', '..aa.', '.aa..', '.a...'],
    shield: ['aaaaaaa', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], heart: ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'],
  };
  const item = (c, i, col = W0) => S(48, 48, R(-18, -21, 36, 42, c) + R(-21, -18, 42, 36, c) + px(ic[i], { a: col }, 0, 0, 4, false), cr);
  let beam = ''; for (let j = 0; j < 11; j++) { const w = 24 + j * 6; beam += R(-w / 2, 22 + j * 6, w, 3, '#7df9a6', `opacity="${.75 - j * .03}"`); }
  const ringP = (r, n, c, k) => { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; s += R(Math.round(r * Math.cos(a) / 3) * 3 - k / 2, Math.round(r * Math.sin(a) / 3) * 3 - k / 2, k, k, c); } return s; };
  const pal = (a, p, b) => ({ ...A, a, p, b });
  const sprites = {
    j: S(48, 36, px(crab, pal('#ff6fae', '#b52b72'), 0, 0, 3), cr), b: S(48, 36, px(wing, pal('#ffe14d', '#e08a1a', '#7b6cff'), 0, 0, 3), cr), o: S(48, 36, px(squid, pal('#4fd8ff', '#1789c9'), 0, 0, 3), cr),
    u: S(90, 180, beam + px(saucer, { ...A, a: '#7df9a6', y: '#ffe14d', g: '#d6f4ff', m: '#b98bff' }, 0, -6, 4), cr), bubble: S(60, 60, ringP(26, 16, '#d6f4ff', 3), cr),
    boss0: S(230, 230, px(squid, pal('#ff4d5e', '#a81f3c'), 0, 20, 14) + px(crown, cp, 0, -72, 11), cr), boss0a: S(230, 230, px(squid, pal('#ff2a2a', '#7d1020'), 0, 20, 14) + brow(56, 0, 9) + px(crown, cp, 0, -72, 11), cr),
    boss1: S(230, 230, px(wing, pal('#b98bff', '#6a3fd0', '#4fd8ff'), 0, 20, 14) + px(crown, cp, 0, -56, 11), cr), boss1a: S(230, 230, px(wing, pal('#ff5a3c', '#8f1d10', '#ffe14d'), 0, 20, 14) + brow(56, 0, 9) + px(crown, cp, 0, -56, 11), cr),
    shot: S(12, 30, R(-3, -13, 6, 6, W0) + R(-3, -7, 6, 20, '#ffe14d'), cr), big: S(48, 60, R(-9, -27, 18, 54, '#ff6fae') + R(-18, -15, 36, 33, '#ff6fae') + R(-6, -15, 12, 30, W0), cr), wshot: S(12, 24, R(-3, -9, 6, 18, '#7df9a6'), cr),
    bad: S(24, 24, R(-9, -5, 18, 10, '#ff4d5e') + R(-5, -9, 10, 18, '#ff4d5e') + R(-3, -3, 6, 6, W0), cr), coin: S(30, 30, px(['...a...', '..aaa..', 'aawaaaa', '.aaaaa.', '.aabaa.', '.b...b.'], { a: '#ffe14d', w: W0, b: '#e08a1a' }, 0, 0, 4, false), cr),
    triple: item('#2c5cff', 'triple'), bigp: item('#d43d8a', 'bigp'), rapid: item('#e0701a', 'rapid'), shield: item('#1789c9', 'shield'), heart: item(W0, 'heart', '#ff4d5e'),
    boom: S(96, 96, ringP(16, 8, W0, 9) + ringP(28, 8, '#ffe14d', 9) + ringP(40, 8, '#ff8a5c', 6), cr), aura: S(150, 150, ringP(66, 28, '#4fd8ff', 6), cr),
  };
  PETS.forEach(n => { sprites['ship_' + n] = S(90, 102, ship(n), cr); sprites['pet_' + n] = S(52, 60, px(...face[n], 0, 0, 5), cr); });
  const bg = (W, H, p) => {
    const [a, b, ring] = PLANET[p], k = 6, Rn = 34, cx = Math.round(W / 2 - 150), cy = Math.round(H + 30), by = {};
    for (let j = -Rn; j <= Rn; j++) for (let i = -Rn; i <= Rn; i++) {
      if (i * i + j * j > Rn * Rn + Rn * .6 || cy + j * k > H) continue;
      const band = Math.floor((j + Rn + 1.6 * Math.sin(i * .35)) / 4) % 3, dark = i + j * .3 > Rn * .5;
      (by[dark ? '#000' : band ? b : a] ||= []).push(`M${cx + i * k} ${cy + j * k}h${k}v${k}h-${k}z`);
    }
    let s = R(0, 0, W, H, D) + `<g opacity=".5">` + Object.entries(by).map(([c, v]) => P(v.join(''), c)).join('') + '</g>';
    if (ring) for (let i = -48; i <= 48; i++) if (Math.abs(i) > 4) s += R(cx + i * k, cy - 78 - Math.round(i / 6) * k, k, k * 2, ring, 'opacity=".45"');
    return s;
  };
  return { id: 'pixel', name: '도트', sprites, bg, stars: ['#4fd8ff', '#ffffff', '#ff6fae', '#ffe14d', '#6a7bff'], font: 'Do Hyeon', ink: '#fff', edge: D, bits: ['#ffffff', '#ffe14d', '#ff8a5c', '#4fd8ff'], bit: 'dot', wave: 'square' };
})();

const uri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const planetIcon = i => { const [a, b, ring] = PLANET[i]; return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="-40 -40 80 80"><defs><clipPath id="c"><circle r="26"/></clipPath></defs>${C(0, 0, 26, a)}<g clip-path="url(#c)">${C(-30, -22, 48, a)}${P('M10 -30 Q30 0 6 30 L40 30 L40 -30 Z', b)}${i < 4 ? C(-8, -8, 5, b) + C(4, 10, 4, b) + C(-12, 9, 3, b) : R(-30, -10, 60, 5, b) + R(-30, 5, 60, 7, b)}</g>${ring ? P('M-25 6 Q-46 18 -34 18 Q0 20 34 -10 Q42 -20 25 -8', 'none', `stroke="${ring}" stroke-width="4" stroke-linecap="round"`) : ''}</svg>`); };
window.SKINS = { list: [sticker, paper, pixel], PETS, uri, planetIcon };
})();
