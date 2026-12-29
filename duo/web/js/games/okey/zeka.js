// Okeyi okuyan akıl: el uzaklığı, bekleyen taşlar, dizme önerisi, botun kararı. Yalnız oyuncunun görebildiğini kullanır.
import { tur, bitis, bitisler, ciftle, bol, gecerliGrup, sahte } from './motor.js';

const say = (el, ok) => { const c = new Int8Array(52); let J = 0; for (const i of el) { const t = tur(i, ok); t < 0 ? J++ : c[t]++; } return [c, J]; };
/** Seriye/pere kaç taş eksik? c: tür sayıları, J: joker. 14’lük tam ele en yakın yapıyı arar (0 = bitmiş) */
export function seriUzak(c, J) {
  let top = 0; for (let t = 0; t < 52; t++) top += c[t]; let best = 0; const L = 14, a = c.slice();
  // u: gruplara giren gerçek taş, T: grupların toplam boyu, n: grup sayısı, k: henüz bakılmamış gerçek taş, b: boşta kalan
  (function git(t, u, T, n, k, b, esnek) {
    while (t < 52 && !a[t]) t++;
    const R = L - T; if (R === 0 || R >= 3 || esnek) { const v = u + Math.min(R / 3 | 0, k + b); if (v > best) best = v; }
    if (t >= 52 || n === 4 || R < 3 || u + Math.min(k + b, R) <= best) return; const r = t / 13 | 0, s = t % 13;
    // seri: t en küçük gerçek taş (1 ayrıca 13’ün üstü olabilir)
    for (let sut = s; sut <= (s === 0 ? 0 : s); sut++) for (let boy = 5; boy >= 3; boy--) { if (boy > R) continue; let al = 1, m = 1; for (let q = 1; q < boy; q++) if (s + q <= 13 && a[r * 13 + (s + q) % 13]) { al++; m |= 1 << q; } if (al < 2 || (boy > 3 && !(m >> (boy - 1)))) continue; if (boy > 3 && boy - al > 2) continue; for (let q = 0; q < boy; q++) if (m >> q & 1) a[r * 13 + (s + q) % 13]--; git(t, u + al, T + boy, n + 1, k - al, b, true); for (let q = 0; q < boy; q++) if (m >> q & 1) a[r * 13 + (s + q) % 13]++; }
    if (s === 0) for (let boy = 3; boy <= 5; boy++) { if (boy > R) continue; let al = 1, m = 0; for (let q = 1; q < boy; q++) if (a[r * 13 + 13 - q]) { al++; m |= 1 << q; } if (al < 2 || (boy > 3 && !(m >> (boy - 1)))) continue; a[t]--; for (let q = 1; q < boy; q++) if (m >> q & 1) a[r * 13 + 13 - q]--; git(t, u + al, T + boy, n + 1, k - al, b, true); a[t]++; for (let q = 1; q < boy; q++) if (m >> q & 1) a[r * 13 + 13 - q]++; }
    // per: öbür renkler
    const o = []; for (let x = r + 1; x < 4; x++) if (a[x * 13 + s]) o.push(x * 13 + s);
    for (let m = 1; m < 1 << o.length; m++) { let al = 1; for (let q = 0; q < o.length; q++) if (m >> q & 1) { a[o[q]]--; al++; } a[t]--; const boy = Math.max(3, al); if (boy <= R) git(t, u + al, T + boy, n + 1, k - al, b, boy === 3 || esnek); a[t]++; for (let q = 0; q < o.length; q++) if (m >> q & 1) a[o[q]]++; }
    a[t]--; git(t, u, T, n, k - 1, b + 1, esnek); a[t]++;
  })(0, 0, 0, 0, top, 0, false);
  return Math.max(0, L - best - J);
}
export function ciftUzak(c, J) { let p = 0; for (let t = 0; t < 52; t++) if (c[t] > 1) p += c[t] >> 1; return Math.max(0, 7 - p - J); }
/** {seri, cift, en} : bitmesi için gereken en az taş */
export function uzaklik(el, ok) { const [c, J] = say(el, ok), seri = seriUzak(c, J), cift = ciftUzak(c, J); return { seri, cift, en: Math.min(seri, cift) }; }

/** 14 taşla bekliyorsa hangi türler bitirir → [{t, kalan, cift}] ; kalan: görmediğim eş sayısı */
export function beklenen(el, ok, gorulen) {
  if (el.length !== 14) return []; const [c, J] = say(el, ok), u = Math.min(seriUzak(c, J), ciftUzak(c, J)); if (u > 1) return []; const l = [];
  for (let t = 0; t < 52; t++) { if (t === ok) continue; c[t]++; const s = seriUzak(c, J), f = ciftUzak(c, J); c[t]--; if (Math.min(s, f) === 0) { const b = bitisler([...el, temsil(t, el)], ok)[0]; if (b) l.push({ t, kalan: kalan(t, ok, gorulen), cift: b.cift }); } }
  return l;
}
/** Türü taşıyan, elde olmayan bir taş numarası */
const temsil = (t, el) => el.includes(t) ? t + 52 : t;
/** Görülmemiş kopya: okeyin türünü iki sahte okey taşır */
export const kalan = (t, ok, g) => t === ok ? (g.has(104) ? 0 : 1) + (g.has(105) ? 0 : 1) : (g.has(t) ? 0 : 1) + (g.has(t + 52) ? 0 : 1);
/** Oyuncunun gördüğü taşlar: eli, yerdekiler, gösterge, rakibin yerden aldıkları */
export function gorulen(s, r) { const o = r === 'A' ? 'B' : 'A'; return new Set([...s.el[r], ...s.at.A, ...s.at.B, s.gos, ...s.aldi[o].filter(i => s.el[o].includes(i))]); }

// ---------- dizme ----------
/** En iyi gruplama: tamamlanmış gruplar önce, sonra umut veren ikililer, sonra tekler → {gruplar, ciftler, tekler} */
export function grupla(el, ok) {
  const b = el.length === 14 ? bol(el, ok) : el.length === 15 ? bitisler(el, ok).find(x => !x.cift) : null; if (Array.isArray(b)) return { gruplar: b, ikili: [], tek: [] }; if (b) return { gruplar: b.gruplar, ikili: [], tek: [b.i] };
  const c = Array.from({ length: 52 }, () => []), J = []; for (const i of el) { const t = tur(i, ok); t < 0 ? J.push(i) : c[t].push(i); }
  let best = null, bv = -1, guv = 0; const al = [];
  const deger = () => { let v = 0, x = 0; for (const g of al) v += g.length * 100 + (g.length > 3 ? 4 : 0); for (let t = 0; t < 52; t++) if (c[t].length) { const r = t / 13 | 0, s = t % 13; if (s < 12 && c[t + 1].length) x += 9; if (s < 11 && c[t + 2].length) x += 5; if (s === 0 && c[r * 13 + 12].length) x += 5; for (let q = r + 1; q < 4; q++) if (c[q * 13 + s].length) x += 7; } return v + Math.min(99, x); };
  (function git(t) {
    if (++guv > 9000) return; const v = deger(); if (v > bv) { bv = v; best = al.map(g => [...g]); }
    for (; t < 52; t++) { if (!c[t].length) continue; const r = t / 13 | 0, s = t % 13, kume = [];
      for (let L = 3; L <= 13; L++) { if (s + L > 14) break; const y = []; let k = 0; for (; k < L; k++) { const q = r * 13 + (s + k) % 13; if (!c[q].length) break; y.push(q); } if (k < L) break; if (L <= 5 || L === 13) kume.push(y); }
      const o = [1, 2, 3].map(x => ((r + x) % 4) * 13 + s).filter(q => q > t && c[q].length); if (o.length === 3) kume.push([t, ...o]); if (o.length >= 2) for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) kume.push([t, o[i], o[j]]);
      for (const y of kume) { const g = y.map(q => c[q].pop()); al.push(g); git(t); al.pop(); y.forEach((q, i) => c[q].push(g[i])); } }
  })(0);
  const gr = best || [], kul = new Set(gr.flat()), kal = el.filter(i => !kul.has(i) && tur(i, ok) >= 0), ikili = [];
  // jokerler yarım kalmış en iyi ikiliyi tamamlar
  const puan = (a, b) => { const x = tur(a, ok), y = tur(b, ok), rx = x / 13 | 0, ry = y / 13 | 0, sx = x % 13, sy = y % 13; if (x === y) return 0; if (sx === sy) return 7; if (rx !== ry) return 0; const f = Math.abs(sx - sy); return f === 1 ? 9 : f === 2 ? 6 : (Math.min(sx, sy) === 0 && Math.max(sx, sy) >= 11) ? (Math.max(sx, sy) === 12 ? 6 : 4) : 0; };
  for (;;) { let m = 0, e; for (let i = 0; i < kal.length; i++) for (let j = i + 1; j < kal.length; j++) { const p = puan(kal[i], kal[j]); if (p > m) { m = p; e = [i, j]; } } if (!e) break; const b2 = kal.splice(e[1], 1)[0], a = kal.splice(e[0], 1)[0]; ikili.push(sirala([a, b2], ok)); }
  while (J.length && ikili.length) { const g = jokerle(ikili.shift(), J.pop(), ok); gr.push(g); }
  while (J.length) { const g = gr.find(x => gecerliGrup([...x, J[0]], ok) || gecerliGrup([J[0], ...x], ok)); if (!g) { kal.push(J.pop()); continue; } gecerliGrup([...g, J[0]], ok) ? g.push(J.shift()) : g.unshift(J.shift()); }
  ikili.sort((a, b) => tur(a[0], ok) - tur(b[0], ok)); return { gruplar: gr, ikili, tek: kal.sort((a, b) => tur(a, ok) - tur(b, ok)) };
}
const sirala = (g, ok) => { const t = g.map(i => tur(i, ok)); if ((t[0] / 13 | 0) === (t[1] / 13 | 0)) { const bir = t.some(x => x % 13 === 0) && t.some(x => x % 13 >= 11); return [...g].sort((a, b) => ((tur(a, ok) % 13) || (bir ? 13 : 0)) - ((tur(b, ok) % 13) || (bir ? 13 : 0))); } return g; };
const jokerle = (g, j, ok) => { for (const y of [[g[0], j, g[1]], [g[0], g[1], j], [j, g[0], g[1]]]) if (gecerliGrup(y, ok)) return y; return [...g, j]; };
/** Istakaya diz: iki sıra, sıra başına en çok 8 (sığmazsa 9–10). Döner: [[…],[…]] */
export function diz(el, ok, cift) {
  let g; if (cift) { const m = new Map(), J = []; g = []; for (const i of [...el].sort((a, b) => tur(a, ok) - tur(b, ok))) { const t = tur(i, ok); if (t < 0) J.push(i); else if (m.has(t)) { g.push([m.get(t), i]); m.delete(t); } else m.set(t, i); } const tek = [...m.values()]; while (J.length && tek.length) g.push([tek.shift(), J.pop()]); g.push(...J.map(x => [x]), ...tek.map(x => [x])); }
  else { const x = grupla(el, ok); g = [...x.gruplar.sort((a, b) => b.length - a.length), ...x.ikili, ...x.tek.map(i => [i])]; }
  // grupları bölmeden iki sıraya dağıt: üst sıra 7–8 olacak biçimde alt küme topla
  const n = el.length, hed = Math.ceil(n / 2); let iyi = null, iv = 1e9; const N = Math.min(g.length, 12); for (let m = 0; m < 1 << N; m++) { let k = 0; for (let i = 0; i < N; i++) if (m >> i & 1) k += g[i].length; const fark = Math.abs(k - hed), sira = m & 1 ? 0 : .3, v = fark * 10 + sira; if (Math.max(k, n - k) <= 10 && v < iv) { iv = v; iyi = m; } }
  const a = [], b = []; g.forEach((x, i) => (i < N ? iyi >> i & 1 : a.length < hed) ? a.push(...x) : b.push(...x)); return [a, b];
}

// ---------- karar ----------
const SEV = { kolay: { hata: .34, cift: false, uk: false, sav: 0, al: .72 }, orta: { hata: .18, cift: true, uk: true, sav: .3, al: 1 }, zor: { hata: 0, cift: true, uk: true, sav: 1, al: 1 } };
/** Elin değeri: önce uzaklık, sonra kaç taşın işe yaradığı, sonra küçük umutlar */
function deger(el, ok, gor, S) {
  const [c, J] = say(el, ok), s = seriUzak(c, J), f = S.cift ? ciftUzak(c, J) : 9, u = Math.min(s, f + (f < 3 ? 0 : .6)); let uk = 0;
  if (S.uk) for (let t = 0; t < 52; t++) { const k = kalan(t, ok, gor); if (!k) continue; c[t]++; const v = Math.min(seriUzak(c, J), S.cift ? ciftUzak(c, J) + (f < 3 ? 0 : .6) : 9); c[t]--; if (v < u) uk += k; }
  else { for (let t = 0; t < 52; t++) if (c[t]) { if (t % 13 < 12 && c[t + 1]) uk += 3; if (t % 13 < 11 && c[t + 2]) uk += 1.5; for (let q = t + 13; q < 52; q += 13) if (c[q]) uk += 2; } }
  return { u, uk };
}
/** Rakip bu taşı ister mi? Yerden aldıklarına komşu/eş taşlar tehlikelidir */
function tehlike(i, s, r, ok) { const o = r === 'A' ? 'B' : 'A', t = tur(i, ok); if (t < 0) return 40; let v = 0; for (const a of s.aldi[o]) { const x = tur(a, ok); if (x < 0) continue; if (x % 13 === t % 13 && x !== t) v += 3; else if ((x / 13 | 0) === (t / 13 | 0) && Math.abs(x % 13 - t % 13) <= 2) v += 4; } for (const a of s.at[o]) { const x = tur(a, ok); if (x === t) v -= 3; else if (x % 13 === t % 13) v -= .7; } return v; }
/** Hangi taşı atayım? → {i, bit} ; bit: atınca biter */
export function atilacak(s, r, sev = 'orta', rnd = Math.random) {
  const S = SEV[sev] || SEV.orta, ok = s.ok, el = s.el[r], bs = bitisler(el, ok); if (bs.length) return { i: bs[0].i, bit: true };
  const gor = gorulen(s, r), l = [], gor2 = new Set(); for (const i of el) { const t = tur(i, ok); if (i === s.yerden || t < 0 || gor2.has(t)) continue; gor2.add(t); const kal = el.filter(x => x !== i), [c, J] = say(kal, ok); l.push({ i, kal, d: Math.min(seriUzak(c, J), S.cift ? ciftUzak(c, J) + .3 : 9) }); }
  if (!l.length) return { i: el.find(i => i !== s.yerden) }; const en = Math.min(...l.map(x => x.d)); let ad = l.filter(x => x.d < en + .5); for (const x of ad) { const v = deger(x.kal, ok, gor, S); x.p = -v.u * 100 + v.uk - tehlike(x.i, s, r, ok) * S.sav + (x.i % 13 === 0 || x.i % 13 === 12 ? .15 : 0); }
  ad.sort((a, b) => b.p - a.p); if (S.hata && rnd() < S.hata) { const h = l.filter(x => x.d <= en + 1 && x !== ad[0]); if (h.length) return { i: h[rnd() * h.length | 0].i }; } return { i: ad[0].i, sira: ad.map(x => x.i) };
}
/** Yerdeki taşı alayım mı? */
export function yerdenAl(s, r, sev = 'orta', rnd = Math.random) {
  const S = SEV[sev] || SEV.orta, o = r === 'A' ? 'B' : 'A', ok = s.ok, y = s.at[o][s.at[o].length - 1]; if (y == null) return false; if (tur(y, ok) < 0) return true;
  const el = s.el[r], [c, J] = say(el, ok), once = Math.min(seriUzak(c, J), S.cift ? ciftUzak(c, J) : 9), t = tur(y, ok); let en = 9; c[t]++; for (const i of el) { const k = tur(i, ok); if (k < 0) continue; c[k]--; const v = Math.min(seriUzak(c, J), S.cift ? ciftUzak(c, J) : 9); c[k]++; if (v < en) en = v; if (en < once) break; }
  return en < once && rnd() < S.al;
}
/** Bitişe yakınlık ve beni bitirecek görülmemiş taş sayısı */
const durum = (s, r) => { const u = uzaklik(s.el[r], s.ok).en; return { u, dis: u === 1 ? beklenen(s.el[r], s.ok, gorulen(s, r)).reduce((a, x) => a + x.kalan, 0) : 0, t: s.attigi[r] }; };
/** Eli katlayayım mı? Güçlü elde çoğu kez, arada bir de blöf */
export function katlaMi(s, r, sev = 'orta', rnd = Math.random) {
  const { u, dis, t } = durum(s, r), blof = { kolay: .015, orta: .03, zor: .055 }[sev] ?? .03; if (u <= 1 ? dis >= (sev === 'zor' ? 3 : 4) : u === 2 && t < 4) return rnd() < (sev === 'kolay' ? .1 : .22) / s.kat; return u >= 2 && u <= 4 && t > 2 && rnd() < blof;
}
/** Partner katladı: kabul mü? puan: benim kalan puanım (çekilince biten el zaten kaybedilmiştir) */
export function kabulMu(s, r, sev = 'orta', puan = 99, rnd = Math.random) {
  const { u, dis, t } = durum(s, r); if (puan <= 2 * s.kat) return true; if (sev === 'kolay' && rnd() < .25) return rnd() < .7; if (u === 1) return dis > 0 || t < 10; return u === 2 || (u === 3 ? t < 7 : t < 3);
}
export { bitis, ciftle, sahte };
