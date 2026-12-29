// Çark: Blender'da işlenmiş disk + ampullü çember + ibre. Fiskeyle döner; açı ortak saatten hesaplanır, iki telefonda aynı karede durur.
import { h, clamp, damp } from '../../core/util.js';
import { aci, SEG, TAU, dilimAt } from './motor.js';
const U = n => new URL('../../../assets/games/wheel/' + n, import.meta.url).href;

export function createCark(ctx, root, { savur, surukle, basla, zayif, tik }) {
  const disk = h('img.ck-disk', { src: U('cark.webp'), alt: '', draggable: false }), bul = h('img.ck-disk.bul', { src: U('cark-b.webp'), alt: '', draggable: false }), dn = h('div.ck-dn', disk, bul), ibre = h('img.ck-ibre', { src: U('ok.webp'), alt: '', draggable: false }), gobek = h('img.ck-gobek', { src: U('gobek.webp'), alt: '', draggable: false }), a1 = h('canvas.ck-amp'), a2 = h('canvas.ck-amp'), isik = h('div.ck-dl');
  const el = h('div.ck-cark', h('img.ck-kabuk', { src: U('kabuk.webp'), alt: '', draggable: false }), h('div.ck-golge'), dn, isik, h('div.ck-cam'), h('img.ck-cember', { src: U('cember.webp'), alt: '', draggable: false }), a1, a2, gobek, ibre, h('div.ck-oklar')); root.append(el);
  el.lastChild.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="ckok" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff6d6"/></linearGradient></defs><path d="M34 74 A72 72 0 0 1 158 58" fill="none" stroke="url(#ckok)" stroke-width="9" stroke-linecap="round"/><path d="M147 45l19 21-28 5z" fill="#fff6d6" stroke="#fff6d6" stroke-width="4" stroke-linejoin="round"/></svg>';
  let D = 300, A = 0, donus = null, kay = 0, hiz = 0, esnek = 0, esV = 0, sonDil = 0, acik = false, tut = null, uzak = null, sonTik = 0, ampul = 'bos', ampT = 0, buyut = 1;
  function ampuller() { const S = Math.round(D * 1.36), d = Math.min(2, devicePixelRatio || 1); [a1, a2].forEach((c, n) => { c.width = c.height = S * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter'; const R = D * .5154; for (let i = n; i < 28; i += 2) { const a = (i + .5) / 28 * TAU, x = Math.sin(a) * R, y = -Math.cos(a) * R, r = D * .062, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(255,250,225,1)'); k.addColorStop(.2, 'rgba(255,221,140,.85)'); k.addColorStop(.5, 'rgba(255,160,60,.28)'); k.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }); }
  const merkez = () => { const r = dn.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  // ---- fiske ----
  const pAci = e => { const [x, y] = tut.m; return Math.atan2(e.clientY - y, e.clientX - x); };
  function bas(e) { if (!acik || tut || !ctx.running) return; const m = merkezD(), dx = e.clientX - m[0], dy = e.clientY - m[1], r = Math.hypot(dx, dy); if (r > D * .66) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} tut = { id: e.pointerId, m, a: 0, a0: A, son: 0, iz: [[e.timeStamp, 0]], gob: r < D * .13 }; tut.son = pAci(e); hiz = 0; basla?.(); el.classList.add('tut'); }
  const merkezD = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function oynat(e) { if (!tut || e.pointerId !== tut.id) return; const p = pAci(e); let d = p - tut.son; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; tut.son = p; tut.a += clamp(d, -.6, .6); tut.iz.push([e.timeStamp, tut.a]); if (tut.iz.length > 24) tut.iz.shift(); A = tut.a0 + tut.a; surukle?.(A); }
  let zayifN = 0; function birak(e) {
    if (!tut || e.pointerId !== tut.id) return; const t = tut, n = e.timeStamp; tut = null; el.classList.remove('tut'); if (!acik) return;
    // son 110 ms'nin hızı; ağır telefonda bu aralığa tek örnek düşerse son üç örnek sayılır (parmak durup beklemediyse)
    let iz = t.iz.filter(x => n - x[0] < 110); if (iz.length < 3) iz = t.iz.filter(x => n - x[0] < 320).slice(-3);
    let v = 0; if (iz.length > 1) { const i0 = iz[0], s = iz[iz.length - 1]; v = (s[1] - i0[1]) / Math.max(.016, (s[0] - i0[0]) / 1000); }
    if (t.gob && Math.abs(t.a) < .12) v = 9; // kalbe dokunuş
    if (Math.abs(v) < 1.8) { // ikinci nazlı denemede çark kendiliğinden hızlanır: kimse çevirmeyi beceremediği için takılmasın
      if (Math.abs(t.a) > .3 && ++zayifN >= 2) v = Math.sign(t.a) * 5; else { surukle?.(A); zayif?.(); return; } }
    zayifN = 0; savur(clamp(v, -20, 20), A); }
  ctx.listen(el, 'pointerdown', bas); ctx.listen(el, 'pointermove', oynat); ctx.listen(el, 'pointerup', birak); ctx.listen(el, 'pointercancel', e => { if (tut?.id === e.pointerId) { tut = null; el.classList.remove('tut'); } });
  const onc = []; const yazs = (i, x, f) => { if (onc[i] !== x) { onc[i] = x; f(x); } }; // değişmeyen stil yazılmaz: durağan karede iş yok
  const api = {
    el, dn, get aci() { return A; }, get donuyor() { return !!donus; }, get capi() { return D; },
    boyut(x, y, d) { D = d; Object.assign(el.style, { left: x - d / 2 + 'px', top: y - d / 2 + 'px', width: d + 'px', height: d + 'px' }); ampuller(); },
    ac(v) { acik = v; el.classList.toggle('sira', v); if (!v && tut) { tut = null; el.classList.remove('tut'); } }, ipucu(v) { el.classList.toggle('ipucu', v); },
    koy(a) { A = a; donus = null; sonDil = Math.floor(A / SEG); uzak = null; }, uzak(a) { uzak = a; },
    /** Dönüşü kes, en kısa yoldan a açısına yanaş */
    dur(a) { donus = null; tut = null; A = a + (((A - a + Math.PI) % TAU) + TAU) % TAU - Math.PI; sonDil = Math.floor(A / SEG); uzak = a; },
    don(d, t) { donus = d; uzak = null; tut = null; kay = A - aci(d, t - d.at); kay -= Math.round(kay / TAU) * TAU; if (Math.abs(kay) > 1.2) kay = 0; isik.classList.remove('on'); },
    ampul(m) { if (m !== ampul) { ampul = m; ampT = 0; } }, dilimGoster(renk) { isik.style.setProperty('--dr', renk || '#ffe9a8'); isik.classList.remove('on'); void isik.offsetWidth; isik.classList.add('on'); }, dilimKapat() { isik.classList.remove('on'); },
    kare(dt, t) {
      const e0 = A; let v = 0;
      if (donus) { const s = t - donus.at, x = aci(donus, s); kay = damp(kay, 0, 7, dt); A = x + kay; const k = clamp(s / donus.D), x2 = aci(donus, s + .016); v = (x2 - x) / .016; buyut = damp(buyut, k > .62 && k < 1 ? 1.05 : 1, 3, dt); if (s >= donus.D) { A = donus.a1; donus = null; } }
      else if (!tut) { if (uzak != null) { const n = damp(A, uzak, 14, dt); v = (n - A) / Math.max(dt, .001); A = n; } buyut = damp(buyut, 1, 4, dt); } else v = (A - (tut.oncekiA ?? A)) / Math.max(dt, .001), tut.oncekiA = A;
      hiz = v; const dil = Math.floor(A / SEG + 1e-6); if (dil !== sonDil) { const n = performance.now(), yon = Math.sign(A - e0) || 1; sonDil = dil; esV += -yon * clamp(9 + Math.abs(v) * 1.2, 9, 22); if (n - sonTik > 42) { sonTik = n; tik?.(Math.abs(v)); } }
      const yay = donus && Math.abs(v) > 7 ? -Math.sign(v) * .34 : 0; esV += ((yay - esnek) * 520 - esV * 22) * dt; esnek += esV * dt; esnek = clamp(esnek, -.62, .62);
      yazs(0, A.toFixed(4), x => dn.style.transform = `rotate(${x}rad)`); yazs(1, clamp((Math.abs(v) - 4.5) / 8).toFixed(2), x => { bul.style.opacity = x; bul.style.visibility = x > 0 ? '' : 'hidden'; }); yazs(2, esnek.toFixed(3), x => ibre.style.transform = `translate(-50%,-32%) rotate(${x}rad)`); yazs(3, buyut.toFixed(3), x => el.style.scale = x);
      ampT += dt; const hz = ampul === 'don' ? clamp(Math.abs(v) * .9, 2.5, 11) : ampul === 'kazan' ? 9 : ampul === 'kara' ? 0 : 1.6; const f = ampul === 'kara' ? .12 : (Math.sin(ampT * hz * Math.PI) > 0 ? 1 : 0); yazs(4, f, x => { a1.style.opacity = x === .12 ? .12 : x ? 1 : .22; a2.style.opacity = x === .12 ? .12 : x ? .22 : 1; });
    },
    ibreYeri() { const r = ibre.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom]; }, merkez, dilim: () => dilimAt(A),
  };
  return api;
}
