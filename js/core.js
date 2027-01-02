// 공통 도우미: 요소 만들기, 저장, 소리, 별, 화면 전환, 결과 창
(function () {
  'use strict';
  const G = (window.G = { games: [], cats: [
    { id: 'all', name: '전체', icon: '🎈' },
    { id: 'draw', name: '그리기', icon: '🎨' },
    { id: 'match', name: '찾기·맞추기', icon: '🔍' },
    { id: 'play', name: '놀이', icon: '🎮' },
    { id: 'race', name: '달리기', icon: '🏁' },
  ] });

  G.register = (g) => G.games.push(g);
  G.$ = (s, r = document) => r.querySelector(s);

  // 누르는 느낌: 누르자마자 화면이 바뀌는 버튼은 눌린 모양(.picked)을 잠깐 보여 준 뒤 넘어간다(두 번 눌림 방지)
  // 짧은 알림(화면 아래 가운데, 1.6초): 버튼을 눌렀는데 화면이 크게 바뀌지 않을 때 반응을 보여 준다
  G.toast = (msg, sec = 1.6) => {
    const old = document.querySelector('.gtoast'); if (old) old.remove();
    const t = G.h('div', { class: 'gtoast', role: 'status' }, msg); document.body.append(t);
    setTimeout(() => t.classList.add('out'), sec * 1000); setTimeout(() => t.remove(), sec * 1000 + 400);
  };
  // 게임이 '🔄 새로 하기'를 직접 처리하고 싶으면 G.onRefresh(fn) — fn 이 true 를 돌려주면 기본 동작(게임 다시 시작)을 하지 않는다
  let refreshHook = null; G.onRefresh = (fn) => { refreshHook = fn; };
  G.pressThen = (btn, fn, ms = 170) => {
    const grp = (btn && btn.parentNode) || btn; // 같은 줄의 다른 카드도 그동안 막는다
    if (!btn || grp._pressing) return; grp._pressing = true; btn.classList.add('picked');
    setTimeout(() => { grp._pressing = false; btn.classList.remove('picked'); fn(); }, ms);
  };
  G.h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null) e.append(c);
    return e;
  };

  G.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  G.pick = (a) => a[(Math.random() * a.length) | 0];

  // 저장 (시크릿 모드 등에서 막혀도 동작)
  G.store = {
    get(k, d) { try { const v = localStorage.getItem('game:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('game:' + k, JSON.stringify(v)); } catch (e) {} },
  };

  // 소리 (파일 없이 직접 만든다)
  let ac = null;
  G.soundOn = G.store.get('sound', true);
  function ctx() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  G.audioCtx = ctx;
  function tone(f, t0, d, type, v) {
    const c = G.soundOn && ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v || 0.15, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + 0.03);
  }
  G.sfx = {
    note: (f, d) => tone(f, 0, d || 0.3, 'triangle'),
    tap: () => tone(660, 0, 0.08, 'triangle'),
    pop: () => tone(520, 0, 0.1, 'square', 0.07),
    flip: () => tone(440, 0, 0.07, 'triangle'),
    ok: () => { tone(660, 0, 0.12, 'triangle'); tone(880, 0.1, 0.18, 'triangle'); },
    bad: () => tone(200, 0, 0.2, 'sawtooth', 0.07),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.28, 'triangle')),
  };
  G.speak = (t) => {
    if (!G.soundOn || !('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
  };
  G.setSound = (on) => { G.soundOn = on; G.store.set('sound', on); if (G.music) G.music.onSound(on); if (G.mazeMusic) G.mazeMusic.onSound(on); G.$('#btnSound').textContent = on ? '🔊' : '🔇'; if (!on && 'speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} };

  // 난이도(쉬움/어려움)와 문제 종류(20가지)를 섞어서 뽑는다
  G.hard = !!G.store.get('hard', false);
  G.kid = !G.hard && !!G.store.get('kid', false); // 레이싱 전용 '아주 쉬워요'
  G.contest = G.hard && !!G.store.get('contest', false); // 레이싱 전용 '대회'(어려워요보다 더 센 컴퓨터 선수, 별 보너스 2배)
  const bags = {}, lastV = {};
  G.nextVariant = (id, n) => {
    let b = bags[id];
    if (!b || !b.length) { b = G.shuffle([...Array(n).keys()]); if (n > 1 && b[b.length - 1] === lastV[id]) b.unshift(b.pop()); bags[id] = b; }
    const v = b.pop(); lastV[id] = v; return v;
  };
  // n칸을 상자(box)에 가장 크게 넣는 열·행 수
  G.bestGrid = (n, box) => {
    const r0 = box.getBoundingClientRect(), W = r0.width || 600, H = r0.height || 400;
    let best = null;
    for (let c = 1; c <= Math.min(n, 8); c++) { const r = Math.ceil(n / c), s = Math.min(W / c, H / r); if (!best || s > best.s + 1e-6) best = { c, r, s }; }
    return best;
  };

  // 별
  G.starCount = G.store.get('stars', 0);
  G.showStars = () => { G.$('#stars').textContent = '⭐ ' + G.starCount; };
  G.addStars = (n) => { G.starCount += n; G.store.set('stars', G.starCount); G.showStars(); };

  // 화면 전환
  let stop = null, current = null;
  const stage = () => G.$('#stage');
  function cleanup() { if (stop) { try { stop(); } catch (e) {} stop = null; } if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} }

  // 새로고침해도 이 서비스에 머물도록, 지금 보는 게임을 주소(#게임이름)에 기억한다.
  const remember = (id) => { try { history.replaceState(history.state, '', id ? '#' + id : location.pathname + location.search); } catch (e) {} };

  // ───── '뒤로' 가기(폰 뒤로 키·브라우저 뒤로) ─────
  // 놀이터 목록 → 게임 → (게임 안의 단계들) 순서로 기록을 쌓아서, 뒤로 가면 한 단계씩만 돌아가고 놀이터 목록에서 한 번 더 누르면 허브로 나간다.
  // depth: 이 서비스가 쌓은 기록 수(게임 1 + 게임 안 단계들). steps: 게임 안 단계마다 '뒤로 갔을 때 보여 줄 화면' 함수.
  // ───── 허브에서 연 창이면 '뒤로 키(게임 첫 화면에서)'와 🏠 가 이 창을 닫고 허브 첫 화면으로 돌아간다 ─────
  // 허브 카드(target=_blank)로 열렸는지는 처음 열릴 때의 이전 주소(같은 사이트의 허브 첫 화면)로 알고, 이 창(sessionStorage)에 기억한다.
  // 즐겨찾기 등으로 바로 연 창은 닫지 않는다(하나뿐인 창이 닫히면 안 되므로). 브라우저가 닫기를 막으면 이 창에서 허브로 이동한다.
  const fromHub = (() => {
    try {
      if (sessionStorage.getItem('aiedu-from-hub') === '1') return true;
      const r = document.referrer; if (!r) return false;
      const u = new URL(r), hub = new URL('../', location.href);
      if (u.origin === location.origin && (u.pathname === hub.pathname || u.pathname === hub.pathname + 'index.html')) { sessionStorage.setItem('aiedu-from-hub', '1'); return true; }
    } catch (e) {}
    return false;
  })();
  G.fromHub = fromHub;
  G.exitToHub = () => {
    cleanup();
    try { window.close(); } catch (e) {}
    setTimeout(() => { try { location.replace('../'); } catch (e) { location.href = '../'; } }, 350);   // 닫히지 않았을 때만 실행된다
  };
  let depth = 0, gameEntry = false, ignorePop = null; const steps = [];
  const pushEntry = () => { try { history.pushState({ aiedu: ++depth }, '', location.href); } catch (e) { depth--; return false; } return true; };
  // 게임 안에서 다음 단계로 갈 때 부른다. onBack = 뒤로 가기를 눌렀을 때 보여 줄 화면
  G.navPush = (onBack) => { if (!gameEntry) return; if (pushEntry()) steps.push(onBack); };
  // 화면 안의 '이전' 버튼이 부른다. 쌓인 단계가 있으면 기록을 한 칸 되돌려서 뒤로 키와 똑같이 움직인다.
  G.navBack = (fallback) => { if (steps.length) history.back(); else if (fallback) fallback(); };
  // 기록을 n칸 조용히 되돌린 뒤 then 을 부른다(되돌릴 칸이 없으면 바로)
  function unwind(n, then) {
    if (n <= 0) { then(); return; }
    let done = false; const fin = () => { if (done) return; done = true; if (ignorePop === fin) ignorePop = null; then(); };
    ignorePop = fin; try { history.go(-n); } catch (e) { fin(); return; }
    setTimeout(fin, 500);
  }
  addEventListener('popstate', () => {
    if (ignorePop) { const f = ignorePop; ignorePop = null; f(); return; }
    const nd = (history.state && history.state.aiedu) || 0;
    if (nd > depth) { try { history.back(); } catch (e) {} return; }   // 앞으로 가기는 쓰지 않는다
    depth = nd;
    let f = null; while (steps.length > Math.max(nd - 1, 0)) f = steps.pop();
    if (nd >= 1 && gameEntry) { if (f) try { f(); } catch (e) {} return; }
    if (gameEntry && nd === 0 && fromHub) { gameEntry = false; steps.length = 0; G.exitToHub(); return; }   // 게임 첫 화면에서 뒤로 → 창 닫고 허브로
    gameEntry = false; steps.length = 0; G.route();
  });
  const showHome = () => {
    cleanup(); current = null; remember(null);
    document.body.dataset.view = 'home';
    G.$('#title').textContent = '놀이터';
    renderHome(G.store.get('cat', 'all'));
  };
  G.home = () => {
    if (!gameEntry && depth === 0) { showHome(); return; }
    const n = depth; gameEntry = false; steps.length = 0; depth = 0;
    cleanup(); unwind(n, showHome);
  };

  G.start = (g, forceV) => {
    if (gameEntry && steps.length) { const n = steps.length; steps.length = 0; depth -= n; cleanup(); unwind(n, () => run(g, forceV)); return; } // 게임 안에서 다시 시작: 게임 안 단계 기록은 걷어 낸다
    run(g, forceV);
  };
  function run(g, forceV) {
    cleanup(); current = g;
    if (!gameEntry && depth === 0) { try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); history.pushState({ aiedu: 1 }, '', '#' + g.id); depth = 1; gameEntry = true; } catch (e) { remember(g.id); } } else { if (depth === 0) gameEntry = false; remember(g.id); }
    window.aieduLog && aieduLog('start', g.id);   // 이용 기록(익명, 게임 이름만)
    document.body.dataset.view = 'game';
    G.$('#title').textContent = g.name;
    const root = G.h('div', { class: 'game' });
    const n = g.variants || 1, v = forceV != null ? forceV : G.nextVariant(g.id, n);   // keepVariant 게임은 난이도를 바꿔도 같은 문제
    const kidOn = !!(g.kid && G.kid);
    const ctOn = !!(g.contest && G.contest && G.hard);
    const mode = (hard, kid, label, ct) => { const on = ct ? ctOn : hard ? G.hard && !ctOn : kid ? kidOn : !G.hard && !kidOn;
      return G.h('button', { class: 'mode', 'aria-pressed': String(on),
        onclick: () => { if (on) return; G.hard = hard; G.kid = kid; G.contest = !!ct; G.store.set('hard', hard); G.store.set('kid', kid); G.store.set('contest', !!ct); G.sfx.tap(); G.start(g, g.keepVariant ? v : undefined); } }, label); };
    const sub = G.h('div', { class: 'subbar' }, g.kid ? mode(false, true, '🐣 아주 쉬워요') : null, mode(false, false, '🙂 쉬워요'), mode(true, false, '🔥 어려워요'), g.contest ? mode(true, false, '🏆 대회', true) : null,
      G.h('button', { class: 'mode refresh', 'aria-label': '새 문제', onclick: () => { G.sfx.tap(); if (refreshHook && refreshHook() === true) return; G.start(g); } }, '🔄', G.h('span', { class: 'lbl' }, ' 새로 하기')));
    stage().replaceChildren(...(g.noSub ? [root] : [sub, root]));
    refreshHook = null; // 게임마다 새로 정한다
    stop = g.start(root, { hard: G.hard, kid: kidOn, contest: ctOn, v, n }) || null;
  }

  // 결과 창: { stars:1~3, text }
  G.win = ({ stars = 1, text = '', ask = null, bonus: bonusIn, bonusText = null } = {}) => {
    window.aieduLog && aieduLog('finish', current && current.id);
    const bonus = bonusIn != null ? bonusIn : (G.hard ? 1 : 0);                  // 게임이 보너스를 직접 줄 수 있다(미로: 단계별 0/1/2)
    G.addStars(stars + bonus);
    G.sfx.win(); G.speak('참 잘했어요!');
    const g = current, close = (fn) => () => { over.remove(); if (fn) fn(); };
    const over = G.h('div', { class: 'over' },
      G.h('h2', {}, '참 잘했어요! 🎉'),
      G.h('div', { class: 'bigstars' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
      text ? G.h('div', { class: 'hint must' }, text) : null,
      bonus ? G.h('div', { class: 'hint must' }, (bonusText || (bonus > 1 ? '💀 매우 어려움 보너스 ⭐ +' : '🔥 어려움 보너스 ⭐ +')) + bonus) : null,
      ask ? G.h('div', { class: 'hint must ask' }, ask.q) : null,
      G.h('div', { class: 'row' }, ask
        ? [G.h('button', { class: 'btn', onclick: close(ask.yes.fn) }, ask.yes.label), G.h('button', { class: 'btn alt', onclick: close(ask.no.fn) }, ask.no.label)]
        : [G.h('button', { class: 'btn', onclick: () => g && G.start(g) }, '다음 문제'), G.h('button', { class: 'btn alt', onclick: G.home }, '메뉴')]));
    stage().append(over);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const em = ['🎈', '⭐', '🎉', '🌈', '🍭', '🎀'];
      for (let i = 0; i < 14; i++) {
        const c = G.h('span', { class: 'confetti' }, G.pick(em));
        c.style.left = Math.random() * 95 + '%'; c.style.animationDuration = 2 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * 0.6 + 's';
        over.append(c);
      }
    }
  };

  function renderHome(cat) {
    const list = G.games.filter((g) => cat === 'all' || g.cat === cat);
    const tabs = G.h('div', { class: 'tabs' }, G.cats.map((c) =>
      G.h('button', { class: 'tab', 'aria-pressed': String(c.id === cat), onclick: () => { G.sfx.tap(); G.store.set('cat', c.id); renderHome(c.id); } }, c.icon + ' ' + c.name)));
    const cards = G.h('div', { class: 'cards' }, list.map((g) =>
      G.h('button', { class: 'card c-' + g.color, onclick: (e) => { G.sfx.tap(); G.pressThen(e.currentTarget, () => G.start(g)); } },
        G.h('span', { class: 'ic' }, g.icon), G.h('span', { class: 'nm' }, g.name), G.h('span', { class: 'ds' }, g.desc))));
    stage().replaceChildren(G.h('div', { class: 'home' }, tabs, cards));
    layoutCards(cards, list.length);
  }

  // 카드 수와 화면 방향에 맞춰 열 수를 정한다 (한 화면에 맞추기)
  function layoutCards(cards, n) {
    const land = innerWidth > innerHeight * 1.05 && innerWidth > 640;
    const maxCols = land ? 4 : 2;
    const rows = Math.ceil(n / maxCols);
    cards.style.setProperty('--cols', Math.ceil(n / rows) || 1);
  }
  // 주소의 #게임이름 으로 화면을 정한다 (새로고침·직접 열기)
  G.route = () => { const id = decodeURIComponent((location.hash || '').slice(1)), g = G.games.find((x) => x.id === id); if (g) { if (current !== g) G.start(g); } else G.home(); };
  addEventListener('hashchange', () => G.route());
  addEventListener('resize', () => { const c = G.$('.cards'); if (c) layoutCards(c, c.children.length); });
})();
