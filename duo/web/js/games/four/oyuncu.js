// Dörtle'nin otomatik oyuncusu: bot ve test aynı kafayı kullanır. Düşünür, sütunlarda gezinir, bırakır. Yalnız tahtayı görür.
import * as M from './motor.js';
import { sec } from './zeka.js';

/** Aramayı ayrı iş parçacığında yapar; olmazsa kısa süreyle burada */
export function createKafa() {
  let w = null, no = 0; const bek = new Map(), yerel = (b, o) => sec(b, { ...o, ms: o.zor === 'zor' ? 220 : 90 });
  try { w = new Worker(new URL('./isci.js', import.meta.url), { type: 'module' }); w.onmessage = e => { const f = bek.get(e.data.id); bek.delete(e.data.id); f?.(e.data.m ? e.data : null); }; w.onerror = () => { w = null; for (const f of bek.values()) f(null); bek.clear(); }; } catch { w = null; }
  return {
    async sor(b, o) { if (w) { const id = ++no, r = await new Promise(ok => { bek.set(id, ok); w.postMessage({ id, b: Array.from(b), o }); setTimeout(() => { if (bek.delete(id)) ok(null); }, 6000); }); if (r) return r; } return yerel(b, o); },
    destroy() { w?.terminate(); w = null; bek.clear(); },
  };
}
/** d(): {no, n, b, bitti, bos} · after(ms, fn) · nisan({c, o, g, r, d}) · oyna(m) → bool */
export function createOyuncu({ p, zor, d, after, nisan, oyna }) {
  const kafa = createKafa(); let plan = '', olu = false; const R = Math.random;
  async function bak() {
    if (olu) return; const s = d(); if (!s || s.bitti || !s.bos || s.b[M.SIRA] !== p) return; const k = s.no + ':' + s.n; if (plan === k) return; plan = k; const { guclu, hizli, sis } = s, t0 = performance.now(), b = s.b.slice(); let bitti = false;
    const dolu = b.slice(0, 42).reduce((a, v) => a + (v ? 1 : 0), 0), tehlike = M.tehdit(b, 3 - p).some(t => t.oynanir), firsat = M.tehdit(b, p).some(t => t.oynanir);
    let sure = hizli ? 700 + R() * 1500 : firsat ? 750 + R() * 700 : dolu < 4 ? 800 + R() * 900 : tehlike ? 1000 + R() * 1200 : 1300 + R() * R() * 3800 + (zor === 'zor' ? 300 : 0);
    // düşünürken elini gezdirir
    const uygun = [0, 1, 2, 3, 4, 5, 6].filter(c => b[M.YUK + c] < 6 && !b[M.BUZ + c]); let c = 3 + (R() - .5); const gez = Math.min(4, sure / 650 | 0); for (let i = 0; i < gez; i++) after(sure * (.12 + i * .72 / gez), () => { if (bitti || plan !== k || !uygun.length) return; c = uygun[R() * uygun.length | 0] + (R() - .5) * .3; nisan({ c, o: R() < .6 ? 1 : 0 }); });
    const r = await kafa.sor(b, { guclu, zor, sis }); if (olu || !r?.m) return; const m = r.m, kal = Math.max(120, sure - (performance.now() - t0));
    after(kal, () => { if (plan !== k || olu) return; bitti = true; const y = d(); if (!y || y.no + ':' + y.n !== k) return; if (m.t === 'pas') return void oyna(m);
      if (m.t === 'kaydir') { nisan({ c: 3, o: 1, g: m.t, r: m.r, d: 0 }); [.25, .55, .8].forEach((q, i) => after(350 + i * 90, () => nisan({ c: 3, o: 1, g: m.t, r: m.r, d: m.d * q }))); after(720, () => oyna(m)); }
      else { const g = m.t === 'k' ? undefined : m.t; nisan({ c: m.c, o: 1, g }); after(hizli ? 230 : 380 + R() * 260, () => oyna(m)); } });
  }
  return { bak, unut() { plan = ''; }, destroy() { olu = true; kafa.destroy(); } };
}
