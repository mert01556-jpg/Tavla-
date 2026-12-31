// Davul Zurna ve Cam Koridor denge benzetimi:  node js/games/sonkat/dev/denge-hareket.mjs [davul|cam] [sayı]
import * as D from '../davul-kural.js'; import { kosucu, davulcu } from '../davul-zeka.js'; import * as C from '../cam-kural.js'; import * as Z from '../cam-zeka.js';
const ne = process.argv[2] || 'hepsi', N = +process.argv[3] || 2000, f = (x, n = 1) => x.toFixed(n).padStart(5), GEC = .15;
/** Bir tur: kaçak zk, davulcu zd; gecikme her iki yönde GEC sn */
export function tur(bas, zk, zd, sure = D.TUR_SN, hz = 60) {
  const a = D.AYAR[bas], r = { x: 0, v: 0 }, K = kosucu(zk, bas), Z = davulcu(zd, bas), q = []; let yak = 0, bak = null, don = null, dt = 1 / hz, kay = 0, don_ = 0, sonY = false; Z.basla(0); K.gor('arka', -.3);
  for (let t = 0; t < sure; t += dt) {
    const h = Z.dusun(t, r.v / a.v, sonY); if (h) { q.push({ t: t + GEC, h }); if (h === 'don') don_++; if (h === 'arka') sonY = false; } while (q.length && q[0].t <= t) { const e = q.shift(); K.gor(e.h, t); if (e.h === 'don') bak = t + a.don + a.hos; if (e.h === 'arka') bak = null; }
    if (kay > 0) { kay -= dt; r.x = Math.max(0, r.x - a.geri * dt / .9); r.v = 0; } else D.yuru(r, a, K.bas(t), dt); if (bak != null && t > bak && r.v > D.ESIK && kay <= 0) { yak++; kay = .9; r.v = 0; sonY = true; }
    if (r.x >= D.ADIM) return { x: D.ADIM, sn: t, yak, don: don_ };
  } return { x: r.x, sn: null, yak, don: don_ };
}
if (ne !== 'cam') for (const b of [1, 2, 3, 4]) for (const [k, d] of [['orta', 'orta'], ['kolay', 'orta'], ['zor', 'orta'], ['orta', 'kolay'], ['orta', 'zor']]) { let x = 0, v = 0, y = 0, sn = 0, dn = 0; for (let i = 0; i < N; i++) { const s = tur(b, k, d); x += s.x; y += s.yak; dn += s.don; if (s.sn != null) { v++; sn += s.sn; } } console.log(`davul basamak ${b} kaçak ${k.padEnd(5)} davulcu ${d.padEnd(5)} yol`, f(x / N), 'varan %', f(100 * v / N), 'varış sn', f(sn / Math.max(1, v)), 'yakalanma', f(y / N, 2), 'dönüş', f(dn / N)); }
if (ne !== 'cam') for (const b of [1, 2, 3, 4]) { // aynı fizik 60 ve 120 karede
  const o = { x: 0, v: 0 }, p = { x: 0, v: 0 }; for (let i = 0; i < 240; i++) { D.yuru(p, D.AYAR[b], i % 90 < 50, 1 / 120); if (i % 2) D.yuru(o, D.AYAR[b], (i - 1) % 90 < 50, 1 / 60); } console.log('60/120 kare farkı', b, Math.abs(o.x - p.x).toFixed(4)); }
/** Cam Koridor maçı. z: iki tarafın zekâsı; kalip: A'nın tuzakları insan gibi hep değişir mi */
export function cam(bas, z, kalip) {
  const s = C.yeni(), R = Math.random, T = { A: Z.duzen(bas, z.A), B: Z.duzen(bas, z.B) }, gor = { A: [], B: [] }; if (kalip) for (let i = 1; i < C.SIRA; i++) if (C.camSay(bas, i) === 2 && C.camSay(bas, i - 1) === 2 && R() < .72) T.A[i] = [1 - T.A[i - 1][0]]; let lider = null, donus = 0;
  while (s.k === undefined) { const i = s.i, x = {}, is = {}; for (const q of ['A', 'B']) { T[q][i] ||= C.tuzakDuzelt(null, bas, i, R); is[q] = Z.goster(T[q][i], bas, i, z[q]); } for (const q of ['A', 'B']) { const o = C.digeri(q), f = s.fener[q] > 0 && R() < .22; if (f) s.fener[q]--; const k = f ? { s: [0, 1, 2].find(c => !T[o][i].includes(c)), guven: 0 } : Z.sec(s.sonuc, i, bas, q, is[o], gor[q], z[q]); x[q] = { t: T[q][i], s: k.s, e: Z.eminMi(s, q, k.guven, f, z[q]), f }; } for (const q of ['A', 'B']) { const o = C.digeri(q); if (is[o] != null) gor[q].push({ dogru: !T[o][i].includes(is[o]) }); } C.ac(s, bas, x); const l = s.can.A > s.can.B ? 'A' : s.can.B > s.can.A ? 'B' : null; if (l) { if (lider && lider !== l) donus = 1; lider = l; } }
  return { s, donus };
}
if (ne !== 'davul') for (const b of [1, 2, 3, 4]) for (const [a, c, kp] of [['orta', 'orta', 0], ['zor', 'orta', 0], ['orta', 'kolay', 0], ['orta', 'zor', 1], ['orta', 'orta', 1]]) { let w = 0, br = 0, ani = 0, d = 0, n = 0, er = 0, dn = 0; const M = N * 4; for (let i = 0; i < M; i++) { const { s, donus } = cam(b, { A: a, B: c }, kp); w += s.k === 'A'; br += s.k === null; ani += s.i > C.SIRA; er += s.i < C.SIRA; d += s.dus.A + s.dus.B; n += s.i; dn += donus; } console.log(`cam basamak ${b} A ${a.padEnd(5)} B ${c.padEnd(5)}${kp ? ' (A kalıplı)' : '            '} A %`, f(100 * w / M), 'berabere %', f(100 * br / M), 'ani cam %', f(100 * ani / M), 'erken biten %', f(100 * er / M), 'düşüş', f(d / M / 2), 'sıra', f(n / M), 'öne geçiş %', f(100 * dn / M)); }

/** Omuz omuza: iki koşucu çarşafla bağlı, davulcu ve iki rakip konuk */
export function omuz(bas, z, cz = [.5, .5, .5], hz = 60) {
  const a = D.AYAR[bas], R = [0, 1].map(() => ({ x: 0, v: 0, k: kosucu(z, bas), kay: 0, yak: 0, sn: null, yn: -1 })), Z = davulcu(cz[0] > .6 ? 'zor' : 'orta', bas), donler = [], q = [], V = [1, 2].map(i => D.konukHiz(cz[i], bas)), dt = 1 / hz, kv = [null, null]; let hal = 'cal', ht = 0, dn = 0; Z.basla(0); for (const r of R) r.k.gor('arka', -.3);
  for (let t = 0; t < D.OMUZ_SN; t += dt) {
    const h = Z.dusun(t, Math.max(R[0].v, R[1].v) / a.v, R.some(r => r.yn === dn)); if (h) { q.push({ t: t + GEC, h }); if (h === 'don') { dn++; const fark = Math.min(R[0].x, R[1].x) - Math.min(...[0, 1].map(i => D.konukYer(t, donler, i, 0, V[i], a))); donler.push({ t: t + .1, te: null, g: [1, 2].map(i => D.konukZar(Math.random, cz[i], bas, fark)) }); } if (h === 'arka') donler[donler.length - 1].te = t; }
    while (q.length && q[0].t <= t) { const e = q.shift(); for (const r of R) r.k.gor(e.h, t); if (e.h !== 'yalan') { hal = e.h === 'don' ? 'bak' : 'cal'; ht = t; } }
    R.forEach((r, i) => { if (r.sn != null) return; const o = R[1 - i]; if (r.kay > 0) { r.kay -= dt; r.x = Math.max(0, r.x - 5 * dt / .85); r.v = 0; return; } D.yuru(r, a, r.k.bas(t), dt, r.x < o.x - .6 ? 1.12 : 1); if (r.x > o.x + D.HALAT) r.x = Math.max(o.x + D.HALAT, r.x - a.v * dt * 1.5); if (hal === 'bak' && t > ht + a.don + a.hos && r.v > D.ESIK && r.yn !== dn) { r.yn = dn; r.yak++; r.kay = .85; r.v = 0; } if (r.x >= D.ADIM) r.sn = t; });
    for (const i of [0, 1]) if (kv[i] == null && D.konukYer(t, donler, i, 0, V[i], a) >= D.ADIM) kv[i] = t; const b = R.every(r => r.sn != null), k = kv.every(x => x != null); if (b || k) return { g: b, sn: t, yak: R[0].yak + R[1].yak };
  } return { g: Math.min(R[0].x, R[1].x) >= Math.min(...[0, 1].map(i => D.konukYer(D.OMUZ_SN, donler, i, 0, V[i], a))), sn: D.OMUZ_SN, yak: R[0].yak + R[1].yak };
}
if (ne !== 'cam') for (const b of [1, 2, 3, 4]) for (const z of ['kolay', 'orta', 'zor']) { let g = 0, sn = 0, y = 0; for (let i = 0; i < N; i++) { const c = [0, 1, 2].map(() => .28 + Math.random() * .44), s = omuz(b, z, c); g += s.g; sn += s.sn; y += s.yak; } console.log(`omuz basamak ${b} ikili ${z.padEnd(5)} kazanır %`, f(100 * g / N), 'süre', f(sn / N), 'yakalanma', f(y / N, 2)); }
