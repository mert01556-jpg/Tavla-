// Maç modeli: ortak kayıttaki olay günlüğü (e/0, e/1 …) sırayla işlenir; iki telefon (ve bot) aynı günlükten aynı durumu kurar.
// Her olayı yalnız sırası olan taraf yazar:
//   {k:'v', p, c, s, g, a, b, x, y, cep, f, o, su, t}  vuruş: yön (tam sayı 1e-7), güç, falso, beyazın yeri, söylenen cep; f: vuruş sonrası konumlar, o: özet, su: süre
//   {k:'s', p, t}   süre doldu (faul)          {k:'y', t}   sonraki el (kurucu)
// Bekleyenin tahmini: t/<olay no> = 'e' girer | 'h' kaçar (yalnız sırası olmayan taraf yazar)
import { bosDurum, isle, ozet, paketle, sekizde, tuttu } from './kural.js';
import { vurus } from './fizik.js';
import { rng } from '../../core/util.js';
export const SURE = 30;
/** Vuruş olayından fizik girdisi (iki telefonda aynı sayılar) */
export const girdi = (e, kir) => ({ c: e.c / 1e7, s: e.s / 1e7, g: e.g / 1000, a: e.a / 100, b: e.b / 100, kir });
export const vurusOncesi = (D, e) => { const t = D.toplar.slice(); t[0] = { x: e.x, y: e.y }; return t; };
export class Mac {
  constructor(ctx, on) {
    const P = ctx.params; this.ctx = ctx; this.rol = ctx.role; this.ben = ctx.role === 'A' ? 0 : 1; this.gecmis = []; this.on = on || (() => {}); this.sure = +P.sure || SURE;
    this.D = bosDurum(P.tip === '9' ? '9' : P.tip === 'h' ? 'h' : '8', +P.tur || 3, ctx.seed, rng(ctx.seed + ':kiran')() < .5 ? 0 : 1); this.oku(true);
    ctx.onCleanup(ctx.shared.on('*', k => { if (k[0] === 'e') this.oku(!this.basladi); }));
  }
  basla() { this.oku(true); this.basladi = true; }
  oku(sessiz) { if (this.mesgul) return; this.mesgul = true; let e; while ((e = this.ctx.shared.get('e/' + this.D.i))) { const r = isle(this.D, e); if (!r) { console.warn('pool: geçersiz olay', e); break; } const once = this.D; this.D = r.d; if (e.k === 'v') this.gecmis[once.i] = { p: once.sira, ok: tuttu(once, r.d) }; if (!sessiz) this.on(e, once, r.d, r.an); } this.mesgul = false; }
  yaz(e) { this.ctx.shared.set('e/' + this.D.i, { ...e, t: Math.round(this.ctx.time() * 100) / 100 }); this.oku(); }
  get benimSira() { return this.D.evre === 'oyun' && this.D.sira === this.ben; }
  /** v: {c,s,g,a,b,x,y,cep}. Vuruşu burada hesapla, sonucu birlikte yaz */
  vur(v) {
    const D = this.D; if (!this.benimSira) return null; const e = { k: 'v', p: this.ben, c: Math.round(v.c * 1e7), s: Math.round(v.s * 1e7), g: Math.max(1, Math.min(1000, Math.round(v.g * 1000))), a: Math.round(v.a * 100), b: Math.round(v.b * 100), x: v.x, y: v.y, cep: v.cep ?? null };
    const r = vurus(vurusOncesi(D, e), girdi(e, D.kir), { kayit: true }); this.son = { i: D.i, r }; e.f = paketle(r.son); e.o = ozet(r); e.su = Math.round(r.sure * 100) / 100; this.yaz(e); return e;
  }
  sureDoldu() { if (this.benimSira) this.yaz({ k: 's', p: this.ben }); }
  /** Kurucu: sonraki el */
  sonraki() { if (this.rol === 'A' && this.D.evre === 'arasi') this.yaz({ k: 'y' }); }
  get kalanSure() { return Math.max(0, this.sure - Math.max(0, this.ctx.time() - this.D.at)); }
  tahminEt(v) { const D = this.D; if (D.evre !== 'oyun' || D.sira === this.ben || this.tahmin(D.i)) return false; this.ctx.shared.set('t/' + D.i, v ? 'e' : 'h'); return true; }
  tahmin(i = this.D.i) { return this.ctx.shared.get('t/' + i) || null; }
  /** Olay no için: true bildi, false bilemedi, null tahmin yok */
  bildi(i) { const g = this.gecmis[i], t = this.tahmin(i); return g && t ? (t === 'e') === g.ok : null; }
  /** Oyuncunun (0/1) doğru tahmin sayısı */
  falci(p) { let n = 0; this.gecmis.forEach((g, i) => { if (g && g.p !== p && this.bildi(i)) n++; }); return n; }
  get cepSoyle() { return this.D.tip === '8' && this.ctx.params.cep !== 'serbest' && sekizde(this.D); }
}
