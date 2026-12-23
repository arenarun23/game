// 레이싱 별 해금: 별(상단 ⭐)을 모으면 새 캐릭터가 열리고, '스킬 가방'에서 새 스킬을 골라 쓸 수 있다.
// 별은 쓰지 않고 모으기만 한다(그래서 열린 건 계속 열려 있다). 그림 파일 없이 이모지·색으로만.
(function () {
  'use strict';
  const D = window.RaceData;
  const stars = () => (window.G && G.starCount) | 0;
  const SEEN = 'race:seen', EQ = 'race:skill';
  const charOk = (c) => !(c.at > 0) || stars() >= c.at;
  const skillOk = (s) => stars() >= s.at;
  const lockedChars = () => D.CHARS.filter((c) => c.at > 0);
  // 지금 쓰고 있는 가방 스킬(아직 안 열렸거나 없으면 null → 캐릭터 기본 스킬)
  const equipped = () => { const id = G.store.get(EQ, ''); const s = D.BAG.find((x) => x.id === id); return s && skillOk(s) ? s : null; };
  const items = () => [...lockedChars().map((c) => ({ key: 'c:' + c.id, at: c.at, ic: c.e, n: c.n, d: '새 친구', ch: c })), ...D.BAG.map((s) => ({ key: 's:' + s.id, at: s.at, ic: s.e, n: s.n, d: '새 스킬', sk: s }))].sort((a, b) => a.at - b.at);
  const next = () => items().find((x) => stars() < x.at) || null;

  // 새로 열린 것(아직 축하하지 않은 것). 처음 열어 보는 기기에서는 이미 열려 있는 것도 한 번 보여 준다.
  function fresh() {
    const seen = new Set(G.store.get(SEEN, [])), now = items().filter((x) => stars() >= x.at && !seen.has(x.key));
    if (now.length) G.store.set(SEEN, [...seen, ...now.map((x) => x.key)]);
    return now;
  }
  function celebrate(root, list, done) {
    if (!list.length) { if (done) done(); return; }
    const h = G.h; G.sfx.win();
    const box = h('div', { class: 'over xfer unl' }, h('h2', {}, '🎉 새로 열렸어요!'),
      h('div', { class: 'unlrow' }, list.map((x) => h('div', { class: 'unlc' }, h('span', { class: 'ic' }, x.ic), h('span', { class: 'nm' }, x.n), h('span', { class: 'ds' }, x.d)))),
      h('div', { class: 'hint must' }, list.some((x) => x.ch) ? '캐릭터 고르기에서 만나요!' : ''), h('div', { class: 'hint' }, list.some((x) => x.sk) ? '🔓 새 친구 · 스킬 가방에서 골라 써요' : ''),
      h('button', { class: 'btn', onclick: () => { G.sfx.tap(); box.remove(); if (done) done(); } }, '좋아요!'));
    root.append(box);
  }
  function lockedInfo(root, c, again) {
    const h = G.h, need = Math.max(0, c.at - stars()); G.sfx.bad();
    const box = h('div', { class: 'over xfer' }, h('h2', {}, `🔒 ${c.e} ${c.n}`), h('div', { class: 'hint must' }, `⭐ ${c.at}개를 모으면 열려요`), h('div', { class: 'hint' }, `앞으로 ⭐ ${need}개! 미니게임이나 다른 게임에서 별을 모아요`),
      h('button', { class: 'btn', onclick: () => { G.sfx.tap(); box.remove(); if (again) again(); } }, '알겠어요'));
    root.append(box);
  }

  // 🔓 새 친구·스킬 페이지
  function page(root, o) {
    const h = G.h, s = stars(), nx = next();
    const prevAt = Math.max(0, ...items().filter((x) => s >= x.at).map((x) => x.at)), pct = nx ? Math.max(0, Math.min(100, Math.round((s - prevAt) / (nx.at - prevAt) * 100))) : 100;
    const hint = h('div', { class: 'rwhint' });
    const cards = lockedChars().map((c) => { const ok = charOk(c); return h('div', { class: 'card rwm ' + (ok ? 'c-lemon' : 'lock') }, h('span', { class: 'ic' }, ok ? c.e : '🔒'), h('span', { class: 'nm' }, ok ? c.n : `⭐ ${c.at}`), h('span', { class: 'ds' }, ok ? `${c.skill.e} ${c.skill.n}` : c.n)); });
    const eqRow = h('div', { class: 'rwrow' }, h('b', {}, '🎒 스킬 가방'), h('div', { class: 'rwchips' }));
    const chips = eqRow.lastChild;
    const draw = () => {
      const cur = equipped();
      chips.replaceChildren(h('button', { class: 'rwc', 'aria-pressed': String(!cur), 'aria-label': '캐릭터 기본 스킬', onclick: () => { G.sfx.tap(); G.store.set(EQ, ''); hint.textContent = '캐릭터마다 가진 스킬을 써요'; draw(); } }, '🙂', h('small', {}, '기본')),
        ...D.BAG.map((b) => { const ok = skillOk(b); return h('button', { class: 'rwc', 'aria-pressed': String(ok && !!cur && cur.id === b.id), 'aria-label': b.n,
          onclick: () => { if (!ok) { G.sfx.bad(); hint.textContent = `🔒 ⭐ ${b.at}개를 모으면 열려요`; return; } G.sfx.ok(); G.store.set(EQ, b.id); hint.textContent = `${b.e} ${b.n}: ${b.d} (쿨타임 ${b.cd}초) — 캐릭터 스킬 대신 써요`; draw(); } }, ok ? b.e : '🔒', h('small', {}, ok ? b.n : '⭐' + b.at)); }));
    };
    draw();
    const left = h('div', { class: 'rwleft' }, h('div', { class: 'hint must' }, `🔓 새 친구 · ⭐ ${s}`),
      h('div', { class: 'rwbar', role: 'progressbar', 'aria-valuenow': String(pct) }, h('i', { style: `width:${pct}%` })),
      h('div', { class: 'rwnext' }, nx ? `다음은 ${nx.ic} ${nx.n}까지 ⭐ ${nx.at - s}개` : '🎉 모두 열었어요!'),
      h('div', { class: 'rwmiles' }, cards));
    const right = h('div', { class: 'rwright' }, eqRow, hint, h('div', { class: 'hint' }, '스킬을 고르면 어느 캐릭터든 그 스킬을 써요. 새 친구는 캐릭터 고르기에서 만나요.'));
    root.replaceChildren(h('div', { class: 'rwpage' }, h('div', { class: 'rwbody' }, left, right),
      h('div', { class: 'palette' }, h('button', { class: 'btn alt', onclick: () => { G.sfx.tap(); o.onBack(); } }, '◀ 돌아가기'))));
  }
  window.RaceUnlock = { charOk, skillOk, equipped, fresh, celebrate, lockedInfo, page, next, items };
})();
