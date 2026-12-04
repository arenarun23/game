// 미로찾기 — 그림 모양 미로 15가지 (탈것·계절과 행사·동물·사물·공룡 각 3가지)
//  직접 그린 단순한 실루엣이다(다른 그림을 따라 그리지 않았다).
//  그림은 W×H 좌표 위의 조각(parts)을 순서대로 겹쳐 그린 것. 뒤에 오는 조각이 앞 조각을 덮는다.
//   - fill: 칸 색(바닥색)   - reg: 같은 이름의 조각은 한 방으로 친다(없으면 조각마다 다른 방)
//   - on: 그 이름의 방 위에만 그린다(무늬·창문 등)   - hole: 그 자리를 비운다(바퀴 가운데 등)
//  미로는 방 안을 먼저 잇고, 방과 방 사이에는 꼭 필요한 문만 낸다 → 창문·바퀴·층이 방처럼 보인다.
(function () {
  'use strict';
  const poly = (p, fill, o) => Object.assign({ t: 'poly', p, fill }, o);
  const rect = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  const ell = (cx, cy, rx, ry, fill, o) => Object.assign({ t: 'ell', cx, cy, rx, ry: ry == null ? rx : ry, fill }, o);
  const hole = (part) => Object.assign(part, { hole: true });
  const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  // 아래쪽이 물결치는 트리 한 층
  const tier = (cx, y0, y1, h0, h1, n) => {
    const pts = [[cx - h0, y0], [cx + h0, y0], [cx + h1, y1]], bw = (2 * h1) / n, br = bw / 2;
    for (let k = n - 1; k >= 0; k--) pts.push(...arc(cx - h1 + bw * k + br, y1, br, br * 0.8, 0, Math.PI, 6));
    return pts;
  };
  const star = (cx, cy, ro, ri) => Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (Math.PI * k) / 5, q = k % 2 ? ri : ro; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });

  const PICS = [
    // ───── 탈것 ─────
    { id: 'ambulance', cat: '탈것', name: '구급차', icon: '🚑', W: 160, H: 100, line: '#3a3f4a', parts: [
      poly([[4, 50], [18, 44], [32, 12], [152, 12], [157, 18], [157, 82], [4, 82]], '#ffffff', { reg: 'body' }),
      poly([[22, 44], [35, 18], [56, 18], [56, 44]], '#cdeeff', { on: 'body' }),
      rect(62, 18, 34, 24, '#cdeeff', { on: 'body' }),
      rect(4, 54, 153, 9, '#ff8a8a', { on: 'body', reg: 'stripe' }),
      rect(116, 19, 9, 28, '#ff6b6b', { reg: 'cross' }), rect(106, 28.5, 29, 9, '#ff6b6b', { reg: 'cross' }),
      rect(60, 2, 16, 11, '#8cc4ff'),
      ell(33, 84, 15, 15, '#7d8597'), ell(130, 84, 15, 15, '#7d8597'),
      hole(ell(33, 84, 5, 5, '')), hole(ell(130, 84, 5, 5, '')),
    ] },
    { id: 'train', cat: '탈것', name: '기차', icon: '🚂', W: 170, H: 104, line: '#3b3340', parts: [
      rect(96, 8, 64, 8, '#c0504d', { reg: 'roof' }),
      rect(102, 15, 52, 56, '#ff9e7a', { reg: 'cab' }),
      rect(112, 24, 32, 22, '#cdeeff', { on: 'cab' }),
      rect(38, 6, 16, 34, '#6b6b7b', { reg: 'chimney' }),
      poly([[26, 40], [102, 40], [102, 72], [26, 72], [20, 56]], '#7fc4a0', { reg: 'boiler' }),
      rect(60, 40, 8, 32, '#ffd36b', { on: 'boiler', reg: 'band' }),
      poly([[6, 86], [24, 66], [24, 86]], '#c0504d', { reg: 'front' }),
      rect(18, 68, 146, 12, '#a35b5b', { reg: 'base' }),
      ell(48, 86, 14, 14, '#6e7380'), ell(80, 86, 14, 14, '#6e7380'), ell(132, 84, 18, 18, '#6e7380'),
      hole(ell(48, 86, 4.5, 4.5, '')), hole(ell(80, 86, 4.5, 4.5, '')), hole(ell(132, 84, 6, 6, '')),
    ] },
    { id: 'plane', cat: '탈것', name: '비행기', icon: '✈️', W: 160, H: 120, line: '#2f4a6b', parts: [
      poly([[60, 54], [100, 54], [76, 2], [54, 2]], '#9fd0ff', { reg: 'wing1' }),
      poly([[60, 66], [100, 66], [76, 118], [54, 118]], '#9fd0ff', { reg: 'wing2' }),
      poly([[6, 56], [36, 56], [22, 24], [6, 24]], '#ffb38a', { reg: 'tail1' }),
      poly([[6, 64], [36, 64], [22, 96], [6, 96]], '#ffb38a', { reg: 'tail2' }),
      ell(82, 60, 76, 16, '#ffffff', { reg: 'body' }),
      ell(142, 60, 12, 8, '#cdeeff', { on: 'body' }),
      rect(30, 55, 90, 10, '#ff8a8a', { on: 'body', reg: 'stripe' }),
    ] },
    // ───── 계절과 행사 ─────
    { id: 'xmastree', cat: '계절·행사', name: '크리스마스 트리', icon: '🎄', W: 110, H: 132, line: '#2d5a34', parts: [
      rect(45, 108, 20, 22, '#c08a5a', { reg: 'trunk' }),
      poly(tier(55, 78, 104, 34, 54, 5), '#7fc98a', { reg: 't4' }),
      poly(tier(55, 56, 82, 26, 44, 4), '#9ad79f', { reg: 't3' }),
      poly(tier(55, 36, 60, 16, 34, 3), '#7fc98a', { reg: 't2' }),
      poly([[55, 12], [72, 40], [60, 36], [55, 40], [50, 36], [38, 40]], '#9ad79f', { reg: 't1' }),
      poly(star(55, 12, 13, 5.5), '#ffd84a', { reg: 'star' }),
      ell(40, 94, 4.5, 4.5, '#ff7a7a', { on: 't4' }), ell(76, 92, 4.5, 4.5, '#7ab8ff', { on: 't4' }),
      ell(58, 70, 4.5, 4.5, '#ffd84a', { on: 't3' }), ell(45, 50, 4.5, 4.5, '#ff7a7a', { on: 't2' }),
    ] },
    { id: 'snowman', cat: '계절·행사', name: '눈사람', icon: '⛄', W: 100, H: 128, line: '#35507a', parts: [
      ell(50, 96, 32, 30, '#f2f8ff', { reg: 'b3' }),
      ell(50, 58, 23, 21, '#e4f0ff', { reg: 'b2' }),
      ell(50, 30, 17, 16, '#f2f8ff', { reg: 'b1' }),
      rect(28, 42, 44, 8, '#ff7a7a', { reg: 'scarf' }), rect(58, 42, 9, 22, '#ff7a7a', { reg: 'scarf' }),
      rect(36, 2, 28, 14, '#56607a', { reg: 'hat' }), rect(29, 14, 42, 5, '#56607a', { reg: 'hat' }),
      ell(50, 62, 3.5, 3.5, '#56607a', { on: 'b2' }), ell(50, 88, 4, 4, '#56607a', { on: 'b3' }), ell(50, 104, 4, 4, '#56607a', { on: 'b3' }),
    ] },
    { id: 'cake', cat: '계절·행사', name: '생일 케이크', icon: '🎂', W: 120, H: 116, line: '#7a3d58', parts: [
      ell(60, 106, 58, 9, '#d9e6ff', { reg: 'plate' }),
      rect(10, 66, 100, 38, '#ffc2d6', { reg: 'l2' }),
      poly([[10, 62], [110, 62], [110, 72], ...arc(100, 72, 10, 6, 0, Math.PI, 3), ...arc(80, 72, 10, 6, 0, Math.PI, 3), ...arc(60, 72, 10, 6, 0, Math.PI, 3), ...arc(40, 72, 10, 6, 0, Math.PI, 3), ...arc(20, 72, 10, 6, 0, Math.PI, 3)], '#fff6e0', { reg: 'cream' }),
      rect(24, 34, 72, 30, '#ffd9a8', { reg: 'l1' }),
      rect(24, 30, 72, 8, '#fff6e0', { reg: 'cream2' }),
      rect(36, 12, 7, 20, '#8fd0ff', { reg: 'c1' }), rect(56.5, 12, 7, 20, '#b8e08a', { reg: 'c2' }), rect(77, 12, 7, 20, '#ffd84a', { reg: 'c3' }),
      ell(39.5, 6, 4, 6, '#ffb03a', { reg: 'f1' }), ell(60, 6, 4, 6, '#ffb03a', { reg: 'f2' }), ell(80.5, 6, 4, 6, '#ffb03a', { reg: 'f3' }),
    ] },
    // ───── 동물 ─────
    { id: 'cat', cat: '동물', name: '고양이', icon: '🐱', W: 116, H: 104, line: '#5a4632', parts: [
      poly([[12, 46], [16, 2], [48, 26]], '#ffcf8a', { reg: 'ear1' }), poly([[104, 46], [100, 2], [68, 26]], '#ffcf8a', { reg: 'ear2' }),
      poly([[20, 36], [22, 14], [38, 28]], '#ffb3c4', { on: 'ear1' }), poly([[96, 36], [94, 14], [78, 28]], '#ffb3c4', { on: 'ear2' }),
      ell(58, 60, 50, 42, '#ffe0a8', { reg: 'head' }),
      ell(38, 52, 9, 10, '#7fd17a', { on: 'head' }), ell(78, 52, 9, 10, '#7fd17a', { on: 'head' }),
      ell(58, 78, 20, 13, '#fff4dc', { on: 'head', reg: 'muzzle' }),
      poly([[51, 66], [65, 66], [58, 74]], '#ff8aa6', { reg: 'nose' }),
    ] },
    { id: 'fish', cat: '동물', name: '물고기', icon: '🐟', W: 156, H: 104, line: '#2c5470', parts: [
      poly([[44, 22], [70, 2], [92, 24]], '#ffb38a', { reg: 'fin1' }),
      poly([[54, 80], [74, 102], [86, 80]], '#ffb38a', { reg: 'fin2' }),
      poly([[108, 52], [152, 12], [144, 52], [152, 92]], '#ffb38a', { reg: 'tail' }),
      ell(66, 52, 58, 38, '#9fd8ff', { reg: 'body' }),
      poly([[54, 16], [70, 16], [76, 52], [70, 88], [54, 88], [60, 52]], '#c8ecff', { on: 'body', reg: 'stripe1' }),
      poly([[84, 20], [96, 22], [102, 52], [96, 82], [84, 84], [90, 52]], '#c8ecff', { on: 'body', reg: 'stripe2' }),
      ell(30, 44, 8, 8, '#ffffff', { on: 'body', reg: 'eye' }),
    ] },
    { id: 'turtle', cat: '동물', name: '거북이', icon: '🐢', W: 156, H: 112, line: '#2f5a33', parts: [
      ell(40, 22, 13, 11, '#b8e08a', { reg: 'leg1' }), ell(104, 22, 13, 11, '#b8e08a', { reg: 'leg2' }),
      ell(40, 90, 13, 11, '#b8e08a', { reg: 'leg3' }), ell(104, 90, 13, 11, '#b8e08a', { reg: 'leg4' }),
      poly([[14, 52], [0, 56], [14, 60]], '#b8e08a', { reg: 'tailt' }),
      ell(138, 56, 17, 14, '#b8e08a', { reg: 'head' }),
      ell(72, 56, 58, 40, '#7fc98a', { reg: 'shell' }),
      poly([[60, 40], [84, 40], [94, 56], [84, 72], [60, 72], [50, 56]], '#a6dba0', { on: 'shell', reg: 'p0' }),
      poly([[30, 34], [52, 30], [56, 40], [46, 56], [24, 56]], '#a6dba0', { on: 'shell', reg: 'p1' }),
      poly([[92, 30], [114, 34], [120, 56], [98, 56], [88, 40]], '#a6dba0', { on: 'shell', reg: 'p2' }),
      poly([[24, 56], [46, 56], [56, 72], [52, 82], [30, 78]], '#a6dba0', { on: 'shell', reg: 'p3' }),
      poly([[98, 56], [120, 56], [114, 78], [92, 82], [88, 72]], '#a6dba0', { on: 'shell', reg: 'p4' }),
    ] },
    // ───── 사물 ─────
    { id: 'house', cat: '사물', name: '집', icon: '🏠', W: 116, H: 116, line: '#5a3d2e', parts: [
      rect(78, 12, 13, 30, '#c08a5a', { reg: 'chimney' }),
      rect(16, 54, 84, 60, '#fff0c8', { reg: 'wall' }),
      rect(46, 76, 24, 38, '#d29a6a', { reg: 'door' }),
      rect(22, 64, 18, 18, '#cdeeff', { reg: 'win1' }), rect(76, 64, 18, 18, '#cdeeff', { reg: 'win2' }),
      poly([[4, 58], [58, 6], [112, 58]], '#ff9a8a', { reg: 'roof' }),
      ell(58, 38, 8, 8, '#cdeeff', { reg: 'win3' }),
    ] },
    { id: 'umbrella', cat: '사물', name: '우산', icon: '☂️', W: 116, H: 130, line: '#3d3a6b', parts: [
      rect(52, 50, 12, 58, '#8a7fa8', { reg: 'stick' }),
      poly([...arc(44, 104, 20, 20, 0, Math.PI, 8), ...arc(44, 104, 8, 8, Math.PI, 0, 6)], '#8a7fa8', { reg: 'hook' }),
      poly([...arc(58, 56, 54, 50, Math.PI, 2 * Math.PI, 18), ...arc(103, 56, 9, 6, 0, Math.PI, 3), ...arc(85, 56, 9, 6, 0, Math.PI, 3), ...arc(67, 56, 9, 6, 0, Math.PI, 3), ...arc(49, 56, 9, 6, 0, Math.PI, 3), ...arc(31, 56, 9, 6, 0, Math.PI, 3), ...arc(13, 56, 9, 6, 0, Math.PI, 3)], '#ffb3c4', { reg: 'canopy' }),
      poly([[58, 56], ...arc(58, 56, 60, 60, Math.PI * 1.2, Math.PI * 1.4, 4)], '#a8d8ff', { on: 'canopy', reg: 'w1' }),
      poly([[58, 56], ...arc(58, 56, 60, 60, Math.PI * 1.6, Math.PI * 1.8, 4)], '#a8d8ff', { on: 'canopy', reg: 'w2' }),
      ell(58, 6, 4, 4, '#8a7fa8', { reg: 'tip' }),
    ] },
    { id: 'clock', cat: '사물', name: '알람시계', icon: '⏰', W: 112, H: 124, line: '#4a3a3a', parts: [
      poly([[30, 104], [40, 104], [26, 122], [16, 122]], '#c97a7a', { reg: 'leg1' }), poly([[72, 104], [82, 104], [96, 122], [86, 122]], '#c97a7a', { reg: 'leg2' }),
      ell(22, 22, 17, 15, '#ffd84a', { reg: 'bell1' }), ell(90, 22, 17, 15, '#ffd84a', { reg: 'bell2' }),
      ell(56, 68, 48, 48, '#ff9a8a', { reg: 'rim' }),
      ell(56, 68, 37, 37, '#fffaf0', { reg: 'face' }),
      rect(53, 40, 6, 30, '#6b5a5a', { on: 'face', reg: 'hand1' }), rect(56, 65, 24, 6, '#6b5a5a', { on: 'face', reg: 'hand2' }),
    ] },
    // ───── 공룡 ─────
    { id: 'trex', cat: '공룡', name: '티라노사우루스', icon: '🦖', W: 164, H: 124, line: '#2f5a33', parts: [
      poly([[56, 76], [74, 76], [70, 108], [80, 118], [52, 118], [58, 102]], '#7fbf7a', { reg: 'legb' }),
      poly([[2, 64], [30, 52], [60, 40], [90, 32], [108, 28], [114, 46], [110, 64], [100, 82], [72, 88], [48, 78], [24, 70]], '#a6dba0', { reg: 'body' }),
      poly([[104, 30], [116, 8], [150, 6], [160, 14], [160, 30], [138, 32], [130, 40], [114, 46]], '#b8e08a', { reg: 'head' }),
      ell(130, 16, 4, 4, '#ffffff', { on: 'head' }),
      poly([[110, 56], [128, 62], [124, 70], [106, 64]], '#b8e08a', { reg: 'arm' }),
      poly([[70, 62], [98, 66], [94, 92], [102, 116], [112, 120], [80, 120], [84, 96], [72, 84]], '#8fcf8a', { reg: 'legf' }),
    ] },
    { id: 'brachio', cat: '공룡', name: '브라키오사우루스', icon: '🦕', W: 150, H: 140, line: '#2c4f6b', parts: [
      rect(34, 96, 13, 42, '#88b8e0', { reg: 'leg1' }), rect(80, 96, 13, 42, '#88b8e0', { reg: 'leg2' }),
      poly([[26, 86], [2, 112], [8, 116], [34, 98]], '#a8d0f0', { reg: 'tail' }),
      ell(62, 88, 42, 24, '#a8d0f0', { reg: 'body' }),
      poly([[74, 74], [96, 82], [126, 20], [110, 12]], '#a8d0f0', { reg: 'neck' }),
      ell(120, 13, 16, 10, '#c4e2f8', { reg: 'head' }),
      rect(46, 98, 13, 40, '#9cc8ec', { reg: 'leg3' }), rect(92, 98, 13, 40, '#9cc8ec', { reg: 'leg4' }),
    ] },
    { id: 'stego', cat: '공룡', name: '스테고사우루스', icon: '🦕', W: 164, H: 112, line: '#6b4a1e', parts: [
      poly([[40, 52], [50, 22], [62, 46]], '#ffb38a', { reg: 'pl1' }), poly([[60, 44], [74, 8], [88, 42]], '#ffb38a', { reg: 'pl2' }),
      poly([[86, 42], [100, 10], [112, 46]], '#ffb38a', { reg: 'pl3' }), poly([[108, 48], [120, 24], [128, 54]], '#ffb38a', { reg: 'pl4' }),
      poly([[34, 70], [4, 76], [2, 64], [12, 66], [10, 58], [20, 66], [36, 60]], '#ffd98a', { reg: 'tail' }),
      rect(46, 80, 14, 30, '#f0c070', { reg: 'leg1' }), rect(108, 80, 14, 30, '#f0c070', { reg: 'leg2' }),
      ell(84, 68, 52, 26, '#ffd98a', { reg: 'body' }),
      poly([[124, 62], [146, 66], [146, 82], [128, 82]], '#ffd98a', { reg: 'body' }),
      ell(148, 76, 14, 9, '#ffe7b0', { reg: 'head' }),
      rect(62, 82, 14, 28, '#ffe0a0', { reg: 'leg3' }), rect(92, 82, 14, 28, '#ffe0a0', { reg: 'leg4' }),
    ] },
  ];

  // 한 점이 조각 안에 있는가
  const inside = (pt, x, y) => {
    if (pt.t === 'ell') return ((x - pt.cx) / pt.rx) ** 2 + ((y - pt.cy) / pt.ry) ** 2 <= 1;
    let ins = false; const p = pt.p;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  // 그림을 c×r 칸으로 나눠, 칸마다 { 방 이름, 색 } 을 준다(그림 밖이면 null)
  const sample = (pic, c, r) => Array.from({ length: r }, (_, j) => Array.from({ length: c }, (_, i) => {
    const x = ((i + 0.5) / c) * pic.W, y = ((j + 0.5) / r) * pic.H; let cur = null;
    pic.parts.forEach((pt, k) => {
      if (!inside(pt, x, y) || (pt.on && !(cur && cur.reg === pt.on))) return;
      cur = pt.hole ? null : { reg: pt.reg || '#' + k, fill: pt.fill };
    });
    return cur;
  }));

  window.G = window.G || {};
  G.mazePics = { list: PICS, sample, CATS: ['탈것', '계절·행사', '동물', '사물', '공룡'] };
})();
