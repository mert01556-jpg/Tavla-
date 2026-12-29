// Dörtle'nin aklı. Klasik kuralda ikiye bölünmüş 49 bitlik tahta + alfa-beta + aktarım tablosu (son 20 küsur taşta kusursuz çözer);
// güç taşlı oyunda aynı 64 baytlık durum üstünde daha sığ arama. Hile yok: sıradaki güç taşının ne çıkacağını bilmez.
import * as M from './motor.js';
const { SUT, SAT, YUK, BUZ, SIRA, CEP, DORT } = M, saat = () => performance.now();

// ───────── Klasik: bit tahtası. bit = sütun*7 + satır; lo: 0-3. sütunlar (28 bit), hi: 4-6. sütunlar (21 bit) ─────────
const M28 = (1 << 28) - 1, M21 = (1 << 21) - 1; let B0 = 0, B1 = 0, T0 = 0, T1 = 0; for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { const k = c * 7 + r; if (k < 28) { B0 |= 1 << k; if (!r) T0 |= 1 << k; } else { B1 |= 1 << (k - 28); if (!r) T1 |= 1 << (k - 28); } }
const SL = [0, 1, 2, 3].map(c => ((1 << 6) - 1) << (c * 7)), SH = [4, 5, 6].map(c => ((1 << 6) - 1) << ((c - 4) * 7)), SIR = [3, 2, 4, 1, 5, 0, 6];
// satır maskeleri: tek (0,2,4) ve çift (1,3,5) satırlar
let TE0 = 0, TE1 = 0; for (let c = 0; c < 7; c++) for (const r of [0, 2, 4]) { const k = c * 7 + r; if (k < 28) TE0 |= 1 << k; else TE1 |= 1 << (k - 28); } const CI0 = B0 & ~TE0, CI1 = B1 & ~TE1;
const say = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
let w0 = 0, w1 = 0; // kazanan() sonucu
/** (p0,p1) oyuncusunun dörtlü tamamlayacağı boş hücreler → w0,w1 */
function kazanan(p0, p1, m0, m1) {
  let r0 = (p0 << 1) & (p0 << 2) & (p0 << 3), r1 = (p1 << 1) & (p1 << 2) & (p1 << 3);
  for (let y = 0; y < 3; y++) { const s = y === 0 ? 7 : y === 1 ? 6 : 8, n = 28 - s, s2 = s * 2, s3 = s * 3, n2 = 28 - s2, n3 = 28 - s3;
    const a0 = (p0 << s) & M28, a1 = ((p1 << s) | (p0 >>> n)) & M21, b0 = (p0 << s2) & M28, b1 = ((p1 << s2) | (p0 >>> n2)) & M21, c0 = (p0 << s3) & M28, c1 = ((p1 << s3) | (p0 >>> n3)) & M21;
    const d0 = (p0 >>> s) | ((p1 << n) & M28), d1 = p1 >>> s, e0 = (p0 >>> s2) | ((p1 << n2) & M28), e1 = p1 >>> s2, f0 = (p0 >>> s3) | ((p1 << n3) & M28), f1 = p1 >>> s3;
    const x0 = a0 & b0, x1 = a1 & b1, z0 = d0 & e0, z1 = d1 & e1; r0 |= x0 & (c0 | d0); r1 |= x1 & (c1 | d1); r0 |= z0 & (a0 | f0); r1 |= z1 & (a1 | f1); }
  w0 = r0 & B0 & ~m0; w1 = r1 & B1 & ~m1;
}
const TB = 1 << 18, tk0 = new Int32Array(TB), tk1 = new Int32Array(TB), tv = new Int16Array(TB), td = new Int8Array(TB), tf = new Int8Array(TB); let dugum = 0, bitis = 0, dur = false;
const WIN = 1000;
/** p: sıradaki oyuncunun taşları, m: bütün taşlar, n: taş sayısı */
function eval_(p0, p1, m0, m1, n) {
  const q0 = p0 ^ m0, q1 = p1 ^ m1, ilk = n % 2 === 0; // sıradaki, oyuna başlayan mı
  kazanan(p0, p1, m0, m1); const a0 = w0, a1 = w1; kazanan(q0, q1, m0, m1); const b0 = w0, b1 = w1;
  // başlayan için tek satırlardaki (1.,3.,5.), öteki için çift satırlardaki asılı tehdit değerlidir
  const T = ilk ? [TE0, TE1, CI0, CI1] : [CI0, CI1, TE0, TE1]; let s = (say(a0) + say(a1)) * 7 - (say(b0) + say(b1)) * 7 + (say(a0 & T[0]) + say(a1 & T[1])) * 13 - (say(b0 & T[2]) + say(b1 & T[3])) * 13;
  const O = SL[3]; s += (say(p0 & O) - say(q0 & O)) * 3 + (say(p0 & SL[2]) + say(p1 & SH[0]) - say(q0 & SL[2]) - say(q1 & SH[0])) * 2; return s;
}
function ara(p0, p1, m0, m1, n, d, al, be) {
  if ((++dugum & 1023) === 0 && saat() > bitis) { dur = true; return 0; }
  if (n >= 42) return 0; const q0 = p0 ^ m0, q1 = p1 ^ m1, o0 = (m0 + T0) & B0, o1 = (m1 + T1) & B1;
  kazanan(p0, p1, m0, m1); if ((w0 & o0) | (w1 & o1)) return WIN - n; // bu hamlede kazanır
  kazanan(q0, q1, m0, m1); const t0 = w0, t1 = w1; let g0 = o0, g1 = o1; const z0 = o0 & t0, z1 = o1 & t1, zs = say(z0) + say(z1); if (zs) { if (zs > 1) return -(WIN - n - 1); g0 = z0; g1 = z1; }
  g0 &= ~((t0 >>> 1)); g1 &= ~((t1 >>> 1)); if (!(g0 | g1)) return -(WIN - n - 1); if (n >= 40) return 0; // rakibin kazanacağı yerin altına oynama
  if (d <= 0) return eval_(p0, p1, m0, m1, n);
  const hi = WIN - n - 2; if (be > hi) { be = hi; if (al >= be) return be; }
  const k0 = (p0 + m0 + T0) | 0, k1 = (p1 + m1 + T1) | 0, h = (Math.imul(k0, 0x9E3779B1) ^ Math.imul(k1, 0x85EBCA6B)); const ix = (h ^ (h >>> 15)) & (TB - 1); let ilk = -1;
  if (tk0[ix] === k0 && tk1[ix] === k1) { ilk = tf[ix] >> 2; if (td[ix] >= d) { const v = tv[ix], f = tf[ix] & 3; if (f === 0 || (f === 1 && v >= be) || (f === 2 && v <= al)) return v; } }
  const S = [], P = []; for (let i = 0; i < 7; i++) { const c = SIR[i], v0 = c < 4 ? g0 & SL[c] : 0, v1 = c < 4 ? 0 : g1 & SH[c - 4]; if (!(v0 | v1)) continue; kazanan(p0 | v0, p1 | v1, m0 | v0, m1 | v1); let s = (say(w0) + say(w1)) * 10 - i + (c === ilk ? 999 : 0), j = S.length; while (j > 0 && P[j - 1] < s) j--; P.splice(j, 0, s); S.splice(j, 0, c); }
  let en = -9999, eb = -1; const a0_ = al; for (let i = 0; i < S.length; i++) { const c = S[i], v0 = c < 4 ? g0 & SL[c] : 0, v1 = c < 4 ? 0 : g1 & SH[c - 4]; let v;
    if (i === 0) v = -ara(q0, q1, m0 | v0, m1 | v1, n + 1, d - 1, -be, -al); else { v = -ara(q0, q1, m0 | v0, m1 | v1, n + 1, d - 1, -al - 1, -al); if (v > al && v < be && !dur) v = -ara(q0, q1, m0 | v0, m1 | v1, n + 1, d - 1, -be, -al); }
    if (dur) return 0; if (v > en) { en = v; eb = c; } if (v > al) al = v; if (al >= be) break; }
  if (td[ix] <= d || tk0[ix] !== k0 || tk1[ix] !== k1) { tk0[ix] = k0; tk1[ix] = k1; tv[ix] = en; td[ix] = d; tf[ix] = (en >= be ? 1 : en <= a0_ ? 2 : 0) | (eb << 2); }
  return en;
}
/** Kök: her sütunun değeri. ms süre, enDer en büyük derinlik → {sutun:deger}, derinlik */
function klasikKok(b, ms, enDer) {
  let p0 = 0, p1 = 0, m0 = 0, m1 = 0, n = 0; const p = b[SIRA]; for (let i = 0; i < 42; i++) if (b[i]) { n++; const k = M.sutunu(i) * 7 + M.satiri(i); if (k < 28) { m0 |= 1 << k; if (b[i] === p) p0 |= 1 << k; } else { m1 |= 1 << (k - 28); if (b[i] === p) p1 |= 1 << (k - 28); } }
  const q0 = p0 ^ m0, q1 = p1 ^ m1, o0 = (m0 + T0) & B0, o1 = (m1 + T1) & B1; kazanan(p0, p1, m0, m1); const k0 = w0, k1 = w1; let list = [];
  for (const c of SIR) { const v0 = c < 4 ? o0 & SL[c] : 0, v1 = c < 4 ? 0 : o1 & SH[c - 4]; if (v0 | v1) list.push({ c, v0, v1, d: 0, win: !!((v0 & k0) | (v1 & k1)) }); }
  const w = list.find(x => x.win); if (w) { for (const x of list) x.d = x.win ? WIN : 0; return { list, der: 1 }; }
  bitis = saat() + ms; dur = false; dugum = 0; tk0.fill(0); tk1.fill(0); let son = list.map(x => ({ ...x })), der = 0;
  for (let d = 1; d <= Math.min(enDer, 42 - n); d++) { let al = -9999; for (const x of list) { x.d = -ara(q0, q1, m0 | x.v0, m1 | x.v1, n + 1, d - 1, -9999, 9999 /* her sütunun gerçek değeri: hata payı için */); if (dur) break; al = Math.max(al, x.d); } if (dur) break; list.sort((a, c) => c.d - a.d); son = list.map(x => ({ ...x })); der = d; if (al > 900 || (list.length === 1)) break; }
  return { list: son, der, dugum };
}

// ───────── Güçlü oyun: genel arama ─────────
const AGIRLIK = [0, 1, 6, 34];
function degG(b, p) { // sıradaki p açısından
  let s = 0; const q = 3 - p; for (let k = 0; k < 69; k++) { const l = DORT[k]; let a = 0, z = 0; for (let j = 0; j < 4; j++) { const v = b[l[j]]; if (v === p) a++; else if (v === 3) a = z = 9; else if (v) z++; } if (a && z) continue; if (a) { s += AGIRLIK[a]; if (a === 3) { for (let j = 0; j < 4; j++) { const i = l[j]; if (!b[i]) { const c = i / 6 | 0; if (i % 6 === b[YUK + c] && !b[BUZ + c]) s += 400; } } } } else if (z) { s -= AGIRLIK[z]; if (z === 3) for (let j = 0; j < 4; j++) { const i = l[j]; if (!b[i] && i % 6 === b[YUK + (i / 6 | 0)]) s -= 26; } } }
  for (let r = 0; r < 6; r++) { const v = b[18 + r]; if (v) s += v === p ? 3 : -3; } for (let j = 0; j < 2; j++) { if (b[CEP + p * 2 - 2 + j]) s += 30; if (b[CEP + q * 2 - 2 + j]) s -= 30; } return s;
}
const SES = { sessiz: true, guclu: true }, ON = { cek: 1, k: 5, bomba: 2, agir: 3, renk: 4, kaydir: 1, buz: 0 };
function araG(b, d, al, be) {
  if ((++dugum & 255) === 0 && saat() > bitis) { dur = true; return 0; } const p = b[SIRA]; if (d <= 0) return degG(b, p); const L = M.hamleler(b); if (!L.length) { const y = b.slice(); M.uygula(y, { t: 'pas' }, SES); return -araG(y, d - 1, -be, -al); }
  // önce tek taşla biten hamleler ve zorunlu kesişler
  let en = -99999; const V = []; for (const m of L) { const y = b.slice(), e = M.uygula(y, m, SES); if (e.kazanan) { if (e.kazanan === p) { if (m.t !== 'k' && m.t !== 'cek') continue; return 9000 + d; } if (m.t !== 'cek') continue; V.push({ y, v0: -9000 - d, s: -9999 }); continue; } const ayni = m.t === 'buz'; V.push({ y, ayni, v0: e.bitti ? 0 : null, s: d > 1 ? (ayni ? degG(y, p) : -degG(y, 3 - p)) + ON[m.t] : ON[m.t] }); }
  if (d > 1) V.sort((x, y) => y.s - x.s); const enFazla = d > 3 ? 12 : d > 2 ? 16 : 99; for (let i = 0; i < V.length && i < enFazla; i++) { const x = V[i]; const v = x.v0 !== null ? x.v0 : x.ayni ? araG(x.y, d - 1, al, be) : -araG(x.y, d - 1, -be, -al); if (dur) return 0; if (v > en) en = v; if (v > al) al = v; if (al >= be) break; }
  return en;
}
function gucluKok(b, ms, enDer) {
  const p = b[SIRA], L = M.hamleler(b); bitis = saat() + ms; dur = false; dugum = 0; let l = L.map(m => { const y = b.slice(), e = M.uygula(y, m, SES); return { m, y, yok: e.kazanan && m.t !== 'k' && m.t !== 'cek', d: e.kazanan ? (e.kazanan === p ? 9999 : -9999) : e.bitti ? 0 : null, ayni: m.t === 'buz' }; }).filter(x => !x.yok); for (const x of l) x.son = x.d !== null; if (l.some(x => x.d === 9999)) return { list: l.map(x => ({ m: x.m, d: x.d ?? 0 })), der: 1 };
  let cik = l.map(x => ({ m: x.m, d: x.son ? x.d : x.ayni ? degG(x.y, p) : -degG(x.y, 3 - p) })), der = 0;
  for (let d = 1; d <= enDer; d++) { for (const x of l) { if (!x.son) x.d = x.ayni ? araG(x.y, d - 1, -99999, 99999) : -araG(x.y, d - 1, -99999, 99999); if (dur) break; } if (dur) break; l.sort((x, y) => y.d - x.d); cik = l.map(x => ({ m: x.m, d: x.d })); der = d; if (cik[0].d > 8900) break; }
  return { list: cik, der, dugum };
}

// ───────── İnsan gibi seçim ─────────
/** Bir tehdidin gözden kaçma payı: çapraz zor görülür, dikey hemen */
function gorunur(b, i, p) { for (const k of M.GECEN[i]) { const l = DORT[k]; let n = 0; for (const j of l) if (b[j] === p) n++; if (n !== 3) continue; const f = l[1] - l[0]; if (f === 1) return 'dik'; if (f === 6) return 'yatay'; } return 'capraz'; }
/** b durumunda sıradaki oyuncu için hamle. zor: 'kolay'|'orta'|'zor'. R: 0..1 rastgele üretici. Döner: {m, der, d} */
export function sec(b, { guclu = false, zor = 'orta', R = Math.random, ms, sis } = {}) {
  if (sis?.length) { const u = { kolay: .20, orta: .08, zor: .015 }[zor]; b = b.slice(); sis.forEach((i, k) => { if (b[i] && b[i] < 3 && R() < u * (1.4 - .8 * k / sis.length)) b[i] = 3 - b[i]; }); } // sisli elde eski taşların sahibini karıştırabilir
  const p = b[SIRA], q = 3 - p, L = M.hamleler(b, guclu).filter(m => m.t === 'k' || M.gecerli(b, m)); if (!L.length) return { m: { t: 'pas' } }; const kon = L.filter(m => m.t === 'k'), n = b.slice(0, 42).reduce((a, v) => a + (v ? 1 : 0), 0), genel = guclu || !!b[M.CEKME] || b.slice(0, 42).includes(3);
  const K = { kolay: { ben: { dik: .96, yatay: .9, capraz: .66 }, o: { dik: .9, yatay: .78, capraz: .42 } }, orta: { ben: { dik: 1, yatay: 1, capraz: .95 }, o: { dik: 1, yatay: .98, capraz: .86 } }, zor: null }[zor];
  if (K) { // gözüyle gören oyuncu: bazen kaçırır
    for (const [kim, k] of [[p, 'ben'], [q, 'o']]) { const g = M.tehdit(b, kim).filter(t => t.oynanir), gor = g.filter(t => R() < K[k][gorunur(b, t.i, kim)]); if (gor.length) return { m: { t: 'k', c: gor[R() * gor.length | 0].c }, der: 1 }; }
  }
  if (zor === 'kolay') { // kabaca ortayı sever, kendi üçlüsünü kurmak ister, altına oynayınca rakibe yol açtığını her zaman görmez
    if (guclu && L.length > kon.length && R() < .3) { const g = L.filter(m => m.t !== 'k' && m.t !== 'buz'); if (g.length) return { m: g[R() * g.length | 0], der: 0 }; }
    if (b[M.CEKME] && (!kon.length || R() < .13)) { const g = L.filter(m => m.t === 'cek' && M.uygula(b.slice(), m, SES).kazanan !== q); if (g.length) return { m: g[R() * g.length | 0], der: 0 }; }
    const s = kon.map(m => { const y = b.slice(); M.uygula(y, m, SES); let v = [0, 2, 4, 6, 4, 2, 0][m.c] * .7 + R() * 11; const i = M.hucre(m.c, b[YUK + m.c]); v += M.ucler(y, i).length * 5; if (M.tehdit(y, q).some(t => t.oynanir) && R() < .6) v -= 14; return { m, v }; }).sort((x, y) => y.v - x.v); return { m: (s[0] || { m: L[0] }).m, der: 1 }; }
  if (zor === 'zor' && !genel && n < 2 && R() < .85) return { m: { t: 'k', c: 3 }, der: 0 };
  let r; if (genel) { r = gucluKok(b, ms ?? (zor === 'zor' ? 1100 : 350), zor === 'zor' ? (guclu ? 7 : 11) : guclu ? 3 : 4); } else { r = klasikKok(b, ms ?? (zor === 'zor' ? 1000 : 260), zor === 'zor' ? 42 : 5); r.list = r.list.map(x => ({ m: { t: 'k', c: x.c }, d: x.d })); }
  const l = r.list, en = l.reduce((a, x) => Math.max(a, x.d), -1e9); const pay = zor === 'zor' ? (n < 8 ? 2 : 0) : genel ? 26 : 9; // yakın değerler arasında çeşitlilik
  let sc = l.filter(x => x.d >= en - pay && (en < 900 ? x.d > -900 || en <= -900 : x.d === en)); if (!sc.length) sc = l.filter(x => x.d === en); const x = sc[R() * sc.length | 0]; return { m: x.m, der: r.der, d: x.d, dugum: r.dugum };
}
export { klasikKok as _kok };
