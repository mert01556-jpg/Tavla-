// Taş Sür kuralları (saf, DOM'suz). Taş kimliği: oyuncu*10 + rakam(0..K-1); LIMON boş taştır, KAPALI yüzü henüz açılmamış taş.
// Kapalı taşların ne olduğunu hiçbir telefon bilmez: taş açılacağı an kurucu, ortada kalan taşlardan çeker (a/<el>/<n>). Bu, desteyi baştan karıştırmakla aynı olasılıktır.
export const LIMON = 90, KAPALI = -1, SIRA = 4;
/** Tahta boyları: K sütun, G kilit kazandırır */
export const BOY = { klasik: { K: 8, G: 6, ad: 'Klasik' }, hizli: { K: 6, G: 4, ad: 'Hızlı' } };
export const sahip = t => t >= 0 && t < LIMON ? t / 10 | 0 : -1, rakam = t => t % 10;

/** Yeni el. bas: başlayan (0 A, 1 B). hak: oyuncu başına takas */
export const yeni = ({ K = 8, G = 6, hak = 2, bas = 0 } = {}) => ({
  K, G, n: 0, sira: bas, faz: 'it', el: LIMON, ilk: true, // faz: it (eldeki taş itilecek) | ac (düşen taş kurucudan bekleniyor) | karar (rakibin taşı düştü: ver ya da takas) | son
  T: [0, 1].map(() => Array.from({ length: K }, () => Array(SIRA).fill(KAPALI))), kilit: [Array(K).fill(false), Array(K).fill(false)], hak: [hak, hak], zincir: 0, kazanan: -1,
  ist: { it: [0, 0], zin: [0, 0], tak: [0, 0], tur: 1 },
});
export const kilitli = (s, p) => s.kilit[p].reduce((a, x) => a + x, 0);
/** Eldeki taş hangi alana itilir: limon ilk hamlede kendi alanına, sonra rakibinkine */
export const hedefAlan = s => s.el === LIMON && !s.ilk ? 1 - s.sira : s.sira;
/** p'nin c sütununda yerini bulmuş taş sayısı */
export const dolu = (s, p, c) => s.T[p][c].reduce((a, t) => a + (t === p * 10 + c), 0);
export const kapaliVar = (s, p) => s.T[p].some(k => k.includes(KAPALI));
export const uygunSutunlar = s => { if (s.faz !== 'it') return []; if (s.el !== LIMON) return [rakam(s.el)]; const p = hedefAlan(s); return s.kilit[p].flatMap((k, c) => k ? [] : [c]); };
export const takasOlur = s => s.faz === 'karar' && s.hak[s.sira] > 0 && kapaliVar(s, s.sira);

export function gecerli(s, m) {
  if (!m) return false;
  if (m.t === 'it') return s.faz === 'it' && uygunSutunlar(s).includes(m.c);
  if (m.t === 'ver') return s.faz === 'karar';
  if (m.t === 'tk') return takasOlur(s) && s.T[s.sira][m.c]?.[m.r] === KAPALI;
  return false;
}
/** Kurucu çekecek mi: hamle kapalı bir taşı ortaya çıkarıyor (kazandıran itişte gerek yok) */
export const acilacak = s => s.faz === 'ac';
/** Ortada kalan kapalı taşlardan biri. r: 0..1 */
export function cek(s, r = Math.random()) {
  const say = new Map(); for (let p = 0; p < 2; p++) for (let c = 0; c < s.K; c++) say.set(p * 10 + c, SIRA); const gor = t => { if (t >= 0 && t < LIMON) say.set(t, say.get(t) - 1); };
  for (const a of s.T) for (const k of a) for (const t of k) gor(t); gor(s.el); const l = []; for (const [t, n] of say) for (let i = 0; i < n; i++) l.push(t); return l[Math.min(l.length - 1, r * l.length | 0)];
}
/** Açılan/düşen taşın sonucu: kendi rengi → zincir, limon → yine sende, rakibin → karar */
function dustu(s, t) { s.el = t; const q = sahip(t); s.faz = q === 1 - s.sira ? 'karar' : 'it'; }
/** Hamleyi uygular, olayı döndürür. Kapalı taş çıktıysa faz 'ac' olur; ardından ac(s, taş) çağrılır. */
export function uygula(s, m) {
  const p = s.sira, e = { t: m.t, p, n: ++s.n, tas: s.el, at: m.at, s: m.s };
  if (m.t === 'it') {
    const q = e.alan = hedefAlan(s), k = s.T[q][m.c]; e.c = m.c; e.ilk = s.ilk; s.ilk = false; e.dusen = k.pop(); k.unshift(s.el); s.zincir++; e.zincir = s.zincir; s.ist.it[p]++; s.ist.zin[p] = Math.max(s.ist.zin[p], s.zincir);
    if (k.every(t => t === q * 10 + m.c)) { s.kilit[q][m.c] = true; e.kilit = true; e.kac = kilitli(s, q); if (e.kac >= s.G) { s.faz = 'son'; s.kazanan = q; s.el = null; e.bitti = true; return e; } }
    if (e.dusen === KAPALI) { s.faz = 'ac'; s.el = null; } else dustu(s, e.dusen);
  } else if (m.t === 'ver') { s.sira = 1 - p; s.faz = 'it'; e.zincir = s.zincir; s.zincir = 0; s.ist.tur++; }
  else if (m.t === 'tk') { e.c = m.c; e.r = m.r; s.T[p][m.c][m.r] = s.el; s.hak[p]--; s.ist.tak[p]++; s.faz = 'ac'; s.el = null; }
  return e;
}
/** Kurucunun çektiği taş */
export function ac(s, t) { dustu(s, t); return { t: 'ac', p: s.sira, tas: t, n: s.n }; }
/** Oyuncunun kazanmasına kalan en az taş (en ileri G sütun) */
export const kalan = (s, p) => Array.from({ length: s.K }, (_, c) => SIRA - dolu(s, p, c)).sort((a, b) => a - b).slice(0, s.G).reduce((a, b) => a + b, 0);
/** Kopya (bot düşünürken) */
export const kopya = s => structuredClone(s);
