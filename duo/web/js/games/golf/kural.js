// Mini golf kuralları: saf durum makinesi. Durum her zaman olay günlüğünün katlanmasıdır (mac.js).
//   {k:'v', p, c, s, g, j, w, b, z, f, su, o}   sırayla kipte vuruş: yön (1e-7), güç (‰), şaka, rüzgâr, iddia; z: hareketlilerin saati, f: son yerler, su: süre, o: özet
//   {k:'b', v:[…|0, …|0], z, f, su, o}          aynı anda kipte iki vuruş birden (kurucu yazar)
//   {k:'y'}                                      sonraki delik (kurucu)
import { DELIKLER, parkur } from './parkur.js';
import { R, zeminY } from './fizik.js';
export const SINIR = 7, SURE = 20, SAKA = ['a', 'm', 'r'];
const q4 = x => Math.round(x * 1e4) / 1e4;
/** mod: 'sira' | 'birden' | 'tek' (takım: tek top) */
export function bosDurum({ mod, delikler, bas }) {
  return { i: 0, mod, delikler, no: 0, ilk: bas, sira: bas, evre: 'oyun', at: 0, puan: [0, 0], devir: 0, vur: [0, 0], bit: [0, 0], top: [null, null], altin: 0, alt: [null, null], jok: [dolu(), dolu()], id: [1, 1], kart: [], hs: 0, ist: [ist(), ist()], son: null };
}
const dolu = () => ({ a: 1, m: 1, r: 1 }), ist = () => ({ vur: 0, tek: 0, su: 0, it: 0, itsu: 0, uzun: 0, iddia: 0 });
export const delik = D => DELIKLER[D.delikler[Math.min(D.no, D.delikler.length - 1)]];
export const park = D => parkur(D.delikler[Math.min(D.no, D.delikler.length - 1)]);
/** p'nin bu vuruşta topunun duracağı yer: sahada değilse başlangıç noktası (dolu ise yana kayar). birden: yan yana */
export function basYeri(D, p) {
  const P = park(D), t = P.tee, y = zeminY(P, t.x, t.z) ?? t.y; if (D.mod === 'birden') return { x: t.x + (p ? .2 : -.2), y: y + R, z: t.z, d: 0 }; const o = D.mod === 'tek' ? null : D.top[1 - p]; let x = t.x; if (o && Math.hypot(o.x - x, o.z - t.z) < R * 2.3) x += o.x > x ? -.17 : .17; return { x, y: y + R, z: t.z, d: 0 };
}
export const topYeri = (D, p) => D.top[p] || basYeri(D, p);
/** Vuruş öncesi sahne: [top|null, top|null] */
export const sahne = (D, p) => D.mod === 'tek' ? [topYeri(D, 0), null] : D.mod === 'birden' ? [0, 1].map(q => D.bit[q] ? null : topYeri(D, q)) : [0, 1].map(q => q === p ? topYeri(D, q) : D.bit[q] ? null : D.top[q]);
/** Sudan dönen top öbürünün üstüne konmasın */
function bosYer(D, q, y) { const o = D.top[1 - q], P = park(D); if (!q && q !== 0 || !o || !y || Math.hypot(o.x - y.x, o.z - y.z) >= R * 2.05) return y; for (let r = R * 2.3; r < .6; r += R) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = y.x + Math.cos(a) * r, z = y.z + Math.sin(a) * r, h = zeminY(P, x, z), u = {}; if (h == null) continue; zeminY(P, x, z, 0, u); if (u.m >= 0 || Math.abs(h + R - y.y) > .08 || Math.hypot(o.x - x, o.z - z) < R * 2.1) continue; let ok = true; for (const d of P.duvar) if (uzak(d, x, z) < R + .01) { ok = false; break; } if (ok) return { x: q4(x), y: q4(h + R), z: q4(z), d: 0 }; } return y; }
const uzak = (s, x, z) => { const ex = s.bx - s.ax, ez = s.bz - s.az, L = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - s.ax) * ex + (z - s.az) * ez) / L)); return Math.hypot(x - s.ax - ex * t, z - s.az - ez * t) - s.r; };
/** Deliğe kalan yol (altın vuruş ölçüsü) */
export const uzaklik = (P, q) => q.d === 3 ? 0 : q.d === 4 ? 99 : Math.round(Math.max(.01, Math.min(P.kalan(q.x, q.z), Math.hypot(q.x - P.cup.x, q.z - P.cup.z) + (P.kalan(q.x, q.z) > Math.hypot(q.x - P.cup.x, q.z - P.cup.z) * 1.6 + .4 ? 99 : 0))) * 100) / 100;

const kop = D => ({ ...D, puan: D.puan.slice(), vur: D.vur.slice(), bit: D.bit.slice(), top: D.top.slice(), alt: D.alt.slice(), jok: D.jok.map(x => ({ ...x })), id: D.id.slice(), kart: D.kart, ist: D.ist.map(x => ({ ...x })) });
/** Olayı işle → {d: yeni durum, an: [anlatılacaklar]} ya da null */
export function isle(D0, e) {
  const D = kop(D0), an = []; D.i++; D.at = Math.max(D.at, +e.t || 0);
  if (e.k === 'y') { if (D0.evre !== 'arasi') return null; D.evre = 'oyun'; D.vur = [0, 0]; D.bit = [0, 0]; D.top = [null, null]; D.alt = [null, null]; if (D.altinSirada) { D.altin = 1; D.altinSirada = 0; } else { D.no++; if (D.no % 3 === 0) D.jok = [dolu(), dolu()]; } D.sira = D.ilk; an.push({ k: 'yeni' }); return { d: D, an }; }
  if (D0.evre !== 'oyun') return null; const P = park(D), par = delik(D).par; D.at = Math.max(D.at, (e.k === 'b' ? e.t + .45 : e.z) + e.su);
  if (D.mod === 'tek') return tekTop(D, D0, e, an, par);
  const vuran = e.k === 'b' ? [0, 1].filter(q => e.v[q]) : [e.p]; if (!vuran.length || (e.k === 'v' && D0.sira !== e.p)) return null; const onc = [0, 1].map(q => D0.bit[q] ? null : e.k === 'b' || q === e.p ? topYeri(D0, q) : D0.top[q]);
  if (e.k === 'b') D.hs = Math.round((D0.hs + e.su) * 1e3) / 1e3; // aynı anda kipte hareketliler yalnız toplar yoldayken yürür: nişan alırken herkes aynı duran resmi görür
  for (const p of vuran) { const v = e.k === 'b' ? e.v[p] : e; D.vur[p]++; D.ist[p].vur++; if (v.j) D.jok[p][v.j] = 0; if (v.w) D.jok[1 - p].r = 0; if (v.b) D.id[p] = 0; }
  if (D.altin) { // altın vuruş: en yakına bırakan
    for (const p of vuran) { D.alt[p] = uzaklik(P, { x: e.f[p][0], z: e.f[p][2], d: e.f[p][3] }); an.push({ k: 'olcu', kim: p, m: D.alt[p] }); if (e.f[p][3] === 3) { D.ist[p].tek++; an.push({ k: 'ace', kim: p }); } } D.top = [null, null];
    if (D.alt[0] == null || D.alt[1] == null) { D.sira = 1 - vuran[0]; return { d: D, an }; } const f = D.alt[0] - D.alt[1], w = f === 0 ? null : f < 0 ? 0 : 1; if (w == null) { an.push({ k: 'altinesit' }); D.alt = [null, null]; D.vur = [0, 0]; D.sira = 1 - D.ilk; D.ilk = D.sira; return { d: D, an }; }
    const n = Math.max(1, D.devir); D.puan[w] += n; D.devir = 0; D.kart = [...D.kart, { no: D.no, altin: 1, v: D.alt.slice(), w, n }]; an.push({ k: 'delik', kim: w, n, altin: 1 }); return son(D, an);
  }
  for (const q of [0, 1]) { const f = e.f[q]; if (!f || D0.bit[q]) continue; const ben = vuran.includes(q), o = onc[q]; if (!o) continue; const kendi = ben ? q : null;
    if (f[3] === 3) { D.bit[q] = 1; D.top[q] = null; if (ben) { if (D.vur[q] === 1) { D.ist[q].tek++; an.push({ k: 'ace', kim: q }); } else an.push({ k: D.vur[q] < par ? 'altpar' : 'girdi', kim: q, n: D.vur[q] }); const u = e.o?.u?.[q] || 0; if (u > D.ist[q].uzun) D.ist[q].uzun = u; } else an.push({ k: 'itgir', kim: 1 - q }); }
    else if (f[3] === 4) { D.vur[q]++; D.ist[q].su++; D.top[q] = D0.top[q]; if (kendi == null) { D.ist[1 - q].itsu++; an.push({ k: 'itsu', kim: 1 - q }); } else an.push({ k: 'su', kim: q }); }
    else { const y = { x: q4(f[0]), y: q4(f[1]), z: q4(f[2]), d: 0 }, m = Math.hypot(y.x - o.x, y.z - o.z); D.top[q] = y; if (!ben && m > .35) { D.ist[1 - q].it++; an.push({ k: 'itti', kim: 1 - q, m }); } if (ben && e.o?.l) an.push({ k: 'dudak', kim: q }); else if (ben && Math.hypot(y.x - P.cup.x, y.z - P.cup.z) < .34) an.push({ k: 'kilpayi', kim: q }); }
  }
  for (const q of [0, 1]) if (e.f[q]?.[3] === 4 && D.top[q]) D.top[q] = bosYer(D, q, D.top[q]);
  for (const q of [0, 1]) if (!D.bit[q] && D.vur[q] >= SINIR) { D.bit[q] = 2; D.vur[q] = SINIR + 1; D.top[q] = null; an.push({ k: 'sinir', kim: q }); }
  if (e.k === 'v' && e.b) { const ok = e.f[e.p][3] === 3, w = ok ? e.p : 1 - e.p; D.puan[w]++; if (ok) D.ist[e.p].iddia++; an.push({ k: 'iddia', kim: e.p, ok }); }
  // delik karara bağlandı mı
  const [a, b] = D.vur, A = D.bit[0], B = D.bit[1]; let bit = false, w = null; if (A && B) { bit = true; w = a === b ? null : a < b ? 0 : 1; } else if (A && b + 1 > a) { bit = true; w = 0; } else if (B && a + 1 > b) { bit = true; w = 1; }
  if (!bit) { if (D.mod === 'sira') { const o = 1 - e.p; D.sira = D.bit[o] ? e.p : o; const s = D.sira; if (D.bit[1 - s] === 1 && D.vur[s] === D.vur[1 - s] - 1) an.push({ k: 'sonsans', kim: s }); } return { d: D, an }; }
  const n = w == null ? 0 : 1 + D.devir; if (w == null) D.devir++; else { D.puan[w] += n; D.devir = 0; } D.kart = [...D.kart, { no: D.no, v: [A ? a : a + 1, B ? b : b + 1], ac: [!A, !B], w, n }]; an.push({ k: 'delik', kim: w, n, devir: D.devir }); return son(D, an);
}
function son(D, an) {
  const f = Math.abs(D.puan[0] - D.puan[1]), sn = D.no >= D.delikler.length - 1; D.ilk = D.puan[0] === D.puan[1] ? 1 - D.ilk : D.puan[0] < D.puan[1] ? 0 : 1; if (!sn) { D.evre = 'arasi'; return { d: D, an }; }
  if (f === 0 || D.devir >= f) { D.evre = 'arasi'; D.altinSirada = 1; an.push({ k: 'altin' }); } else { D.evre = 'bitti'; an.push({ k: 'bitti', kim: D.puan[0] > D.puan[1] ? 0 : 1 }); } return { d: D, an };
}
/** Takım: tek top, sırayla */
function tekTop(D, D0, e, an, par) {
  if (e.k !== 'v' || D0.sira !== e.p) return null; const f = e.f[0]; D.vur[0]++; D.ist[e.p].vur++; if (e.j) D.jok[e.p][e.j] = 0; if (f[3] === 3) { D.bit[0] = 1; D.top[0] = null; if (D.vur[0] === 1) { D.ist[e.p].tek++; an.push({ k: 'ace', kim: e.p }); } else an.push({ k: D.vur[0] <= par ? 'altpar' : 'girdi', kim: e.p, n: D.vur[0] }); const u = e.o?.u?.[0] || 0; if (u > D.ist[e.p].uzun) D.ist[e.p].uzun = u; }
  else if (f[3] === 4) { D.vur[0]++; D.ist[e.p].su++; D.top[0] = D0.top[0]; an.push({ k: 'su', kim: e.p }); } else { D.top[0] = { x: q4(f[0]), y: q4(f[1]), z: q4(f[2]), d: 0 }; if (e.o?.l) an.push({ k: 'dudak', kim: e.p }); }
  if (!D.bit[0] && D.vur[0] >= SINIR + 1) { D.bit[0] = 2; D.vur[0] = SINIR + 1; an.push({ k: 'sinir', kim: e.p }); } D.sira = 1 - e.p; if (!D.bit[0]) return { d: D, an };
  D.kart = [...D.kart, { no: D.no, v: [D.vur[0], par], w: null, n: 0 }]; an.push({ k: 'delik', kim: null, fark: D.vur[0] - par }); D.ilk = D.sira; if (D.no >= D.delikler.length - 1) { D.evre = 'bitti'; an.push({ k: 'bitti', kim: null }); } else D.evre = 'arasi'; return { d: D, an };
}
export const toplamPar = D => D.delikler.reduce((a, i) => a + DELIKLER[i].par, 0);
export const toplamVurus = (D, p) => D.kart.reduce((a, k) => a + (k.altin ? 0 : k.v[p]), 0);
