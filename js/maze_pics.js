// 미로찾기 — 그림 모양 미로 65가지 (탈것·계절과 행사·동물·사물·공룡 각 13가지)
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
  // 바퀴: 바깥 동그라미 + 가운데 빈 자리
  const wheel = (cx, cy, r) => [ell(cx, cy, r, r, '#9aa2b4', { reg: 'wh' + cx }), hole(ell(cx, cy, r * 0.34, r * 0.34, ''))];
  // 꽃잎 하나: 가운데(cx,cy)에서 a 방향으로 r0~r1, 폭 w
  const petal = (cx, cy, a, r0, r1, w, fill) => { const ux = Math.cos(a), uy = Math.sin(a), m = (r0 + r1) / 2; return poly([[cx + ux * r0, cy + uy * r0], [cx + ux * m - uy * w, cy + uy * m + ux * w], [cx + ux * r1, cy + uy * r1], [cx + ux * m + uy * w, cy + uy * m - ux * w]], fill); };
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
    // ═════ 2026-12-04 더한 그림(분류마다 10가지) ═════
    // ───── 탈것 ─────
    { id: 'bus', cat: '탈것', name: '버스', icon: '🚌', W: 170, H: 100, line: '#5a4a1e', parts: [
      rect(4, 10, 162, 70, '#ffe08a', { reg: 'body' }),
      ...[0, 1, 2, 3].map((k) => rect(12 + k * 30, 18, 24, 22, '#cdeeff', { on: 'body' })),
      rect(136, 18, 22, 52, '#cdeeff', { on: 'body', reg: 'door' }),
      rect(4, 50, 130, 8, '#ff9e7a', { on: 'body', reg: 'stripe' }),
      ...wheel(38, 84, 14), ...wheel(128, 84, 14),
    ] },
    { id: 'firetruck', cat: '탈것', name: '소방차', icon: '🚒', W: 176, H: 100, line: '#6b2a2a', parts: [
      rect(4, 34, 120, 46, '#ff9a9a', { reg: 'body' }),
      ...[14, 50, 86].map((x) => rect(x, 44, 28, 26, '#ffd0d0', { on: 'body' })),
      poly([[120, 22], [150, 22], [172, 48], [172, 80], [120, 80]], '#ff7a7a', { reg: 'cab' }),
      poly([[128, 28], [148, 28], [163, 48], [128, 48]], '#cdeeff', { on: 'cab' }),
      rect(8, 18, 108, 10, '#d9d9e6', { reg: 'ladder' }), rect(60, 26, 12, 10, '#d9d9e6', { reg: 'ladder' }),
      rect(132, 13, 14, 10, '#8cc4ff'),
      ...wheel(34, 84, 14), ...wheel(146, 84, 14),
    ] },
    { id: 'truck', cat: '탈것', name: '트럭', icon: '🚚', W: 170, H: 100, line: '#2c4f6b', parts: [
      rect(4, 12, 112, 62, '#a8dcff', { reg: 'cargo' }),
      rect(16, 22, 88, 8, '#d6efff', { on: 'cargo', reg: 'stripe' }),
      poly([[118, 30], [146, 30], [166, 52], [166, 76], [118, 76]], '#ffb38a', { reg: 'cab' }),
      poly([[124, 36], [143, 36], [157, 52], [124, 52]], '#cdeeff', { on: 'cab' }),
      rect(4, 70, 162, 10, '#b4bac8', { reg: 'base' }),
      ...wheel(32, 84, 13), ...wheel(68, 84, 13), ...wheel(144, 84, 13),
    ] },
    { id: 'car', cat: '탈것', name: '자동차', icon: '🚗', W: 160, H: 90, line: '#6b2a4a', parts: [
      poly([[4, 50], [30, 44], [48, 16], [108, 16], [132, 44], [156, 50], [156, 72], [4, 72]], '#ffb3d0', { reg: 'body' }),
      poly([[53, 22], [78, 22], [78, 44], [38, 44]], '#cdeeff', { on: 'body' }),
      poly([[84, 22], [104, 22], [122, 44], [84, 44]], '#cdeeff', { on: 'body' }),
      ell(150, 58, 5, 5, '#ffe46b', { on: 'body' }),
      ...wheel(38, 74, 14), ...wheel(122, 74, 14),
    ] },
    { id: 'sailboat', cat: '탈것', name: '돛단배', icon: '⛵', W: 130, H: 130, line: '#2c4f6b', parts: [
      rect(0, 114, 130, 14, '#a8dcff', { reg: 'water' }),
      poly([[4, 92], [126, 92], [106, 120], [24, 120]], '#d9a87a', { reg: 'hull' }),
      rect(58, 8, 13, 86, '#b08a6a', { reg: 'mast' }),
      poly([[69, 6], [69, 18], [90, 12]], '#ff8a8a', { reg: 'flag' }),
      poly([[70, 12], [70, 96], [124, 96]], '#ffffff', { reg: 'sail1' }),
      poly([[59, 20], [59, 96], [10, 96]], '#fff4dc', { reg: 'sail2' }),
    ] },
    { id: 'heli', cat: '탈것', name: '헬리콥터', icon: '🚁', W: 170, H: 110, line: '#2f5a43', parts: [
      rect(20, 4, 130, 9, '#b4bac8', { reg: 'rotor' }), rect(80, 10, 11, 16, '#b4bac8', { reg: 'rotor' }),
      rect(4, 46, 48, 12, '#8fd0b0', { reg: 'tail' }),
      poly([[2, 28], [16, 28], [20, 58], [4, 58]], '#ffe08a', { reg: 'fin' }),
      ell(86, 56, 46, 30, '#8fd0b0', { reg: 'body' }),
      ell(110, 50, 18, 16, '#cdeeff', { on: 'body' }),
      rect(60, 80, 13, 16, '#b4bac8', { reg: 'skid' }), rect(100, 80, 13, 16, '#b4bac8', { reg: 'skid' }), rect(44, 92, 84, 10, '#b4bac8', { reg: 'skid' }),
    ] },
    { id: 'rocket', cat: '탈것', name: '로켓', icon: '🚀', W: 100, H: 150, line: '#4a3a6b', parts: [
      poly([[34, 110], [66, 110], [62, 128], [50, 148], [38, 128]], '#ffe46b', { reg: 'flame' }),
      poly([[30, 78], [4, 120], [30, 110]], '#ffb38a', { reg: 'f1' }), poly([[70, 78], [96, 120], [70, 110]], '#ffb38a', { reg: 'f2' }),
      poly([[50, 4], [68, 30], [70, 112], [30, 112], [32, 30]], '#ffffff', { reg: 'body' }),
      poly([[50, 4], [68, 30], [32, 30]], '#ff8a8a', { on: 'body', reg: 'nose' }),
      ell(50, 58, 12, 12, '#a8d4ff', { on: 'body' }),
      rect(32, 88, 36, 8, '#ff8a8a', { on: 'body', reg: 'band' }),
    ] },
    { id: 'submarine', cat: '탈것', name: '잠수함', icon: '🛥️', W: 170, H: 100, line: '#6b4a1e', parts: [
      poly([[0, 42], [18, 62], [0, 82]], '#ffb38a', { reg: 'prop' }),
      rect(96, 4, 8, 20, '#b4bac8', { reg: 'peri' }), rect(96, 4, 20, 7, '#b4bac8', { reg: 'peri' }),
      rect(68, 18, 44, 24, '#ffe08a', { reg: 'tower' }),
      ell(86, 62, 76, 30, '#ffe08a', { reg: 'body' }),
      ...[50, 86, 122].map((x) => ell(x, 62, 9, 9, '#a8d4ff', { on: 'body' })),
    ] },
    { id: 'balloon', cat: '탈것', name: '열기구', icon: '🎈', W: 110, H: 140, line: '#6b2a2a', parts: [
      rect(28, 88, 12, 30, '#c9a27a', { reg: 'rope' }), rect(70, 88, 12, 30, '#c9a27a', { reg: 'rope' }),
      rect(28, 114, 54, 24, '#e6b48a', { reg: 'basket' }),
      poly([[28, 84], [82, 84], [68, 104], [42, 104]], '#ff9a9a', { reg: 'balloon' }),
      ell(55, 48, 50, 46, '#ff9a9a', { reg: 'balloon' }),
      poly([[55, 2], [74, 48], [55, 104], [36, 48]], '#ffe08a', { on: 'balloon', reg: 's1' }),
    ] },
    { id: 'tractor', cat: '탈것', name: '트랙터', icon: '🚜', W: 160, H: 120, line: '#2f5a33', parts: [
      rect(54, 26, 8, 28, '#b4bac8', { reg: 'pipe' }),
      rect(84, 8, 48, 50, '#8fd49a', { reg: 'cab' }), rect(92, 16, 32, 28, '#cdeeff', { on: 'cab' }),
      poly([[12, 56], [132, 52], [132, 82], [12, 82]], '#8fd49a', { reg: 'body' }),
      rect(12, 62, 20, 12, '#ffe46b', { on: 'body', reg: 'light' }),
      ...wheel(112, 88, 30), ...wheel(42, 98, 20),
    ] },
    // ───── 계절·행사 ─────
    { id: 'gift', cat: '계절·행사', name: '선물상자', icon: '🎁', W: 110, H: 120, line: '#6b2a4a', parts: [
      ell(36, 22, 18, 12, '#ffe46b', { reg: 'bow1' }), ell(74, 22, 18, 12, '#ffe46b', { reg: 'bow2' }),
      rect(8, 48, 94, 70, '#ffb3d0', { reg: 'box' }),
      rect(2, 32, 106, 18, '#ff9ec2', { reg: 'lid' }),
      rect(48, 32, 14, 86, '#ffe46b', { reg: 'ribbon' }),
      ell(55, 28, 8, 7, '#ffc84a', { reg: 'knot' }),
    ] },
    { id: 'pumpkin', cat: '계절·행사', name: '할로윈 호박', icon: '🎃', W: 130, H: 116, line: '#6b3a0e', parts: [
      rect(58, 2, 14, 22, '#9ad79f', { reg: 'stem' }),
      ell(38, 66, 34, 46, '#ffb85a', { reg: 'lobe1' }), ell(92, 66, 34, 46, '#ffb85a', { reg: 'lobe3' }),
      ell(65, 66, 34, 48, '#ffc87a', { reg: 'lobe2' }),
      poly([[34, 50], [52, 50], [43, 34]], '#fff0b0', { reg: 'eye1' }), poly([[78, 50], [96, 50], [87, 34]], '#fff0b0', { reg: 'eye2' }),
      poly([[30, 76], [100, 76], [92, 94], [80, 86], [65, 96], [50, 86], [38, 94]], '#fff0b0', { reg: 'mouth' }),
    ] },
    { id: 'santahat', cat: '계절·행사', name: '산타 모자', icon: '🎅', W: 124, H: 120, line: '#6b2a2a', parts: [
      poly([[12, 96], [36, 36], [68, 10], [100, 18], [96, 30], [80, 30], [104, 96]], '#ff8a8a', { reg: 'hat' }),
      rect(4, 88, 116, 26, '#ffffff', { reg: 'brim' }),
      ell(104, 22, 15, 15, '#ffffff', { reg: 'pom' }),
    ] },
    { id: 'stocking', cat: '계절·행사', name: '크리스마스 양말', icon: '🧦', W: 104, H: 132, line: '#6b2a2a', parts: [
      poly([[22, 20], [72, 20], [72, 84], [96, 98], [100, 118], [84, 128], [40, 128], [20, 112], [22, 96]], '#ff8a8a', { reg: 'sock' }),
      rect(22, 52, 50, 11, '#9ad79f', { on: 'sock', reg: 'stripe' }),
      ell(86, 114, 16, 14, '#ffffff', { on: 'sock', reg: 'toe' }),
      rect(14, 4, 66, 22, '#ffffff', { reg: 'cuff' }),
    ] },
    { id: 'bell', cat: '계절·행사', name: '종', icon: '🔔', W: 110, H: 120, line: '#6b4a0e', parts: [
      ell(36, 18, 15, 8, '#9ad79f', { reg: 'leaf1' }), ell(74, 18, 15, 8, '#9ad79f', { reg: 'leaf2' }),
      ell(55, 106, 12, 11, '#ffc84a', { reg: 'clap' }),
      poly([[55, 12], [78, 22], [86, 50], [90, 82], [106, 98], [4, 98], [20, 82], [24, 50], [32, 22]], '#ffe46b', { reg: 'bell' }),
      rect(18, 72, 74, 10, '#ffc84a', { on: 'bell', reg: 'band' }),
      ell(55, 12, 10, 9, '#ff8a8a', { reg: 'top' }),
    ] },
    { id: 'egg', cat: '계절·행사', name: '부활절 달걀', icon: '🥚', W: 100, H: 130, line: '#3d3a6b', parts: [
      ell(50, 68, 44, 60, '#d0ecff', { reg: 'egg' }),
      rect(6, 28, 88, 11, '#c4e8a8', { on: 'egg', reg: 'z3' }),
      poly([[4, 56], [96, 56], [96, 76], [84, 66], [72, 78], [61, 66], [50, 78], [39, 66], [28, 78], [16, 66], [4, 76]], '#ffc4d4', { on: 'egg', reg: 'z1' }),
      rect(6, 94, 88, 12, '#ffe8a0', { on: 'egg', reg: 'z2' }),
    ] },
    { id: 'balloons', cat: '계절·행사', name: '풍선', icon: '🎈', W: 110, H: 140, line: '#3d3a6b', parts: [
      poly([[28, 64], [36, 64], [58, 104], [50, 104]], '#b4a8d0', { reg: 'str' }), poly([[74, 64], [82, 64], [60, 104], [52, 104]], '#b4a8d0', { reg: 'str' }),
      rect(51, 86, 8, 46, '#b4a8d0', { reg: 'str' }), rect(44, 126, 22, 10, '#b4a8d0', { reg: 'str' }),
      ell(32, 38, 27, 33, '#ff9a9a', { reg: 'b1' }), ell(78, 38, 27, 33, '#a8d4ff', { reg: 'b2' }),
      ell(55, 64, 24, 28, '#ffe46b', { reg: 'b3' }),
    ] },
    { id: 'pouch', cat: '계절·행사', name: '복주머니', icon: '👛', W: 110, H: 124, line: '#6b2a4a', parts: [
      rect(18, 40, 8, 28, '#ffe46b', { reg: 'tie' }),
      ell(55, 78, 48, 44, '#ffb3d0', { reg: 'pouch' }),
      ell(55, 82, 17, 17, '#ffe46b', { on: 'pouch', reg: 'mark' }),
      poly([[30, 28], [80, 28], [70, 46], [40, 46]], '#ffb3d0', { reg: 'neck' }),
      poly([[22, 8], [44, 22], [55, 6], [66, 22], [88, 8], [82, 32], [28, 32]], '#ff9ec2', { reg: 'frill' }),
      rect(22, 38, 66, 8, '#ffe46b', { reg: 'tie' }),
    ] },
    { id: 'kite', cat: '계절·행사', name: '방패연', icon: '🪁', W: 110, H: 132, line: '#3d3a6b', parts: [
      rect(48, 108, 14, 22, '#ffe46b', { reg: 'tail' }),
      rect(8, 6, 94, 104, '#fff6e0', { reg: 'kite' }),
      poly([[8, 6], [20, 6], [102, 98], [102, 110], [90, 110], [8, 18]], '#a8d4ff', { on: 'kite', reg: 'd1' }),
      poly([[90, 6], [102, 6], [102, 18], [20, 110], [8, 110], [8, 98]], '#a8d4ff', { on: 'kite', reg: 'd2' }),
      rect(8, 6, 94, 14, '#ff9a9a', { reg: 'band' }),
      hole(ell(55, 60, 13, 13, '')),
    ] },
    { id: 'sunflower', cat: '계절·행사', name: '해바라기', icon: '🌻', W: 110, H: 140, line: '#6b4a0e', parts: [
      rect(50, 70, 10, 68, '#9ad79f', { reg: 'stem' }),
      poly([[52, 94], [100, 82], [92, 116], [56, 112]], '#9ad79f', { reg: 'leaf1' }), poly([[58, 106], [10, 96], [18, 130], [56, 128]], '#9ad79f', { reg: 'leaf2' }),
      ...Array.from({ length: 10 }, (_, k) => petal(55, 48, (Math.PI * 2 * k) / 10, 14, 46, 10, '#ffe46b')),
      ell(55, 48, 22, 22, '#d9a87a', { reg: 'center' }),
    ] },
    // ───── 동물 ─────
    { id: 'rabbit', cat: '동물', name: '토끼', icon: '🐰', W: 100, H: 140, line: '#6b4a5a', parts: [
      ell(36, 30, 12, 30, '#fff0f4', { reg: 'e1' }), ell(64, 30, 12, 30, '#fff0f4', { reg: 'e2' }),
      ell(36, 32, 5.5, 22, '#ffc4d4', { on: 'e1' }), ell(64, 32, 5.5, 22, '#ffc4d4', { on: 'e2' }),
      ell(50, 116, 34, 24, '#ffe4ec', { reg: 'body' }),
      ell(50, 72, 31, 27, '#fff0f4', { reg: 'head' }),
      ell(39, 68, 5, 5, '#c8a8b8', { on: 'head' }), ell(61, 68, 5, 5, '#c8a8b8', { on: 'head' }),
      ell(50, 82, 6, 4.5, '#ff9ab4', { on: 'head' }),
    ] },
    { id: 'bear', cat: '동물', name: '곰', icon: '🐻', W: 116, H: 108, line: '#5a3d2e', parts: [
      ell(22, 22, 17, 17, '#d9a87a', { reg: 'e1' }), ell(94, 22, 17, 17, '#d9a87a', { reg: 'e2' }),
      ell(22, 22, 8, 8, '#f0d0a8', { on: 'e1' }), ell(94, 22, 8, 8, '#f0d0a8', { on: 'e2' }),
      ell(58, 60, 48, 44, '#e6b48a', { reg: 'head' }),
      ell(38, 52, 6, 6, '#a07a5a', { on: 'head' }), ell(78, 52, 6, 6, '#a07a5a', { on: 'head' }),
      ell(58, 78, 21, 16, '#f6dcbc', { on: 'head', reg: 'muzzle' }),
      ell(58, 72, 8, 6, '#a07a5a', { on: 'muzzle' }),
    ] },
    { id: 'elephant', cat: '동물', name: '코끼리', icon: '🐘', W: 152, H: 120, line: '#3d4a6b', parts: [
      poly([[20, 54], [6, 74], [11, 77], [24, 62]], '#c8d4e8', { reg: 'tail' }),
      ell(70, 62, 52, 38, '#c8d4e8', { reg: 'body' }),
      rect(34, 88, 16, 30, '#b4c0d8', { reg: 'l1' }), rect(58, 90, 16, 28, '#b4c0d8', { reg: 'l2' }), rect(86, 90, 16, 28, '#b4c0d8', { reg: 'l3' }),
      ell(118, 48, 26, 26, '#d8e2f2', { reg: 'head' }),
      poly([[130, 56], [146, 62], [150, 104], [138, 112], [130, 102], [138, 96], [134, 68]], '#d8e2f2', { reg: 'trunk' }),
      ell(106, 54, 16, 22, '#b4c0d8', { reg: 'ear' }),
      ell(126, 40, 4, 4, '#8a96ae', { on: 'head' }),
    ] },
    { id: 'owl', cat: '동물', name: '부엉이', icon: '🦉', W: 110, H: 134, line: '#5a3d2e', parts: [
      poly([[14, 28], [20, 2], [42, 22]], '#d9b48a', { reg: 'ear1' }), poly([[96, 28], [90, 2], [68, 22]], '#d9b48a', { reg: 'ear2' }),
      ell(42, 128, 10, 6, '#ffc84a', { reg: 'f1' }), ell(68, 128, 10, 6, '#ffc84a', { reg: 'f2' }),
      ell(55, 74, 44, 52, '#d9b48a', { reg: 'body' }),
      ell(55, 92, 28, 30, '#f6e4cc', { on: 'body', reg: 'belly' }),
      ell(37, 48, 15, 15, '#fffaf0', { reg: 'eye1' }), ell(73, 48, 15, 15, '#fffaf0', { reg: 'eye2' }),
      ell(37, 48, 6, 6, '#a07a5a', { on: 'eye1' }), ell(73, 48, 6, 6, '#a07a5a', { on: 'eye2' }),
      poly([[49, 58], [61, 58], [55, 72]], '#ffc84a', { reg: 'beak' }),
    ] },
    { id: 'penguin', cat: '동물', name: '펭귄', icon: '🐧', W: 104, H: 140, line: '#2f3a5a', parts: [
      poly([[18, 60], [2, 106], [20, 100]], '#a4aec6', { reg: 'fl1' }), poly([[86, 60], [102, 106], [84, 100]], '#a4aec6', { reg: 'fl2' }),
      ell(40, 134, 13, 6, '#ffc84a', { reg: 'f1' }), ell(64, 134, 13, 6, '#ffc84a', { reg: 'f2' }),
      ell(52, 76, 38, 58, '#a4aec6', { reg: 'body' }),
      ell(52, 88, 26, 44, '#ffffff', { on: 'body', reg: 'belly' }),
      ell(52, 42, 21, 15, '#ffffff', { on: 'body', reg: 'face' }),
      poly([[45, 50], [59, 50], [52, 62]], '#ffc84a', { reg: 'beak' }),
    ] },
    { id: 'octopus', cat: '동물', name: '문어', icon: '🐙', W: 134, H: 132, line: '#6b2a4a', parts: [
      ...[[22, -1], [40, -0.6], [58, -0.2], [76, 0.2], [94, 0.6], [112, 1]].map(([x, d], k) => poly([[x - 8, 66], [x + 8, 66], [x + 8 + d * 8, 96], [x + d * 16 + 7, 122], [x + d * 16 - 7, 130], [x - 8 + d * 8, 98]], k % 2 ? '#ffb3d0' : '#ffc4dc', { reg: 't' + k })),
      ell(67, 44, 44, 40, '#ffb3d0', { reg: 'head' }),
      ell(52, 46, 8, 8, '#ffffff', { on: 'head' }), ell(82, 46, 8, 8, '#ffffff', { on: 'head' }),
    ] },
    { id: 'butterfly', cat: '동물', name: '나비', icon: '🦋', W: 140, H: 112, line: '#4a3a6b', parts: [
      poly([[66, 24], [70, 24], [58, 4], [52, 4]], '#a090c8', { reg: 'ant1' }), poly([[70, 24], [74, 24], [88, 4], [82, 4]], '#a090c8', { reg: 'ant2' }),
      ell(40, 36, 36, 30, '#ffc4d4', { reg: 'w1' }), ell(100, 36, 36, 30, '#ffc4d4', { reg: 'w2' }),
      ell(44, 80, 27, 25, '#d4c4ff', { reg: 'w3' }), ell(96, 80, 27, 25, '#d4c4ff', { reg: 'w4' }),
      ell(36, 34, 13, 12, '#ffe8a0', { on: 'w1' }), ell(104, 34, 13, 12, '#ffe8a0', { on: 'w2' }),
      ell(70, 58, 8, 40, '#b4a8d0', { reg: 'body' }),
    ] },
    { id: 'snail', cat: '동물', name: '달팽이', icon: '🐌', W: 150, H: 110, line: '#6b4a0e', parts: [
      rect(124, 22, 7, 30, '#ffe8a0', { reg: 'stalk' }), rect(138, 22, 7, 30, '#ffe8a0', { reg: 'stalk' }),
      poly([[112, 88], [122, 46], [146, 46], [148, 88]], '#ffe8a0', { reg: 'head' }),
      poly([[2, 104], [10, 86], [148, 86], [148, 104]], '#ffe8a0', { reg: 'foot' }),
      ell(66, 52, 48, 44, '#ffc4a0', { reg: 'shell' }),
      ell(66, 52, 33, 30, '#ffdcc0', { on: 'shell', reg: 's2' }),
      ell(66, 52, 19, 17, '#ffc4a0', { on: 's2', reg: 's3' }),
      ell(66, 52, 7, 7, '#ffdcc0', { on: 's3', reg: 's4' }),
    ] },
    { id: 'whale', cat: '동물', name: '고래', icon: '🐳', W: 172, H: 112, line: '#2c4f6b', parts: [
      poly([[48, 24], [56, 24], [62, 4], [42, 4]], '#d6efff', { reg: 'spout' }),
      poly([[130, 60], [166, 26], [170, 54], [148, 74]], '#a8d4ff', { reg: 'tail' }),
      ell(76, 62, 70, 40, '#a8d4ff', { reg: 'body' }),
      ell(70, 84, 54, 17, '#dceeff', { on: 'body', reg: 'belly' }),
      ell(36, 56, 6, 6, '#ffffff', { on: 'body' }),
      poly([[70, 88], [96, 104], [64, 108]], '#88c0f0', { reg: 'fin' }),
    ] },
    { id: 'chick', cat: '동물', name: '병아리', icon: '🐥', W: 114, H: 112, line: '#6b4a0e', parts: [
      rect(44, 100, 9, 10, '#ffc84a', { reg: 'f1' }), rect(68, 100, 9, 10, '#ffc84a', { reg: 'f2' }),
      poly([[98, 52], [112, 42], [108, 66]], '#ffe880', { reg: 'body' }),
      ell(60, 66, 46, 38, '#ffe880', { reg: 'body' }),
      ell(72, 66, 22, 15, '#ffd84a', { on: 'body', reg: 'wing' }),
      ell(40, 36, 26, 24, '#ffe880', { reg: 'head' }),
      ell(34, 30, 4.5, 4.5, '#c8a050', { on: 'head' }),
      poly([[6, 38], [18, 30], [18, 46]], '#ffc84a', { reg: 'beak' }),
    ] },
    // ───── 사물 ─────
    { id: 'mug', cat: '사물', name: '머그컵', icon: '☕', W: 132, H: 110, line: '#2c4f6b', parts: [
      ell(100, 58, 28, 30, '#a8d8ff', { reg: 'handle' }), hole(ell(102, 58, 13, 15, '')),
      rect(10, 12, 86, 94, '#c8e6ff', { reg: 'cup' }),
      rect(10, 12, 86, 10, '#d9a87a', { on: 'cup', reg: 'coffee' }),
      rect(10, 46, 86, 12, '#ffffff', { on: 'cup', reg: 'band' }),
    ] },
    { id: 'pencil', cat: '사물', name: '연필', icon: '✏️', W: 70, H: 150, line: '#6b4a0e', parts: [
      rect(12, 4, 46, 16, '#ffc4d4', { reg: 'eraser' }), rect(12, 18, 46, 9, '#d6d6e2', { reg: 'band' }),
      rect(12, 26, 46, 92, '#ffe46b', { reg: 'body' }),
      rect(28, 26, 14, 92, '#fff0a0', { on: 'body', reg: 'st' }),
      poly([[12, 117], [58, 117], [35, 146]], '#f6dcbc', { reg: 'wood' }),
      poly([[28, 134], [42, 134], [35, 148]], '#b4bac8', { reg: 'lead' }),
    ] },
    { id: 'book', cat: '사물', name: '책', icon: '📖', W: 160, H: 112, line: '#6b2a2a', parts: [
      poly([[2, 20], [80, 28], [158, 20], [158, 104], [80, 110], [2, 104]], '#ffb0a0', { reg: 'cover' }),
      poly([[8, 16], [77, 24], [77, 100], [8, 94]], '#fffaf0', { reg: 'lp' }),
      poly([[83, 24], [152, 16], [152, 94], [83, 100]], '#fffaf0', { reg: 'rp' }),
      ...[38, 60].map((y) => rect(18, y, 50, 7, '#dce8ff', { on: 'lp' })), ...[38, 60].map((y) => rect(92, y, 50, 7, '#dce8ff', { on: 'rp' })),
    ] },
    { id: 'schoolbag', cat: '사물', name: '책가방', icon: '🎒', W: 116, H: 132, line: '#2c4f6b', parts: [
      ell(58, 22, 24, 18, '#88c0f0', { reg: 'handle' }), hole(ell(58, 24, 12, 9, '')),
      rect(12, 32, 92, 96, '#a8d4ff', { reg: 'bag' }),
      rect(12, 32, 92, 40, '#88c0f0', { reg: 'flap' }),
      rect(50, 60, 16, 16, '#ffe46b', { reg: 'buckle' }),
      rect(26, 88, 64, 32, '#c8e6ff', { on: 'bag', reg: 'pocket' }),
    ] },
    { id: 'crown', cat: '사물', name: '왕관', icon: '👑', W: 132, H: 100, line: '#6b4a0e', parts: [
      poly([[8, 30], [34, 60], [46, 14], [66, 52], [86, 14], [98, 60], [124, 30], [114, 88], [18, 88]], '#ffe46b', { reg: 'crown' }),
      rect(18, 72, 96, 16, '#ffc84a', { reg: 'band' }),
      ell(66, 80, 7, 6, '#ff9a9a', { on: 'band' }),
      ...[[8, 26], [46, 10], [86, 10], [124, 26]].map(([x, y]) => ell(x, y, 8, 8, '#a8d4ff')),
    ] },
    { id: 'bulb', cat: '사물', name: '전구', icon: '💡', W: 100, H: 142, line: '#6b4a0e', parts: [
      ell(50, 48, 42, 44, '#fff3a8', { reg: 'glass' }),
      poly([[28, 78], [72, 78], [66, 100], [34, 100]], '#fff3a8', { reg: 'glass' }),
      poly([[42, 86], [42, 52], [50, 62], [58, 52], [58, 86]], '#ffd84a', { on: 'glass', reg: 'fil' }),
      rect(32, 98, 36, 30, '#d6d6e2', { reg: 'base' }),
      rect(32, 106, 36, 6, '#b4bac8', { on: 'base', reg: 'st1' }), rect(32, 118, 36, 6, '#b4bac8', { on: 'base', reg: 'st2' }),
      poly([[38, 127], [62, 127], [50, 140]], '#b4bac8', { reg: 'tip' }),
    ] },
    { id: 'guitar', cat: '사물', name: '기타', icon: '🎸', W: 100, H: 152, line: '#6b3a0e', parts: [
      rect(38, 2, 24, 18, '#d9a87a', { reg: 'headst' }),
      rect(43, 16, 14, 56, '#e6c49a', { reg: 'neck' }),
      ell(50, 76, 28, 26, '#f0c08a', { reg: 'body' }), ell(50, 116, 40, 34, '#f0c08a', { reg: 'body' }),
      ell(50, 96, 12, 12, '#d9a87a', { on: 'body', reg: 'hole' }),
      rect(34, 124, 32, 7, '#d9a87a', { on: 'body', reg: 'bridge' }),
    ] },
    { id: 'teapot', cat: '사물', name: '찻주전자', icon: '🫖', W: 152, H: 120, line: '#2c4f6b', parts: [
      ell(22, 72, 22, 26, '#a8d4ff', { reg: 'handle' }), hole(ell(20, 72, 10, 14, '')),
      poly([[108, 70], [124, 62], [146, 32], [152, 40], [134, 82], [110, 92]], '#c8e6ff', { reg: 'spout' }),
      ell(72, 74, 46, 40, '#c8e6ff', { reg: 'pot' }),
      ell(72, 76, 13, 13, '#ffc4d4', { on: 'pot' }),
      ell(72, 34, 28, 10, '#a8d4ff', { reg: 'lid' }), ell(72, 20, 9, 8, '#a8d4ff', { reg: 'knob' }),
    ] },
    { id: 'castle', cat: '사물', name: '성', icon: '🏰', W: 150, H: 130, line: '#3d3a6b', parts: [
      rect(10, 50, 130, 78, '#e2dcf0', { reg: 'wall' }),
      rect(4, 26, 30, 102, '#d0c8e8', { reg: 't1' }), rect(116, 26, 30, 102, '#d0c8e8', { reg: 't2' }), rect(56, 14, 38, 46, '#d0c8e8', { reg: 't3' }),
      ...[4, 15, 26].map((x) => rect(x, 16, 8, 12, '#d0c8e8', { reg: 't1' })), ...[116, 127, 138].map((x) => rect(x, 16, 8, 12, '#d0c8e8', { reg: 't2' })),
      ...[56, 71, 86].map((x) => rect(x, 4, 8, 12, '#d0c8e8', { reg: 't3' })),
      rect(12, 50, 14, 18, '#a8d4ff', { on: 't1' }), rect(124, 50, 14, 18, '#a8d4ff', { on: 't2' }), rect(68, 26, 14, 18, '#a8d4ff', { on: 't3' }),
      poly([[60, 128], [60, 96], [75, 84], [90, 96], [90, 128]], '#e6c49a', { reg: 'gate' }),
    ] },
    { id: 'icecream', cat: '사물', name: '아이스크림', icon: '🍦', W: 100, H: 150, line: '#6b3a2a', parts: [
      poly([[16, 62], [84, 62], [50, 146]], '#f6d08a', { reg: 'cone' }),
      poly([[30, 62], [42, 62], [64, 116], [58, 126]], '#e6b870', { on: 'cone', reg: 'cs' }),
      ell(50, 58, 37, 22, '#ffc4d4', { reg: 's1' }),
      ell(50, 32, 29, 22, '#d0ecff', { reg: 's2' }),
      ell(54, 9, 8, 8, '#ff9a9a', { reg: 'cherry' }),
    ] },
    // ───── 공룡 ─────
    { id: 'tricera', cat: '공룡', name: '트리케라톱스', icon: '🦕', W: 172, H: 110, line: '#6b4a1e', parts: [
      poly([[30, 56], [2, 72], [30, 72]], '#ffdc96', { reg: 'body' }),
      rect(36, 80, 16, 28, '#f6c880', { reg: 'l1' }), rect(96, 80, 16, 28, '#f6c880', { reg: 'l2' }),
      ell(78, 62, 54, 32, '#ffdc96', { reg: 'body' }),
      ell(130, 44, 22, 30, '#ffc0a0', { reg: 'frill' }),
      poly([[124, 46], [160, 52], [170, 66], [152, 80], [128, 74]], '#ffe8bc', { reg: 'head' }),
      poly([[144, 50], [166, 26], [154, 56]], '#fff6e0', { reg: 'h1' }), poly([[132, 46], [148, 22], [142, 50]], '#fff6e0', { reg: 'h2' }),
      rect(54, 84, 14, 24, '#ffe4ac', { reg: 'l3' }), rect(112, 84, 14, 24, '#ffe4ac', { reg: 'l4' }),
    ] },
    { id: 'ankylo', cat: '공룡', name: '안킬로사우루스', icon: '🦕', W: 172, H: 100, line: '#5a4a1e', parts: [
      rect(46, 74, 14, 24, '#dcc896', { reg: 'l1' }), rect(100, 74, 14, 24, '#dcc896', { reg: 'l2' }),
      rect(6, 50, 34, 12, '#e8d8a8', { reg: 'tail' }), ell(10, 56, 11, 13, '#d4bc8a', { reg: 'club' }),
      ell(86, 56, 60, 30, '#e8d8a8', { reg: 'body' }),
      ...[[60, 42], [82, 38], [104, 40], [72, 58], [94, 58], [116, 56]].map(([x, y]) => ell(x, y, 8, 8, '#f6ecd0', { on: 'body' })),
      ell(152, 62, 18, 13, '#f2e4bc', { reg: 'head' }),
      rect(64, 76, 14, 22, '#ecdcb0', { reg: 'l3' }), rect(118, 76, 14, 22, '#ecdcb0', { reg: 'l4' }),
    ] },
    { id: 'pterano', cat: '공룡', name: '프테라노돈', icon: '🦅', W: 172, H: 104, line: '#4a3a6b', parts: [
      poly([[80, 34], [2, 58], [8, 80], [46, 78], [80, 84]], '#d4c4ff', { reg: 'w1' }),
      poly([[92, 34], [170, 58], [164, 80], [126, 78], [92, 84]], '#d4c4ff', { reg: 'w2' }),
      poly([[80, 74], [92, 74], [88, 100], [84, 100]], '#c0b0f0', { reg: 'legs' }),
      ell(86, 58, 14, 22, '#c0b0f0', { reg: 'body' }),
      poly([[76, 28], [92, 28], [124, 18], [98, 40], [80, 42], [56, 10]], '#e4dcff', { reg: 'head' }),
    ] },
    { id: 'parasauro', cat: '공룡', name: '파라사우롤로푸스', icon: '🦕', W: 160, H: 130, line: '#2f5a33', parts: [
      poly([[112, 32], [150, 8], [158, 16], [120, 42]], '#ffc0a0', { reg: 'crest' }),
      poly([[30, 62], [2, 84], [6, 90], [34, 82]], '#b4e0ac', { reg: 'body' }),
      rect(50, 90, 17, 38, '#9cd494', { reg: 'l1' }),
      ell(70, 72, 46, 30, '#b4e0ac', { reg: 'body' }),
      poly([[98, 58], [110, 38], [124, 44], [116, 74]], '#b4e0ac', { reg: 'body' }),
      ell(122, 38, 16, 11, '#cceec4', { reg: 'head' }),
      rect(94, 92, 13, 36, '#9cd494', { reg: 'l2' }), rect(106, 72, 8, 22, '#9cd494', { reg: 'arm' }),
    ] },
    { id: 'spino', cat: '공룡', name: '스피노사우루스', icon: '🦖', W: 170, H: 122, line: '#2c4f6b', parts: [
      poly([[38, 54], [54, 16], [80, 4], [104, 10], [120, 40], [120, 58]], '#ffb898', { reg: 'sail' }),
      poly([[70, 54], [76, 8], [86, 8], [82, 54]], '#ffd4bc', { on: 'sail', reg: 'st1' }),
      rect(60, 84, 16, 36, '#98c4ec', { reg: 'l1' }),
      poly([[2, 68], [40, 52], [120, 50], [140, 44], [168, 48], [168, 60], [140, 62], [124, 76], [110, 88], [60, 90], [30, 78]], '#b8daf6', { reg: 'body' }),
      poly([[126, 45], [168, 48], [168, 60], [136, 62]], '#d0e8fa', { reg: 'head' }),
      rect(94, 84, 16, 36, '#98c4ec', { reg: 'l2' }),
    ] },
    { id: 'diplo', cat: '공룡', name: '디플로도쿠스', icon: '🦕', W: 190, H: 100, line: '#4a3a6b', parts: [
      rect(66, 72, 13, 28, '#b8a8e8', { reg: 'l1' }), rect(102, 72, 13, 28, '#b8a8e8', { reg: 'l3' }),
      poly([[60, 50], [2, 74], [5, 81], [62, 68]], '#d0c4f6', { reg: 'tail' }),
      ell(90, 58, 40, 24, '#d0c4f6', { reg: 'body' }),
      poly([[108, 46], [150, 20], [176, 12], [180, 22], [156, 32], [124, 64]], '#d0c4f6', { reg: 'neck' }),
      ell(178, 18, 11, 8, '#e4dcff', { reg: 'head' }),
      rect(84, 74, 13, 26, '#c4b6f0', { reg: 'l2' }), rect(120, 74, 13, 26, '#c4b6f0', { reg: 'l4' }),
    ] },
    { id: 'dinoegg', cat: '공룡', name: '공룡알', icon: '🥚', W: 110, H: 132, line: '#5a4a1e', parts: [
      ell(55, 70, 44, 56, '#f6eedc', { reg: 'egg' }),
      ell(38, 96, 9, 9, '#c4e8a8', { on: 'egg' }), ell(74, 104, 8, 8, '#c4e8a8', { on: 'egg' }), ell(68, 38, 10, 9, '#c4e8a8', { on: 'egg' }),
      poly([[10, 60], [100, 60], [100, 70], [88, 80], [77, 68], [66, 80], [55, 68], [44, 80], [33, 68], [22, 80], [10, 70]], '#fffaf0', { on: 'egg', reg: 'crack' }),
      poly([[2, 108], [108, 108], [98, 130], [12, 130]], '#d9a87a', { reg: 'nest' }),
    ] },
    { id: 'raptor', cat: '공룡', name: '벨로키랍토르', icon: '🦖', W: 160, H: 120, line: '#6b4a1e', parts: [
      poly([[2, 58], [40, 44], [80, 40], [104, 34], [114, 20], [150, 18], [160, 28], [152, 42], [126, 46], [116, 64], [98, 80], [60, 82], [34, 68]], '#ffdc96', { reg: 'body' }),
      rect(50, 44, 8, 34, '#ffcc70', { on: 'body', reg: 'st1' }), rect(70, 42, 8, 38, '#ffcc70', { on: 'body', reg: 'st2' }),
      poly([[104, 34], [114, 20], [150, 18], [160, 28], [152, 42], [126, 46]], '#ffe8bc', { reg: 'head' }),
      poly([[106, 56], [128, 62], [121, 72], [102, 66]], '#f6c880', { reg: 'arm' }),
      poly([[60, 70], [90, 72], [88, 98], [100, 116], [70, 118], [76, 96]], '#f6c880', { reg: 'leg' }),
    ] },
    { id: 'plesio', cat: '공룡', name: '플레시오사우루스', icon: '🦕', W: 170, H: 112, line: '#1e5a50', parts: [
      poly([[50, 82], [28, 108], [44, 110], [68, 86]], '#88d8c8', { reg: 'f1' }), poly([[94, 82], [108, 108], [124, 106], [106, 82]], '#88d8c8', { reg: 'f2' }),
      poly([[34, 64], [2, 74], [34, 78]], '#a8ecdc', { reg: 'body' }),
      ell(76, 70, 46, 24, '#a8ecdc', { reg: 'body' }),
      poly([[98, 60], [128, 18], [146, 8], [154, 22], [138, 42], [118, 78]], '#a8ecdc', { reg: 'neck' }),
      ell(152, 16, 15, 10, '#c4f6ea', { reg: 'head' }),
    ] },
    { id: 'pachy', cat: '공룡', name: '파키케팔로사우루스', icon: '🦖', W: 144, H: 130, line: '#4a3a6b', parts: [
      poly([[2, 66], [36, 54], [72, 48], [90, 40], [94, 26], [108, 14], [128, 14], [142, 30], [136, 50], [114, 58], [104, 76], [86, 92], [54, 92], [28, 78]], '#d0c4f6', { reg: 'body' }),
      ell(118, 22, 22, 17, '#ece4ff', { reg: 'dome' }),
      poly([[100, 64], [118, 70], [113, 78], [96, 72]], '#b8a8e8', { reg: 'arm' }),
      poly([[52, 82], [84, 84], [82, 108], [92, 126], [60, 126], [66, 104]], '#b8a8e8', { reg: 'leg' }),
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
