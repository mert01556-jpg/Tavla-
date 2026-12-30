// Dokuz delik, üç dünya. Ölçüler: [x, ileri]; ileri + yöndedir (sahnede −z). Her deliğin TEK fikri vardır.
// zemin: {p: çokgen, h, e:[eğimX, eğimİleri]} | {k:[x,ileri] başlangıç, L, w, a, pr: profil} | {o: merkez, R, pr: ışınsal profil}   y: yüzey (cim, buz, tahta, kar)
import { derle } from './fizik.js';
const W = .07;
/** Çim kenarından dışa kaydırılmış duvar zincirleri. ac: duvarsız kenarların sırası */
export function kenar(l, ac = [], r = W, ek = {}) {
  let alan = 0; const n = l.length; for (let i = 0; i < n; i++) { const a = l[i], b = l[(i + 1) % n]; alan += a[0] * b[1] - b[0] * a[1]; } const s = alan > 0 ? 1 : -1;
  const nor = i => { const a = l[i], b = l[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d * s, -(b[0] - a[0]) / d * s]; }, acik = i => ac.includes((i + n) % n);
  const uc = i => { const N = nor((i + n - 1) % n), M = nor(i % n), v = l[i % n], a = acik(i - 1), b = acik(i); if (a && b) return null; if (a) return [v[0] + M[0] * r, v[1] + M[1] * r]; if (b) return [v[0] + N[0] * r, v[1] + N[1] * r]; const k = r / (1 + N[0] * M[0] + N[1] * M[1]); return [v[0] + (N[0] + M[0]) * k, v[1] + (N[1] + M[1]) * k]; };
  if (!ac.length) return [{ n: l.map((_, i) => uc(i)), kapali: 1, r, ...ek }]; const out = []; let z = null, b0 = 0; while (!acik(b0 - 1)) b0++;
  for (let j = 0; j < n; j++) { const i = (b0 + j) % n; if (acik(i)) { z = null; continue; } if (!z) out.push(z = { n: [uc(i)], r, ...ek }); z.n.push(uc((i + 1) % n)); } return out;
}
const kutu = (x0, f0, x1, f1, r = .05, ek) => ({ n: [[x0 + r, f0 + r], [x1 - r, f0 + r], [x1 - r, f1 - r], [x0 + r, f1 - r]], kapali: 1, r, ...ek });
const direk = (x, f, r, ek) => ({ n: [[x, f], [x + .001, f]], r, ...ek });
const daire = (x, f, r, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [x + r * Math.cos(a), f + r * Math.sin(a)]; });
const kemer = (L, H, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return [L * i / n, H * (1 - t * t)]; });
const takla = (f0, x1, R, on = .2, n = 40) => { const l = [[0, f0 - on, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; l.push([x1 * i / n, f0 + R * Math.sin(a), R - R * Math.cos(a)]); } l.push([x1, f0 + on, 0]); return l; };

const K1 = [[-.8, -.5], [.8, -.5], [.8, 3.2], [3.7, 3.2], [3.7, 4.9], [.55, 4.9], [-.8, 3.55]];
const K2 = [[-.8, -.5], [.8, -.5], [.8, 5.3], [1.25, 5.8], [1.25, 8], [.7, 8.55], [-.7, 8.55], [-1.25, 8], [-1.25, 5.8], [-.8, 5.3]];
const K3a = [[-.8, -.5], [.8, -.5], [.8, 2.9], [-.8, 2.9]], K3b = [[-1.7, 5.1], [1.7, 5.1], [1.7, 7.3], [1.1, 7.9], [-1.1, 7.9], [-1.7, 7.3]];
const K4a = [[-.95, -.5], [1.15, -.5], [2.05, .4], [2.05, 2.4], [-.95, 2.4]], K4b = [[-.95, 5.2], [2.05, 5.2], [2.05, 7.4], [1.45, 8], [-.95, 8]];
const K5a = [[-1.4, .1], [-.8, -.5], [.8, -.5], [1.4, .1], [1.4, 3.4], [-1.4, 3.4]], K5b = [[-1.6, 5.2], [1.6, 5.2], [1.6, 7.3], [1, 7.9], [-1, 7.9], [-1.6, 7.3]];
const K6 = [[-.75, -.5], [.75, -.5], [.75, 3.2], [.95, 3.5], [2.2, 4.75], [2.2, 6.6], [1.25, 7.8], [-1.25, 7.8], [-2.2, 6.6], [-2.2, 4.75], [-.95, 3.5], [-.75, 3.2]];
const K7a = [[-.7, -.5], [.7, -.5], [.7, 1.5], [-.7, 1.5]], K7b = [[-.7, 1.5], [.7, 1.5], [1.7, 2.5], [1.7, 6.4], [.9, 7.2], [-.9, 7.2], [-1.7, 6.4], [-1.7, 2.5]];
const K8 = [[-.8, -.5], [.8, -.5], [.8, 1.7], [.56, 2.3], [.56, 3.9], [1.35, 4.7], [1.35, 7.5], [.75, 8.1], [-.75, 8.1], [-1.35, 7.5], [-1.35, 4.7], [-.24, 3.9], [-.24, 2.6], [-.8, 1.7]];
const K9a = [[-1.9, -.5], [.9, -.5], [.9, 2.85], [-1.9, 2.85]], K9b = [[-1.9, 4.1], [1.5, 4.1], [1.5, 7.2], [.9, 7.8], [-1.3, 7.8], [-1.9, 7.2]];

export const TEMALAR = { bahce: { ad: 'Ada Bahçesi', alt: 'Güneşli bir ada, deniz kokusu', ic: 'sun' }, fener: { ad: 'Fener Gecesi', alt: 'Yüzen fenerler, ay ışığı', ic: 'moon' }, cati: { ad: 'Karlı Çatılar', alt: 'Şehrin tepesinde kar', ic: 'cloud' } };
export const DELIKLER = [
  { id: 'kose', tema: 'bahce', ad: 'Köşe Dönüşü', fikir: 'Çapraz duvara vur, top köşeyi kendi dönsün', par: 2, tee: [0, 0], cup: [2.9, 4.1], yol: [[0, 0], [.1, 3.9], [2.9, 4.1]], bak: [[0, 0], [.4, 3.4], [2.6, 4.1]],
    zemin: [{ p: K1 }], duvar: kenar(K1) },
  { id: 'degirmen', tema: 'bahce', ad: 'Değirmen', fikir: 'Kanatlar açılınca kapıdan geçir', par: 2, tee: [0, 0], cup: [0, 7.3], yol: [[0, 0], [0, 4.4], [0, 7.3]],
    zemin: [{ p: K2 }, { k: [0, 3], L: 2, w: 1.6, pr: [[0, 0], [1.02, .13], [2, 0]], yum: .1 }], duvar: [...kenar(K2), kutu(-.86, 3.95, -.19, 4.75), kutu(.19, 3.95, .86, 4.75)],
    pervane: [{ x: 0, y: 1.16, f: 3.78, boy: 1.0, r: .055, kol: 4, sure: 5.6 }] },
  { id: 'kayik', tema: 'bahce', ad: 'Sandal Sefası', fikir: 'Sandal yanaşınca topu üstüne bindir', par: 3, tee: [0, 0], cup: [-.8, 6.8, -.22], su: -.42, yol: [[0, 0], [0, 2.8], [0, 5.3], [-.8, 6.8]],
    zemin: [{ p: K3a }, { p: K3b, h: -.22 }, { k: [0, 2.86], L: 2.32, w: .8, pr: [[0, 0], [2.32, -.21]], y: 'tahta', m: 0 }], hareket: [{ x: .85, sure: 5.2 }],
    duvar: [...kenar(K3a, [2]), ...kenar(K3b, [0]), { n: [[-.45, 2.98], [-.45, 5.02]], r: .05, m: 0, tip: 'sandal' }, { n: [[.45, 2.98], [.45, 5.02]], r: .05, m: 0, tip: 'sandal' }] },
  { id: 'kopru', tema: 'fener', ad: 'Kambur Köprü', fikir: 'Dar kemerden kısa yol, geniş köprüden güvenli yol', par: 2, tee: [0, 0], cup: [0, 6.9], yol: [[0, 0], [0, 6.9]], su: -.42,
    zemin: [{ p: K4a }, { p: K4b }, { k: [0, 2.3], L: 3, w: .62, pr: kemer(3, .34), yum: .16, y: 'tahta' }, { k: [1.55, 2.34], L: 2.92, w: .74, pr: [[0, 0], [2.92, 0]], y: 'tahta' }],
    duvar: [...kenar(K4a, [3]), ...kenar(K4b, [0]), { n: [[1.13, 2.46], [1.13, 5.14]], r: .05, tip: 'korkuluk' }, { n: [[1.97, 2.46], [1.97, 5.14]], r: .05, tip: 'korkuluk' }, direk(.95, 6.15, .2, { tip: 'fener' })] },
  { id: 'ejder', tema: 'fener', ad: 'Ejder Tüneli', fikir: 'Üç ağız: altın olan deliğe çıkar, kırmızı olan geri tükürür', par: 2, tee: [-.45, 0], cup: [0, 6.9], yol: [[-.45, 0], [0, 3.4], [0, 5.3], [0, 6.9]],
    zemin: [{ p: K5a }, { p: [[-1.4, 3.4], [1.4, 3.4], [1.4, 3.7], [-1.4, 3.7]] }, { p: K5b }, { k: [0, 2.2], L: 1.45, w: .56, pr: [[0, 0], [.85, .2], [1.45, .2]], yum: .1 }],
    duvar: [...kenar(K5a, [4]), ...kenar(K5b), { n: [[-1.4, 3.47], [-1.13, 3.47]], r: .07, tip: 'gizli' }, { n: [[-.77, 3.47], [-.19, 3.47]], r: .07, tip: 'gizli' }, { n: [[.19, 3.47], [.77, 3.47]], r: .07, tip: 'gizli' }, { n: [[1.13, 3.47], [1.4, 3.47]], r: .07, tip: 'gizli' }, { n: [[-1.3, 3.75], [1.3, 3.75]], r: .1, tip: 'gizli' }],
    ray: [{ n: [[0, 3.42, .2], [0, 4.4, .16], [0, 5.34, 0]], r: .19, tek: 1, kayip: .62, enaz: 1.25, encok: 3.2, s1: .1 }, { n: [[-.95, 3.42, 0], [-1.05, 4.4, 0], [-1.2, 5.34, 0]], r: .19, tek: 1, kayip: .62, enaz: 1.1, encok: 2, s1: .1 }, { n: [[.95, 3.42, 0], [.9, 4.1, 0], [0, 4.5, 0], [-1.3, 4, 0], [-1.9, 3, 0], [-1.85, 1.9, 0], [-1.3, 1.55, 0]], r: .19, tek: 1, kayip: .7, enaz: 1.9, encok: 2.4, s1: .1, geri: 1 }] },
  { id: 'yanardag', tema: 'fener', ad: 'Uyuyan Yanardağ', fikir: 'Delik kraterde: tırmanacak kadar hızlı, taşmayacak kadar yavaş', par: 3, tee: [0, 0], cup: [0, 5.7, .28], yol: [[0, 0], [0, 5.7]],
    zemin: [{ p: K6 }, { o: [0, 5.7], R: 1.45, pr: [[0, .28], [.15, .28], [.44, .37], [1.45, 0]], yum: .09 }], duvar: kenar(K6) },
  { id: 'buz', tema: 'cati', ad: 'Buz Pisti', fikir: 'Buzda top durmaz, yumuşak vur; halı tutar', par: 3, tee: [0, 0], cup: [-.55, 5.6], yol: [[0, 0], [.6, 3], [-.55, 5.6]],
    zemin: [{ p: K7a }, { p: daire(-.55, 5.6, .78) }, { p: K7b, y: 'buz' }], duvar: [...kenar(K7a, [2]), ...kenar(K7b, [0]), direk(-.32, 3.35, .24, { tip: 'kardan', e: .8 }), direk(1.02, 4.6, .24, { tip: 'kardan', e: .8 })] },
  { id: 'takla', tema: 'cati', ad: 'Takla', fikir: 'Halkayı dönmek için güçlü vur', par: 2, tee: [0, 0], cup: [0, 7, .34], yol: [[0, 0], [0, 2.9], [.36, 3.3], [.3, 4.9], [0, 7]],
    zemin: [{ p: [[-.8, -.5], [.8, -.5], [.8, 1.7], [.56, 2.3], [.56, 3.95], [-.24, 3.95], [-.24, 2.6], [-.8, 1.7]] }, { p: [[-1.35, 5], [1.35, 5], [1.35, 7.5], [.75, 8.1], [-.75, 8.1], [-1.35, 7.5]], h: .34 }, { k: [0, 3.9], L: 1.12, w: 2.7, gor: [[0, -.24, .56], [.8, -1.35, 1.35], [1.12, -1.35, 1.35]], pr: [[0, 0], [1.1, .34], [1.12, .34]], yum: .12 }],
    duvar: [...kenar(K8), { n: [[-.24, 3.2], [.15, 3.2], [.15, 3.45]], r: .04, tip: 'gizli' }], ray: [{ n: takla(3.1, .36, .5), r: .2, g: 6, s1: .9, kayip: .94, mer: [3.1, .5], yar: .5, dz: .2 }] },
  { id: 'atlayis', tema: 'cati', ad: 'Çatıdan Çatıya', fikir: 'Rampadan uç ya da kalastan usul usul geç', par: 3, tee: [0, 0], cup: [.3, 6.7, -.1], su: -1.4, yol: [[0, 0], [0, 4.2], [.3, 6.7]],
    zemin: [{ p: K9a }, { p: K9b, h: -.1 }, { k: [0, 1.85], L: 1, w: 1, pr: [[0, 0], [.14, 0], [1, .25]], yum: .14, y: 'tahta' }, { k: [-1.45, 2.78], L: 1.4, w: .4, pr: [[0, 0], [1.4, -.1]], y: 'tahta' }], duvar: [...kenar(K9a, [2]), ...kenar(K9b, [0])] },
];
const kasa = new Map();
export const parkur = i => { if (!kasa.has(i)) kasa.set(i, derle(DELIKLER[i])); return kasa.get(i); };
/** Maçın delik sırası. p: {delik: 3|6|9, dunya: 'karisik'|tema} */
export function sira(p, rnd) {
  const T = Object.keys(TEMALAR), n = +p.delik || 3, g = t => DELIKLER.map((d, i) => d.tema === t ? i : -1).filter(i => i >= 0); if (n >= 9) { const b = T.indexOf(p.dunya); return [...T.slice(Math.max(0, b)), ...T.slice(0, Math.max(0, b))].flatMap(g); }
  if (T.includes(p.dunya)) { const b = T.indexOf(p.dunya); return Array.from({ length: n / 3 }, (_, k) => g(T[(b + k) % 3])).flat(); }
  return T.flatMap(t => { const l = g(t); for (let i = 2; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, n / 3); });
}
