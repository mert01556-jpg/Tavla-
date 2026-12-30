// Botun elleri: kendi ctx'iyle hamlesini ortak kayda yazar. Üç zorluk zeka.js içinde.
import { createOyuncu } from './oyuncu.js';
export function createBot(ctx, view) {
  const r = ctx.role, p = r === 'A' ? 0 : 1; let hz = 0;
  const o = createOyuncu({ p, zor: ctx.params.bot || 'orta', d: view.durum, after: ctx.after, it: (c, q) => { const v = view.durum(); ctx.state('s', { k: v.no + ':' + v.s.n, c, q }); }, oyna: m => { const v = view.durum(); if (v.s.faz === 'son' || v.s.sira !== p) return false; ctx.shared.set(`m/${v.no}/${v.s.n + 1}`, { ...m, at: ctx.time() }); return true; } });
  ctx.every(110, () => { if (!ctx.running) return; const v = view.durum(); if (v.s.faz === 'son') { if (hz !== v.no && v.bos) { hz = v.no; ctx.after(1300 + Math.random() * 900, () => ctx.shared.set(r + '.d', v.no)); } return; } o.bak(); });
  return { start() { o.unut(); }, pause() {}, resume() { o.unut(); }, destroy() { o.destroy(); } };
}
