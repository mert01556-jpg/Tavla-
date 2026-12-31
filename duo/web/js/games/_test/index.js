// Çekirdek testi için mini oyun (menüde görünmez): iki taraf toplam 20 dokunuş yapar.
import { h } from '../../core/util.js';
export default { create(ctx) { const t = h('div', { style: { paddingTop: '200px', textAlign: 'center' } }); ctx.root.append(t); const hits = () => (ctx.shared.get('A', 0)) + (ctx.shared.get('B', 0));
  const draw = () => t.textContent = `${ctx.role} ${hits()} peer:${ctx.lastState('pos')?.x ?? '-'} t:${ctx.time().toFixed(1)}`; let got = 0; ctx.on('ping', d => { got += d.big.length; }); ctx.shared.on('*', () => hits() >= 20 && ctx.finish({ win: true, stars: 3, score: 100 + got, sync: 91 }));
  ctx.loop((dt, time) => { ctx.state('pos', { x: Math.round(time * 10) }); draw(); });
  return { tap() { ctx.shared.update(ctx.role, v => v + 1, 0); ctx.send('ping', { big: 'x'.repeat(7000) }); }, start() { this.started = true; }, destroy() {}, get got() { return got; } }; },
  createBot(ctx) { ctx.every(300, () => ctx.shared.update(ctx.role, v => v + 1, 0)); return {}; } };
