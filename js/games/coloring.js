// 색칠하기 — 9가지 주제, 그림 108장 (그림 데이터: js/coloring_pics.js)
//  🐣 아주 쉬워요: 요술 붓(누르면 예시 색이 저절로 칠해짐)
//  🙂 쉬워요: 마음대로 칠하기(기본·연한 색·무늬), 🔥 어려워요: 세부 칸이 늘고 예시와 똑같은 색으로만 칠해짐(규칙을 화면에 크게 보여 줌)
//  흑백 원화: 🐣 요술 색(누를 때마다 다른 색) · 🙂 마음대로 · 🔥 빈 칸 없이 모두 칠하기
//  공통: 🖼️ 그림 고르기(💛 내 그림·주제별), ↶ 되돌리기, 🧽 지우개, 💾 그림 저장, 🎯 미션, 🔍 확대(js/coloring_zoom.js), 👀 남은 칸 찾기
//  칠하던 그림은 저절로 기기에 저장되어 이어서 칠한다(js/coloring_store.js, 전송 없음)
(function () {
  'use strict';
  const { THEMES, ALL, BASIC, LIGHT, W } = window.COLORING;
  // 흑백 원화(선 그림) 주제를 덧붙인다 — 번호는 기존 그림 뒤로 이어진다
  if (window.COLORING_LINE) {
    [{ id: 'tale', name: '명작 동화 원화', icon: '👑' }, { id: 'anime', name: '애니 친구', icon: '✨' }, { id: 'explore', name: '탐험 도안', icon: '🧭' },
      { id: 'dcarn', name: '육식 공룡', icon: '🦖' }, { id: 'dherb', name: '초식 공룡', icon: '🦕' },
      { id: 'dsea', name: '해양 파충류', icon: '🌊', note: '바다에 살던 파충류예요. 공룡과 같은 때에 살았지만 공룡은 아니에요.' },
      { id: 'dsky', name: '하늘 익룡', icon: '🪽', note: '하늘을 날던 익룡이에요. 공룡과 같은 때에 살았지만 공룡은 아니에요.' }].forEach((t) => {
      t.pics = window.COLORING_LINE.LINE.filter((p) => p.theme === t.id); t.line = true;
      t.pics.forEach((p) => { p.i = ALL.length; ALL.push(p); }); THEMES.push(t);
    });
  }
  const INK = '#3d3350';
  const NAMES = {};
  ['빨강', '주황', '노랑', '연두', '초록', '하늘', '파랑', '보라', '분홍', '갈색', '검정', '하양'].forEach((n, i) => { NAMES[BASIC[i]] = n; });
  ['연분홍', '살구', '연노랑', '민트', '연하늘', '연보라', '회색', '진초록', '남색', '베이지', '자주', '금색'].forEach((n, i) => { NAMES[LIGHT[i]] = n; });

  // 무늬 칠하기(쉬워요): 각 그림 안에 <defs> 로 넣는다
  const PATS = [
    { id: 'rb', name: '무지개 줄무늬', css: 'repeating-linear-gradient(45deg,#ff6b6b 0 4px,#feca57 4px 8px,#1dd1a1 8px 12px,#48dbfb 12px 16px,#b678f0 16px 20px)',
      def: (u) => `<pattern id="${u}rb" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="10" fill="#ff6b6b"/><rect x="2" width="2" height="10" fill="#feca57"/><rect x="4" width="2" height="10" fill="#1dd1a1"/><rect x="6" width="2" height="10" fill="#48dbfb"/><rect x="8" width="2" height="10" fill="#b678f0"/></pattern>` },
    { id: 'pd', name: '분홍 물방울', css: 'radial-gradient(circle,#fff 2.5px,transparent 3px) 0 0/10px 10px,#ff9ff3',
      def: (u) => `<pattern id="${u}pd" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#ff9ff3"/><circle cx="3.5" cy="3.5" r="1.4" fill="#fff"/></pattern>` },
    { id: 'bd', name: '하늘 물방울', css: 'radial-gradient(circle,#fff 2.5px,transparent 3px) 0 0/10px 10px,#48dbfb',
      def: (u) => `<pattern id="${u}bd" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#48dbfb"/><circle cx="3.5" cy="3.5" r="1.4" fill="#fff"/></pattern>` },
    { id: 'ys', name: '노랑 줄무늬', css: 'repeating-linear-gradient(-45deg,#feca57 0 5px,#ff9f43 5px 10px)',
      def: (u) => `<pattern id="${u}ys" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#feca57"/><rect width="3" height="6" fill="#ff9f43"/></pattern>` },
    { id: 'gc', name: '초록 체크', css: 'conic-gradient(#1dd1a1 25%,#b8f2d8 0 50%,#1dd1a1 0 75%,#b8f2d8 0) 0 0/12px 12px',
      def: (u) => `<pattern id="${u}gc" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#b8f2d8"/><rect width="4" height="4" fill="#1dd1a1"/><rect x="4" y="4" width="4" height="4" fill="#1dd1a1"/></pattern>` },
    { id: 'st', name: '반짝 별', css: 'radial-gradient(circle,#feca57 2px,transparent 2.5px) 0 0/9px 9px,#34449e',
      def: (u) => `<pattern id="${u}st" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#34449e"/><polygon points="5,1.5 6,4 8.5,5 6,6 5,8.5 4,6 1.5,5 4,4" fill="#feca57"/></pattern>` },
    { id: 'sun', name: '노을', css: 'linear-gradient(#feca57,#ff9f43,#ff6b6b)',
      def: (u) => `<linearGradient id="${u}sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#feca57"/><stop offset=".5" stop-color="#ff9f43"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient>` },
    { id: 'sea', name: '바다 물빛', css: 'linear-gradient(#cdeeff,#48dbfb,#5f6dff)',
      def: (u) => `<linearGradient id="${u}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdeeff"/><stop offset=".5" stop-color="#48dbfb"/><stop offset="1" stop-color="#5f6dff"/></linearGradient>` },
  ];
  const MISSIONS = ['따뜻한 색(빨강·주황·노랑)만 써 봐요', '시원한 색(초록·하늘·파랑)만 써 봐요', '무늬를 두 군데 넣어 봐요', '연한 색으로만 칠해 봐요',
    '무지개 순서대로 일곱 색을 다 써 봐요', '내가 제일 좋아하는 색을 세 군데 넣어 봐요', '진짜와 다른 색으로 칠해 봐요 (보라색 사자?)', '옆 칸과 다른 색으로만 칠해 봐요'];

  let uidN = 0;
  function partSvg(p, mode) {
    let el;
    if (p.ink === 'line') el = `<${p.t} ${p.a} fill="none" stroke="${INK}" stroke-width="${p.w || 1.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if (p.ink) el = `<${p.t} ${p.a} fill="${p.col}"/>`;
    else if (mode === 'paint') el = `<${p.t} ${p.a} class="p" data-s="${p.c}"/>`;
    else el = `<${p.t} ${p.a} class="sp" fill="${p.c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    return p.g ? `<g transform="${p.g}">${el}</g>` : el;
  }
  const visible = (pic, hard) => pic.parts.filter((p) => hard || !p.h);
  const svgFor = (pic, hard, mode) => visible(pic, hard).map((p) => partSvg(p, mode)).join('');
  window.COLORING.svgFor = svgFor;

  // ── 공통 ──
  const Store = window.COLORING_STORE;
  const ME = () => G.games.find((g) => g.id === 'coloring');
  const keyOf = (pic) => pic.img || pic.theme + '/' + pic.n;          // 그림 번호는 바뀔 수 있어 이름으로 기억한다
  const picOf = (key) => ALL.find((p) => keyOf(p) === key);
  const okFill = (v) => BASIC.includes(v) || LIGHT.includes(v) || PATS.some((p) => 'pat:' + p.id === v);
  const cssFill = (v, u) => (v.startsWith('pat:') ? `url(#${u}${v.slice(4)})` : v);
  const defs = (u) => `<defs>${PATS.map((p) => p.def(u)).join('')}</defs>`;
  const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });

  // 저장해 둔 기록 → 칠한 그림 SVG
  function workSvg(pic, rec, size) {
    const u = 'cw' + (++uidN) + '-'; let k = 0;
    const body = visible(pic, rec.hard).map((p) => {
      if (p.ink) return partSvg(p, 'sample');
      const v = (rec.fills || [])[k++];
      return partSvg(Object.assign({}, p, { c: v && okFill(v) ? cssFill(v, u) : '#fff' }), 'sample');
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size ? ` width="${size}" height="${size}"` : ''}>${defs(u)}<rect width="100" height="100" fill="#fff"/>${body}</svg>`;
  }
  // 미리 보기(작은 그림). urls 에 임시 주소를 모아 두었다가 닫을 때 지운다
  function preview(pic, rec, urls) {
    const d = G.h('div', { class: 'cprev' });
    if (rec.kind === 'svg') d.innerHTML = workSvg(pic, rec);
    else {
      if (rec.canvas) { const c = G.h('canvas', { width: SZ, height: SZ }); c.getContext('2d').drawImage(rec.canvas, 0, 0); d.append(c); }
      else if (rec.blob) { const src = URL.createObjectURL(rec.blob); urls.push(src); d.append(G.h('img', { src, alt: '' })); }
      d.append(G.h('img', { class: 'ln', src: pic.img, alt: '' }));
    }
    return d;
  }
  // 저장: 기기에 PNG 파일로만 내려받는다(어디에도 보내지 않음)
  async function savePng(pic, rec) {
    const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N);
    const urls = [], url = (b) => { const x = URL.createObjectURL(b); urls.push(x); return x; };
    try {
      if (rec.kind === 'svg') g.drawImage(await loadImg(url(new Blob([workSvg(pic, rec, N)], { type: 'image/svg+xml' }))), 0, 0, N, N);
      else {
        g.drawImage(rec.canvas || await loadImg(url(rec.blob)), 0, 0, N, N);
        g.globalCompositeOperation = 'multiply'; g.drawImage(await loadImg(pic.img), 0, 0, N, N);
      }
    } catch (e) { return; } finally { urls.forEach((x) => URL.revokeObjectURL(x)); }
    cv.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `색칠-${pic.n}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
    window.aieduLog && aieduLog('use', 'coloring-save');
  }

  // ── 그림 고르기 + 💛 내 그림 ──
  function openPicker(root, pic, flush) {
    flush();                                                          // 지금 그림도 '내 그림'에 보이게 먼저 저장
    let cur = pic.theme; const urls = [];
    const grid = G.h('div', { class: 'cgrid' }), note = G.h('div', { class: 'cnote', hidden: true });
    const close = () => { ov.remove(); urls.forEach((x) => URL.revokeObjectURL(x)); };
    const works = () => Store.all().filter((r) => picOf(r.pic));
    const fillMine = () => {
      const list = works();
      note.textContent = list.length ? 'ℹ️ 칠한 그림은 이 기기에만 저장돼요. 눌러서 이어 칠하거나 다시 볼 수 있어요.' : 'ℹ️ 아직 칠한 그림이 없어요. 그림을 칠하면 저절로 여기에 모여요.'; note.hidden = false;
      grid.replaceChildren(...list.map((r) => { const p = picOf(r.pic), fin = r.id[0] === 'd';
        return G.h('button', { class: 'cthumb', onclick: () => { G.sfx.tap(); view(r, p); } }, preview(p, r, urls), G.h('span', {}, (fin ? '⭐ ' : '🖍️ ') + p.n), G.h('small', {}, fin ? '완성' : '칠하는 중 ' + r.pct + '%')); }));
    };
    const fill = () => {
      grid.scrollTop = 0;
      if (cur === 'mine') { fillMine(); return; }
      const t = THEMES.find((x) => x.id === cur);
      note.textContent = t.note ? 'ℹ️ ' + t.note : ''; note.hidden = !t.note;
      grid.replaceChildren(...t.pics.map((p) => {
        const b = G.h('button', { class: 'cthumb' + (p === pic ? ' on' : ''), onclick: () => { G.sfx.tap(); close(); G.start(ME(), p.i); } });
        b.innerHTML = p.img ? `<img src="${p.img}" alt="" loading="lazy" decoding="async">` : `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#fff"/>${svgFor(p, false, 'sample')}</svg>`;
        b.append(G.h('span', {}, p.n)); return b;
      }));
    };
    // 내 그림 한 장 크게 보기
    function view(r, p) {
      const fin = r.id[0] === 'd'; let sure = false;
      const go = () => {
        G.sfx.tap();
        if (fin) { // 완성작을 더 칠한다: 완성작은 그대로 두고 복사본으로. 칠하던 것이 있으면 그것도 남긴다
          const id = workId(p, r.hard), old = Store.get(id);
          if (old) Store.put(Object.assign({}, old, { id: 'd:' + old.t }));
          Store.put(Object.assign({}, r, { id, t: Date.now() }));
        }
        if (r.kind === 'svg' && !!r.hard !== G.hard) { G.hard = !!r.hard; if (G.hard) G.kid = false; G.store.set('hard', G.hard); G.store.set('kid', G.kid); }
        close(); G.start(ME(), p.i);
      };
      const rm = G.h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); if (!sure) { sure = true; rm.textContent = '🗑️ 정말 지울까요?'; return; } if (r.id === mineNow()) forget(); Store.del(r.id); box.remove(); label(); fill(); } }, '🗑️ 지우기');
      const box = G.h('div', { class: 'cview' }, G.h('b', {}, (fin ? '⭐ ' : '🖍️ ') + p.n), G.h('div', { class: 'fitbox' }, G.h('div', { class: 'sq' }, preview(p, r, urls))),
        G.h('div', { class: 'row' }, G.h('button', { class: 'btn', onclick: go }, fin ? '🎨 더 칠하기' : '🎨 이어서 칠하기'), G.h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); savePng(p, r); } }, '💾 저장'), rm, G.h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); box.remove(); } }, '✕ 닫기')));
      ov.append(box);
    }
    const mineNow = () => flush.id, forget = () => flush.forget();
    const tab = (id, text, cls) => G.h('button', { class: 'ctab' + cls, 'data-t': id, 'aria-pressed': String(id === cur),
      onclick: (e) => { cur = id; G.sfx.tap(); [...ttabs.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); fill(); } }, text);
    const mine = tab('mine', '', ' mine'), label = () => { mine.textContent = '💛 내 그림 ' + works().length; };
    const ttabs = G.h('div', { class: 'cthemes' }, mine, THEMES.map((t) => tab(t.id, t.icon + ' ' + t.name + ' ' + t.pics.length, t.line ? ' lt' : '')));
    const ov = G.h('div', { class: 'cpick' }, G.h('div', { class: 'cphead' }, G.h('b', {}, `🖼️ 그림 고르기 · ${ALL.length}장`), G.h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); close(); } }, '✕ 닫기')), ttabs, note, grid);
    label(); root.append(ov); fill();
    const on = ttabs.querySelector('[aria-pressed=true]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    Store.ready.then(label);
  }

  const workId = (pic, hard) => 'w:' + keyOf(pic) + (!pic.line && hard ? ':h' : '');
  // 저절로 저장: change() 는 칠할 때마다, flush() 는 그림을 떠날 때. make() 가 null 이면(아무것도 안 칠함) 기록을 지운다
  function autosave(pic, hard, make) {
    const id = workId(pic, hard); let t = 0, dirty = false, off = false;
    const flush = () => { clearTimeout(t); if (!dirty || off) return; dirty = false; const r = make(); if (r) Store.put(Object.assign(r, { id, pic: keyOf(pic), hard: !!hard, t: Date.now() })); else Store.del(id); };
    const hide = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', hide);
    flush.id = id; flush.forget = () => { clearTimeout(t); dirty = false; };
    return { id, flush, touched: () => dirty, change: () => { dirty = true; clearTimeout(t); t = setTimeout(flush, 700); },
      finish: () => { off = true; clearTimeout(t); const r = make(), now = Date.now(); if (r) Store.put(Object.assign(r, { id: 'd:' + now, pic: keyOf(pic), hard: !!hard, t: now })); Store.del(id); },
      stop: () => { flush(); document.removeEventListener('visibilitychange', hide); } };
  }

  // 색 고르기 판. sel = { color, erasing }
  function palette(sel, listOf, onErase) {
    const pal = G.h('div', { class: 'cpal' }); let sw = [];
    const mark = () => sw.forEach(([v, b]) => b.setAttribute('aria-pressed', String(!sel.erasing && v === sel.color)));
    const draw = () => {
      const list = listOf(); if (!list.includes(sel.color)) sel.color = list[0];
      sw = list.map((v) => { const pat = PATS.find((p) => 'pat:' + p.id === v), name = pat ? pat.name : NAMES[v] || '색';
        return [v, G.h('button', { class: 'sw' + (v === W ? ' white' : ''), style: 'background:' + (pat ? pat.css : v), 'aria-label': name, title: name, onclick: () => { sel.color = v; sel.erasing = false; G.sfx.tap(); mark(); onErase(); } })]; });
      pal.replaceChildren(...sw.map((x) => x[1])); mark();
    };
    return { pal, draw, mark };
  }
  const tool = (ic, label, fn, extra = {}) => G.h('button', Object.assign({ class: 'btn alt ctool', onclick: fn, 'aria-label': label }, extra), ic, G.h('span', { class: 'tl' }, ' ' + label));
  function setTabs(draw) {
    const now = G.store.get('coloring-set', 0);
    const tabs = G.h('div', { class: 'ctabs' }, ['🎨 기본', '🌸 연한 색', '✨ 무늬'].map((t, i) => G.h('button', { class: 'ctab', 'aria-pressed': String(i === now),
      onclick: () => { G.store.set('coloring-set', i); G.sfx.tap(); [...tabs.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); draw(); } }, t)));
    return tabs;
  }
  const setList = () => { const k = G.store.get('coloring-set', 0); return k === 2 ? PATS.map((p) => 'pat:' + p.id) : k === 1 ? LIGHT : BASIC; };
  // 🔍 버튼과 👀 남은 칸 버튼. spots() = 남은 칸들의 자리 [가로%, 세로%]
  function lookBar(view, inner, zo, spots) {
    const zb = G.h('button', { class: 'cq', 'aria-label': '확대', onclick: () => { G.sfx.tap(); z.next(); } }, '🔍');
    const z = window.coloringZoom(view, inner, Object.assign({ change: (s) => { zb.textContent = s === 1 ? '🔍' : '🔍' + (Math.round(s * 10) / 10); zb.classList.toggle('on', s > 1); } }, zo));
    let pt = 0;
    const eye = spots ? G.h('button', { class: 'cq eye', 'aria-label': '남은 칸 찾기', onclick: () => {
      G.sfx.tap(); z.reset(); clearTimeout(pt); inner.querySelectorAll('.cping').forEach((x) => x.remove());
      spots().slice(0, 12).forEach(([x, y]) => inner.append(G.h('span', { class: 'cping', style: `left:${x}%;top:${y}%` })));
      pt = setTimeout(() => inner.querySelectorAll('.cping').forEach((x) => x.remove()), 2600);
    } }) : null;
    return { z, zb, eye, left: (n) => { if (eye) { eye.textContent = '👀 ' + n; eye.title = '남은 칸 ' + n + '개'; } }, stop: () => clearTimeout(pt) };
  }
  // 규칙 띠(어려워요). say(노드들, 빨간색?) 는 잠깐 다른 말을 보여 주고 규칙으로 돌아간다
  function ruleBand(nodes) {
    let t = 0; const el = G.h('div', { class: 'crule', role: 'status' }); const base = () => { el.classList.remove('no'); el.replaceChildren(...nodes()); }; base();
    return { el, stop: () => clearTimeout(t), say: (ns, bad) => { clearTimeout(t); el.classList.remove('no'); void el.offsetWidth; if (bad) el.classList.add('no'); el.replaceChildren(...ns); t = setTimeout(base, 2600); } };
  }
  const again = (band, how) => { if (band) band.say([G.h('b', {}, '💛 이어서'), ' 지난번에 칠하던 그림이에요']); else { how.textContent = ' · 💛 이어서 칠해요'; how.classList.add('show'); } };
  const starsFor = (hard, kid) => (hard ? 3 : kid ? 1 : 2);

  // ── 흑백 원화: 칸 지도(선으로 막힌 칸마다 번호) + 붓 ──
  //  색 캔버스는 투명에서 시작한다. 투명 = 아직 안 칠한 곳(하양으로 칠한 칸과 구별된다)
  const SZ = 800, NEED = 400;                                          // NEED: '남은 칸'으로 세는 가장 작은 칸(픽셀)
  const MAGIC = ['#ffd1dc', '#feca57', '#b5e35b', '#48dbfb', '#ff9ff3', '#ff9f43', '#b8f2d8', '#e2d4ff', '#ff6b6b', '#1dd1a1', '#b678f0', '#cdeeff'];
  function patternCanvas(id) {
    const c = document.createElement('canvas'); c.width = c.height = SZ; const g = c.getContext('2d');
    const stripes = (cols, wd, ang) => { g.save(); g.translate(SZ / 2, SZ / 2); g.rotate(ang); for (let x = -SZ * 1.5, k = 0; x < SZ * 1.5; x += wd, k++) { g.fillStyle = cols[k % cols.length]; g.fillRect(x, -SZ, wd + 1, SZ * 2); } g.restore(); };
    const dots = (bg, fg, step, r) => { g.fillStyle = bg; g.fillRect(0, 0, SZ, SZ); g.fillStyle = fg; for (let y = step / 2; y < SZ; y += step) for (let x = step / 2; x < SZ; x += step) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
    const grad = (cols) => { const gr = g.createLinearGradient(0, 0, 0, SZ); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, SZ, SZ); };
    if (id === 'rb') stripes(['#ff6b6b', '#feca57', '#1dd1a1', '#48dbfb', '#b678f0'], 14, Math.PI / 4);
    if (id === 'pd') dots('#ff9ff3', '#fff', 28, 6);
    if (id === 'bd') dots('#48dbfb', '#fff', 28, 6);
    if (id === 'ys') stripes(['#feca57', '#ff9f43'], 14, -Math.PI / 4);
    if (id === 'gc') { for (let y = 0; y < SZ; y += 28) for (let x = 0; x < SZ; x += 28) { g.fillStyle = ((x + y) / 28) % 2 ? '#b8f2d8' : '#1dd1a1'; g.fillRect(x, y, 28, 28); } }
    if (id === 'st') { g.fillStyle = '#34449e'; g.fillRect(0, 0, SZ, SZ); g.fillStyle = '#feca57'; for (let y = 20; y < SZ; y += 40) for (let x = 20 + (y / 40 % 2) * 20; x < SZ; x += 40) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 10; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.fill(); } }
    if (id === 'sun') grad(['#feca57', '#ff9f43', '#ff6b6b']);
    if (id === 'sea') grad(['#cdeeff', '#48dbfb', '#5f6dff']);
    return c;
  }
  const patCache = new Map();
  function patSource(id) { if (!patCache.has(id)) { const canvas = patternCanvas(id); patCache.set(id, { canvas, data: canvas.getContext('2d').getImageData(0, 0, SZ, SZ).data }); } return patCache.get(id); }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // 선 그림에서 칸을 나눈다: lab[픽셀] = 칸 번호(0 = 선), reg[번호] = { n:넓이, x0,y0,x1,y1 }
  function regions(d) {
    const lab = new Int16Array(SZ * SZ), reg = [null], st = [];
    for (let p = 0, i = 0; p < SZ * SZ; p++, i += 4) if ((d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10 < 150) lab[p] = -1;
    for (let p0 = 0; p0 < SZ * SZ; p0++) {
      if (lab[p0]) continue;
      const k = reg.length, R = { n: 0, x0: SZ, y0: SZ, x1: 0, y1: 0 }; reg.push(R); lab[p0] = k; st.push(p0);
      while (st.length) {
        const p = st.pop(), x = p % SZ, y = (p / SZ) | 0;
        R.n++; if (x < R.x0) R.x0 = x; if (x > R.x1) R.x1 = x; if (y < R.y0) R.y0 = y; if (y > R.y1) R.y1 = y;
        if (x > 0 && !lab[p - 1]) { lab[p - 1] = k; st.push(p - 1); }
        if (x < SZ - 1 && !lab[p + 1]) { lab[p + 1] = k; st.push(p + 1); }
        if (y > 0 && !lab[p - SZ]) { lab[p - SZ] = k; st.push(p - SZ); }
        if (y < SZ - 1 && !lab[p + SZ]) { lab[p + SZ] = k; st.push(p + SZ); }
      }
    }
    for (let p = 0; p < SZ * SZ; p++) if (lab[p] < 0) lab[p] = 0;
    return { lab, reg };
  }

  function startLine(root, pic, { hard, kid }) {
    const sel = { color: BASIC[0], erasing: false };
    let brush = false, done = false, dead = false, timer = 0, map = null, px = null, drag = null, big = 0;
    const undo = [];
    const cc = G.h('canvas', { width: SZ, height: SZ, class: 'lcol' }), lc = G.h('canvas', { width: SZ, height: SZ, class: 'lline' });
    const ctx = cc.getContext('2d', { willReadFrequently: true }), lctx = lc.getContext('2d');
    const zin = G.h('div', { class: 'zin' }, cc, lc), box = G.h('div', { class: 'lbox sq' + (hard ? ' todo' : '') }, zin);
    const art = G.h('div', { class: 'fitbox' }, box);

    loadImg(pic.img).then((img) => {
      if (dead) return;
      lctx.fillStyle = '#fff'; lctx.fillRect(0, 0, SZ, SZ); lctx.drawImage(img, 0, 0, SZ, SZ);
      const id = lctx.getImageData(0, 0, SZ, SZ), d = id.data; const m = regions(d);
      for (let i = 0; i < d.length; i += 4) { const lum = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10; d[i] = 30; d[i + 1] = 26; d[i + 2] = 36; d[i + 3] = Math.max(0, Math.min(255, (255 - lum) * 1.15)); }
      lctx.putImageData(id, 0, 0);
      big = m.reg.reduce((b, r, i) => (i && (!b || r.n > m.reg[b].n) ? i : b), 0);
      return Store.ready.then(() => { const r = Store.get(auto.id); return !r ? null : r.canvas || (r.blob ? (() => { const u = URL.createObjectURL(r.blob); return loadImg(u).catch(() => null).then((im) => { URL.revokeObjectURL(u); return im; }); })() : null); })
        .then((old) => { if (dead) return; if (old) { ctx.drawImage(old, 0, 0); again(band, how); } map = m; count(); box.classList.add('ready'); });
    }).catch(() => box.classList.add('fail'));

    // px[칸] = 칠한 픽셀 수
    function count() { px = new Int32Array(map.reg.length); const d = ctx.getImageData(0, 0, SZ, SZ).data, lab = map.lab; for (let p = 0, i = 3; p < lab.length; p++, i += 4) if (d[i] > 127) px[lab[p]]++; px[0] = 0; update(); }
    const full = (k) => px[k] >= map.reg[k].n * .6;
    const need = () => map.reg.map((r, k) => k).filter((k) => k && map.reg[k].n >= NEED);
    const left = () => need().filter((k) => !full(k));
    const painted = () => px.some((n) => n > 0);
    function update() {
      const l = left().length, all = need().length; look.left(l);
      if (!hard) doneBtn.hidden = all - l < Math.min(5, all);
      return l;
    }
    function changed() { auto.change(); if (update() === 0) finish(); }
    const auto = autosave(pic, hard, () => {
      if (!map || !painted()) return null;
      const c = document.createElement('canvas'); c.width = c.height = SZ; c.getContext('2d').drawImage(cc, 0, 0);
      const all = need().length; return { kind: 'line', canvas: c, pct: Math.max(1, Math.round((all - left().length) / all * 100)) };
    });
    // 칸 안에서 가운데와 가장 가까운 점(남은 칸 표시용)
    function spot(k) { const r = map.reg[k], cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2; let b = 1e9, o = [cx, cy]; for (let y = r.y0; y <= r.y1; y += 2) for (let x = r.x0; x <= r.x1; x += 2) if (map.lab[y * SZ + x] === k) { const q = (x - cx) ** 2 + (y - cy) ** 2; if (q < b) { b = q; o = [x, y]; } } return [o[0] / SZ * 100, o[1] / SZ * 100]; }

    const pos = (e) => { const r = cc.getBoundingClientRect(), f = (a, o, w) => Math.max(0, Math.min(SZ - 1, Math.round((a - o) / w * SZ))); return [f(e.clientX, r.left, r.width), f(e.clientY, r.top, r.height), SZ / r.width]; };
    // 누른 칸. 선을 눌렀으면 손가락 8px 안에서 가장 가까운 칸
    function hit(x, y, per) {
      const k = map.lab[y * SZ + x]; if (k) return k;
      const R = Math.max(4, Math.min(24, Math.round(8 * per))); let b = 1e9, o = 0;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const X = x + dx, Y = y + dy, q = dx * dx + dy * dy; if (q < b && X >= 0 && Y >= 0 && X < SZ && Y < SZ && map.lab[Y * SZ + X]) { b = q; o = map.lab[Y * SZ + X]; } }
      return o;
    }
    const push = (u) => { undo.push(u); if (undo.length > 15) undo.shift(); };
    const whole = () => push({ x: 0, y: 0, im: ctx.getImageData(0, 0, SZ, SZ), px: px.slice() });
    function fillReg(k, val) { // val 이 null 이면 지우기
      const r = map.reg[k], w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, im = ctx.getImageData(r.x0, r.y0, w, h), d = im.data;
      const old = new Uint8ClampedArray(d), src = val && val.startsWith('pat:') ? patSource(val.slice(4)).data : null, c = val && !src ? rgb(val) : [0, 0, 0], A = val ? 255 : 0; let diff = false;
      for (let y = 0; y < h; y++) for (let x = 0, p = (y + r.y0) * SZ + r.x0, i = y * w * 4; x < w; x++, p++, i += 4) {
        if (map.lab[p] !== k) continue;
        const a = src ? src[p * 4] : c[0], b = src ? src[p * 4 + 1] : c[1], e = src ? src[p * 4 + 2] : c[2];
        if (d[i] !== a || d[i + 1] !== b || d[i + 2] !== e || d[i + 3] !== A) { diff = true; d[i] = a; d[i + 1] = b; d[i + 2] = e; d[i + 3] = A; }
      }
      if (!diff) return false;
      push({ x: r.x0, y: r.y0, im: new ImageData(old, w, h), px: px.slice() });
      ctx.putImageData(im, r.x0, r.y0); px[k] = val ? r.n : 0; return true;
    }
    // 요술 색: 누를 때마다 다음 색. 가장 넓은 칸(하늘)은 연하늘부터
    const turn = {};
    function magic(k) { turn[k] = turn[k] == null ? (k === big ? MAGIC.length - 1 : (k * 7) % MAGIC.length) : (turn[k] + 1) % MAGIC.length; return MAGIC[turn[k]]; }
    const restore = (u) => { ctx.putImageData(u.im, u.x, u.y); px = u.px; };

    cc.addEventListener('pointerdown', (e) => {
      if (done || !map || look.z.moved()) return; e.preventDefault(); try { cc.setPointerCapture(e.pointerId); } catch (er) {}
      const [x, y] = pos(e); drag = { id: e.pointerId, x, y, moved: false, sx: e.clientX, sy: e.clientY };
      if (brush) { whole(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = SZ / 32; ctx.globalCompositeOperation = sel.erasing ? 'destination-out' : 'source-over';
        ctx.strokeStyle = !sel.erasing && sel.color.startsWith('pat:') ? ctx.createPattern(patSource(sel.color.slice(4)).canvas, 'no-repeat') : sel.erasing ? '#000' : sel.color; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y); ctx.stroke(); }
    });
    cc.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return; const [x, y] = pos(e);
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 10) drag.moved = true;
      if (brush) { ctx.beginPath(); ctx.moveTo(drag.x, drag.y); ctx.lineTo(x, y); ctx.stroke(); drag.x = x; drag.y = y; }
    });
    cc.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return; const dd = drag; drag = null;
      if (brush) { ctx.globalCompositeOperation = 'source-over'; count(); G.sfx.tap(); changed(); return; }
      if (dd.moved || look.z.moved()) return;
      const [x, y, per] = pos(e), k = hit(x, y, per); if (!k) return;
      if (fillReg(k, sel.erasing ? null : kid ? magic(k) : sel.color)) { sel.erasing ? G.sfx.tap() : G.sfx.pop(); changed(); }
    });
    const cancel = () => { if (drag && brush) { ctx.globalCompositeOperation = 'source-over'; const u = undo.pop(); if (u) restore(u); } drag = null; };
    cc.addEventListener('pointercancel', cancel);

    const how = G.h('span', { class: 'chm' }, kid ? ' · 누를 때마다 색이 바뀌어요' : ' · 눌러서 칸을 채워요');
    const band = hard ? ruleBand(() => [G.h('b', {}, '🔥 규칙'), ' ', G.h('u', {}, '점무늬 칸'), '이 없게 모두 칠해요']) : null;
    const look = lookBar(box, zin, { paint: () => brush, pinch: cancel }, hard ? () => (map ? left().map(spot) : []) : null);
    const eraser = tool('🧽', '지우개', () => { sel.erasing = !sel.erasing; G.sfx.tap(); erase(); pal.mark(); }, { 'aria-pressed': 'false' });
    const erase = () => eraser.setAttribute('aria-pressed', String(sel.erasing));
    const pal = palette(sel, setList, erase); if (!kid) pal.draw();
    const brushB = kid ? null : tool('🖌️', '붓', () => { brush = !brush; G.sfx.tap(); brushB.setAttribute('aria-pressed', String(brush)); how.textContent = brush ? ' · 문질러 칠해요' : ' · 눌러서 칸을 채워요'; }, { 'aria-pressed': 'false' });
    const back = tool('↶', '되돌리기', () => { const u = !done && undo.pop(); if (!u) return; G.sfx.tap(); restore(u); auto.change(); update(); });
    const clearAll = tool('🗑️', '모두 지우기', () => { if (done || !map || !painted()) return; G.sfx.tap(); whole(); ctx.clearRect(0, 0, SZ, SZ); px.fill(0); auto.change(); update(); });
    const pick = tool('🖼️', '그림 고르기', () => { G.sfx.tap(); openPicker(root, pic, auto.flush); });
    const save = tool('💾', '저장', () => { G.sfx.tap(); savePng(pic, { kind: 'line', canvas: cc }); });
    const doneBtn = tool('✅', '다 했어요', () => finish(), { hidden: true });
    function finish() { if (done) return; done = true; auto.finish(); clearTimeout(timer); timer = setTimeout(() => G.win({ stars: starsFor(hard, kid), text: pic.n + ' 원화를 멋지게 칠했어요! 💛 내 그림에 넣었어요' }), 450); }
    const hint = G.h('div', { class: 'hint must chint' }, band ? band.el : G.h('span', { class: 'cht' }, (kid ? '🪄 ' : '🖤 ') + pic.n, how), look.eye, look.zb);
    root.classList.add('cgame');
    root.append(hint, G.h('div', { class: 'cl' + (kid ? ' notabs' : '') }, art, kid ? null : setTabs(pal.draw), kid ? null : G.h('div', { class: 'cmid' }, pal.pal), G.h('div', { class: 'ctools' }, pick, back, brushB, eraser, clearAll, save, hard ? null : doneBtn)));
    return () => { dead = true; auto.stop(); look.stop(); band && band.stop(); clearTimeout(timer); };
  }

  G.register({
    id: 'coloring', name: '색칠하기', desc: `그림 ${ALL.length}장 · 흑백 원화도`, icon: '🎨', cat: 'draw', color: 'pink', variants: ALL.length, kid: true,
    keepVariant: true,                                                  // 난이도를 바꿔도 같은 그림
    start(root, { hard, kid, v }) {
      const pic = ALL[v];
      if (pic.line) return startLine(root, pic, { hard, kid });
      const u = 'cp' + (++uidN) + '-', todo = hard || kid;
      const sel = { color: BASIC[0], erasing: false };
      let timer = 0, done = false; const undo = [];

      const zin = G.h('div', { class: 'zin' }), box = G.h('div', { class: 'abox sq' }, zin), art = G.h('div', { class: 'fitbox' }, box);
      // 어려워요·아주 쉬워요: 아직 안 칠한 칸은 옅은 점무늬(하양으로 칠한 칸과 구별)
      const dots = todo ? `<pattern id="${u}todo" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><circle cx="2.5" cy="2.5" r=".55" fill="#c9bfda"/></pattern><style>.${u}t .p:not([data-c]){fill:url(#${u}todo)}</style>` : '';
      zin.innerHTML = `<svg class="art ${u}t" viewBox="0 0 100 100" role="img" aria-label="${pic.n} 그림">${defs(u)}${dots}<rect width="100" height="100" fill="#fff"/>${svgFor(pic, hard, 'paint')}</svg>`;
      const svg = zin.firstChild, parts = [...svg.querySelectorAll('.p')], used = [...new Set(parts.map((p) => p.dataset.s))];

      const how = G.h('span', { class: 'chm' }, kid ? ' · 누르면 색이 짠!' : ' · 마음대로 칠해요');
      const band = hard ? ruleBand(() => [G.h('b', {}, '🔥 규칙'), G.h('span', { class: 'chm' }, ' ' + pic.n + ' ·'), ' 예시와 ', G.h('u', {}, '똑같은 색'), '으로만 칠해요']) : null;
      function wrong(p) {
        band.say([G.h('b', {}, '🙅 앗!'), ' 예시에서 이 칸은 ', G.h('span', { class: 'sw mini', style: 'background:' + p.dataset.s }), G.h('u', {}, (NAMES[p.dataset.s] || '다른') + '색'), '이에요'], true);
        const t = sample.querySelectorAll('.sp')[parts.indexOf(p)]; if (t) { t.classList.remove('flash'); void t.getBoundingClientRect(); t.classList.add('flash'); }   // 예시 그림에서 같은 칸을 반짝
      }
      let chip = null;
      if (!hard && !kid) chip = G.h('button', { class: 'cmis', onclick: () => { G.sfx.tap(); chip.textContent = '🎯 ' + G.pick(MISSIONS); chip.classList.add('on'); } }, '🎯 미션');

      // 칠하기·되돌리기: data-c 에 칠한 색(또는 pat:이름)을 적는다. undo 한 칸 = [[조각, 전 색], …]
      const put = (p, c) => { if (c) { p.dataset.c = c; p.style.fill = cssFill(c, u); } else { delete p.dataset.c; p.style.fill = ''; } };
      const left = () => parts.filter((p) => !p.dataset.c);
      const auto = autosave(pic, hard, () => { const n = parts.length - left().length; return n ? { kind: 'svg', fills: parts.map((p) => p.dataset.c || null), pct: Math.round(n / parts.length * 100) } : null; });
      function update() { const n = left().length; look.left(n); if (doneBtn) doneBtn.hidden = 1 - n / parts.length < .6; return n; }
      function paint(list) { undo.push(list.map(([p]) => [p, p.dataset.c])); list.forEach(([p, c]) => put(p, c)); auto.change(); if (update() === 0) finish(); }
      function finish() { if (done) return; done = true; auto.finish(); clearTimeout(timer); timer = setTimeout(() => G.win({ stars: starsFor(hard, kid), text: pic.n + ' 그림을 다 칠했어요! 💛 내 그림에 넣었어요' }), 450); }
      parts.forEach((p) => p.addEventListener('click', () => {
        if (done) return;
        if (sel.erasing) { if (p.dataset.c) { paint([[p, null]]); G.sfx.tap(); } return; }
        if (kid) { if (!p.dataset.c) { paint([[p, p.dataset.s]]); G.sfx.pop(); } return; }
        if (hard && p.dataset.s !== sel.color) { G.sfx.bad(); p.classList.remove('bad'); void p.getBoundingClientRect(); p.classList.add('bad'); wrong(p); return; }
        if (p.dataset.c === sel.color) return;
        paint([[p, sel.color]]); G.sfx.pop();
      }));
      // 남은 칸에서 실제로 눌리는 자리(다른 조각에 가려지지 않은 곳)
      function spot(p) { const R = svg.getBoundingClientRect(), r = p.getBoundingClientRect(); let b = 1e9, o = null; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12, q = (i - 6) ** 2 + (j - 6) ** 2; if (q < b && document.elementFromPoint(x, y) === p) { b = q; o = [x, y]; } } return o && [(o[0] - R.left) / R.width * 100, (o[1] - R.top) / R.height * 100]; }
      const look = lookBar(box, zin, {}, todo ? () => left().map(spot).filter(Boolean) : null);

      const eraser = tool('🧽', '지우개', () => { sel.erasing = !sel.erasing; G.sfx.tap(); erase(); pal.mark(); }, { 'aria-pressed': 'false' });
      const erase = () => eraser.setAttribute('aria-pressed', String(sel.erasing));
      const pal = palette(sel, hard ? () => [...BASIC, ...LIGHT].filter((c) => used.includes(c)) : setList, erase); if (!kid) pal.draw();
      const back = tool('↶', '되돌리기', () => { const u1 = !done && undo.pop(); if (!u1) return; G.sfx.tap(); u1.forEach(([p, c]) => put(p, c)); auto.change(); update(); });
      const clearAll = tool('🗑️', '모두 지우기', () => { const on = parts.filter((p) => p.dataset.c); if (done || !on.length) return; G.sfx.tap(); paint(on.map((p) => [p, null])); });
      const pick = tool('🖼️', '그림 고르기', () => { G.sfx.tap(); openPicker(root, pic, auto.flush); });
      const save = tool('💾', '저장', () => { G.sfx.tap(); savePng(pic, { kind: 'svg', hard, fills: parts.map((p) => p.dataset.c || null) }); });
      const doneBtn = todo ? null : tool('✅', '다 했어요', () => finish(), { hidden: true });

      // 예시 그림(어려움·아주 쉬움)
      let sample = null;
      if (todo) {
        sample = G.h('div', { class: 'sample csample' }, '예시');
        sample.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" aria-label="예시"><rect width="100" height="100" fill="#fff"/>${svgFor(pic, hard, 'sample')}</svg>`);
      }
      const hint = G.h('div', { class: 'hint must chint' }, band ? band.el : G.h('span', { class: 'cht' }, (kid ? '🪄 ' : '🎨 ') + pic.n, how), chip, look.eye, look.zb);
      root.classList.add('cgame');
      root.append(hint, G.h('div', { class: 'cl' + (todo ? ' notabs' : '') }, art, todo ? null : setTabs(pal.draw), G.h('div', { class: 'cmid' }, sample, kid ? null : pal.pal), G.h('div', { class: 'ctools' }, pick, back, eraser, clearAll, save, doneBtn)));
      update();
      let dead = false;
      Store.ready.then(() => { // 칠하던 그림이 있으면 이어서
        const r = Store.get(auto.id); if (dead || !r || auto.touched() || !Array.isArray(r.fills) || r.fills.length !== parts.length) return;
        parts.forEach((p, i) => { const c = r.fills[i]; if (c && okFill(c) && (!hard || c === p.dataset.s)) put(p, c); }); update(); again(band, how);
      });
      return () => { dead = true; auto.stop(); look.stop(); band && band.stop(); clearTimeout(timer); };
    },
  });
})();
