// Cam Koridor botu: tuzak kurar, işaret eder (bazen yalan), rakibin alışkanlığını okur. Yalnız açılmış sıraları ve kendi tuzağını bilir.
import { SIRA, AYAR, camSay, curukSay, digeri, duzenKur, tuzakDuzelt } from './cam-kural.js';
export const duzen = (bas, zeka, r = Math.random) => { const d = duzenKur(bas, r); if (zeka === 'kolay') for (let i = 1; i < SIRA; i++) if (camSay(bas, i) === 2 && camSay(bas, i - 1) === 2 && r() < .45) d[i] = [1 - d[i - 1][0]]; return d; }; // kolay bot insan gibi hep sağ-sol değiştirir
/** Her camın sağlam olma puanı. sonuc: açılan sıralar; ben: rolüm; isaret: rakibin gösterdiği cam | null; gor: rakibin işaret geçmişi [{dogru:bool}] */
export function sec(sonuc, i, bas, ben, isaret, gor, zeka, r = Math.random) {
  const n = camSay(bas, i), p = new Array(n).fill(0), o = digeri(ben), g = zeka === 'kolay' ? .06 : zeka === 'orta' ? .15 : .7; const t2 = sonuc.map((x, j) => camSay(bas, j) === 2 ? x[ben].t[0] : null);
  if (n === 2) { let d = 0, dn = 0, sg = 0, sn = 0; for (let j = 0; j < t2.length; j++) { if (t2[j] == null) continue; sg += t2[j] ? 1 : -1; sn++; if (j && t2[j - 1] != null) { d += t2[j] !== t2[j - 1] ? 1 : -1; dn++; } }
    const son = t2[i - 1]; if (son != null && dn) { const e = d / (dn + 1.5); p[son] += e * g; p[1 - son] -= e * g; } if (sn > 1) { const e = sg / (sn + 2) * .6; p[1] -= e * g; p[0] += e * g; } }
  if (isaret != null) { const y = gor.filter(x => !x.dogru).length, k = gor.length, inan = zeka === 'kolay' ? .55 : (k - 2 * y) / (k + 2) * (zeka === 'zor' ? 1.1 : .8) + (k ? 0 : .12); p[isaret] += inan; }
  void o; for (let c = 0; c < n; c++) p[c] += (r() - .5) * (zeka === 'zor' ? .35 : .8); let e = 0; for (let c = 1; c < n; c++) if (p[c] > p[e]) e = c; const s = [...p].sort((a, b) => b - a); return { s: e, guven: s[0] - s[1] };
}
/** Rakibe gösterilecek cam: bazen doğru, bazen tuzak. null = susar */
export function goster(tuzak, bas, i, zeka, r = Math.random) { if (r() > (zeka === 'kolay' ? .45 : .72)) return null; const n = camSay(bas, i), iyi = [0, 1, 2].filter(c => c < n && !tuzak.includes(c)); return r() < (zeka === 'kolay' ? .35 : .55) ? tuzak[Math.floor(r() * tuzak.length)] : iyi[0]; }
/** Eminim: son sıralara doğru ya da gerideyken */
export const eminMi = (s, ben, guven, fener, zeka, r = Math.random) => s.emin[ben] > 0 && !fener && s.i < SIRA && (guven > .75 || (s.can[ben] < s.can[digeri(ben)] && s.i >= SIRA - 2) || s.i === SIRA - 1 && r() < .5) && zeka !== 'kolay' ? true : zeka === 'kolay' && s.emin[ben] > 0 && !fener && r() < .1;
void AYAR; void curukSay; void tuzakDuzelt;
