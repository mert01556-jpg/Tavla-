// XOX'un otomatik oyuncusu: bot ve test aynı eli kullanır. Düşünür, parmağını karede gezdirir, çizer.
import * as M from './motor.js';
/** d(): {no, s, bos} · nisan(c) parmak karede · oyna(m) → bool */
export function createOyuncu({ p, zor, d, after, nisan, oyna }) {
  let plan = '', olu = false; const R = Math.random;
  function bak() {
    if (olu) return; const v = d(); if (!v?.bos || v.s.bitti || v.s.sira !== p) return; const s = v.s, k = v.no + ':' + s.n; if (plan === k) return; plan = k; const c = M.sec(s, zor), kaz = M.tehdit(s, p).length, teh = M.tehdit(s, 1 - p).length, l = M.hamleler(s), gecerli = () => { const y = d(); return !olu && plan === k && y.bos && !y.s.bitti && y.no + ':' + y.s.n === k; };
    const t = M.gece(s) ? 650 + R() * 900 : kaz ? 520 + R() * 500 : teh ? 750 + R() * 800 : 750 + R() * R() * 2100; if (t > 1300) after(t * .45, () => gecerli() && nisan?.(l[R() * l.length | 0])); after(t - 190, () => gecerli() && nisan?.(c)); after(t, () => { if (gecerli()) oyna({ c }); });
  }
  return { bak, unut() { plan = ''; }, destroy() { olu = true; } };
}
