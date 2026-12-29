// Bot partner: aynı akıl, kendi ortak kaydına yazar (gerçek bir telefon gibi). Durumu olaylardan kendisi kurar.
import { sozluk } from '../../shared/sozluk.js';
import { createOyun } from './oyun.js';
import { createBeyin } from './beyin.js';

export function createBot(ctx) {
  let beyin = null, olu = false; const o = createOyun(ctx);
  sozluk.cark().then(b => { if (olu) return; o.bankaKur(b); beyin = createBeyin(ctx, { zor: ['kolay', 'orta', 'zor'].includes(ctx.params.bot) ? ctx.params.bot : 'orta', durum: () => { o.isle(); return o.S; }, ay: o.ay, banka: () => b, eyle: o.eyle }); });
  return { start() {}, pause() {}, resume() {}, destroy() { olu = true; beyin?.destroy(); } };
}
