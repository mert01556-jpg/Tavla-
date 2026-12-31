// Dokunuş: sol yarıda beliren çubuk yürütür, geri kalan boş alan kamerayı çevirir, iki parmak yakınlaştırır, kısa dokunuş “oraya yürü”. Klavye: WASD/oklar, Shift yavaş, E ana düğme.
import { h } from '../../core/util.js';
const R = 58;
export function createKumanda(ctx, kok, { kamera, dokun, ana }) {
  const alan = h('div.ada-dok'), cub = h('div.ada-cub', h('i')), bas = cub.firstChild, P = new Map(), K = { x: 0, y: 0, etkin: true, sonDokunus: 0, surus: false }, tus = new Set(); let cb = null, ka = null, pinch = 0; alan.append(cub); kok.prepend(alan);
  const kayit = []; for (let i = 0; i < 6; i++) kayit.push({ x: 0, y: 0, t: 0 });
  const yaz = () => { bas.style.transform = `translate3d(${K.x * R}px,${K.y * R}px,0)`; };
  const birak = () => { cb = null; K.x = K.y = 0; cub.classList.remove('on'); yaz(); };
  const ac = e => { const r = alan.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  ctx.listen(alan, 'pointerdown', e => {
    if (!K.etkin) return; const [x, y, w] = ac(e); K.sonDokunus = performance.now(); try { alan.setPointerCapture(e.pointerId); } catch {} const p = { id: e.pointerId, x0: x, y0: y, x, y, t: e.timeStamp, tasindi: 0, n: 0 }; P.set(e.pointerId, p);
    if (x < w * .42 && !cb) { cb = p; p.tur = 'cub'; p.ox = x; p.oy = y; } else { p.tur = 'kam'; if (!ka) ka = p; else { pinch = Math.hypot(ka.x - x, ka.y - y); p.tur = 'iki'; } } });
  ctx.listen(alan, 'pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; const [x, y] = ac(e), dx = x - p.x, dy = y - p.y; p.tasindi = Math.max(p.tasindi, Math.hypot(x - p.x0, y - p.y0)); p.x = x; p.y = y; K.sonDokunus = performance.now();
    if (p === cb) { if (p.tasindi < 6) return; if (!p.acik) { p.acik = true; cub.style.transform = `translate3d(${p.ox}px,${p.oy}px,0)`; cub.classList.add('on'); } let a = x - p.ox, b = y - p.oy, l = Math.hypot(a, b); if (l > R * 1.25) { p.ox += a * (1 - R * 1.25 / l); p.oy += b * (1 - R * 1.25 / l); a = x - p.ox; b = y - p.oy; l = Math.hypot(a, b); cub.style.transform = `translate3d(${p.ox}px,${p.oy}px,0)`; } const k = Math.min(1, l / R), o = k < .12 ? 0 : (k - .12) / .88; K.x = l ? a / l * o : 0; K.y = l ? b / l * o : 0; yaz(); }
    else if (p.tur === 'iki' || P.size > 1 && [...P.values()].some(q => q.tur === 'iki')) { const o = [...P.values()].filter(q => q.tur !== 'cub'); if (o.length > 1) { const d = Math.hypot(o[0].x - o[1].x, o[0].y - o[1].y); if (pinch > 20 && d > 20) kamera.yakin(pinch / d); pinch = d; } }
    else if (p === ka && p.tasindi > 5) { const s = .0062 * Math.min(1.3, 400 / Math.max(300, alan.clientHeight)); kamera.cevir(dx * s, dy * s * .8); const q = kayit[p.n++ % 6]; q.x = dx * s; q.y = dy * s * .8; q.t = e.timeStamp; } });
  const son = e => {
    const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); const kisa = e.type === 'pointerup' && p.tasindi < 9 && e.timeStamp - p.t < 320; if (p === cb) birak(); if (p === ka) { if (p.n > 2 && e.type === 'pointerup') { let sx = 0, sy = 0, t0 = 1e18, n = 0; for (const q of kayit) if (e.timeStamp - q.t < 70) { sx += q.x; sy += q.y; t0 = Math.min(t0, q.t); n++; } const dt = Math.max(16, e.timeStamp - t0); if (n > 1) kamera.savur(sx / dt * 16.67, sy / dt * 16.67); } ka = null; for (const q of P.values()) if (q.tur !== 'cub') { ka = q; q.tur = 'kam'; q.n = 0; } } if (kisa) dokun(e.clientX, e.clientY); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) ctx.listen(alan, t, son);
  ctx.listen(window, 'keydown', e => { if (e.target.closest?.('input,textarea')) return; tus.add(e.code); if (e.code === 'KeyE' && !e.repeat) ana(); }); ctx.listen(window, 'keyup', e => tus.delete(e.code)); ctx.listen(window, 'blur', () => { tus.clear(); });
  ctx.listen(alan, 'wheel', e => kamera.yakin(Math.exp(e.deltaY * .001)), { passive: true });
  const cik = { x: 0, z: 0 };
  return Object.assign(K, {
    alan, /** Kameraya göre dünya yönünde istek (boyu 0..1) */ yon() { let x = K.x, y = K.y; if (tus.size) { const v = c => tus.has(c) ? 1 : 0; const a = v('KeyD') + v('ArrowRight') - v('KeyA') - v('ArrowLeft'), b = v('KeyS') + v('ArrowDown') - v('KeyW') - v('ArrowUp'); if (a || b) { const l = Math.hypot(a, b), k = v('ShiftLeft') ? .5 : 1; x = a / l * k; y = b / l * k; } } if (K.oto) { x = K.oto[0]; y = K.oto[1]; } const s = Math.sin(kamera.yaw), c = Math.cos(kamera.yaw); cik.x = x * c + y * s; cik.z = -x * s + y * c; return cik; },
    get cubukta() { return !!cb?.acik; }, kapat(v) { K.etkin = !v; if (v) { birak(); P.clear(); ka = null; } alan.style.pointerEvents = v ? 'none' : ''; },
  });
}
