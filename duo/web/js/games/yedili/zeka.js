// Botun ve otomatik oyuncunun aklı. Yalnız motor.gorus() alır: partnerin kartlarını bilmez, görünmeyenleri olasılıkla dağıtıp dener.
import { AS, YEDI, VALE, sayi, takim, isi, atilir, atilanlar, uygula, gecerli, karsi, topla } from './motor.js';

const rnd = Math.random;
/** Elde en çok bulunan takım (J atınca istenecek renk); g.iz: partnerin çekmek zorunda kaldığı renkler biraz daha cazip */
export function renkSec(el, haric, iz = []) { const n = [0, 0, 0, 0]; for (const k of el) if (k !== haric && sayi(k) !== VALE) n[takim(k)] += 1 + (sayi(k) === YEDI ? .4 : 0); for (const i of iz) if (i.renk != null) n[i.renk] += .7; let e = 0; for (let i = 1; i < 4; i++) if (n[i] > n[e] || (n[i] === n[e] && rnd() < .5)) e = i; return e; }

/** Hızlı sezgi: (görüş) → hamle. keskin 0..1: ne kadar iyi seçer */
function sez(g, l, keskin = 1) {
  const { el, K, onda } = g; if (g.ceza) { if (!l.length) return cekim(g); const y = l.find(k => sayi(k) === AS) ?? l[0]; return { k: g.K.karma && l.length > 1 && onda > 3 ? y : l[l.length - 1], t: 1 }; }
  if (!l.length) return g.faz === 'cektin' ? { g: 1 } : { c: 1 };
  const say = [0, 0, 0, 0]; for (const k of el) if (isi(sayi(k), K) !== 'renk') say[takim(k)]++;
  let en = null, ep = -1e9; for (const k of l) { const v = sayi(k), t = takim(k), is = isi(v, K); let p = say[t] * 1.5 + topla([k]) * (onda < 4 ? .35 : .08) + rnd() * (1 + (1 - keskin) * 9);
    if (is === 'renk') p = el.length <= 2 || onda < 3 ? 6 : l.length === 1 ? 0 : -9; else if (is === 'yedi') p += onda < 4 ? 14 : el.length < 4 ? 3 : -1; else if (is === 'bir') p += onda < 3 ? 6 : 2; else if (is === 'pas') p += el.some(q => q !== k && (takim(q) === t || sayi(q) === v)) ? 5 : -2;
    if (g.iz.some(i => i.renk === t)) p += 2.5; if (p > ep) { ep = p; en = k; } }
  return { k: en, r: isi(sayi(en), K) === 'renk' ? renkSec(el, en, g.iz) : undefined, t: 1 };
}
const cekim = g => ({ c: 1, ...(g.K.rovans && g.ceza >= 4 && !g.rov.ben ? { v: 1 } : {}) });

/** Görüşten olası bir gerçek dünya kur: görünmeyen kartlar partnere ve desteye rastgele */
function dunya(g) {
  const gor = new Set([...g.el, ...g.at]), x = []; for (let k = 0; k < 52; k++) if (!gor.has(k)) x.push(k); for (let i = x.length; i > 1;) { const j = rnd() * i-- | 0; [x[i], x[j]] = [x[j], x[i]]; }
  // partner az önce şu rengi atamadıysa elinde o renk büyük olasılıkla yoktur: birkaç kartı sona it
  const son = g.iz[g.iz.length - 1]; if (son?.renk != null) for (let i = 0, j = x.length - 1; i < Math.min(g.onda, x.length) && j > g.onda; i++) if (takim(x[i]) === son.renk && rnd() < .7) { [x[i], x[j]] = [x[j], x[i]]; j--; }
  const o = karsi(g.ben), el = {}; el[g.ben] = g.el.slice(); el[o] = x.slice(0, g.onda);
  return { seed: rnd(), no: 0, K: { ...g.K, tek: false }, bas: g.bas, sira: g.ben, faz: g.faz, stok: x.slice(g.onda), at: g.at.slice(), renk: g.renk, el, ceza: g.ceza, rov: { [g.ben]: g.rov.ben, [o]: g.rov.o }, cekilen: g.cekilen, bek: null, ky: 0, bos: g.bos, n: 0, bitti: false, iz: { A: [], B: [] } };
}
const klon = s => ({ ...s, stok: s.stok.slice(), at: s.at.slice(), el: { A: s.el.A.slice(), B: s.el.B.slice() }, rov: { ...s.rov }, iz: { A: [], B: [] } });
function oyna(s, ben, en = 70) { for (let i = 0; i < en && !s.bitti; i++) { const r = s.sira, g = { K: s.K, el: s.el[r], onda: s.el[karsi(r)].length, ceza: s.ceza, faz: s.faz, rov: { ben: s.rov[r] }, iz: [] }; const m = sez(g, atilanlar(s, r), .7); uygula(s, m); } if (s.bitti) return s.kazanan === ben ? 40 + s.puan : -40 - s.puan; return topla(s.el[karsi(ben)]) - topla(s.el[ben]); }

/** g: motor.gorus(). zor: 'kolay' | 'orta' | 'zor'. Döner: motor hamlesi ({t:1} = “Tek!” dedi) */
export function dusun(g, zor = 'orta') {
  const s = { ...g, el: { [g.ben]: g.el }, sira: g.ben, at: g.at }, l = atilanlar(s, g.ben); let m;
  if (zor === 'kolay') { m = !l.length ? (g.faz === 'cektin' ? { g: 1 } : g.ceza && g.rov && !g.rov.ben && g.K.rovans && rnd() < .4 ? { c: 1, v: 1 } : { c: 1 }) : g.ceza ? (rnd() < .8 ? { k: l[0] } : { c: 1 }) : sez(g, l, .15); if (m.k != null && isi(sayi(m.k), g.K) === 'renk') m.r = rnd() < .5 ? renkSec(g.el, m.k) : rnd() * 4 | 0; }
  else if (zor === 'orta' || !l.length) { m = rnd() < .12 && l.length ? sez(g, l, .2) : sez(g, l, .8); if (m.g && g.cekilen >= 0 && l.length) m = { k: g.cekilen, r: renkSec(g.el, g.cekilen) }; }
  else { // zor: olası dağılımları sonuna dek oynatıp ortalaması en iyi hamleyi seçer
    const aday = []; for (const k of l) if (isi(sayi(k), g.K) === 'renk' && g.el.length > 1) { const n = [0, 0, 0, 0]; for (const q of g.el) if (q !== k) n[takim(q)]++; [0, 1, 2, 3].sort((a, b) => n[b] - n[a]).slice(0, 2).forEach(r => aday.push({ k, r })); } else aday.push({ k });
    if (g.faz === 'cektin') { if (g.K.cek === 'bir') aday.push({ g: 1 }); } else if (g.ceza || l.length < 3) { aday.push({ c: 1 }); if (g.ceza && g.K.rovans && !g.rov.ben) aday.push({ c: 1, v: 1 }); }
    if (aday.length === 1) m = aday[0]; else { const D = Math.max(14, Math.min(60, 260 / aday.length | 0)), P = aday.map(() => 0); for (let i = 0; i < D; i++) { const w = dunya(g); aday.forEach((a, j) => { const c = klon(w); if (!gecerli(c, a)) { P[j] -= 99; return; } uygula(c, a); P[j] += oyna(c, g.ben); }); } m = aday[P.indexOf(Math.max(...P))]; if (m.v && g.ceza < 3) m = { c: 1 }; } }
  // “Tek!” demeyi insan gibi arada unutur
  if (m.k != null) m = { ...m, t: g.el.length === 2 && rnd() > ({ kolay: .34, orta: .13, zor: .04 })[zor] ? 1 : undefined }; return m;
}
/** Partner “Tek!” demeyi unuttu: fark edip yakalama süresi (ms) ya da 0 (kaçırır) */
export const yakala = zor => rnd() < ({ kolay: .35, orta: .65, zor: .9 })[zor] ? 900 + rnd() * ({ kolay: 1500, orta: 1000, zor: 600 })[zor] : 0;
/** İnsanca düşünme süresi (ms) */
export function sure(g, m, zor) { let t = ({ kolay: 1500, orta: 1200, zor: 1050 })[zor] + rnd() * 900; if (m.c || m.g) t *= .8; if (g.ceza) t += 700 + g.ceza * 60; if (g.el.length > 9) t += 400; if (m.r != null) t += 500; if (rnd() < .1) t += 1500; return t; }
