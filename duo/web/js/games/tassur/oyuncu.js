// Taş Sür'ün otomatik oyuncusu: bot ve test aynı eli kullanır. Yalnız masada açık duranı görür (kapalı taşlar zaten hiçbir yerde yazmaz).
import * as M from './motor.js';
import { sec } from './zeka.js';
/** d(): {no, s, bos} · after(ms, fn) · it(c, q) canlı itiş · oyna(m) → bool */
export function createOyuncu({ p, zor, d, after, it, oyna }) {
  let plan = '', olu = false; const R = Math.random;
  function bak() {
    if (olu) return; const v = d(); if (!v?.bos || v.s.sira !== p || (v.s.faz !== 'it' && v.s.faz !== 'karar')) return; const s = v.s, k = v.no + ':' + s.n + s.faz; if (plan === k) return; plan = k; const m = sec(s, zor), gecerli = () => { const y = d(); return !olu && plan === k && y.bos && y.no + ':' + y.s.n + y.s.faz === k; };
    if (s.faz === 'it') { const limon = s.el === M.LIMON, t = limon ? 900 + R() * 1100 : (zor === 'kolay' ? 420 : 260) + R() * 380; after(t, () => { if (!gecerli()) return; it?.(m.c, .12); after(70, () => gecerli() && it?.(m.c, .3)); after(130, () => { if (gecerli()) oyna(m); }); }); }
    else { const kolay = !M.takasOlur(s); after(kolay ? 620 : m.t === 'tk' ? 1300 + R() * 1500 : 650 + R() * 1100, () => { if (gecerli()) oyna(m); }); }
  }
  return { bak, unut() { plan = ''; }, destroy() { olu = true; } };
}
