// 흑백 원화 — Gemini 이미지 생성으로 만든 선 그림(유치원~초3 수준: 굵은 선, 큰 칸)
//  img/coloring/*.png (800×800 흑백). 실제 영화·애니 캐릭터와 닮지 않게 새로 만든 그림만 쓴다.
(function () {
  'use strict';
  const L = (theme, id, n) => ({ n, theme, line: true, img: `img/coloring/${id}.png` });
  window.COLORING_LINE = { LINE: [
    L('tale', 'tale-rose', '장미 정원 공주'), L('tale', 'tale-mermaid', '꼬마 인어'), L('tale', 'tale-snowqueen', '눈꽃 여왕'),
    L('tale', 'tale-carriage', '호박 마차'), L('tale', 'tale-tower', '탑 위의 소녀'), L('tale', 'tale-forest', '숲속 친구들'),
    L('anime', 'anime-magical', '별빛 마법소녀'), L('anime', 'anime-boy', '모험 소년'), L('anime', 'anime-wizard', '꼬마 마법사'),
    L('anime', 'anime-fox', '여우 귀 소녀'), L('anime', 'anime-space', '꼬마 우주인'), L('anime', 'anime-fairy', '꽃 요정'),
    L('explore', 'explore-robot', '탐사 로봇'), L('explore', 'explore-rover', '달 탐사차'), L('explore', 'explore-trex', '티라노사우루스'),
    L('explore', 'explore-dragon', '하늘 용'), L('explore', 'explore-sub', '꼬마 잠수함'), L('explore', 'explore-train', '증기 기관차'),
    // 공룡 20장(유아·초등 저학년에게 인기 있는 공룡 위주)
    L('dcarn', 'dino-c-trex', '티라노사우루스'), L('dcarn', 'dino-c-spino', '스피노사우루스'), L('dcarn', 'dino-c-raptor', '벨로키랍토르'),
    L('dcarn', 'dino-c-allo', '알로사우루스'), L('dcarn', 'dino-c-carno', '카르노타우루스'),
    L('dherb', 'dino-h-trike', '트리케라톱스'), L('dherb', 'dino-h-stego', '스테고사우루스'), L('dherb', 'dino-h-brachio', '브라키오사우루스'),
    L('dherb', 'dino-h-ankylo', '안킬로사우루스'), L('dherb', 'dino-h-para', '파라사우롤로푸스'),
    L('dsea', 'dino-s-mosa', '모사사우루스'), L('dsea', 'dino-s-plesio', '플레시오사우루스'), L('dsea', 'dino-s-elasmo', '엘라스모사우루스'),
    L('dsea', 'dino-s-ichthyo', '이크티오사우루스'), L('dsea', 'dino-s-lio', '리오플레우로돈'),
    L('dsky', 'dino-f-ptera', '프테라노돈'), L('dsky', 'dino-f-quetzal', '케찰코아틀루스'), L('dsky', 'dino-f-rhampho', '람포린쿠스'),
    L('dsky', 'dino-f-ptero', '프테로닥틸루스'), L('dsky', 'dino-f-dimorpho', '디모르포돈'),
  ] };
})();
