(function () {
  'use strict';
  G.$('#btnHome').addEventListener('click', () => { G.sfx.tap(); if (G.fromHub) G.exitToHub(); else G.home(); });   // 허브에서 연 창이면 🏠 = 창 닫고 허브 첫 화면으로
  G.$('#btnSound').addEventListener('click', () => G.setSound(!G.soundOn));
  G.setSound(G.soundOn);
  G.showStars();
  G.route();
})();
