// Bot partner: beynin kararlarını kendi rolünün ortak kaydına yazar; kalemi canlı görünür.
import { createBeyin } from './beyin.js';
import { createAkis } from './akis.js';

export function createBot(ctx, view) {
  let S, b, y = [], j = -1, el = -1, i = 0; const l = () => y.map(s => s ? s.replace(/ /g, '').length : 0), goster = z => ctx.state('p', { e: el, i, l: l(), z });
  const taze = r => { if (r !== el) { el = r; y = Array(S.a.kat.length).fill(''); j = -1; i = 0; } };
  return {
    start() {
      S = createAkis(ctx, view.S.a, view.S.P); const el_ = () => S.oku('f')?.r ?? 0;
      b = createBeyin(ctx, S, { zor: ['kolay', 'orta', 'zor'].includes(ctx.params.bot) ? ctx.params.bot : 'orta', eyle: { ...S.yap, git: k => { taze(el_()); i = k; goster(0); }, joker: k => { j = k; }, yaz: (k, s) => { taze(el_()); i = k; y[k] = s; goster(1); S.yap.taslak(el, { y: [...y], j }); }, dur: r => { if (y.every(Boolean)) S.yap.dur(r); } } });
      ctx.every(150, () => { const f = S.oku('f'); if (f?.ad !== 'yaz') return; taze(f.r); if (ctx.time() >= S.yazim(f.r, f.t).son) S.yap.teslim(f.r, { y: [...y], j }); });
    }, pause() {}, resume() {}, destroy() { b?.destroy(); },
  };
}
