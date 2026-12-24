// 뿅뿅 우주 구조대: 실제 게임은 space.html(부속 파일은 space/)이고, 여기서는 놀이터 목록의 카드와 입구만 둔다(과일 썰기와 같은 방식).
(function () {
  'use strict';
  // 게임에서 '뒤로'로 돌아왔을 때(페이지가 그대로 되살아난 경우) 그동안 모은 별을 다시 읽는다
  addEventListener('pageshow', (e) => { if (e.persisted) { G.starCount = G.store.get('stars', 0); G.showStars(); } });
  G.register({
    id: 'space', name: '우주 구조대', desc: '외계인 뿅뿅!', icon: '🚀', cat: 'play', color: 'mint', noSub: true,
    start(root) {
      const go = G.h('a', { class: 'btn', href: 'space.html', onclick: () => G.sfx.tap() }, '🚀 우주로 출발!');
      root.append(G.h('div', { class: 'fruitgate' },
        G.h('div', { class: 'fruitart', 'aria-hidden': 'true' }, '👾🚀🪐'),
        G.h('div', { class: 'hint must' }, '손가락으로 우주선을 움직여 외계인에게 잡힌 친구들을 구해요!'), go));
    },
  });
})();
