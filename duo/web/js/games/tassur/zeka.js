// Taş Sür kararları. Bot ve test.autoplay aynı kafayı kullanır; yalnız masada açık duranı görür.
import * as M from './motor.js';
const R = Math.random;
/** Limonun gideceği sütun ya da ilk itiş */
export function limonSec(s, zor) {
  const u = M.uygunSutunlar(s), q = M.hedefAlan(s); if (zor === 'kolay' || s.ilk || R() < .12) return u[R() * u.length | 0];
  // rakibin en geride olduğu sütun: limon orada en uzun süre yer kaplar
  return u.slice().sort((a, b) => M.dolu(s, q, a) - M.dolu(s, q, b) || R() - .5)[0];
}
/** Rakibin taşı düştü: vermenin ona değeri (0..1+) */
export function verDeger(s) {
  const p = s.sira, q = 1 - p, c = M.rakam(s.el), d = M.dolu(s, q, c), k = s.G - M.kilitli(s, q); let v = [.05, .15, .42, .95][d]; if (d === 3 && k === 1) return 9; // kazandıran taş
  if (d === 3 && k === 2) v = 1.5; if (M.kalan(s, q) <= 4) v += .25; return v;
}
/** Gömülecek yer: kendi kapalı taşlarından en geç düşecek olan (az dolu sütunun üst taşı) */
export function gomSec(s, zor) {
  const p = s.sira, l = []; for (let c = 0; c < s.K; c++) for (let r = 0; r < M.SIRA; r++) if (s.T[p][c][r] === M.KAPALI) l.push({ c, r, v: (M.SIRA - r) + (M.SIRA - M.dolu(s, p, c)) * .6 });
  if (zor === 'kolay') return l[R() * l.length | 0]; return l.sort((a, b) => b.v - a.v)[R() < (zor === 'zor' ? .9 : .6) ? 0 : R() * Math.min(5, l.length) | 0];
}
/** Sıradaki hamle */
export function sec(s, zor = 'orta') {
  if (s.faz === 'it') return { t: 'it', c: s.el === M.LIMON ? limonSec(s, zor) : M.rakam(s.el) };
  if (s.faz !== 'karar') return null; if (!M.takasOlur(s)) return { t: 'ver' };
  const v = verDeger(s), gec = Math.max(M.kilitli(s, 0), M.kilitli(s, 1)) / s.G, bek = 1 - Math.min(1, s.n / (s.K * 7)); let kul;
  if (zor === 'kolay') kul = v > 1 ? R() < .55 : R() < .14; // sık sık boşa harcar
  else if (zor === 'orta') kul = v >= .9 ? R() < .85 : v >= .4 && gec > .3 ? R() < .3 : false;
  else { // zor: hakkını kilit taşlarına saklar, oyun sonunda boş bırakmaz
    const es = v >= 9 ? 0 : 1.1 - .55 * (1 - bek) - (s.hak[s.sira] > 1 ? .22 : 0); kul = v > es || (v >= .9 && bek < .55); }
  if (!kul) return { t: 'ver' }; const g = gomSec(s, zor); return { t: 'tk', c: g.c, r: g.r };
}
