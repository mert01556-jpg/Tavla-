// Botun elleri: kendi ctx'iyle nişan alır, hamlesini ortak kayda yazar. Üç zorluk zeka.js içinde.
import { createOyuncu } from './oyuncu.js';
export function createBot(ctx, view) {
  const p = ctx.role === 'A' ? 1 : 2, r = ctx.role; let hz = 0;
  const o = createOyuncu({ p, zor: ctx.params.bot || 'orta', d: view.durum, after: ctx.after, nisan: v => { const s = view.durum(); ctx.state('n', { ...v, k: s.no + ':' + s.n }); }, oyna: m => { const s = view.durum(); if (s.bitti || s.b[56] !== p) return false; ctx.shared.set(`m/${s.no}/${s.n + 1}`, { ...m, at: ctx.time() }); return true; } });
  ctx.every(140, () => { if (!ctx.running) return; const s = view.durum(); if (s.bitti) { if (hz !== s.no && s.bos) { hz = s.no; const sec = s.secenek() === p; ctx.after(sec ? 2600 : 1500, () => { if (sec) ctx.shared.set(r + '.x', [s.no, view.secenekler()[Math.random() * 2 | 0]]); ctx.shared.set(r + '.d', s.no); }); } return; } o.bak(); });
  return { start() { o.unut(); }, pause() {}, resume() { o.unut(); }, destroy() { o.destroy(); } };
}
