// 색칠하기 확대 — 🔍 버튼(1→2→3배), 두 손가락 벌리기, 마우스 휠. 확대한 뒤에는 한 손가락으로 끌어서 옮긴다.
//  o.paint(): 지금 한 손가락 끌기가 '붓칠'인가(그러면 옮기지 않는다)  o.pinch(): 두 손가락이 되었을 때  o.change(배율)
window.coloringZoom = function (view, inner, o) {
  'use strict';
  let s = 1, x = 0, y = 0, moved = false, base = null; const pts = new Map(); let last = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function apply() {
    const W = view.clientWidth, H = view.clientHeight;
    x = clamp(x, W * (1 - s), 0); y = clamp(y, H * (1 - s), 0);
    inner.style.transform = s === 1 ? '' : `translate(${x}px,${y}px) scale(${s})`;
  }
  function to(ns, px, py) { ns = clamp(ns, 1, 4); x = px - (px - x) * ns / s; y = py - (py - y) * ns / s; s = ns; apply(); o.change && o.change(s); }
  const at = (e) => { const r = view.getBoundingClientRect(); return [e.clientX - r.left - view.clientLeft, e.clientY - r.top - view.clientTop]; };
  const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  view.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) { pts.clear(); moved = false; }
    pts.set(e.pointerId, at(e));
    if (pts.size === 1) { last = at(e); base = { p: at(e) }; }
    if (pts.size === 2) { moved = true; o.pinch && o.pinch(); const t = two(); base = { d: t.d, s, m: t.m }; }
  }, true);
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e), q = pts.get(e.pointerId); pts.set(e.pointerId, p);
    if (pts.size === 2 && base && base.d) { const t = two(); x += t.m[0] - base.m[0]; y += t.m[1] - base.m[1]; base.m = t.m; to(base.s * t.d / base.d, t.m[0], t.m[1]); return; }
    if (pts.size !== 1 || s === 1 || (o.paint && o.paint())) return;
    if (!moved && base && base.p && Math.hypot(p[0] - base.p[0], p[1] - base.p[1]) > 8) { moved = true; try { view.setPointerCapture(e.pointerId); } catch (er) {} }
    if (moved) { x += p[0] - q[0]; y += p[1] - q[1]; apply(); }
  }, true);
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) base = null; };
  view.addEventListener('pointerup', up, true); view.addEventListener('pointercancel', up, true);
  view.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  view.addEventListener('wheel', (e) => { e.preventDefault(); const p = at(e); to(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), p[0], p[1]); }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(apply).observe(view);
  return {
    moved: () => moved, scale: () => s,
    reset: () => { s = 1; x = y = 0; apply(); o.change && o.change(1); },
    next: () => { const p = last || [view.clientWidth / 2, view.clientHeight / 2]; if (s >= 2.9) { s = 1; x = y = 0; apply(); o.change && o.change(1); } else to(s < 1.9 ? 2 : 3, p[0], p[1]); },
  };
};
