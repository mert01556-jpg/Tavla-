// Maçın kaydı: `bas` (kurucu yazar) + `m/<n>` hamleleri → iki telefonda ve botta aynı durum. Yarım kalan maçın saklanması da burada.
import { local } from '../../core/store.js';
import { yeni, uygula, gecerli } from './motor.js';

export const boyN = P => P.boy === 'uzun' ? 13 : 11;
export const oku = (ctx, n) => ctx.shared.get('m/' + n);
/** bas kaydından durumu kur ve ortak kayıttaki bütün hamleleri uygula → { s, z } */
export function kur(ctx, bas, hepsi = true) {
  const P = ctx.params, s = yeni({ seed: bas.seed, N: boyN(P), surpriz: P.surpriz !== 'kapali', gunun: bas.g, sureli: !!+P.sure }); let z = 0;
  for (const h of bas.hm) if (gecerli(s, h, s.sira)) uygula(s, h); if (hepsi) for (let h; (h = oku(ctx, s.n)) && gecerli(s, h, s.sira);) { uygula(s, h); z = h.z || z; } return { s, z };
}
/** Hamlelerin düz dökümü (saklamak için) */
export function dokum(ctx, bas) { const l = bas.hm.slice(); for (let h; (h = oku(ctx, l.length));) { const { z, ...x } = h; void z; l.push(x); } return l; }

/** Yarım kalan maçlar: 'mac' en son oynanan, 'mac2' ondan önceki. Yeni maç eskisini silmez, ikinci göze iter. Botla olanlar yalnız bu telefonda durur. */
const YER = { mac: 'wordsBot', mac2: 'wordsBot2' }, al = (ctx, k) => ctx.solo ? local.get(YER[k]) : ctx.progress.get(k), koy = (ctx, k, v) => ctx.solo ? local.set(YER[k], v) : ctx.progress.set(k, v);
export const yarimOku = (ctx, id) => ['mac', 'mac2'].map(k => al(ctx, k)).find(m => m && m.id === id && Array.isArray(m.hm)) || null;
export function yarimYaz(ctx, bas, s) {
  const { devam, bot, ...P } = ctx.params, e = al(ctx, 'mac'); void devam; if (e && e.id !== bas.id) koy(ctx, 'mac2', e);
  koy(ctx, 'mac', { id: bas.id, P, seed: bas.seed, g: bas.g, hm: dokum(ctx, bas), f: { A: (bas.f?.A || 0) + (ctx.shared.get('A.f') || 0), B: (bas.f?.B || 0) + (ctx.shared.get('B.f') || 0) }, puan: { ...s.puan }, sira: s.sira, kalan: s.torba.length, ad: { A: ctx.players.A.name, B: ctx.players.B.name }, at: Date.now(), ...(ctx.solo ? { bot, rol: ctx.role } : {}) });
}
export function yarimSil(ctx, id) { for (const k of ['mac', 'mac2']) if (al(ctx, k)?.id === id) koy(ctx, k, null); }
