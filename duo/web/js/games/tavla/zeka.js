// Tavla zekâsı: kendi kendine milyonlarca el oynayarak eğitilmiş küçük sinir ağı (TD öğrenme, kendi üretimimiz).
// Çıktı: sıradaki oyuncunun kazanma / mars yapma / mars olma olasılığı → beklenen sayı (equity). Hile yok: zarı önceden bilmez.
import { oynayislar, sonuc, enUzak, zarlar } from './motor.js';

const aglar = {};
export async function zekaYukle(V = 0) {
  if (aglar[V]) return aglar[V]; const b = await (await fetch(`assets/games/tavla/zeka-${V ? 'hapis' : 'klasik'}.bin`)).arrayBuffer(); return aglar[V] = agAc(b);
}
/** Dosya: Int32 [V, NI, NH] · Float32 ölçek[4] · Int16 W1, B1, W2(3×NH), B2(3) */
export function agAc(b) {
  const [V, NI, NH] = new Int32Array(b, 0, 3), k = new Float32Array(b, 12, 4), q = new Int16Array(b, 28); let o = 0; const al = (n, s) => { const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = q[o++] * s; return f; };
  return { V, NI, NH, W1: al(NI * NH, k[0]), B1: al(NH, k[1]), W2: al(3 * NH, k[2]), B2: al(3, k[3]), h: new Float32Array(NH) };
}
const sig = x => 1 / (1 + Math.exp(-x));
/** Konumu `side` sıradaymış gibi değerlendir → [kazanma, mars yapma, mars olma] */
export function bak(ag, s, side, out = [0, 0, 0]) {
  const { V, NH, W1, B1, W2, B2, h } = ag; h.set(B1); let k = 0; const f = v => { if (v) { const o = k * NH; for (let j = 0; j < NH; j++) h[j] += v * W1[o + j]; } k++; };
  for (let q = 0; q < 2; q++) { const o = (q ? 1 - side : side) * 25, p = 50 + (q ? 1 - side : side) * 24; for (let r = 0; r < 24; r++) { const c = s[o + r]; f(c >= 1 ? 1 : 0); f(c >= 2 ? 1 : 0); f(c >= 3 ? 1 : 0); f(c > 3 ? (c - 3) * .5 : 0); f(c === 1 ? 1 : 0); if (V) f(s[p + r]); } }
  for (let q = 0; q < 2; q++) { const w = q ? 1 - side : side, o = w * 25; let pp = 0; for (let r = 0; r < 25; r++) pp += s[o + r] * (r + 1); if (V) for (let r = 0; r < 24; r++) pp += s[50 + w * 24 + r] * (r + 1); f(s[o + 24] * .5); f(s[98 + w] / 15); f(pp / (V ? 360 : 167)); f(s[o + 24] ? 1 : 0); }
  f(enUzak(s, side) + enUzak(s, 1 - side) < 23 ? 1 : 0); f(s[98 + side] ? 0 : 1); f(s[99 - side] ? 0 : 1);
  for (let j = 0; j < NH; j++) h[j] = sig(h[j]);
  for (let i = 0; i < 3; i++) { let t = B2[i]; const o = i * NH; for (let j = 0; j < NH; j++) t += W2[o + j] * h[j]; out[i] = sig(t); } return out;
}
const T = [0, 0, 0];
/** `side` oynadıktan sonraki konumun `side` için beklenen sayısı (−2 … 2) */
export function deger(ag, s, side) { const e = sonuc(s, side, ag.V); if (e) return e.w == null ? 0 : e.w === side ? e.p : -e.p; const o = bak(ag, s, 1 - side, T); return -(2 * o[0] - 1 + o[1] - o[2]); }
/** Zar gelmeden, sıra `side`dayken beklenen sayı */
export function beklenen(ag, s, side) { const o = bak(ag, s, side, T); return 2 * o[0] - 1 + o[1] - o[2]; }
/** En iyi oynayış (tek adım bakış): {s, m, e}; hepsi istenirse sıralı liste */
export function sirala(ag, s, side, d) { const l = oynayislar(s, side, d, ag.V); for (const x of l) x.e = deger(ag, x.s, side); return l.sort((a, b) => b.e - a.e); }
const nefes = () => new Promise(r => setTimeout(r));
/** İki adım bakış: en iyi adayların her birine rakibin 21 zarındaki en iyi cevabını dener. */
async function derinBak(ag, l, side, n, dur) {
  const a = l.filter((x, i) => i < n && x.e > l[0].e - .16); if (a.length < 2) return a[0] || l[0]; let t = performance.now();
  for (const x of a) { if (Math.abs(x.e) >= 2 || sonuc(x.s, side, ag.V)) { x.e2 = x.e; continue; } let top = 0; for (let p = 1; p < 7; p++) for (let q = p; q < 7; q++) { let b = -9; for (const y of oynayislar(x.s, 1 - side, [q, p], ag.V)) { const e = deger(ag, y.s, 1 - side); if (e > b) b = e; } top += b * (p === q ? 1 : 2); if (performance.now() - t > 7) { await nefes(); if (dur?.()) return a[0]; t = performance.now(); } } x.e2 = -top / 36; }
  return a.sort((x, y) => y.e2 - x.e2)[0];
}
/** Bot kararı → hamle listesi [[r, t, zar] …] */
export async function karar(ag, s, side, d, zor = 'orta', dur) {
  const l = sirala(ag, s, side, d); if (l.length < 2) return l[0]?.m || [];
  if (zor === 'zor') return (await derinBak(ag, l, side, 6, dur)).m;
  if (zor === 'orta') { for (const x of l) x.e += (Math.random() - .5) * .07; return l.sort((a, b) => b.e - a.e)[0].m; }
  // acemi: açık vermeyi, kapı almayı tam göremez; ara sıra gözüne çarpan ilk makul hamleyi oynar
  for (const x of l) x.e += (Math.random() - .5) * .42 + (Math.random() - .5) * .25; return l.sort((a, b) => b.e - a.e)[0].m;
}
/** Zarın ne kadar şanslı olduğu: bu zarla en iyi oyunun değeri − bütün zarların ortalaması. Kare kaçırmasın diye parça parça hesaplar. */
export async function sans(ag, s, side, d, dur) {
  let top = 0, bu = 0, t = performance.now(); const D = Math.max(...d), K = Math.min(...d);
  for (let p = 1; p < 7; p++) for (let q = p; q < 7; q++) { let b = -9; for (const y of oynayislar(s, side, [q, p], ag.V)) { const e = deger(ag, y.s, side); if (e > b) b = e; } top += b * (p === q ? 1 : 2); if (q === D && p === K) bu = b; if (performance.now() - t > 5) { await new Promise(r => setTimeout(r, 12)); if (dur?.()) return 0; t = performance.now(); } }
  return bu - top / 36;
}
/** A'nın eli kazanma olasılığı (sıradaki zar atılmadan); mars iki kat sayılmaz */
export const denge = (ag, s, sira) => { const e = sonuc(s, 1 - sira, ag.V); if (e) return e.w == null ? .5 : e.w ? 0 : 1; const o = bak(ag, s, sira, T)[0]; return sira ? 1 - o : o; };
/** Süre dolunca elde kalan zarları makul oyna */
export function tamamla(ag, s, side, d, m, V) { const l = sirala(ag, s, side, d), on = m.map(x => x[0] + ':' + x[2]); const u = l.find(x => { const y = x.m.map(q => q[0] + ':' + q[2]); return on.every(o => { const i = y.indexOf(o); if (i < 0) return false; y.splice(i, 1); return true; }); }); return u ? u.m : null; }
export { zarlar };
