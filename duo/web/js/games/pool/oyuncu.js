// Otomatik oyuncu: bot partner ve test için. İnsan gibi bakar, ıstakayı gezdirir, çeker, vurur; masadaki herkesin gördüğünden fazlasını bilmez.
import { karar, titre } from './zeka.js';
import { lerp, ease } from '../../core/util.js';
/** el: { hazir(), goster({c,s,g,a,b,x,y,cep}), vur(v), nerede() → {c,s} } */
export class Oyuncu {
  constructor(ctx, mac, el, { zor = 'orta', hiz = 1 } = {}) { Object.assign(this, { ctx, mac, el, zor, hiz, olu: false, is: false }); this.iptal = ctx.every(140, () => this.bak()); }
  bekle(ms) { return new Promise(r => this.ctx.after(ms / this.hiz, r)); }
  /** ms boyunca f(0..1); kare hızı düşük olsa da toplam süre aynı kalır */
  async sur(ms, f, gec) { ms /= this.hiz; const t0 = this.ctx.time() * 1000; for (;;) { const k = Math.min(1, (this.ctx.time() * 1000 - t0) / ms); f(k); if (k >= 1) return gec(); await new Promise(r => this.ctx.after(33, r)); if (gec()) return true; } }
  async bak() {
    const m = this.mac, D = m.D; if (this.is || this.olu || !m.benimSira || !this.el.hazir()) return; this.is = true;
    try {
      const gec = () => this.olu || m.D.i !== D.i, t0 = performance.now(), v0 = await karar(D, this.zor, gec); if (!v0 || gec()) return; const dus = (500 + Math.random() * 900) - (performance.now() - t0); if (dus > 0) await this.bekle(dus); if (gec()) return;
      const n = this.el.nerede?.() || { c: 0, s: 1 }, b = D.toplar[0] || { x: v0.x, y: v0.y }; let g = { c: n.c, s: n.s, g: 0, a: 0, b: 0, x: b.x, y: b.y, cep: v0.cep };
      if (D.eld && (Math.abs(b.x - v0.x) > .002 || Math.abs(b.y - v0.y) > .002)) { if (await this.sur(700, u => { const k = ease.inOut(u); g = { ...g, x: lerp(b.x, v0.x, k), y: lerp(b.y, v0.y, k) }; this.el.goster(g); }, gec)) return; g.x = v0.x; g.y = v0.y; await this.bekle(250); }
      // nişan: önce kabaca, sonra düzelterek
      const a1 = Math.atan2(v0.s, v0.c); let a = Math.atan2(g.s, g.c); const yol = [a1 + (Math.random() - .5) * .22, a1 + (Math.random() - .5) * .035, a1];
      for (const h of yol) { const a0 = a, d = Math.atan2(Math.sin(h - a0), Math.cos(h - a0)), ms = 330 + Math.min(620, Math.abs(d) * 430); if (await this.sur(ms, u => { a = a0 + d * ease.inOut(u); g = { ...g, c: Math.cos(a), s: Math.sin(a) }; this.el.goster(g); }, gec)) return; await this.bekle(120 + Math.random() * 380); if (gec()) return; }
      if (Math.abs(v0.a) + Math.abs(v0.b) > .1) { g = { ...g, a: v0.a, b: v0.b }; this.el.goster(g); await this.bekle(350); }
      const v = titre(v0, this.zor); if (await this.sur(520, u => { g = { ...g, g: v.g * ease.outCubic(u) }; this.el.goster(g); }, gec)) return; await this.bekle(150 + Math.random() * 250); if (gec() || !this.el.hazir()) return;
      this.el.vur({ ...v, x: g.x, y: g.y, cep: v0.cep });
    } catch (e) { console.error(e); } finally { this.is = false; }
  }
  destroy() { this.olu = true; this.iptal(); }
}
