// Kelime arayan akıl: bot ve otomatik oyuncu. Yalnız kendi ıstakasına ve açık tahtaya bakar.
import { sozluk, lower, upper } from '../../shared/sozluk.js';
import { bak, oynanir, puan, EL, orta, komsu, SESLI } from './motor.js';

export const AYAR = {
  kolay: { yay: .6, uz: 5, sec: [.18, .55], dusun: [6, 13], hizli: { uz: 5, yay: .6, ara: [9, 16] } },
  orta: { yay: .4, uz: 7, sec: [.09, .62], dusun: [5, 12], hizli: { uz: 6, yay: .35, ara: [7, 13] } },
  zor: { yay: .2, uz: 9, sec: [0, .1], dusun: [4, 10], hizli: { uz: 8, yay: .2, ara: [5, 10] } },
};
const nefes = () => new Promise(r => setTimeout(r, 0));

/** Elde kalanların değeri: sesli dengesi, tekrar, joker */
function kalan(l) { let v = 0, s = 0; const say = {}; for (const h of l) { if (h === '?') v += 14; if (SESLI.includes(h)) s++; say[h] = (say[h] || 0) + 1; if (say[h] > 1) v -= 2.4; if (puan(h) >= 7) v -= 2.2; } if (l.length) v -= Math.abs(s / l.length - .42) * l.length * 1.7; return v; }

/** Bütün yerleşimler, puanlı. dur(): true dönerse yarıda kes. Kare aralarında nefes alır, oyun takılmaz. */
export async function hamleler(s, p, { yay = 0, uz = 15 } = {}, dur) {
  const N = s.N, el = oynanir(s, p), ilk = s.tas.every(t => !t), cik = []; if (!el.length) return cik; const joker = el.includes('?');
  const dolu = [...s.tas].map(t => t ? lower(t.h) : ''), H = el.map(h => h === '?' ? '?' : lower(h)).join('');
  for (const d of [1, N]) for (let a = 0; a < N; a++) {
    const hc = i => d === 1 ? a * N + i : i * N + a, satir = Array.from({ length: N }, (_, i) => dolu[hc(i)]), dik = d === 1 ? N : 1;
    const capa = satir.map((c, i) => ilk ? hc(i) === orta(N) : !c && komsu(N, hc(i)).some(k => dolu[k])); if (!capa.some(Boolean)) continue;
    const izin = satir.map((c, i) => { if (c) return null; let u = '', x = ''; const poz = d === 1 ? a : a; for (let k = poz - 1; k >= 0; k--) { const h = dolu[hc(i) - (poz - k) * dik]; if (!h) break; u = h + u; } for (let k = poz + 1; k < N; k++) { const h = dolu[hc(i) + (k - poz) * dik]; if (!h) break; x += h; } return sozluk.capraz(u, x); });
    // ilk hamlede ve boş satırda çapaya kapalı hücreler: yerlestir capa ile süzer
    for (const y of sozluk.yerlestir(satir, H, { izin, capa, common: yay, enCokYeni: EL })) { if (y.kelime.length > uz || (ilk && y.yeni.length < 2)) continue; const koy = y.yeni.map(k => [hc(k.i), upper(k.h), k.joker ? 1 : 0]), b = bak(s, koy, p); if (b.ok) cik.push({ koy, p: b.p, k: b.ana, yildiz: b.yildiz.length, hepsi: b.kelimeler.map(x => x.k), b }); }
    await nefes(); if (dur?.()) return cik; if (joker) await nefes();
  }
  return cik;
}
const kalanEl = (el, koy) => { const l = el.slice(); for (const [, h, j] of koy) l.splice(l.indexOf(j ? '?' : h), 1); return l; };

/** Karar: {t:'k'|'d'|'p', …} */
export async function karar(s, p, zor = 'orta', rnd = Math.random, dur) {
  const A = AYAR[zor] || AYAR.orta; let l = await hamleler(s, p, A, dur); if (!l.length && zor !== 'zor') l = await hamleler(s, p, { yay: .15, uz: 8 }, dur); if (!l.length && zor !== 'kolay') l = await hamleler(s, p, {}, dur);
  if (zor === 'kolay') l = l.filter(x => x.koy.length < 6); // büyük bonusu acemi göremez
  if (l.length) {
    const el = s.el[p], sonlar = !s.torba.length; for (const x of l) { const kl = kalanEl(el, x.koy); x.v = x.p + (s.surpriz ? x.yildiz * 9 : 0) + (sonlar ? (kl.length ? 0 : 12) - 0 : zor === 'kolay' ? 0 : kalan(kl) * .8) - (x.koy.some(k => k[2]) && x.p < 25 && !sonlar ? 9 : 0); }
    l.sort((a, b) => b.v - a.v || (a.k < b.k ? -1 : 1)); const [a, b] = A.sec, i = Math.min(l.length - 1, Math.floor(l.length * (a + (b - a) * rnd() ** (zor === 'orta' ? 2.4 : 1)))), x = l[zor === 'orta' ? Math.min(i, 110) : i];
    if (zor === 'zor' && x.p < 9 && s.torba.length > 14 && rnd() < .5) return degis(s, p, rnd); return { t: 'k', p: x.koy, k: x.k, puan: x.p };
  }
  return s.torba.length >= EL ? degis(s, p, rnd) : { t: 'p' };
}
function degis(s, p, rnd) { const el = s.el[p], ses = el.filter(h => SESLI.includes(h)).length, cok = ses > el.length / 2, at = el.filter((h, i) => h !== '?' && (puan(h) >= 5 || el.indexOf(h) !== i || (cok ? SESLI.includes(h) : ses < 2 && !SESLI.includes(h)))); const i = (at.length ? at : el.filter(h => h !== '?')).slice(0, 5); return i.length ? { t: 'd', i } : { t: 'p' }; }

/** Mayın için can yakan bir kare: tahtaya değen, renkli karelere yakın */
export function mayinYeri(s, rnd = Math.random) { const N = s.N, l = []; for (let c = 0; c < N * N; c++) { if (s.tas[c] || s.yildiz.includes(c)) continue; const k = komsu(N, c); const v = k.filter(x => s.tas[x]).length * 3 + (s.kare[c] ? 3 : 0) + k.filter(x => s.kare[x]).length + rnd() * 4; if (k.some(x => s.tas[x])) l.push([v, c]); } l.sort((a, b) => b[0] - a[0]); return (l[Math.floor(rnd() * Math.min(5, l.length))] || [0, s.tas.findIndex(t => !t)])[1]; }
