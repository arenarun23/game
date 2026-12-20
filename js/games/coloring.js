// 색칠하기 — 9가지 주제, 그림 108장 (그림 데이터: js/coloring_pics.js)
//  🐣 아주 쉬워요: 요술 붓(누르면 견본 색이 저절로 칠해짐)
//  🙂 쉬워요: 마음대로 칠하기(기본·연한 색·무늬), 🔥 어려워요: 세부 칸이 늘고 견본과 똑같은 색으로만 칠해짐
//  공통: 🖼️ 그림 고르기(주제별), ↶ 되돌리기, 🧽 지우개, 💾 그림 저장(기기에만 저장, 전송 없음), 🎯 미션
(function () {
  'use strict';
  const { THEMES, ALL, BASIC, LIGHT, W } = window.COLORING;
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
    else el = `<${p.t} ${p.a} fill="${p.c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    return p.g ? `<g transform="${p.g}">${el}</g>` : el;
  }
  const visible = (pic, hard) => pic.parts.filter((p) => hard || !p.h);
  const svgFor = (pic, hard, mode) => visible(pic, hard).map((p) => partSvg(p, mode)).join('');
  window.COLORING.svgFor = svgFor;

  G.register({
    id: 'coloring', name: '색칠하기', desc: `그림 ${ALL.length}장 · 주제 ${THEMES.length}가지`, icon: '🎨', cat: 'draw', color: 'pink', variants: ALL.length, kid: true,
    start(root, { hard, kid, v }) {
      const pic = ALL[v], theme = THEMES.find((t) => t.id === pic.theme);
      const u = 'cp' + (++uidN) + '-';
      let color = BASIC[0], erasing = false, timer = 0, set = G.store.get('coloring-set', 0), done = false;
      const undo = [];

      const art = G.h('div', { class: 'fitbox' });
      art.innerHTML = `<svg class="art sq" viewBox="0 0 100 100" role="img" aria-label="${pic.n} 그림"><defs>${PATS.map((p) => p.def(u)).join('')}</defs>` +
        `<rect width="100" height="100" fill="#fff"/>${svgFor(pic, hard, 'paint')}</svg>`;
      const svg = art.firstChild, parts = [...svg.querySelectorAll('.p')];
      const used = [...new Set(parts.map((p) => p.dataset.s))];

      const how = kid ? ' · 누르면 색이 짠!' : hard ? ' · 견본과 똑같은 색으로' : ' · 마음대로 칠해요';
      const hint = G.h('div', { class: 'hint must chint' }, G.h('span', { class: 'cht' }, (kid ? '🪄 ' : hard ? '🔥 ' : '🎨 ') + pic.n, G.h('span', { class: 'chm' }, how)));
      if (!hard && !kid) {
        const chip = G.h('button', { class: 'cmis', onclick: () => { G.sfx.tap(); chip.textContent = '🎯 ' + G.pick(MISSIONS); chip.classList.add('on'); } }, '🎯 미션');
        hint.append(chip);
      }

      // 칠하기·되돌리기
      const progress = () => parts.filter((x) => x.dataset.c).length / parts.length;
      function setFill(p, fill) {
        undo.push([p, p.style.fill, p.dataset.c]);
        if (fill) { p.style.fill = fill; p.dataset.c = '1'; } else { p.style.fill = ''; delete p.dataset.c; }
        updateDone();
      }
      function finish() {
        if (done) return; done = true; clearTimeout(timer);
        timer = setTimeout(() => G.win({ stars: hard ? 3 : kid ? 1 : 2, text: pic.n + ' 그림을 다 칠했어요!' }), 450);
      }
      function updateDone() {
        if (doneBtn) doneBtn.hidden = !(progress() >= 0.6);
        if (parts.every((x) => x.dataset.c)) finish();
      }
      parts.forEach((p) => p.addEventListener('click', () => {
        if (done) return;
        if (erasing) { if (p.dataset.c) { setFill(p, ''); G.sfx.tap(); } return; }
        if (kid) { if (p.dataset.c) return; setFill(p, p.dataset.s); G.sfx.pop(); return; }
        if (hard && p.dataset.s !== color) { G.sfx.bad(); p.classList.remove('bad'); void p.getBoundingClientRect(); p.classList.add('bad'); return; }
        const fill = color.startsWith('pat:') ? `url(#${u}${color.slice(4)})` : color;
        if (p.style.fill === fill) return;
        setFill(p, fill); G.sfx.pop();
      }));

      // 팔레트
      const pal = G.h('div', { class: 'cpal' });
      const swatches = [];
      function pickSw(val, b) {
        color = val; erasing = false; G.sfx.tap();
        swatches.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        eraser.setAttribute('aria-pressed', 'false');
      }
      function drawPalette() {
        const list = hard ? [...BASIC, ...LIGHT].filter((c) => used.includes(c)) : set === 2 ? PATS.map((p) => 'pat:' + p.id) : set === 1 ? LIGHT : BASIC;
        swatches.length = 0;
        pal.replaceChildren(...list.map((val) => {
          const pat = val.startsWith('pat:') && PATS.find((p) => 'pat:' + p.id === val);
          const b = G.h('button', { class: 'sw' + (val === W ? ' white' : ''), style: 'background:' + (pat ? pat.css : val), 'aria-label': pat ? pat.name : (NAMES[val] || '색'),
            title: pat ? pat.name : (NAMES[val] || ''), 'aria-pressed': String(!erasing && val === color), onclick: () => pickSw(val, b) });
          swatches.push(b); return b;
        }));
        pal.style.setProperty('--n', list.length);
        if (!list.includes(color) && list.length && !kid) { color = list[0]; swatches[0].setAttribute('aria-pressed', String(!erasing)); }
      }
      const tabs = G.h('div', { class: 'ctabs' }, ['🎨 기본', '🌸 연한 색', '✨ 무늬'].map((t, i) => G.h('button', { class: 'ctab', 'aria-pressed': String(i === set),
        onclick: (e) => { set = i; G.store.set('coloring-set', i); G.sfx.tap(); [...tabs.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); drawPalette(); } }, t)));

      // 도구
      const tool = (ic, label, fn, extra = {}) => G.h('button', Object.assign({ class: 'btn alt ctool', onclick: fn, 'aria-label': label }, extra), ic, G.h('span', { class: 'tl' }, ' ' + label));
      const eraser = tool('🧽', '지우개', () => { erasing = !erasing; G.sfx.tap(); eraser.setAttribute('aria-pressed', String(erasing)); if (erasing) swatches.forEach((x) => x.setAttribute('aria-pressed', 'false')); else drawPalette(); }, { 'aria-pressed': 'false' });
      const back = tool('↶', '되돌리기', () => {
        const last = undo.pop(); if (!last) return; G.sfx.tap();
        if (last === 'all') { while (undo.length && undo[undo.length - 1] !== 'mark') { const [p, f, c] = undo.pop(); p.style.fill = f; if (c) p.dataset.c = c; else delete p.dataset.c; } undo.pop(); }
        else { const [p, f, c] = last; p.style.fill = f; if (c) p.dataset.c = c; else delete p.dataset.c; }
        if (doneBtn) doneBtn.hidden = !(progress() >= 0.6);
      });
      const clearAll = tool('🗑️', '모두 지우기', () => {
        if (!parts.some((p) => p.dataset.c)) return; G.sfx.tap();
        const marks = parts.filter((p) => p.dataset.c).map((p) => [p, p.style.fill, p.dataset.c]);
        undo.push('mark', ...marks, 'all');
        parts.forEach((p) => { p.style.fill = ''; delete p.dataset.c; });
        if (doneBtn) doneBtn.hidden = true;
      });
      const pick = tool('🖼️', '그림 고르기', () => { G.sfx.tap(); openPicker(); });
      const save = tool('💾', '저장', () => { G.sfx.tap(); savePng(); });
      const doneBtn = (!hard && !kid) ? tool('✅', '다 했어요', () => finish(), { hidden: true }) : null;
      const tools = G.h('div', { class: 'ctools' }, pick, back, eraser, clearAll, save, doneBtn);

      // 견본(어려움·아주 쉬움)
      let sample = null;
      if (hard || kid) {
        sample = G.h('div', { class: 'sample csample' }, '견본');
        sample.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" aria-label="견본"><rect width="100" height="100" fill="#fff"/>${svgFor(pic, hard, 'sample')}</svg>`);
      }
      if (!kid) drawPalette();
      root.classList.add('cgame');
      root.append(hint, G.h('div', { class: 'cl' + (hard || kid ? ' notabs' : '') }, art, hard || kid ? null : tabs, G.h('div', { class: 'cmid' }, sample, kid ? null : pal), tools));

      // 그림 고르기
      function openPicker() {
        let cur = pic.theme;
        const grid = G.h('div', { class: 'cgrid' });
        const fill = () => {
          const t = THEMES.find((x) => x.id === cur);
          grid.replaceChildren(...t.pics.map((p) => {
            const b = G.h('button', { class: 'cthumb' + (p === pic ? ' on' : ''), onclick: () => { G.sfx.tap(); ov.remove(); G.start(G.games.find((g) => g.id === 'coloring'), p.i); } });
            b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#fff"/>${svgFor(p, false, 'sample')}</svg>`;
            b.append(G.h('span', {}, p.n)); return b;
          }));
          grid.scrollTop = 0;
        };
        const ttabs = G.h('div', { class: 'cthemes' }, THEMES.map((t) => G.h('button', { class: 'ctab', 'aria-pressed': String(t.id === cur),
          onclick: (e) => { cur = t.id; G.sfx.tap(); [...ttabs.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); fill(); } }, t.icon + ' ' + t.name + ' ' + t.pics.length)));
        const ov = G.h('div', { class: 'cpick' }, G.h('div', { class: 'cphead' }, G.h('b', {}, `🖼️ 그림 고르기 · ${ALL.length}장`), G.h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); ov.remove(); } }, '✕ 닫기')), ttabs, grid);
        root.append(ov); fill();
        const on = ttabs.querySelector('[aria-pressed=true]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      }

      // 저장: 기기에 PNG 파일로만 내려받는다(어디에도 보내지 않음)
      function savePng() {
        const c = svg.cloneNode(true);
        c.querySelectorAll('.p').forEach((p) => { p.setAttribute('fill', p.style.fill || '#fff'); p.setAttribute('stroke', INK); p.setAttribute('stroke-width', '1.5'); p.setAttribute('stroke-linejoin', 'round'); p.removeAttribute('style'); p.removeAttribute('class'); });
        c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', '1024'); c.setAttribute('height', '1024');
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }));
        const img = new Image();
        img.onload = () => {
          const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
          const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); g.drawImage(img, 0, 0, 1024, 1024); URL.revokeObjectURL(url);
          cv.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `색칠-${pic.n}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
          window.aieduLog && aieduLog('use', 'coloring-save');
        };
        img.src = url;
      }
      return () => clearTimeout(timer);
    },
  });
})();
