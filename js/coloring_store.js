// 색칠하기 '내 그림' 저장소 — 이 기기의 IndexedDB 에만 둔다(어디에도 보내지 않음).
//  localStorage 는 허브의 다른 앱 학생 기록과 용량(약 5MB)을 나눠 쓰므로 그림은 넣지 않는다.
//  기록: { id, kind:'svg'|'line', pic, hard, t, pct, fills:[색|null] | blob }
//   id 'w:…' = 칠하는 중(그림마다 하나), 'd:시각' = 완성한 그림
//  mem 이 먼저 바뀌고 디스크는 뒤따른다. 저장이 막힌 브라우저에서도 창이 열려 있는 동안은 동작한다.
(function () {
  'use strict';
  const MAX = 120, mem = new Map();
  let db = null;
  const ready = new Promise((done) => {
    let rq; try { rq = indexedDB.open('aiedu-coloring', 1); } catch (e) { done(); return; }
    rq.onupgradeneeded = () => rq.result.createObjectStore('works', { keyPath: 'id' });
    rq.onerror = rq.onblocked = () => done();
    rq.onsuccess = () => {
      db = rq.result; db.onversionchange = () => { db.close(); db = null; };
      try {
        const all = db.transaction('works').objectStore('works').getAll();
        all.onsuccess = () => { all.result.forEach((r) => { if (!mem.has(r.id)) mem.set(r.id, r); }); done(); };
        all.onerror = () => done();
      } catch (e) { done(); }
    };
    setTimeout(done, 3000);
  });
  const disk = (fn) => ready.then(() => { if (db) try { fn(db.transaction('works', 'readwrite').objectStore('works')); } catch (e) {} });
  const write = (r) => { const c = Object.assign({}, r); delete c.canvas; disk((s) => { const q = s.put(c); q.onerror = (e) => { e.preventDefault(); e.stopPropagation(); }; }); };
  const del = (id) => { mem.delete(id); disk((s) => s.delete(id)); };
  function put(r) {
    mem.set(r.id, r);
    if (r.canvas) r.canvas.toBlob((b) => { if (b && mem.get(r.id) === r) { r.blob = b; r.canvas = null; write(r); } }, 'image/png');
    else write(r);
    if (mem.size > MAX) { // 오래된 '칠하는 중'부터 지운다
      const old = [...mem.values()].filter((x) => x !== r).sort((a, b) => (a.id[0] === 'd') - (b.id[0] === 'd') || a.t - b.t);
      while (mem.size > MAX && old.length) del(old.shift().id);
    }
  }
  window.COLORING_STORE = { ready, put, del, get: (id) => mem.get(id), all: () => [...mem.values()].sort((a, b) => b.t - a.t) };
})();
