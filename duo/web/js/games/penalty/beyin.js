// Bot ve otomatik oyuncu: insan gibi düşünür, yanılır, blöf yapar. Yalnız ekranda görünen bilgiyi kullanır (top vurulmadan şutun yönünü bilmez).
import { clamp } from '../../core/util.js';
import { W2, H, KILIT, gorunen, sutYap, sonuc, bekle, dalis, BEDEL, SUR0, SUR1 } from './kural.js';
const { abs, sign, max, min, atan2, cos, sin, hypot, PI } = Math;
/** tepki: görme+kaydırma süresi · sap: yön hatası (rad) · tahmin: erkenden köşe seçme olasılığı · nis: nişan titremesi · guc: tercih ettiği güç aralığı */
export const ZOR = {
  kolay: { tepki: .50, oyna: .09, sap: .38, tahmin: .30, nis: .34, guc: [.25, .62], ozel: .35, calim: .12, blof: .2, dusun: [1.6, 3.4] },
  orta: { tepki: .39, oyna: .06, sap: .20, tahmin: .34, nis: .17, guc: [.42, .8], ozel: .6, calim: .3, blof: .35, dusun: [1.1, 2.6] },
  zor: { tepki: .32, oyna: .045, sap: .10, tahmin: .30, nis: .085, guc: [.58, .84], ozel: .85, calim: .42, blof: .5, dusun: [.8, 2.0] },
};
const ara = (R, [a, b]) => a + (b - a) * R(), g = R => (R() + R() + R() - 1.5) * .82, sec = (R, a) => a[R() * a.length | 0];

/** huy (−1..1): dünya sağına düşkünlük; botun da huyu var, defterden okunur. Şut kararı: {sure, aim, sp, calim, isaret:{x,y}|null, cevir:{x,y}|null} */
export function sutPlan(A, zor, R = Math.random, enerji = 0, huy = 0) {
  const Z = ZOR[zor] || ZOR.orta, sp = enerji >= BEDEL && R() < Z.ozel ? sec(R, A.baraj ? ['muz', 'muz', 'fuze'] : ['pan', 'fuze', 'muz']) : ''; let aim, en = -9;
  for (let i = 0; i < 18; i++) {
    let x, y; if (A.hedef && R() < .75) { const h = A.hedef[R() < .3 ? 0 : R() < .6 ? 1 : 2]; x = h.x + g(R) * h.r * .5; y = h.y + g(R) * h.r * .5; } else { const s = R() < .5 + huy * .24 ? 1 : -1; x = s * (R() < .8 ? 1.5 + R() * .68 : R() * .9); y = R() < .5 ? .28 + R() * .4 : 1.05 + R() * .68; }
    const a = { x, y, p: ara(R, Z.guc), c: A.baraj ? (R() * 2 - 1) : R() < .3 ? (R() * 2 - 1) * .8 : 0 }, s = sutYap(A, a, sp, {}, () => .5), r = sonuc(A, s, bekle(0)), v = (r.r === 'gol' ? 1 + r.puan * (.2 + R() * .3) : r.r === 'baraj' ? -2 : 0) + (abs(a.x) > 1.1 ? .35 : 0) + R() * (zor === 'kolay' ? 1.2 : .5); if (v > en) { en = v; aim = a; } if (!A.baraj && !A.hedef && r.r === 'gol' && i > 1) break;
  }
  aim = { ...aim, x: aim.x + g(R) * Z.nis, y: aim.y + g(R) * Z.nis * .7 }; const blof = R() < Z.blof;
  return { sure: ara(R, Z.dusun), aim, sp, calim: R() < Z.calim ? .35 + R() * .3 : null, isaret: blof ? { x: (R() < .62 ? -1 : 1) * sign(aim.x || 1) * 1.8, y: .5 + R() } : null, zor };
}
/** Kaleci erken uçtuysa öbür köşeye çevir (yalnız usta ve canavar) */
export const cevir = (plan, d, R = Math.random) => plan.zor !== 'kolay' && d?.t != null && d.t < -KILIT - .1 && !plan.sp && R() < .7 ? { ...plan.aim, x: -sign(d.x - d.x0 || 1) * (1.2 + R() * .6), y: .4 + R() * .9 } : null;

/** Kaleci kararı (huy: kendi sağına düşkünlük; usta bot rakibin defterine bakar). x: çizgide duracağı yer, tah: köşe tahmini ya da null */
export function kalePlan(A, zor, R = Math.random, enerji = 0, huy = 0) {
  const Z = ZOR[zor] || ZOR.orta, pw = enerji >= BEDEL && R() < Z.ozel ? sec(R, ['dev', 'his', 'islik']) : '', yon = A.baraj ? -sign(A.baraj.x) * .35 : 0, his = pw === 'his';
  const tah = !A.baraj && !his && R() < Z.tahmin ? { t: -.16 + R() * .24, dx: R() < .5 + huy * .3 ? 1 : -1, dy: (R() - .45) * 1.1 } : null;
  return { x: clamp(yon + g(R) * .55, -.9, .9), pw, tah, tepki: Z.tepki + (A.baraj ? .1 : 0) + g(R) * Z.oyna - (his ? .13 : 0), sap: g(R) * Z.sap * 2, dalga: R() < .5, saka: R() < .45, sabir: zor === 'zor' ? 1 : zor === 'orta' ? .55 : .1 };
}
/** Bu anda uçsun mu? → {dx,dy} (kalecinin ekranında) ya da null */
export function kaleKarar(P, A, s, tau, x0) {
  if (P.tah) return tau >= P.tah.t ? { dx: P.tah.dx, dy: P.tah.dy } : null; if (!s || tau < P.tepki) return null;
  const q = gorunen(A, s, min(.97, max(.02, tau - .09) / s.T)), dx = q.x - x0, dy = q.y - .85, L = hypot(dx, dy), gerek = SUR0 + SUR1 * abs(dx) + .05; if (s.T - tau > gerek + .1 && tau < P.tepki + (s.T - gerek - P.tepki) * P.sabir) return null; // zamanı varsa falsonun açılmasını bekler
  if (abs(dx) < .36 && q.y < 1.55 && q.y > .3) return null; // üstüne geliyor
  const ek = P.sap * (1 + max(0, .8 - s.T)), a = atan2(dy < 0 ? dy * 1.5 : dy * 1.25, abs(dx)) + ek; return { dx: -sign(dx) * cos(a), dy: sin(a), L };
}
