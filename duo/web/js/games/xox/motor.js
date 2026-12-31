// XOX (Kaybolan) kuralları ve hesabı (saf). Kare 0..8 soldan sağa, yukarıdan aşağı. Oyuncu 0 (A, X) · 1 (B, O).
// Her oyuncunun en çok üç işareti durur; dördüncü konunca en eskisi kalkar. Gece yarısından önce kalkacak işaretin yerine de konabilir, sonra konamaz (bu, oyunu bitirmeye zorlar).
export const HAT = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], GECE = 17, SABAH = 40, MASKE = HAT.map(h => h.reduce((a, c) => a | 1 << c, 0));
export const yeni = bas => ({ n: 0, sira: bas, L: [[], []], kazanan: -1, hat: null, bitti: false }); // L[p]: işaretler, eskiden yeniye
export const uctu = (s, p) => s.L[p].length === 3 ? s.L[p][0] : -1; // bir sonraki hamlesinde kalkacak kare
export const gece = s => s.n >= GECE;
export function gecerli(s, c) { return !s.bitti && Number.isInteger(c) && c >= 0 && c < 9 && !s.L[1 - s.sira].includes(c) && (!s.L[s.sira].includes(c) || (c === uctu(s, s.sira) && !gece(s))); }
export const hamleler = s => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => gecerli(s, c));
export const hatBul = l => { const m = l.reduce((a, c) => a | 1 << c, 0); const i = MASKE.findIndex(h => (m & h) === h); return i < 0 ? null : HAT[i]; };
/** p'nin tek hamlede kazandıran kareleri */
export function tehdit(s, p) { const l = s.L[p], k = l.length === 3 ? l.slice(1) : l; if (k.length < 2) return []; const r = [], o = s.L[1 - p]; for (let c = 0; c < 9; c++) { if (o.includes(c) || k.includes(c) || (c === l[0] && l.length === 3 && gece(s))) continue; if (hatBul([...k, c])) r.push(c); } return r; }
/** Hamleyi uygular, olayı döndürür */
export function uygula(s, m) { const p = s.sira, once = tehdit(s, p), on = tehdit(s, 1 - p), l = s.L[p], e = { p, c: m.c, n: ++s.n, s: m.s, git: l.length === 3 ? l.shift() : -1 }; l.push(m.c); const h = hatBul(l); if (h) { s.kazanan = p; s.hat = h; s.bitti = e.bitti = true; } else { s.sira = 1 - p; if (s.n >= SABAH) s.bitti = e.bitti = e.sabah = true; e.kesti = on.includes(m.c); e.kacti = once.length > 0; e.uc = tehdit(s, p).length; e.gece = s.n === GECE; } return e; }

// ───────── hesap: derinliği sınırlı arama + hafıza ─────────
const R = Math.random, anah = (a, b, g) => (a.length > 0 ? a[0] + 1 : 0) + 10 * (a.length > 1 ? a[1] + 1 : 0) + 100 * (a.length > 2 ? a[2] + 1 : 0) + 1000 * (b.length > 0 ? b[0] + 1 : 0) + 1e4 * (b.length > 1 ? b[1] + 1 : 0) + 1e5 * (b.length > 2 ? b[2] + 1 : 0) + (g ? 1e6 : 0);
function ara(a, b, d, n, H) { // sırası gelen a. Değer: +kazanır, -kaybeder; hızlı bitiş daha değerli
  if (!d) return 0; const g = n >= GECE, k = anah(a, b, g) * 8 + d; const v0 = H.get(k); if (v0 !== undefined) return v0; const kal = a.length === 3 ? [a[1], a[2]] : a, mk = kal.reduce((x, c) => x | 1 << c, 0); let en = -99;
  for (let c = 0; c < 9; c++) { if (mk >> c & 1 || b.includes(c) || (g && a.length === 3 && c === a[0])) continue; const m = mk | 1 << c; if (kal.length === 2 && MASKE.includes(m)) { en = 10 + d; break; } }
  if (en < 0) for (let c = 0; c < 9; c++) { if (mk >> c & 1 || b.includes(c) || (g && a.length === 3 && c === a[0])) continue; const v = -ara(b, [...kal, c], d - 1, n + 1, H); if (v > en) en = v; if (en > 5) break; }
  H.set(k, en); return en;
}
/** Bot hamlesi. kolay: yakını görür ama sık dalar · orta: iki hamle ötesi · zor: derin hesap, arada gözünden kaçar */
export function sec(s, zor = 'orta') {
  const l = hamleler(s), a = s.L[s.sira], b = s.L[1 - s.sira]; if (s.n < 2) return zor === 'kolay' ? l[R() * l.length | 0] : l.includes(4) && R() < .55 ? 4 : l[R() * l.length | 0];
  const D = zor === 'zor' ? 7 : zor === 'orta' ? 3 : 2, dal = zor === 'zor' ? .05 : zor === 'orta' ? .15 : .34; if (R() < dal) { const kaz = tehdit(s, s.sira); return kaz.length && R() < .7 ? kaz[0] : l[R() * l.length | 0]; }
  const H = new Map(), kal = a.length === 3 ? a.slice(1) : a; let en = -99, sec = []; for (const c of l) { const yen = [...kal, c]; let v = hatBul(yen) ? 50 : -ara(b, yen, D - 1, s.n + 1, H); if (!v) v = (c === 4 ? .3 : c % 2 ? 0 : .12) + R() * .25 * (zor === 'zor' ? 1 : 2); if (v > en + 1e-6) { en = v; sec = [c]; } else if (Math.abs(v - en) < 1e-6) sec.push(c); } return sec[R() * sec.length | 0];
}
