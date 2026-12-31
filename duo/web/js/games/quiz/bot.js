// Bot partner: beyin.js'in kararlarını kendi ortak kaydına yazar; parmağının gezinmesi de insanınki gibi görünür.
import { createBeyin } from './beyin.js';
import { sureler, SALDIRI } from './motor.js';
import { soru } from './soru/banka.js';

export function createBot(ctx) {
  const r = ctx.role, oku = k => ctx.shared.get(k), t = n => { const a = oku('adim/' + n), z = sureler(a, a.q && soru(a.q)); return +(ctx.time() - a.at - z.ac).toFixed(3); }, n = () => oku('n') || 0;
  const b = createBeyin(ctx, { zor: ['kolay', 'orta', 'zor'].includes(ctx.params.bot) ? ctx.params.bot : 'orta', eyle: {
    goz: v => ctx.state('goz', { n: n(), v }),
    sec: v => { const k = n(); if (!oku('r/' + k) && !oku(`${r}.c/${k}`)) ctx.shared.set(`${r}.c/${k}`, { i: v, t: Math.max(.2, t(k)) }); },
    joker: j => { const k = n(); if (!oku('r/' + k) && !oku(`${r}.j/${k}`) && !(SALDIRI[j] && j !== 'cal' && oku(`${r === 'A' ? 'B' : 'A'}.c/${k}`))) ctx.shared.set(`${r}.j/${k}`, { j, t: Math.max(.1, t(k)) }); },
    gec: () => ctx.shared.set(r + '.g', n()),
  } });
  return { start() {}, pause() {}, resume() {}, destroy: () => b.destroy() };
}
