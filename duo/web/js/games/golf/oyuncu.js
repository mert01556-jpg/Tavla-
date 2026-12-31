// Otomatik oyuncu: bot partner ve test için. Bakar, nişanı gezdirir, çeker, bir an durur, vurur. Herkesin gördüğünden fazlasını bilmez.
import { Zeka } from './zeka.js';
const ea = u => u * u * (3 - 2 * u);
/** el: { hazir(), goster({c,s,g,j}|null), vur(v, z) } */
export class Oyuncu {
  constructor(ctx, mac, el, { zor = 'orta', hiz = 1 } = {}) { Object.assign(this, { ctx, mac, el, zor, hiz, olu: false, is: false }); this.iptal = ctx.every(140, () => this.bak()); }
  bekle(ms) { return new Promise(r => this.ctx.after(Math.max(16, ms / this.hiz), r)); }
  async sur(ms, f, gec) { ms /= this.hiz; const t0 = this.ctx.time() * 1000; for (;;) { const k = Math.min(1, (this.ctx.time() * 1000 - t0) / ms); f(k); if (k >= 1) return gec(); await new Promise(r => this.ctx.after(33, r)); if (gec()) return true; } }
  async bak() {
    const m = this.mac, D = m.D; if (this.is || this.olu || !m.benimSira || !this.el.hazir()) return; this.is = true;
    try {
      const gec = () => this.olu || m.D.i !== D.i || !m.benimSira, t0 = performance.now(), Z = new Zeka(m, { zor: this.zor, simdi: this.ctx.time(), bekleme: 3.4 / this.hiz }); for (;;) { const s = performance.now(); let b; do b = Z.adim(1); while (!b && performance.now() - s < 2.5); if (b) break; await new Promise(r => this.ctx.after(16, r)); if (gec()) return; }
      const v = Z.sonuc(); const dus = 550 + Math.random() * 850 - (performance.now() - t0) * this.hiz; if (dus > 0) await this.bekle(dus); if (gec()) return; const g = { c: v.c, s: v.s, g: 0, j: 0 }, a1 = Math.atan2(v.s, v.c); let a = a1 + (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .35);
      const ciz = () => { g.c = Math.cos(a); g.s = Math.sin(a); this.el.goster(g); }; for (const [h, ms, gg] of [[a1 + (Math.random() - .5) * .12, 520, v.g * .7], [a1 + (Math.random() - .5) * .02, 380, v.g * 1.04], [a1, 260, v.g]]) { const a0 = a, g0 = g.g; if (await this.sur(ms, u => { const k = ea(u); a = a0 + (h - a0) * k; g.g = g0 + (gg - g0) * k; ciz(); }, gec)) return; await this.bekle(60 + Math.random() * 220); if (gec()) return; }
      if (v.j) { g.j = v.j; ciz(); await this.bekle(260); }
      // hareketli engel varsa hesapladığı ana kadar elinde tutar
      if (v.har && D.mod !== 'birden') { const b = (v.z - this.ctx.time()) * 1000; if (b > 0) await new Promise(r => this.ctx.after(b, r)); if (gec()) return; } else await this.bekle(120 + Math.random() * 260);
      if (!this.el.hazir()) return; this.el.vur({ c: v.c, s: v.s, g: v.g, j: v.j || 0, w: v.w, b: v.iddia ? 1 : 0 });
    } catch (e) { console.error(e); } finally { this.is = false; }
  }
  destroy() { this.olu = true; this.iptal(); }
}
