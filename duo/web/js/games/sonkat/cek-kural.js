// Birini Çek'in kuralı ve düşünen tarafı. 0 taş, 1 kâğıt, 2 makas. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge-kart.mjs).
// İki farklı el göster, birini çek: kalanlar dövüşür. Yenilen kendi panosundan bir şalter indirir; birinde arıza var. İki lambası sönen kaybeder.
export const digeri = r => r === 'A' ? 'B' : 'A', AD = ['Taş', 'Kâğıt', 'Makas'], LAMBA = 2, BERABER = 3;
/** Basamak: sec el seçme süresi, cek çekme süresi, tekrar: aynı ikili art arda yasak, golge: seçim rakibe görünür */
export const AYAR = [null, { sec: 7, cek: 3.6, tekrar: 1, golge: 0 }, { sec: 5, cek: 2.4, tekrar: 1, golge: 0 }, { sec: 5, cek: 2.4, tekrar: 0, golge: 0 }, { sec: 5, cek: 3.2, tekrar: 0, golge: 1 }];
/** Panodaki şalter sayısı: ilk pano 5, yenisi 4 */
export const salterSay = no => no ? 4 : 5;
export const yener = (a, b) => (a - b + 3) % 3 === 1, kim = (a, b) => a === b ? null : yener(a, b) ? 'A' : 'B';
export const yeni = () => ({ el: -1, A: null, B: null, son: null, lamba: { A: LAMBA, B: LAMBA }, pano: { A: 0, B: 0 }, inik: { A: [], B: [] }, borc: { A: 0, B: 0 }, eski: { A: null, B: null }, ber: 0, uzat: 0, kazanan: null });
export const ayni = (a, b) => a && b && a.length === b.length && a.every(x => b.includes(x));
export const ikiliGecerli = (l, s, r, bas) => Array.isArray(l) && l.length === 2 && l[0] !== l[1] && l.every(x => x === 0 || x === 1 || x === 2) && (AYAR[bas].tekrar || !ayni(l, s.eski[r]));
/** Kalan ellerin sonucu; borc: kimin şalter indireceği */
export function sonuc(s, a, b) { const k = kim(a, b); s.son = { A: a, B: b, k }; s.eski = { A: s.A, B: s.B }; if (k) { s.ber = 0; s.borc[digeri(k)] = 1; } else if (++s.ber >= BERABER) { s.ber = 0; s.borc.A = s.borc.B = 1; s.son.iki = true; } return s.son; }
/** Şalter: c arızalı mı. Arızada lamba söner, pano yenilenir. Kazanan, bütün borçlar ödenince belli olur */
export function indir(s, r, i, c) { s.borc[r] = 0; if (c) { s.lamba[r]--; s.pano[r]++; s.inik[r] = []; } else s.inik[r].push(i); if (s.borc.A || s.borc.B) return s; const a = s.lamba; if (a.A <= 0 && a.B <= 0) { a.A = a.B = 1; s.uzat++; } else if (a.A <= 0) s.kazanan = 'B'; else if (a.B <= 0) s.kazanan = 'A'; return s; }
/** Şalter sırası: ikisi de borçluysa elden ele değişir */
export const sirada = s => { const l = s.el % 2 ? 'BA' : 'AB'; return s.borc[l[0]] ? l[0] : s.borc[l[1]] ? l[1] : null; };
/* ---------- düşünen taraf ---------- */
/** 2×2 sıfır toplamlı oyun: [benim ellerim] × [onun elleri] → benim ilk elimi tutma olasılığı, onun ilkini tutma olasılığı */
export function denge(b, o) { const m = b.map(x => o.map(y => x === y ? 0 : yener(x, y) ? 1 : -1)), mx = [Math.min(...m[0]), Math.min(...m[1])], my = [Math.max(m[0][0], m[1][0]), Math.max(m[0][1], m[1][1])]; if (Math.max(...mx) === Math.min(...my)) return { p: mx[0] > mx[1] ? 1 : mx[0] < mx[1] ? 0 : (m[0][0] + m[0][1] > m[1][0] + m[1][1] ? 1 : m[0][0] + m[0][1] < m[1][0] + m[1][1] ? 0 : .5), q: my[0] < my[1] ? 1 : my[0] > my[1] ? 0 : (m[0][0] + m[1][0] < m[0][1] + m[1][1] ? 1 : m[0][0] + m[1][0] > m[0][1] + m[1][1] ? 0 : .5) }; const d = m[0][0] - m[0][1] - m[1][0] + m[1][1]; return { p: (m[1][1] - m[1][0]) / d, q: (m[1][1] - m[0][1]) / d }; }
/** Hangi elim kalsın (0|1). h: rakibin alışkanlığı {uy: dengeye uydu, ters}; r: rng */
export function kalanSec(b, o, zeka, h, r) { const D = denge(b, o), kaz = (x, y) => x === y ? 0 : yener(x, y) ? 1 : -1; if (zeka === 'kolay') return r() < .5 ? 0 : r() < D.p ? 0 : 1; let q = .5; if (zeka === 'zor') { const y = duz(o, b), u = (h.uy + 1.5) / (h.uy + h.ters + 3); if (y < 0 || Math.abs(u - .5) < .12 || r() < .25) return r() < D.p ? 0 : 1; q = y === 0 ? u : 1 - u; } const e = [0, 1].map(i => q * kaz(b[i], o[0]) + (1 - q) * kaz(b[i], o[1])); return Math.abs(e[0] - e[1]) < .02 ? (r() < .5 ? 0 : 1) : e[0] > e[1] ? 0 : 1; }
export const aliskanlik = () => ({ uy: 0, ters: 0 });
/** Düz akıl: karşısı yazı tura atıyormuş gibi en iyi el (0|1), kararsızsa -1 */
export function duz(b, o) { const e = [0, 1].map(i => (kz(b[i], o[0]) + kz(b[i], o[1])) / 2); return Math.abs(e[0] - e[1]) < .02 ? -1 : e[0] > e[1] ? 0 : 1; }
const kz = (x, y) => x === y ? 0 : yener(x, y) ? 1 : -1;
/** Açılan elden ders: rakip düz akılla mı oynadı */
export function ogren(h, onun, benim, kaldi) { const y = duz(onun, benim); if (y >= 0) onun.indexOf(kaldi) === y ? h.uy++ : h.ters++; }
export function ikiliSec(s, ben, bas, zeka, r) { let l = [[0, 1], [1, 2], [0, 2]]; if (!AYAR[bas].tekrar) l = l.filter(x => !ayni(x, s.eski[ben])); const x = [...l[Math.floor(r() * l.length)]]; return r() < .5 ? x : x.reverse(); }
