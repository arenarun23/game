(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d');
const { list: SK, PETS, uri, planetIcon } = SKINS;
const PETN = { rabbit: '토끼', cat: '고양이', bear: '곰', chick: '병아리' };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const rand = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;

const PLANETS = [
  ['달', '달에서는 몸이 가벼워져서 지구에서보다 훨씬 높이 뛸 수 있어요!'],
  ['수성', '수성은 태양과 가장 가깝고, 가장 작은 행성이에요!'],
  ['금성', '금성은 태양계에서 가장 뜨거운 행성이에요!'],
  ['화성', '화성은 땅에 녹슨 쇳가루가 많아서 붉게 보여요!'],
  ['목성', '목성은 태양계에서 가장 큰 행성이에요!'],
  ['토성', '토성의 고리는 얼음과 돌 조각으로 되어 있어요!'],
  ['천왕성', '천왕성은 옆으로 누운 채로 빙글빙글 돌아요!'],
  ['해왕성', '해왕성에는 아주아주 빠른 바람이 불어요!'],
];
// u=대장 UFO(친구를 잡고 있음) o=문어 b=붕붕이 j=젤리
const FLOW = [
  { p: 0, rows: ['u', 'jjjjj', 'bbbbbb'] }, { p: 1, rows: ['oo.u.oo', 'jjjjjj', 'bbbbbb'] }, { p: 1, bonus: 1 },
  { p: 2, rows: ['oo.u.oo', 'bjbjbjb', 'jbjbjb'] }, { p: 3, boss: 1 },
  { p: 4, rows: ['u....u', 'oooooo', 'bbbbbbbb', 'jjjjjj'] }, { p: 5, rows: ['.oo.oo.', 'ooooooo', '.jjjjj.', '..jjj..', '...j...'] }, { p: 5, bonus: 1 },
  { p: 6, rows: ['oo.u.oo', 'bbbbbbb', 'oooooo', 'jjjjjjj'] }, { p: 7, boss: 2 },
];
// 난이도: 새싹(유아) / 탐험가 / 우주대장 / 우주전설(매우 어려움)
// atk: 외계인 공격 횟수 배수(급강하·총알·대왕 공격에 함께 곱한다)
const MODES = [
  { name: '새싹', hearts: 0, spd: .62, dive: 2, maxDive: 2, shoot: .35, bad: 120, waves: 3, boss: 80, gauge: 18, drop: 7, home: 1, atk: 1.1 },
  { name: '탐험가', hearts: 5, spd: 1, dive: 1.8, maxDive: 3, shoot: .7, bad: 185, waves: 3, boss: 160, gauge: 26, drop: 9, atk: 1.2 },
  { name: '우주대장', hearts: 3, spd: 1.28, dive: 1.1, maxDive: 5, shoot: 1.4, bad: 240, waves: 3, boss: 125, gauge: 32, drop: 12, atk: 1.2 },
  { name: '우주전설', hearts: 2, spd: 1.5, dive: .8, maxDive: 7, shoot: 1.9, bad: 285, waves: 4, boss: 135, gauge: 34, drop: 12, pair: 1, atk: 1.25 },
];

/* ── 저장 ── */
let save = { pilot: 'rabbit', skin: 'sticker', sound: true, best: [0, 0, 0], book: [] };
try { save = { ...save, ...JSON.parse(localStorage.getItem('game:space') || '{}') }; } catch {}
// 놀이터와 함께 쓰는 값: 소리 켜기, 모은 별 (이 기기에만 저장)
const shared = { get(k, d) { try { const v = localStorage.getItem('game:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('game:' + k, JSON.stringify(v)); } catch {} } };
save.sound = shared.get('sound', true);
const log = e => window.aieduLog && aieduLog(e, 'space');   // 이용 기록(익명, 게임 이름만)
while (save.best.length < 4) save.best.push(0);   // 난이도가 늘기 전의 저장값도 그대로 쓴다
const store = () => { try { localStorage.setItem('game:space', JSON.stringify(save)); } catch {} };

/* ── 화면 크기와 그림 준비 ── */
let W = 420, H = 800, LW = 420, OX = 0, scale = 1, dpr = 1, skin = SK.find(s => s.id === save.skin) || SK[0];
const imgs = {}, atlas = {};
let bgCanvas = null, bgWant = '';
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const raster = (img, w, h) => { const c = document.createElement('canvas'), k = scale * dpr; c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k)); if (img) c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };
const buildAtlas = s => { const a = atlas[s.id] = {}; for (const n in s.sprites) { const d = s.sprites[n]; a[n] = { c: raster(imgs[s.id][n], d.w, d.h), w: d.w, h: d.h }; } };
async function loadSkin(s) {
  if (imgs[s.id]) return;
  const m = {}; await Promise.all(Object.entries(s.sprites).map(async ([n, d]) => { m[n] = await load(uri(d.svg)); }));
  imgs[s.id] = m; buildAtlas(s);
}
let planet = 0;
async function setBg(p = planet) {
  planet = p; const key = [skin.id, p, Math.round(LW), Math.round(H), scale].join(); if (key === bgWant) return; bgWant = key;
  const w = Math.ceil(LW), h = Math.ceil(H);
  const im = await load(uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${skin.id === 'pixel' ? 'shape-rendering="crispEdges"' : ''}>${skin.bg(w, h, p)}</svg>`));
  if (key === bgWant && im) bgCanvas = raster(im, w, h);
}
let rt;
function resize() {
  const vw = innerWidth, vh = innerHeight, a = vw / vh; dpr = Math.min(2, devicePixelRatio || 1);
  const old = scale * dpr;
  if (a < .525) { W = 420; H = W / a; } else { H = 800; W = Math.min(672, H * a); }   // 672: 가로 화면에서 게임판이 넓어지는 한계
  scale = vh / H; LW = vw / scale; OX = (LW - W) / 2;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  $('hud').style.left = OX * scale + 'px'; $('hud').style.width = W * scale + 'px'; $('hud').style.setProperty('--home', Math.max(0, 46 - OX * scale) + 'px'); $('hud').classList.toggle('wide', OX * scale > 124);
  clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(scale * dpr / old - 1) > .02) SK.forEach(s => imgs[s.id] && buildAtlas(s)); setBg(); }, 120);
  if (G) { G.x = clamp(G.x, 30, W - 30); G.tx = clamp(G.tx, 30, W - 30); }
}
async function setSkin(id, quiet) {
  const s = SK.find(q => q.id === id); await loadSkin(s);
  skin = s; save.skin = id; store(); document.body.dataset.skin = id; Sound.skin(s.wave);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim();
  setBg(); drawPickers(); hudKey = '';
  if (!quiet && G && state === 'play') { G.flash = .35; banner(s.name + ' 우주!', 1); }
}

/* ── 게임 상태 ── */
let state = 'title', G = null, hudKey = '', now = 0;
const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: rand(.3, 1), c: Math.random() }));
const newGame = (mode, idx = 0, loop = 0) => {
  G = { mode, M: MODES[mode], idx, loop, score: 0, hearts: MODES[mode].hearts, gauge: 0, x: W / 2, tx: W / 2, tilt: 0, inv: 0, spin: 0, fire: 0, pow: {}, wings: [], combo: 0, comboT: 0, kills: 0, t: 0, shake: 0, flash: 0 };
  startStage();
};
// 손가락 화면에서는 우주선을 더 위에 두고, 그 아래 손잡이를 잡게 한다(화면 아래에서 약 190px)
const touch = matchMedia('(pointer: coarse)');
const shipY = () => H - Math.max(150, touch.matches ? Math.min(190 / scale, H * .27) : 0);
function startStage() {
  const f = FLOW[G.idx];
  Object.assign(G, { f, en: [], shots: [], bad: [], coins: [], items: [], bits: [], pops: [], boss: null, wave: 0, diveT: 3, endT: 0, bonusHit: 0, bonusAll: 0, stormT: 0, inv: 1.5, shootT: 2 });
  setBg(f.p); state = 'play'; $('title').hidden = $('card').hidden = true; $('hud').hidden = false; hudKey = '';
  Sound.music(true, !!f.boss);
  if (f.bonus) { spawnBonus(); banner('보너스! 모두 맞혀 봐!', 2.4); Sound.say('보너스! 모두 맞혀 봐!'); }
  else if (f.boss) { spawnBoss(f.boss - 1); banner('대왕 외계인 등장!', 2.4); Sound.play('boss'); Sound.say('대왕 외계인이 나타났다!'); }
  else { spawnWave(); banner(PLANETS[f.p][0] + ' 도착!', 2); Sound.say(PLANETS[f.p][0] + ' 도착! 친구들을 구하자!'); }
}
const banner = (text, d) => { G.ban = { text, t: 0, d }; };

/* ── 곡선 비행 길 ── */
function path(c) {
  const o = [], n = c.length; let len = 0;
  for (let i = 0; i < n - 1; i++) {
    const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(n - 1, i + 2)];
    for (let k = i ? 1 : 0; k <= 14; k++) {
      const t = k / 14, t2 = t * t, t3 = t2 * t, f = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3);
      const x = f(0), y = f(1), q = o[o.length - 1]; if (q) len += Math.hypot(x - q.x, y - q.y); o.push({ x, y, l: len });
    }
  }
  return { o, len };
}
function follow(e, d) {
  e.l += d; const o = e.path.o; while (e.k < o.length - 2 && o[e.k + 1].l < e.l) e.k++;
  const a = o[e.k], b = o[e.k + 1], t = clamp((e.l - a.l) / (b.l - a.l || 1), 0, 1), nx = a.x + (b.x - a.x) * t;
  e.lean = clamp((nx - e.x) * .12, -.5, .5); e.x = nx; e.y = a.y + (b.y - a.y) * t; return e.l >= e.path.len;
}
const ENTRY = [
  [[.35, -.07], [.3, .2], [.5, .4], [.78, .5], [.86, .36], [.6, .3]],
  [[-.12, .6], [.2, .56], [.5, .42], [.4, .3], [.2, .38], [.4, .48], [.5, .3]],
];
const entry = i => path(ENTRY[(i >> 1) % 2].map(([x, y]) => [(i % 2 ? 1 - x : x) * W, y * H]));
const BONUS = [
  [[.1, -.07], [.15, .25], [.5, .5], [.85, .3], [.6, .12], [.3, .3], [.4, .5], [1.15, .55]],
  [[-.12, .5], [.3, .45], [.7, .2], [.9, .35], [.6, .5], [.3, .35], [.3, .1], [.5, -.1]],
  [[.5, -.07], [.5, .25], [.2, .4], [.2, .15], [.8, .15], [.8, .4], [.5, .3], [.5, -.1]],
];
const mk = (type, o) => ({ type, hp: type === 'u' ? (G.mode ? 4 : 2) : type === 'o' && (G.idx > 4 || G.loop) && G.mode ? 2 : 1, r: type === 'u' ? 34 : 21, x: -99, y: -99, l: 0, k: 0, st: 'path', wait: 0, lean: 0, ph: Math.random() * TAU, hit: 0, ...o });

function spawnWave() {
  let rows = G.f.rows; if (!G.mode) rows = rows.slice(0, 3);
  for (let i = 0; i < G.wave; i++) rows = rows.map(r => r.replace(/[ujbo]/g, c => ({ u: 'o', j: 'b', b: 'o', o: 'j' }[c])));
  G.wave++;
  let y = 128, n = 0; const all = [];
  rows.forEach(r => {
    [...r].forEach((c, i) => { if (c !== '.') all.push(mk(c, { sx: (i - (r.length - 1) / 2) * 48 * Math.max(1, W / 560), sy: y, friend: c === 'u' ? pickOne(PETS.filter(p => p !== save.pilot && !G.wings.some(w => w.pet === p))) : null })); });
    y += r.includes('u') ? 104 : 48;
  });
  const size = 6;
  all.reverse().forEach((e, i) => { const k = Math.floor(i / size); e.path = entry((k + G.wave * 2) % 4); e.wait = .8 + (k >> 1) * 1.5 + (i % size) * .15; n = e.wait; G.en.push(e); });
  G.diveT = n + .5;
}
function spawnBonus() {
  const per = G.mode ? 7 : 5;
  for (let k = 0; k < 5; k++) for (let i = 0; i < per; i++) {
    const c = BONUS[k % 3].map(([x, y]) => [(k % 2 ? 1 - x : x) * W, y * H]);
    G.en.push(mk('job'[k % 3], { hp: 1, path: path(c), wait: 2 + k * 3.4 + i * .2, fly: 1 }));
  }
  G.bonusAll = G.en.length;
}
function spawnBoss(n) { const hp = Math.round(G.M.boss * (n ? (G.mode > 2 ? 1.1 : 1.45) : 1) * (1 + G.loop * .4)); G.boss = { n, x: W / 2, y: -140, hp, max: hp, t: 0, fire: 3, min: 6, hit: 0, dead: 0 }; }
function minions() {
  if (G.en.length > 5) return;
  const c = G.mode ? 5 : 3, side = Math.random() * 4 | 0;
  for (let i = 0; i < c; i++) G.en.push(mk(pickOne(['j', 'b']), { hp: 1, sx: (i - (c - 1) / 2) * 62, sy: 372, path: entry(side), wait: i * .18 }));
}
function dive(e) {
  const s = e.x < W / 2 ? 1 : -1, px = G.x;
  e.st = 'dive'; e.l = e.k = 0; e.shots = G.mode ? (Math.random() < G.M.shoot ? (G.mode > 1 ? 2 : 1) : 0) : 0; e.shotAt = .35;
  e.path = path([[e.x, e.y], [e.x - s * 40, e.y - 45], [clamp(e.x - s * 80, 20, W - 20), e.y + 50], [W / 2 + s * 90, H * .5], [clamp(px - s * 50, 20, W - 20), shipY() - 120], [px, shipY() - 10], [px + s * 60, H + 60]]);
}

/* ── 효과 ── */
function burst(x, y, n, big) {
  G.pops.push({ x, y, t: 0, boom: big || 1 });
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(60, 230); G.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, d: rand(.4, .9), r: rand(0, 6), c: Math.random(), s: rand(3, 7) }); }
  if (G.bits.length > 260) G.bits.splice(0, G.bits.length - 260);
}
const pop = (x, y, text, s = 20) => G.pops.push({ x, y, text, t: 0, s });
function kill(e) {
  e.gone = 1; G.kills++; G.combo++; G.comboT = 1.6;
  const v = ({ u: 500, o: 150, b: 120, j: 100 }[e.type] + Math.min(G.combo, 30) * 5) * (e.st === 'dive' ? 2 : 1); G.score += v;
  burst(e.x, e.y, 10); pop(e.x, e.y - 18, '+' + v); Sound.play('pop', G.combo % 8);
  G.coins.push({ x: e.x, y: e.y, vx: rand(-40, 40), vy: -110 });
  if (G.combo % 10 === 0) pop(W / 2, H * .55, G.combo + '콤보!', 38);
  if (e.fly) { G.bonusHit++; return; }
  if (e.friend) rescue(e);
  if (G.kills % G.M.drop === 0) dropItem(e.x, e.y);
}
function dropItem(x, y) {
  const a = ['triple', 'bigp', 'rapid', 'shield']; if (G.M.hearts && G.hearts < G.M.hearts) a.push('heart', 'heart');
  G.items.push({ x, y, k: pickOne(a), t: 0 });
}
function rescue(e) {
  Sound.play('friend');
  if (G.wings.length < 2) { G.wings.push({ pet: e.friend, x: e.x, y: e.y + 58 }); banner(PETN[e.friend] + ' 친구를 구했어!', 1.8); Sound.say('친구를 구했어!'); }
  else { G.score += 1000; G.gauge = G.M.gauge; banner('친구가 별을 가득 줬어!', 1.8); }
}
function hurt() {
  if (G.inv > 0 || G.stormT > 0 || G.endT) return;
  G.inv = 2.2; G.combo = 0; burst(G.x, shipY(), 14);
  if (G.pow.shield > 0) { G.pow.shield = 0; Sound.play('tink'); pop(G.x, shipY() - 60, '방어막이 막았어!', 24); return; }
  Sound.play('hurt'); G.spin = 1; if (!calm.matches) G.shake = 9;
  if (G.wings.length) { const w = G.wings.pop(); pop(w.x, w.y - 40, '잠깐 쉬고 올게!', 22); return; }
  if (!G.M.hearts) { pop(G.x, shipY() - 60, '어이쿠!', 28); return; }
  if (--G.hearts <= 0) gameOver();
}
function storm() {
  if (state !== 'play' || G.gauge < G.M.gauge || G.stormT > 0) return;
  G.gauge = 0; G.stormT = 1.3; G.flash = .5; Sound.play('storm'); banner('별똥별 폭풍!', 1.2); G.stormHit = 0;
}
const fireShot = (x, y, vx, k, dmg, r) => G.shots.push({ x, y, vx, vy: k === 'big' ? -560 : -680, k, dmg, r });

/* ── 매 순간 계산 ── */
function update(dt) {
  G.t += dt; G.inv -= dt; G.spin = Math.max(0, G.spin - dt * 1.8); G.shake = Math.max(0, G.shake - dt * 25); G.flash = Math.max(0, G.flash - dt);
  if ((G.comboT -= dt) < 0) G.combo = 0;
  for (const k in G.pow) G.pow[k] -= dt;
  const Y = shipY(), P = G.pow;
  // 조종
  const key = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  if (key) G.tx = clamp(G.x + key * 60, 30, W - 30);
  else if (keyWas) G.tx = G.x;
  keyWas = key;
  const ox = G.x; G.x += clamp((G.tx - G.x) * (1 - Math.exp(-16 * dt)), -900 * dt, 900 * dt); G.tilt += (clamp((G.x - ox) / dt / 1500, -.3, .3) - G.tilt) * .2;
  G.wings.forEach((w, i) => { const k = 1 - Math.exp(-9 * dt); w.x += (clamp(G.x + (i ? 58 : -58), 22, W - 22) - w.x) * k; w.y += (Y + 24 - w.y) * k; });
  // 자동 발사
  if ((G.fire -= dt) <= 0 && !G.endT) {
    G.fire = Math.max(G.fire, -.05) + (P.rapid > 0 ? .11 : .2); const big = P.bigp > 0, k = big ? 'big' : 'shot', d = big ? 3 : 1, r = big ? 24 : 9;
    fireShot(G.x, Y - 55, 0, k, d, r); if (P.triple > 0) { fireShot(G.x - 10, Y - 45, -150, k, d, r); fireShot(G.x + 10, Y - 45, 150, k, d, r); }
    G.wings.forEach(w => fireShot(w.x, w.y - 36, 0, 'wshot', 1, 8)); Sound.play('shot');
  }
  // 별똥별 폭풍
  if (G.stormT > 0) {
    G.stormT -= dt; G.bad.length = 0;
    if (Math.random() < .6) burst(rand(0, W), rand(80, H * .7), 3);
    if ((G.stormHit -= dt) <= 0) { G.stormHit = .3; G.en.forEach(e => { if (e.wait <= 0 && e.y > 0 && !e.gone && (e.hp -= 2) <= 0) kill(e); }); if (G.boss) bossHit(4); }
  }
  // 외계인
  const sway = Math.sin(G.t * .9) * 14, M = G.M, sp = M.spd * (1 + G.loop * .12);
  let diving = 0, formed = 0;
  for (const e of G.en) {
    if (e.wait > 0) { e.wait -= dt; continue; }
    e.hit -= dt;
    const hx = W / 2 + e.sx * (1 + Math.sin(G.t * 1.3) * .03) + sway, hy = e.sy + Math.sin(G.t * 2 + e.ph) * 3;
    if (e.st === 'path') { if (follow(e, 340 * (e.fly ? .8 : 1) * Math.max(.75, sp) * dt)) { if (e.fly) e.gone = e.left = 1; else e.st = 'home'; } }
    else if (e.st === 'home') { const dx = hx - e.x, dy = hy - e.y, d = Math.hypot(dx, dy), s = 300 * dt; if (d <= s + 1) e.st = 'form'; else { e.x += dx / d * s; e.y += dy / d * s; } e.lean *= .9; }
    else if (e.st === 'form') { e.x = hx; e.y = hy; e.lean = 0; if (e.type !== 'u') formed++; }
    else {
      diving++; const end = follow(e, 250 * sp * dt);
      if (e.shots && e.l > e.path.len * e.shotAt && e.y < H * .62) { e.shots--; e.shotAt += .14; badShot(e.x, e.y); }
      if (end) { e.y = -40; e.x = hx; e.st = 'home'; }
    }
    if (e.st !== 'form' && Math.hypot(e.x - G.x, (e.y - Y) * .75) < 36) { if (G.inv <= 0 && !e.fly) { hurt(); if (state !== 'play') return; e.gone = 1; burst(e.x, e.y, 10); if (e.friend) rescue(e); } }
  }
  if ((G.diveT -= dt) <= 0 && !G.f.bonus && formed) {
    const few = formed + diving < 4; if (diving < M.maxDive + (few ? 1 : 0)) { const c = G.en.filter(e => e.st === 'form' && e.type !== 'u'); if (c.length) { const e = pickOne(c); dive(e); if (M.pair && Math.random() < .4) { const q = c.filter(o => o !== e).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (q) dive(q); } } }
    G.diveT = M.dive / (M.atk * 1.15) * (few ? .5 : 1) * rand(.7, 1.2) / (1 + G.idx * .03 + G.loop * .2);
  }
  if ((G.shootT -= dt) <= 0) { G.shootT = 1.6 / M.shoot / M.atk * rand(.7, 1.3); const come = !G.boss && Math.random() < (G.mode ? .3 : .8), c = G.en.filter(e => e.st === 'form' || (come && !e.fly && e.wait <= 0 && (e.st === 'path' || e.st === 'home') && e.y > 40 && e.y < H * .45));   // 날아 들어올 때도 쏜다
    if (c.length) { const e = pickOne(c); badShot(e.x, e.y + 20); } }
  if (G.boss) updateBoss(dt, sp);
  if (state !== 'play') return;
  // 내 별
  for (const s of G.shots) {
    if (M.home) { let b = null, bd = 110; for (const e of G.en) if (e.wait <= 0 && e.y < s.y && e.y > 0) { const d = Math.abs(e.x - s.x); if (d < bd) { bd = d; b = e; } } if (b) s.vx += clamp((b.x - s.x) * 6, -260, 260) * dt * 4; s.vx = clamp(s.vx, -240, 240); }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -30) { s.gone = 1; continue; }
    for (const e of G.en) if (!e.gone && e.wait <= 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r && !(s.hitSet && s.hitSet.has(e))) {
      e.hp -= s.dmg; e.hit = .12; if (e.hp <= 0) kill(e); else Sound.play('tink');
      if (s.k === 'big') (s.hitSet ||= new Set()).add(e); else { s.gone = 1; break; }
    }
    const b = G.boss; if (!s.gone && b && !b.dead && Math.hypot(b.x - s.x, (b.y - s.y) * 1.1) < 82 + s.r * .5) { s.gone = 1; bossHit(s.dmg); burstSmall(s.x, s.y); }
  }
  // 외계인 총알
  for (const b of G.bad) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > H + 20 || b.x < -30 || b.x > W + 30) b.gone = 1; else if (Math.hypot(b.x - G.x, (b.y - Y) * .7) < 24) { b.gone = 1; hurt(); if (state !== 'play') return; } }
  // 별 줍기, 아이템
  for (const c of G.coins) {
    const dx = G.x - c.x, dy = Y - c.y, d = Math.hypot(dx, dy); c.vx *= .98; c.vy = Math.min(150, c.vy + 260 * dt);
    if (d < 130 || G.endT) { c.x += dx / d * 520 * dt; c.y += dy / d * 520 * dt; } else { c.x += c.vx * dt; c.y += c.vy * dt; }
    if (d < 34) { c.gone = 1; G.score += 10; G.gauge = Math.min(M.gauge, G.gauge + 1); Sound.play('coin'); } else if (c.y > H + 20) c.gone = 1;
  }
  for (const i of G.items) {
    i.t += dt; const dx = G.x - i.x, d = Math.hypot(dx, Y - i.y); i.y += 95 * dt; i.x += Math.sin(i.t * 3) * 25 * dt; if (d < 150 || G.endT) i.x += clamp(dx, -260 * dt, 260 * dt); i.x = clamp(i.x, 24, W - 24);
    if (d < 46) { i.gone = 1; Sound.play('power'); if (i.k === 'heart') { G.hearts = Math.min(M.hearts, G.hearts + 1); } else P[i.k] = i.k === 'shield' ? 14 : 9; pop(G.x, Y - 70, { triple: '세 갈래 별!', bigp: '왕별 발사!', rapid: '빨리빨리!', shield: '방어막!', heart: '하트 하나 더!' }[i.k], 28); } else if (i.y > H + 30) i.gone = 1;
  }
  if (!G.mode && G.gauge >= M.gauge && (G.en.length > 2 || G.boss)) storm();
  for (const b of G.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; b.r += dt * 6; if (b.t > b.d) b.gone = 1; }
  for (const p of G.pops) if ((p.t += dt) > (p.boom ? .3 : 1)) p.gone = 1;
  if (G.ban && (G.ban.t += dt) > G.ban.d) G.ban = null;
  for (const k of ['en', 'shots', 'bad', 'coins', 'items', 'bits', 'pops']) if (G[k].some(o => o.gone)) G[k] = G[k].filter(o => !o.gone);
  // 판 끝
  if (!G.en.length && !G.boss) {
    if (!G.f.bonus && !G.f.boss && G.wave < M.waves) { spawnWave(); banner('한 무리 더 온다!', 1.4); return; }
    G.bad.length = 0; if ((G.endT += dt) > 1.9) stageClear();
  }
}
let keyWas = 0;
const burstSmall = (x, y) => { for (let i = 0; i < 3; i++) G.bits.push({ x, y, vx: rand(-120, 120), vy: rand(-20, 120), t: 0, d: .35, r: 0, c: Math.random(), s: 4 }); };
function badShot(x, y, a) {
  const v = G.M.bad * (1 + G.loop * .1); if (a == null) a = Math.atan2(shipY() - y, (G.x - x) * .6);
  G.bad.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
}
function bossHit(d) {
  const b = G.boss; if (!b || b.dead || b.y < 60) return; b.hp -= d; b.hit = .1; G.score += 10 * d; if (Math.random() < .3) Sound.play('tink');
  if (b.hp <= 0) { b.dead = 1.8; G.bad.length = 0; G.en.forEach(e => { if (e.wait > 0) e.gone = 1; else kill(e); }); G.score += 3000; Sound.play('storm'); banner('대왕 외계인이 도망간다!', 1.8); }
  else if (!b.gift && b.hp < b.max * .6) { b.gift = 1; dropItem(b.x, b.y + 60); }
}
function updateBoss(dt, sp) {
  const b = G.boss; b.t += dt; b.hit -= dt;
  if (b.dead) { b.dead -= dt; b.y -= 60 * dt; if (Math.random() < .4) burst(b.x + rand(-80, 80), b.y + rand(-70, 70), 6, 1.3); if (b.dead <= 0) { for (let i = 0; i < 12; i++) G.coins.push({ x: b.x + rand(-80, 80), y: b.y, vx: rand(-120, 120), vy: rand(-200, 0) }); G.boss = null; } return; }
  const angry = b.hp < b.max * .5;
  b.y += (200 + Math.sin(b.t * 1.4) * 18 - b.y) * Math.min(1, dt * 1.6); b.x = W / 2 + Math.sin(b.t * (angry ? .95 : .6) * Math.max(.7, sp)) * Math.min(W / 2 - 110, 110);   // 넓은 화면에서도 대왕이 움직이는 폭은 폰과 비슷하게
  if ((b.fire -= dt) <= 0) {
    b.fire = (angry ? 1.7 : 2.4) / (G.mode > 2 ? 1.1 : G.M.atk) / (G.mode ? Math.min(sp, 1 + G.loop * .1) : .55); const n = G.mode > 2 ? (angry ? 5 : 4) : G.mode ? (angry ? 5 : 3) : 1;
    for (let i = 0; i < n; i++) badShot(b.x, b.y + 60, Math.PI / 2 + (i - (n - 1) / 2) * .27);
  }
  if ((b.min -= dt) <= 0) { b.min = 10; minions(); }
}

/* ── 그리기 ── */
function spr(n, x, y, s = 1, r = 0, sy = s, a = 1) {
  const t = atlas[skin.id]; if (!t || !t[n]) return; const q = t[n];
  if (skin.id === 'pixel') r = 0;
  g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, sy); if (a !== 1) g.globalAlpha = a; g.drawImage(q.c, -q.w / 2, -q.h / 2, q.w, q.h); g.restore();
}
function text(t, x, y, s, a = 1) {
  g.save(); g.globalAlpha = a; g.font = `${s}px "${skin.font}", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = skin.edge; g.lineWidth = s * .28; g.strokeText(t, x, y); g.fillStyle = skin.id === 'sticker' ? '#ffe04a' : skin.id === 'pixel' ? '#7df9a6' : '#fbe29a'; g.fillText(t, x, y); g.restore();
}
function sparkle(x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .32 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
function draw() {
  const k = scale * dpr; g.setTransform(k, 0, 0, k, 0, 0);
  if (bgCanvas) g.drawImage(bgCanvas, 0, 0, LW, H); else { g.fillStyle = '#1436b8'; g.fillRect(0, 0, LW, H); }
  const px = skin.id === 'pixel';
  for (const s of stars) {
    const y = ((s.y + (calm.matches ? 0 : now * .035 * s.z)) % 1) * (H - 150), x = s.x * LW, r = s.z * (skin.id === 'paper' ? 7 : 3);
    g.fillStyle = skin.stars[s.c * skin.stars.length | 0]; g.globalAlpha = .35 + s.z * .5;
    if (px) { const q = s.z > .75 ? 5 : 3; g.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, q, q); } else if (skin.id === 'paper') { if (s.c < .5) sparkle(x, y, r); } else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1; g.translate(OX, 0);
  if (state === 'title' || !G) return drawTitle();
  if (G.shake) g.translate(rand(-1, 1) * G.shake, rand(-1, 1) * G.shake);
  const Y = shipY();
  for (const c of G.coins) spr('coin', c.x, c.y, 1, Math.sin(now * 4 + c.x) * .4);
  for (const e of G.en) if (e.wait <= 0) drawEnemy(e);
  if (G.boss) { const b = G.boss, sq = 1 + Math.sin(b.t * 4) * .025, n = 'boss' + b.n + (b.hp < b.max * .5 ? 'a' : ''), sh = b.hit > 0 ? rand(-3, 3) : 0; spr(n, b.x + sh, b.y, 1.02 * sq, b.dead ? Math.sin(now * 30) * .1 : Math.sin(b.t) * .05, 1.02 / sq); if (b.hit > 0) { g.globalCompositeOperation = 'lighter'; spr(n, b.x + sh, b.y, sq, 0, sq, .3); g.globalCompositeOperation = 'source-over'; } if (!b.dead) { const w = W - 160, x = 20; g.fillStyle = skin.edge; g.fillRect(x - 4, 72, w + 8, 22); g.fillStyle = '#ffffff44'; g.fillRect(x, 76, w, 14); g.fillStyle = skin.bits[1]; g.fillRect(x, 76, w * Math.max(0, b.hp / b.max), 14); } }
  for (const s of G.shots) spr(s.k, s.x, s.y, 1, s.k === 'shot' && skin.id === 'sticker' ? now * 8 : s.vx * .001);
  for (const i of G.items) spr(i.k, i.x, i.y, 1.1 + Math.sin(i.t * 6) * .07);
  // 우주선
  if (touch.matches && !G.endT) drawGrip(Y);
  G.wings.forEach((w, i) => spr('ship_' + w.pet, w.x, w.y + Math.sin(now * 5 + i) * 2, .6, G.tilt));
  if (!(G.inv > 0 && G.t > 1.5 && Math.sin(now * 28) > .4)) { const e = G.endT > .9 ? (G.endT - .9) ** 2 * 900 : 0; spr('ship_' + save.pilot, G.x, Y - e + (px ? 0 : Math.sin(now * 4) * 2), 1, G.tilt + (1 - (1 - G.spin) ** 2) * TAU * (G.spin > 0 ? 1 : 0)); }
  if (G.pow.shield > 0 && (G.pow.shield > 3 || Math.sin(now * 14) > 0)) spr('aura', G.x, Y, 1 + Math.sin(now * 5) * .03, now);
  for (const b of G.bad) spr('bad', b.x, b.y, 1 + Math.sin(now * 12) * .1);
  for (const p of G.pops) if (p.boom) spr('boom', p.x, p.y, p.boom * (.5 + p.t * 2.4), p.t * 2, p.boom * (.5 + p.t * 2.4), 1 - p.t / .3);
  for (const b of G.bits) {
    g.globalAlpha = 1 - (b.t / b.d) ** 2; g.fillStyle = skin.bits[b.c * 4 | 0];
    if (px) g.fillRect(Math.round(b.x / 3) * 3, Math.round(b.y / 3) * 3, 6, 6); else if (skin.bit === 'star') sparkle(b.x, b.y, b.s * 1.5); else { g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillRect(-b.s, -b.s * .7, b.s * 2, b.s * 1.4); g.restore(); }
  }
  g.globalAlpha = 1;
  if (G.stormT > 0) for (let i = 0; i < 16; i++) { const q = (i * .618 + now * 1.6) % 1; spr('coin', ((i * 137) % W) + q * 60 - 30, H * (1 - q), 1.7, now * 6); }
  for (const p of G.pops) if (p.text) text(p.text, clamp(p.x, p.text.length * p.s * .3 + 8, W - p.text.length * p.s * .3 - 8), p.y - p.t * 40, p.s, 1 - Math.max(0, p.t - .6) / .4);
  if (G.f.bonus) text(`${G.bonusHit} / ${G.bonusAll}`, W / 2, 84, 28);
  if (G.ban) { const b = G.ban, s = Math.min(1, b.t * 5), fs = Math.min(46, (W - 30) / (b.text.length * .82)); text(b.text, W / 2, H * .47, fs * (.6 + .4 * s), Math.min(s, (b.d - b.t) * 4)); }
  if (G.flash > 0) { g.globalAlpha = Math.min(.5, G.flash); g.fillStyle = '#fff'; g.fillRect(-OX, 0, LW, H); g.globalAlpha = 1; }
}
function drawGrip(Y) {   // 우주선 아래 손잡이: 여기를 잡으면 우주선이 손에 가리지 않는다
  const r = 23 / scale, y = Math.min(Y + 52 + r + 14 / scale, H - r - 4), x = G.x, held = finger !== null;
  g.save(); g.translate(x, y); g.globalAlpha = held ? .3 : .6; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 3 / scale;
  g.beginPath(); if (skin.id === 'pixel') g.rect(-r, -r, r * 2, r * 2); else g.arc(0, 0, r, 0, TAU); g.globalAlpha *= .45; g.fill(); g.globalAlpha = held ? .35 : .8; g.stroke();
  for (const d of [-1, 1]) { const k = d * r, m = held || calm.matches ? 0 : Math.sin(now * 4) * .1 * k; g.beginPath(); g.moveTo(k * 1.75 + m, 0); g.lineTo(k * 1.3 + m, -r * .38); g.lineTo(k * 1.3 + m, r * .38); g.fill(); }
  g.restore();
}
function drawEnemy(e) {
  const w = skin.id === 'pixel' ? (Math.floor(now * 3 + e.ph) % 2 ? 1 : .92) : 1 + Math.sin(now * 7 + e.ph) * .05, h = e.hit > 0 ? 1.18 : 1;
  if (e.type === 'u') { spr('u', e.x, e.y + (skin.id === 'pixel' ? 6 : 0), h); if (e.friend) { spr('pet_' + e.friend, e.x, e.y + 56 + Math.sin(now * 4) * 3, .8); spr('bubble', e.x, e.y + 60 + Math.sin(now * 4) * 3); } return; }
  spr(e.type, e.x, e.y, w * h, e.lean, h * (2 - w));
}
function drawTitle() {
  for (let i = 0; i < 8; i++) { const t = now * .12 + i / 8, s = i % 2 ? 1 : -1; spr('jbo'[i % 3], W / 2 + s * (LW / 2 - 30 + Math.sin(t * 9) * 16), ((t * .7 + i * .37) % 1.2 - .1) * H, .95, Math.sin(t * 8) * .3); }
}

/* ── 위쪽 표시 ── */
const heartSvg = '<path d="M12 21C-3 11 2 2 7 3q4 0 5 5 1-5 5-5c5-1 10 8-5 18z"/>', heartPx = '<path d="M3 3h6v3h6V3h6v3h3v6h-3v3h-3v3h-3v3H9v-3H6v-3H3v-3H0V6h3z"/>';
function hud() {
  const f = G.f, k = [G.score, G.hearts, G.idx, Math.floor(G.gauge), skin.id].join(); if (k === hudKey) return; hudKey = k;
  $('score').textContent = G.score.toLocaleString('ko-KR');
  $('stage').textContent = f.bonus ? '보너스' : `${f.p + 1} ${PLANETS[f.p][0]}`;
  const c = { sticker: 'fill="#ff3f5f" stroke="#1b1b5e" stroke-width="2.5"', paper: 'fill="#ef7a55"', pixel: 'fill="#ff4d5e"' }[skin.id];
  $('hearts').innerHTML = Array.from({ length: G.M.hearts }, (_, i) => `<svg viewBox="-2 0 28 24" class="${i < G.hearts ? '' : 'no'}" ${c}>${skin.id === 'pixel' ? heartPx : heartSvg}</svg>`).join('');
  $('hearts').setAttribute('aria-label', G.M.hearts ? `하트 ${G.hearts}개` : '');
  const full = G.gauge >= G.M.gauge; $('storm').classList.toggle('full', full); $('storm').style.setProperty('--g', G.gauge / G.M.gauge * 100 + '%');
}

/* ── 안내 카드 ── */
let cardAt = 0;
function card({ img, title, body, btns, skins }) {
  $('card').hidden = false; $('cImg').src = img || ''; $('cImg').hidden = !img; $('cTitle').textContent = title; $('cText').textContent = body || ''; $('cSkins').hidden = !skins;
  $('cBtns').replaceChildren(...btns.map(([t, fn]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { if (performance.now() - cardAt < 450) return; Sound.play('tap'); fn(); }; return b; }));
  cardAt = performance.now(); $('cBtns').firstChild.focus({ preventScroll: true });
}
const petImg = () => uri(skin.sprites['ship_' + save.pilot].svg);
const best = () => { const b = G.score > save.best[G.mode]; if (b) { save.best[G.mode] = G.score; store(); } return b; };
function nextStage() {
  G.idx++; if (G.idx >= FLOW.length) { G.idx = 0; G.loop++; } if (G.M.hearts) G.hearts = Math.min(G.M.hearts, G.hearts + 1); startStage();
}
function stageClear() {
  state = 'card'; Sound.play('clear'); const f = G.f, got = G.mode + 1; shared.set('stars', shared.get('stars', 0) + got); log('finish');
  if (f.bonus) {
    const all = G.bonusHit === G.bonusAll, v = all ? 5000 : G.bonusHit * 100; G.score += v; hudKey = ''; hud();
    return card({ img: petImg(), title: all ? '우아, 전부 맞혔어!' : '참 잘했어!', body: `외계인 ${G.bonusAll}마리 중에 ${G.bonusHit}마리!\n보너스 ${v.toLocaleString('ko-KR')}점\n놀이터 별 +${got}개`, btns: [['다음으로 출발!', nextStage]] });
  }
  if (!save.book.includes(f.p)) { save.book.push(f.p); store(); drawBook(); }
  const last = G.idx === FLOW.length - 1, [n, fact] = PLANETS[f.p]; best(); Sound.say((last ? '우주를 구했어! ' : '') + n + ' 스티커! ' + fact);
  card({ img: planetIcon(f.p), title: last ? '우주를 구했어!' : n + ' 스티커를 받았어!', body: fact + `\n놀이터 별 +${got}개` + (last ? `\n점수 ${G.score.toLocaleString('ko-KR')}점` : ''), btns: last ? [['더 어렵게 한 바퀴 더!', nextStage], ['처음으로', toTitle]] : [['다음으로 출발!', nextStage]] });
}
function gameOver() {
  state = 'card'; Sound.play('over'); Sound.music(false); const nb = best(); hud();
  card({ img: petImg(), title: '괜찮아, 다시 해보자!', body: `점수 ${G.score.toLocaleString('ko-KR')}점\n${nb ? '우아, 최고 기록이야!' : `최고 기록 ${save.best[G.mode].toLocaleString('ko-KR')}점`}`, btns: [["여기서 이어하기", () => { newGame(G.mode, G.idx, G.loop); G.wings.push({ pet: PETS.find(p => p !== save.pilot), x: G.x, y: H + 60 }); }], ['처음으로', toTitle]] });
}
function pause() {
  if (state !== 'play') return; state = 'pause'; Sound.music(false); Sound.hush();
  card({ title: '잠깐 쉬는 중', body: '우주를 바꿔 볼까?', skins: 1, btns: [['계속하기', resume], ['처음으로', toTitle]] });
}
function resume() { state = 'play'; $('card').hidden = true; Sound.music(true, !!G.f.boss); }
function toTitle() { state = 'title'; G = null; Sound.music(false); Sound.hush(); $('card').hidden = $('hud').hidden = true; $('title').hidden = false; setBg(0); drawBook(); }

/* ── 첫 화면 ── */
function drawPickers() {
  $('pilots').innerHTML = PETS.map(p => `<button role="radio" data-p="${p}" aria-checked="${p === save.pilot}"><img alt="" src="${uri(skin.sprites['pet_' + p].svg)}">${PETN[p]}</button>`).join('');
  const bg = { sticker: '#1b74d8', paper: '#18697a', pixel: '#0b0d2a' };
  document.querySelectorAll('.skins').forEach(d => d.innerHTML = SK.map(s => `<button role="radio" data-s="${s.id}" aria-checked="${s.id === skin.id}"><span style="background:${bg[s.id]}"><img alt="" src="${uri(s.sprites.j.svg)}"></span>${s.name}</button>`).join(''));
}
const drawBook = () => { $('book').innerHTML = PLANETS.map((p, i) => { const ok = save.book.includes(i); return `<button data-b="${i}" class="${ok ? '' : 'no'}" aria-label="${ok ? p[0] : '아직 못 간 별'}"><img alt="" src="${planetIcon(i)}"></button>`; }).join(''); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Sound.unlock();
  if (b.dataset.p) { save.pilot = b.dataset.p; store(); drawPickers(); Sound.play('tap'); }
  else if (b.dataset.s) { setSkin(b.dataset.s, true); Sound.play('tap'); }
  else if (b.dataset.mode) { Sound.play('tap'); log('use'); newGame(+b.dataset.mode); }
  else if (b.dataset.b) { const i = +b.dataset.b, ok = save.book.includes(i); $('bookmsg').textContent = ok ? PLANETS[i][1] : '아직 못 간 별이야. 우주선을 타고 가 보자!'; if (ok) Sound.say(PLANETS[i][1]); Sound.play('tap'); }
});
const cycleSkin = () => { setSkin(SK[(SK.indexOf(skin) + 1) % 3].id); Sound.play('tap'); };
$('bSkin').onclick = cycleSkin; $('bPause').onclick = pause;
$('storm').addEventListener('pointerdown', e => { e.preventDefault(); storm(); }); $('storm').onclick = storm;
$('bSound').onclick = () => { save.sound = !save.sound; store(); shared.set('sound', save.sound); Sound.set(save.sound); document.body.classList.toggle('mute', !save.sound); };

/* ── 조작: 손가락/마우스/키보드 ── */
const keys = {}; let finger = null;
const aim = e => { if (G) G.tx = clamp(e.clientX / scale - OX, 30, W - 30); };
cv.addEventListener('pointerdown', e => { Sound.unlock(); if (finger === null || e.pointerType === 'mouse') finger = e.pointerId; if (e.pointerId === finger) aim(e); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' ? e.target === cv : e.pointerId === finger) aim(e); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === finger) finger = null; });
addEventListener('keydown', e => {
  Sound.unlock(); if (state !== 'play') { if (state === 'pause' && e.code === 'Escape' && !e.repeat) resume(); return; }
  keys[e.code] = true; if (/Arrow|Space|Enter/.test(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Space') storm(); else if (e.code === 'Escape' || e.code === 'KeyP') pause(); else if (e.code === 'KeyC') cycleSkin();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; finger = null; });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('resize', resize);

/* ── 시작 ── */
let last = 0;
function frame(t) {
  const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; now += dt;
  if (state === 'play') update(dt);
  if (G) hud(); Sound.tick(); draw(); requestAnimationFrame(frame);
}
document.body.dataset.skin = skin.id; Sound.set(save.sound); document.body.classList.toggle('mute', !save.sound);
resize(); drawPickers(); drawBook(); setSkin(skin.id, true); requestAnimationFrame(frame);
SK.forEach(loadSkin); ['Jua', 'Do Hyeon'].forEach(f => document.fonts?.load(`30px "${f}"`, '우주'));
if (/[?&]debug/.test(location.search)) window.__gal = { get G() { return G; }, get state() { return state; }, get W() { return W; }, get Y() { return shipY(); }, newGame, step: (n, f) => { for (let i = 0; i < n && state === 'play'; i++) { f && f(G); update(1 / 60); } }, storm };
})();
