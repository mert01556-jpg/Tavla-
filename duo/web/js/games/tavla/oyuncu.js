// Otomatik oyuncu: bot partner ve test için. Zarı, hamleyi insan gibi zamanlar; yalnız herkesin gördüğü tahtaya bakar.
import { karar, zekaYukle } from './zeka.js';
import { sleep } from '../../core/util.js';
/** el: { at(v), adim([r,t,d]), onayla(), salla?(p), hazir() → sıra bende ve ekran boşta mı } */
export class Oyuncu {
  constructor(ctx, mac, el, { zor = 'orta', hiz = 1 } = {}) { Object.assign(this, { ctx, mac, el, zor, hiz, dur: false, is: false }); zekaYukle(mac.V); this.iptal = ctx.every(120, () => this.bak()); }
  bekle(a, b = a) { return new Promise(r => this.ctx.after((a + Math.random() * (b - a)) / this.hiz, r)); }
  async bak() {
    if (this.is || this.dur) return; const m = this.mac, D = m.D; if (!this.el.hazir()) return; this.is = true;
    try {
      if (D.evre === 'acilis' && !m.acilisAtti(m.rol)) { await this.bekle(700, 1500); await this.salla(); if (!this.dur && m.D.i === D.i) this.el.acilis(this.atis()); }
      else if (D.evre === 'zar' && m.benimSira) { await this.bekle(450, 1300); await this.salla(); for (let k = 0; k < 60 && !this.dur && m.D.i === D.i; k++) { if (this.el.at(this.atis())) break; await sleep(120); } }
      else if (D.evre === 'hamle' && m.benimSira && D.gele) { if (this.el.pas) { await this.bekle(300); if (!this.dur && m.D.i === D.i) this.el.pas(); } } // insan tarafında geçişi görünüm yazar
      else if (D.evre === 'hamle' && m.benimSira) {
        const ag = await zekaYukle(m.V), t0 = performance.now(), l = await karar(ag, D.s, m.ben, D.zar, this.zor, () => this.dur || m.D.i !== D.i); if (this.dur || m.D.i !== D.i) return;
        const dus = (this.zor === 'kolay' ? 1500 : 1000) + Math.random() * (l.length > 1 ? 1700 : 700); await this.bekle(Math.max(150, dus - (performance.now() - t0)));
        for (const x of l) { if (this.dur || m.D.i !== D.i) return; await this.el.adim(x); await this.bekle(420, 900); } await this.bekle(250, 600); if (!this.dur && m.D.i === D.i) this.el.onayla();
      }
    } finally { this.is = false; }
  }
  atis() { return [(Math.random() - .5) * 2.4, 3 + Math.random() * 1.5, (Math.random() - .5) * 9, -11 - Math.random() * 7]; }
  async salla() { if (!this.el.salla) return; const n = 9 + Math.random() * 8 | 0, w = Math.random() * 6; for (let i = 0; i < n && !this.dur; i++) { this.el.salla([Math.sin(w + i * 1.3) * .9, 3.6 + Math.cos(w + i * 1.7) * .6]); await this.bekle(60); } }
  destroy() { this.dur = true; this.iptal(); }
}
