// Oyun ekranı (geçici sade sürüm; kabuk ajanı güzelleştirecek)
import { h } from '../core/util.js'; import { btn, sheet, stars, ibtn, ov } from '../core/ui.js'; import { runtime } from '../core/runtime.js'; import { session } from '../core/session.js';
export function mount(el, p, app) {
  let sh, cnt; const host = h('div.fill'); el.append(host); const d0 = runtime.cur; if (d0?.root) host.append(d0.root);
  const drop = () => { sh?.close(); sh = null; };
  const off = [
    runtime.on('mount', d => host.append(d.root)),
    runtime.on('phase', (ph, d, why) => { drop(); clearInterval(cnt); document.querySelector('.count3')?.remove();
      if (ph === 'count') { const c = h('div.count3'); ov().append(c); let last; cnt = setInterval(() => { const n = Math.ceil((d.at - d.ctx.now()) / 1000); if (n !== last && n > 0 && n < 4) { last = n; c.replaceChildren(h('b', n)); } }, 40); }
      if (ph === 'pause') { sh = sheet(() => [h('h3', why === 'net' ? 'Bağlantı bekleniyor…' : 'Duraklatıldı'), btn('Devam', () => runtime.resume(), { cls: 'cyan' }), btn('Çık', () => runtime.leave(), { cls: 'ghost' })], { mid: true }); sh.lock = true; }
    }),
    runtime.on('result', (d, r, rw) => { sh = sheet(() => [h('h3', r.win ? 'Kazandınız!' : 'Olmadı'), stars(r.stars), h('p', `Skor ${r.score} • Uyum %${r.sync} • +${rw.hearts}`), btn('Tekrar', () => runtime.play(d.game, d.level, d.params, { solo: d.solo, role: d.role })), btn('Menü', () => runtime.leave())], { mid: true }); sh.lock = true; }),
    runtime.on('leave', () => app.go('home', {}, { root: true })),
  ];
  const pb = ibtn('pause', () => runtime.pause()); pb.style.cssText = 'position:absolute;right:12px;top:calc(var(--st) + 10px);z-index:9'; el.append(pb);
  app.cur && (app.cur.onBack = () => { runtime.phase === 'play' ? runtime.pause() : runtime.leave(); });
  return () => { off.forEach(f => f()); drop(); clearInterval(cnt); };
}
