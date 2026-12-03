// 과일 썰기: 실제 게임은 따로 만든 앱(arenarun23/funin, 허브 주소 ../funin/)이고, 여기서는 놀이터 목록의 카드와 입구만 둔다.
// 입구 화면에서 한 번 더 눌러야 넘어가므로, 앱에서 '뒤로'를 눌러 돌아와도 다시 튕겨 나가지 않는다.
(function () {
  'use strict';
  G.register({
    id: 'fruit', name: '과일 썰기', desc: '쓱쓱 그어서 과일을 잘라요', icon: '🍉', cat: 'play', color: 'lemon', noSub: true,
    start(root) {
      const go = G.h('a', { class: 'btn', href: '../funin/', onclick: () => { G.sfx.tap(); window.aieduLog && aieduLog('use', 'fruitgo'); } }, '🍉 과일 썰기 하러 가요!');
      root.append(G.h('div', { class: 'fruitgate' },
        G.h('div', { class: 'fruitart', 'aria-hidden': 'true' }, '🍎🍊🍉'),
        G.h('div', { class: 'hint must' }, '날아오르는 과일을 쓱쓱 그어서 잘라요. 💣은 피해요!'), go));
    },
  });
})();
