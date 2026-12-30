// Cam Koridor'un kuralı: yedi sıra cam, her sırada çürüğü rakibin seçer. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge-hareket.mjs).
export const SIRA = 7, ANI = 4, digeri = r => r === 'A' ? 'B' : 'A';
/** Basamak: sn sıra başına süre, uc üç camlı (ikisi çürük) sıralar, karanlik ışık söner ve kendi tuzağını da göremezsin */
export const AYAR = [null, { sn: 9, uc: [], karanlik: 0 }, { sn: 6.5, uc: [], karanlik: 0 }, { sn: 7, uc: [2, 4, 6], karanlik: 0 }, { sn: 7, uc: [1, 3, 5, 6], karanlik: 1 }];
/** i. sıradaki cam sayısı; 7 ve sonrası beraberlik camıdır */
export const camSay = (bas, i) => i < SIRA && AYAR[bas].uc.includes(i) ? 3 : 2;
export const curukSay = (bas, i) => camSay(bas, i) - 1;
/** Gelen tuzağı geçerli hâle getir: tam curukSay kadar farklı cam. Eksik ya da bozuksa r ile tamamlanır */
export function tuzakDuzelt(l, bas, i, r) { const n = camSay(bas, i), k = curukSay(bas, i), y = [...new Set(Array.isArray(l) ? l : [])].filter(c => Number.isInteger(c) && c >= 0 && c < n).slice(0, k); while (y.length < k) { let c = Math.floor(r() * n); while (y.includes(c)) c = (c + 1) % n; y.push(c); } return y.sort(); }
export const duzenKur = (bas, r) => Array.from({ length: SIRA }, (_, i) => tuzakDuzelt(null, bas, i, r));
export const yeni = () => ({ i: 0, can: { A: SIRA, B: SIRA }, dus: { A: 0, B: 0 }, emin: { A: 1, B: 1 }, fener: { A: 1, B: 1 }, yer: { A: 0, B: 0 }, sonuc: [], k: undefined });
/** Bir sıra açıldı. x.A = {t: A'nın B için seçtiği çürükler, s: A'nın bastığı cam, e: eminim, f: fener yaktı}. Döner: {A:{dus, s, dogru, e, fark}, B:…} */
export function ac(s, bas, x, r = () => 0) {
  const i = s.i, n = camSay(bas, i), o = {}; for (const q of ['A', 'B']) {
    const t = tuzakDuzelt(x[digeri(q)]?.t, bas, i, r), a = x[q] || {}, p = Number.isInteger(a.s) && a.s >= 0 && a.s < n ? a.s : 0, dus = t.includes(p), e = !!(a.e && s.emin[q] > 0 && !a.f && i < SIRA), fark = dus ? (e ? -2 : -1) : e ? 1 : 0;
    if (e) s.emin[q]--; o[q] = { dus, s: p, t, dogru: [0, 1, 2].find(c => c < n && !t.includes(c)), e, fark };
  }
  for (const q of ['A', 'B']) { s.can[q] = Math.max(0, s.can[q] + o[q].fark); if (o[q].dus) s.dus[q]++; s.yer[q] = o[q].dogru / (n - 1); } s.sonuc.push(o); s.i++; s.k = biter(s); return o;
}
/** undefined: sürüyor, null: berabere, 'A'/'B': kazanan. Yetişilemeyecek fark açılınca kalan sıralar oynanmaz */
export function biter(s) {
  const f = s.can.A - s.can.B, k = f > 0 ? 'A' : 'B', g = digeri(k), kalan = SIRA - s.i; if (s.i < SIRA) return Math.abs(f) > kalan + (s.emin[k] > 0 ? 1 : 0) + (s.emin[g] > 0 ? 1 : 0) ? k : undefined;
  return f ? k : s.i >= SIRA + ANI ? null : undefined;
}
