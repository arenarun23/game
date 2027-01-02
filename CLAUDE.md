# game — 놀이터 게임 모음

AIEDU 허브(`arenarun23/aiedu`)의 하위 서비스. 구조와 게임 추가 방법은 `README.md`.

지킬 규칙(허브 공통):
- 정적 파일·**상대경로만**(`/js/..` 금지, `js/..` 사용). 빌드 단계 추가 금지.
- 화면은 여러 크기(태블릿 가로 1280×560, 폰 세로 360×640 등)에서 **한 화면에 맞아야** 한다. 크기는 rem+clamp, 격자는 `.grid`(`--c`,`--r`) 사용.
- 터치 버튼 ≥ 44px, `prefers-reduced-motion` 존중, 서버·키·외부 저작물 없음(이모지·SVG·WebAudio).
- 원본 앱(상용 APK)의 이미지·소리·이름·코드를 가져오지 않는다. 규칙·구조만 참고.
- 확인: 로컬 서버로 열어 여러 화면 크기에서 보고, 각 게임을 끝까지 플레이한다. 허브의 `node scripts/fit-check.mjs <URL>` 도 쓸 수 있다.
- Deploy Hook 주소·Secret 값은 파일·커밋·로그에 쓰지 않는다.
- **AIEDU 복귀 아이콘**(`a.aiedu-home`, 웃는 별 44px): 모든 서비스가 같은 모양·같은 자리(페이지 왼쪽 위 8px, `<body>` 첫 요소, 링크 `../`)에 둔다. 지우거나 옮기지 않는다. 레이아웃을 바꿀 때 왼쪽 위 52×52px 를 비워 둔다 — 이 앱의 자리 확보: `#bar{padding-left:calc(.7rem + 46px)}`(상단 바). 원본 코드: 허브 저장소 `templates/aiedu-home.html`.

- **외부 호스트 호출 금지(보안, CSP 가 브라우저에서 차단)**: 허용되는 외부 주소는 필기 인식 `inputtools.google.com` 하나뿐이다. 글꼴은 허브의 자체 호스팅 CSS 를 쓴다 — `<link rel="stylesheet" href="../fonts/jua.css">`(`jua`·`gowun-dodum`·`noto-sans-kr`·`noto-serif-kr`·`noto-serif-tc`). **Google Fonts 링크, CDN 이미지·스크립트를 넣지 않는다.** 이미지·데이터는 이 저장소 안에 둔다. 사용자·인식 결과를 HTML 에 넣을 땐 `esc()`/`textContent`, 속성은 큰따옴표. 자세한 규칙: 허브 저장소 `.claude/skills/aiedu-hub/references/security.md`.

- **이용 기록(익명)**: `<head>` 에 `<script src="../aiedu-log.js"></script>` 를 유지한다. 시작·완료·사용 지점에서 `window.aieduLog && aieduLog("start"|"finish"|"use", "영문소문자태그")` 만 호출하고, **아이가 입력한 낱말·필기·음성·정답·나라 이름 등 내용은 절대 넘기지 않는다**(IP·내용 미기록 원칙). 상세: 허브 저장소 `.claude/skills/aiedu-hub/references/usage-log.md`.

- **미로찾기(`maze.js`)**(2026-11-07 합침): 게임이 `noSub: true` 로 공통 난이도 막대를 끄고 자기 메뉴(`.mz .side`)를 만든다. 난이도는 `G.store 'maze-level'`(0~2), 보너스 별은 `G.win({bonus})`. 음악은 `G.mazeMusic`(`js/maze_music.js`) — 레이싱 `G.music` 과 이름·저장 키를 분리했으니 섞지 않는다(소리 버튼 연동은 `core.js` 의 `G.setSound`). 방향 상수 `N E S W` 와 같은 이름의 지역 변수를 쓰지 않는다(벽이 안 그려지는 사고가 있었다). 방해꾼 지킴이는 옆길을 드나들게 해야 풀 수 있는 맵이 된다. 부딪힘은 방해꾼의 `f.cell` 이 아니라 화면에 보이는 자리(`foeAt`: 미끄러지는 절반 전까지는 `f.prev`)로 따지고, `moveTo` 의 돌아가는 길(2칸 이상)은 방해꾼 앞에서 멈춘다 — 닿지 않았는데 죽는 사고가 있었다(2026-11-16). 테두리·만드는 방식을 더할 땐 모든 크기(7~23칸)에서 한 덩어리로 이어지는지 확인한다(점수로 뚫는 방식은 `WEIGHT` 에 한 줄). 그림 미로(`js/maze_pics.js`, 2026-12-04): 그림은 직접 그린 실루엣만(학습지·책 그림을 따라 그리지 않는다). 칸마다 방 이름(`reg`)이 생기고 `build` 가 방 사이 벽에 큰 점수를 더해 문을 최소로 낸다 — 그림 미로는 `WEIGHT` 방식만 쓴다. 얇은 조각은 칸이 적을 때 사라지니 굵게 그리고, 조각끼리 겹치게 해서 짧은 쪽 10칸 이상에서 90% 넘게 한 덩어리로 남는지 확인한다(바닥색은 밝게 — 어두우면 벽이 안 보인다). 인쇄(`#mzprint`, `html.mzprinting`)는 `html,body{overflow:hidden}` 을 풀어야 2쪽이 다 나온다. 시험: 그림 벽=데이터(66판), 방해꾼 이동 규칙, 단계별 마릿수.

- **레이싱 별 해금·미니게임**(2026-12-23): 새 캐릭터는 `race_data.js` `CHARS` **맨 뒤**에 `at`(필요한 별 수)과 함께 붙인다(앞에 끼우면 저장된 `race:sel` 번호가 밀린다). 별은 쓰지 않고 모으기만 한다. 스킬 가방(`BAG`)은 내 선수 `mk()` 에서 `skill` 만 바꿔 끼운다. 미니게임(`race_mini.js`)은 화면 크기 6가지에서 한 화면에 맞아야 하고 이용 기록에 점수·답을 넘기지 않는다. 캐릭터가 15명을 넘으면 폰 세로(360×640)는 3열(`.dense.d3`)로 두어 칸 높이를 44px 이상으로 지킨다.

- **우주 구조대**(`space.html`): `index.html` 과 같은 위치에 둔다(하위 폴더로 옮기면 이용 기록 주소가 깨진다). 왼쪽 위 별 자리는 `#score{padding-left:var(--home)}` 로 비운다. 자세한 내용은 README.

- **레이싱 대회 모드**(2027-01-02): `G.contest`(= 어려워요 + 더 센 컴퓨터 선수, 별 2배)는 `g.contest: true` 인 게임에만 막대에 나온다. `G.hard` 도 같이 true 이므로 기존 `hard` 분기는 그대로 타고, 대회만 다른 값은 `contest` 로 따로 가른다. 바꿀 값: `race.js` 의 `AI.mul`(1.06)·`rb`(따라잡기)·`p`(아이템 0.92)·`bonus`.

- **모양 경기장**(2027-01-02): 🌈무지개 아치·💘큐피드 하트·🌳커다란 나무는 `race_data.js` `mkSpace3` 줄 **뒤**(트랙 목록 맨 끝)에 붙였다 — 앞에 끼우면 저장된 완주 기록(`race:done`) 번호가 밀린다. 모양은 꼭짓점(`RAINBOW`·`TREE`)과 `heart()`를 둥글게 다듬은 `CUPID`. 급커브가 목표(`rmin`)보다 날카로우면 `buildTrack` 이 자동으로 펴 준다. 완주 기록 옮기기 코드(`race_reward.js`)의 번호 한도는 80.

