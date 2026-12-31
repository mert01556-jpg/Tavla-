// Tavla kuralları: saf, yan etkisiz. Klasik tavla (V=0) ve Hapis (V=1).
// Konum: Int8Array(100). Her tarafın pulları KENDİ gözünden “uzaklık” (r) ile durur: r=0 kendi evindeki 1. hane … r=23 en uzak hane, r=24 kırık (bar).
//   [0..24] A’nın pulları · [25..49] B’nin pulları · [50..73] A’nın hapisteki pulları · [74..97] B’ninkiler · [98],[99] toplanan pullar
// Bir hane A için r ise B için 23−r’dir. side: 0 = A, 1 = B.
export const BAR = 24, OFF = -1;
export const M = (s, side, r) => s[side * 25 + r];
export const P = (s, side, r) => s[50 + side * 24 + r];
export const toplanan = (s, side) => s[98 + side];

export function baslangic(V = 0) {
  const s = new Int8Array(100);
  for (let k = 0; k < 2; k++) { const o = k * 25; if (V) s[o + 23] = 15; else { s[o + 23] = 2; s[o + 12] = 5; s[o + 7] = 3; s[o + 5] = 5; } }
  return s;
}
/** En gerideki pulun uzaklığı (yoksa −1) */
export function enUzak(s, side) { const o = side * 25, p = 50 + side * 24; if (s[o + 24]) return 24; for (let r = 23; r >= 0; r--) if (s[o + r] || s[p + r]) return r; return -1; }
/** Kalan mesafe toplamı (pip) */
export function mesafe(s, side) { let n = 0; for (let r = 0; r < 25; r++) n += s[side * 25 + r] * (r + 1); for (let r = 0; r < 24; r++) n += s[50 + side * 24 + r] * (r + 1); return n; }

/** Tek pul, tek zar. Yasaksa null; yoksa yeni konum. */
export function oyna(s, side, r, d, V = 0) {
  const o = side * 25, oo = 25 - o; if (!s[o + r] || (r !== 24 && s[o + 24])) return null; const t = r - d;
  if (t >= 0) { const c = s[oo + 23 - t]; if (c >= 2 || (c >= 1 && s[50 + side * 24 + t])) return null; }
  else { const u = enUzak(s, side); if (u > 5 || (t < -1 && u > r)) return null; }
  const n = s.slice(); n[o + r]--;
  if (V && r < 24 && !n[o + r]) { const q = 50 + (1 - side) * 24 + 23 - r; if (n[q]) { n[q] = 0; n[oo + 23 - r]++; } } // hapisteki pul kurtulur
  if (t < 0) n[98 + side]++; else { n[o + t]++; const q = oo + 23 - t; if (n[q] === 1) { n[q] = 0; if (V) n[50 + (1 - side) * 24 + 23 - t] = 1; else n[oo + 24]++; } }
  return n;
}
/** Bu adım rakip pulu kırar mı / hapseder mi? */
export const kirar = (s, side, r, d) => { const t = r - d; return t >= 0 && s[(1 - side) * 25 + 23 - t] === 1; };

const derin = new Map();
function derinlik(s, side, left, V) {
  if (!left.length) return 0; const k = V + '|' + side + '|' + left + '|' + s; let b = derin.get(k); if (b !== undefined) return b; b = 0;
  dis: for (const d of new Set(left)) { const kal = eksilt(left, d); for (let r = 24; r >= 0; r--) { const n = oyna(s, side, r, d, V); if (!n) continue; b = Math.max(b, 1 + derinlik(n, side, kal, V)); if (b === left.length) break dis; } }
  if (derin.size > 20000) derin.clear(); derin.set(k, b); return b;
}
export const eksilt = (left, d) => { const i = left.indexOf(d), a = left.slice(); if (i >= 0) a.splice(i, 1); return a; };
export const zarlar = d => d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : [d[0], d[1]];

/** Şu an oynanabilecek adımlar: [{r, t, d}] — “mümkünse iki zar da oynanır, yalnız biri oynanıyorsa büyüğü” kuralı uygulanmıştır. */
export function adimlar(s, side, left, V = 0) {
  const max = derinlik(s, side, left, V); if (!max) return []; let l = [];
  for (const d of new Set(left)) { const kal = eksilt(left, d); for (let r = 24; r >= 0; r--) { const n = oyna(s, side, r, d, V); if (n && 1 + derinlik(n, side, kal, V) === max) l.push({ r, t: Math.max(OFF, r - d), d }); } }
  if (max === 1 && left.length === 2 && left[0] !== left[1]) { const b = Math.max(...l.map(x => x.d)); l = l.filter(x => x.d === b); }
  return l;
}
/** Bir pulun gidebileceği bütün yerler: Map(hedef → adım listesi). Birden çok zarla giden yollar da dahil; kıran yol yeğlenir. */
export function hedefler(s, side, left, r0, V = 0) {
  const out = new Map(), git = (s, left, r, yol, kir) => {
    for (const a of adimlar(s, side, left, V)) { if (a.r !== r) continue; const n = oyna(s, side, r, a.d, V), k = kir + (kirar(s, side, r, a.d) ? 1 : 0), y = [...yol, a], o = out.get(a.t);
      if (!o || y.length < o.length || (y.length === o.length && k > o.kir) || (y.length === o.length && a.t === OFF && !yol.length && a.d < o[0].d)) { y.kir = k; out.set(a.t, y); }
      if (a.t >= 0) git(n, eksilt(left, a.d), a.t, y, k); } };
  git(s, left, r0, [], 0); return out;
}
/** Botun bakacağı bütün farklı oynayışlar: [{s, m:[[r,t,d]…]}] */
export function oynayislar(s, side, d, V = 0) {
  const best = { n: 0, map: new Map() }, gez = (s, left, i, yol, sonR, cift) => {
    let any = false; if (i < left.length) for (let r = cift ? sonR : 24; r >= 0; r--) { const n = oyna(s, side, r, left[i], V); if (n) { any = true; gez(n, left, i + 1, [...yol, [r, Math.max(OFF, r - left[i]), left[i]]], r, cift); } }
    if (!any) { if (yol.length > best.n) { best.n = yol.length; best.map.clear(); } if (yol.length === best.n) { const k = String.fromCharCode(...s.map(x => x + 1)); if (!best.map.has(k)) best.map.set(k, { s, m: yol }); } } };
  if (d[0] === d[1]) gez(s, zarlar(d), 0, [], 24, true);
  else { const b = Math.max(...d), k = Math.min(...d); gez(s, [b, k], 0, [], 24); gez(s, [k, b], 0, [], 24); if (best.n === 1) { let l = [...best.map.values()]; if (l.some(x => x.m[0][2] === b)) l = l.filter(x => x.m[0][2] === b); return l; } }
  return [...best.map.values()];
}
/** Hamleyi baştan sona uygula ve denetle. Yasadışıysa null */
export function uygula(s, side, d, m, V = 0) {
  let left = zarlar(d); for (const [r, , z] of m) { if (!adimlar(s, side, left, V).some(a => a.r === r && a.d === z)) return null; s = oyna(s, side, r, z, V); left = eksilt(left, z); }
  return derinlik(s, side, left, V) ? null : s;
}
/** `side` az önce oynadı. null = sürüyor; {w:0|1|null, p:1|2, mars} */
export function sonuc(s, side, V = 0) {
  if (s[98 + side] === 15) return { w: side, p: s[99 - side] ? 1 : 2, mars: !s[99 - side] };
  if (V) { const ben = s[50 + side * 24 + 23], o = s[50 + (1 - side) * 24 + 23]; if (ben && o) return { w: null, p: 0 }; if (o && !s[side * 25 + 23]) return { w: side, p: 2, mars: true, ana: true }; if (ben && !s[(1 - side) * 25 + 23]) return { w: 1 - side, p: 2, mars: true, ana: true }; }
  return null;
}
/** Hiç temas kalmadı mı (yarış) */
export const yaris = s => enUzak(s, 0) + enUzak(s, 1) < 23;
export const evde = (s, side) => enUzak(s, side) <= 5;
/** Evde kapalı hane sayısı ve en uzun kapı dizisi */
export function kapilar(s, side) { let ev = 0, dizi = 0, u = 0; for (let r = 0; r < 24; r++) { const c = s[side * 25 + r], k = c >= 2 || (c >= 1 && s[50 + (1 - side) * 24 + 23 - r]); if (k) { if (r < 6) ev++; u++; dizi = Math.max(dizi, u); } else u = 0; } return { ev, dizi }; }

// ---------- zar adları (geleneksel Farsça-Türkçe söyleyiş) ----------
const AD = { 11: 'Hepyek', 22: 'Dubara', 33: 'Dü se', 44: 'Dört cihar', 55: 'Dü beş', 66: 'Dü şeş', 65: 'Şeşbeş', 64: 'Şeş cihar', 63: 'Şeş-ü se', 62: 'Şeş-i dü', 61: 'Şeş-i yek', 54: 'Cihar-ı penç', 53: 'Penç-ü se', 52: 'Penç-i dü', 51: 'Penç-i yek', 43: 'Cihar-ı se', 42: 'Cihar-ı dü', 41: 'Cihar-ı yek', 32: 'Seba-i dü', 31: 'Se yek', 21: 'Yek-i dü' };
export const zarAdi = (a, b) => AD[Math.max(a, b) * 10 + Math.min(a, b)];
export const TEK = ['', 'Yek', 'Dü', 'Se', 'Cihar', 'Penç', 'Şeş'];
