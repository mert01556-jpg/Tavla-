// Robotun aklı: aday vuruşları aynı fizikte dener, titreyen eliyle de iyi olanı seçer. Yalnız herkesin gördüğünü bilir: toplar, parkur, hareketliler, rüzgâr.
// İş parça parça yapılır (adim), kare hızı düşmez. Zorluk = el titremesi + güç ve zaman hatası + arama derinliği.
import { sahne, park, topYeri } from './kural.js';
import { Vurus, sn, cs } from './fizik.js';
export const SEVIYE = { kolay: { el: .042, guc: .10, an: .16, n: 60, tekrar: 2, goz: .55, itme: .2 }, orta: { el: .021, guc: .055, an: .08, n: 90, tekrar: 3, goz: .85, itme: .7 }, zor: { el: .009, guc: .026, an: .035, n: 130, tekrar: 4, goz: 1, itme: 1 } };
const aci = (x, z, X, Z) => Math.atan2(X - x, -(Z - z));
export class Zeka {
  constructor(mac, { zor = 'orta', rnd = Math.random, simdi = 0, bekleme = 1.2 } = {}) {
    const D = this.D = mac.D; this.mac = mac; this.S = SEVIYE[zor] || SEVIYE.orta; this.rnd = rnd; this.P = park(D); this.ben = D.mod === 'tek' ? 0 : mac.ben; this.t = topYeri(D, this.ben); this.s = sahne(D, mac.ben).map((q, i) => q || null); if (D.mod === 'birden') this.s = this.s.map((q, i) => i === mac.ben ? q : null); this.ruz = mac.ruzgar; this.har = this.P.har.length || this.P.pervane.length;
    this.dur = D.mod === 'birden'; this.z0 = this.dur ? D.hs : simdi + bekleme; this.l = []; this.k = 0; this.evre = 0; const P = this.P, o = {}; this.k0 = P.kalan(this.t.x, this.t.z, o); const w = i => P.yol[Math.min(P.yol.length - 1, o.i + i)], a = p => aci(this.t.x, this.t.z, p[0], p[1]); this.A = [a([P.cup.x, P.cup.z]), a(w(1)), a(w(2))]; const r = D.mod === 'sira' && this.s[1 - this.ben]; if (r && r.d === 0 && this.rnd() < this.S.itme) { this.rk = r; this.A.push(a([r.x, r.z])); this.rk0 = P.kalan(r.x, r.z); }
  }
  dene(a, g, z, j = 0) { const gi = [null, null]; gi[this.ben] = { c: sn(a), s: -cs(a), g: Math.max(.03, Math.min(1, g)), agir: j === 'a', mik: j === 'm', ruz: this.ruz ? this.ruz.map(x => x / 100) : null }; const v = new Vurus(this.P, this.s, gi, z, { kayit: false, enuzun: 11 }); v.ilerle(); return this.deger(v); }
  tahmin(q) { return 1 + Math.min(2.4, this.P.kalan(q.x, q.z) * .3); }
  deger(v) { const b = v.b[this.ben], r = this.rk && v.b[1 - this.ben]; let d = b.d === 3 ? 0 : b.d === 4 ? 1 + this.tahmin(this.t) : this.tahmin(b); if (r) { if (r.d === 3) d += 1.2; else if (r.d === 4) d -= .9; else d -= Math.max(-.5, Math.min(.7, (this.P.kalan(r.x, r.z) - this.rk0) * .22)); } return d; }
  /** n benzetim kadar çalış; bitince true */
  adim(n = 4) {
    const S = this.S, R1 = this.rnd; while (n-- > 0) {
      if (this.evre === 0) { const i = this.k++, a = this.A[i % this.A.length] + (i < this.A.length ? 0 : (R1() - .5) * (i < S.n * .6 ? .34 : 1.5)), g = .1 + .9 * R1(), z = this.har && !this.dur ? this.z0 + R1() * 3.2 : this.z0; this.l.push([this.dene(a, g, z), a, g, z]); if (this.k >= S.n) { this.sirala(); this.evre = 1; this.k = 0; } }
      else if (this.evre === 1) { const i = this.k++, q = this.l[i % 4], h = 1 / (1 + i / 14), a = q[1] + (R1() - .5) * .1 * h, g = Math.max(.03, Math.min(1, q[2] + (R1() - .5) * .16 * h)); this.l.push([this.dene(a, g, q[3]), a, g, q[3]]); if (this.k % 14 === 0) this.sirala(); if (this.k >= S.n * .7) { this.sirala(); this.l = this.l.slice(0, 7); if (this.mac.saka && this.S.goz > .6) { const J = this.D.jok[this.mac.ben], b = this.l[0]; if (J.m && this.k0 < 3.4) this.l.push([b[0], b[1], b[2], b[3], 'm']); if (J.a && this.rk) this.l.push([b[0], b[1], b[2], b[3], 'a']); } this.evre = 2; this.k = 0; } }
      else if (this.evre === 2) { const i = this.k / S.tekrar | 0, q = this.l[i]; if (!q) { for (const q of this.l) q[5] = (q[5] || 0) + (q[4] ? .3 * S.tekrar : 0); this.l.sort((a, b) => a[5] - b[5]); return this.bitti = true; } q[5] = (q[5] || 0) + this.dene(q[1] + this.hata() * S.el, q[2] * (1 + this.hata() * S.guc), this.dur ? q[3] : q[3] + this.hata() * S.an, q[4]); this.k++; } } return !!this.bitti;
  }
  sirala() { this.l.sort((a, b) => a[0] - b[0]); }
  hata() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.4; }
  /** Seçilen vuruş, insan eliyle: {c, s, g, a, j, z, niyet} */
  sonuc() { const S = this.S; let q = this.l[0]; if (this.rnd() > S.goz) q = this.l[Math.min(this.l.length - 1, 1 + this.rnd() * 3 | 0)]; const yakin = this.k0 < 1 ? .55 : 1, a = q[1] + this.hata() * S.el * yakin, g = Math.max(.03, Math.min(1, q[2] * (1 + this.hata() * S.guc))); return { c: sn(a), s: -cs(a), g, a, j: q[4] || 0, z: Math.round((q[3] + this.hata() * S.an) * 1e3) / 1e3, w: this.ruz, iddia: q[5] / S.tekrar < .12 && this.k0 > 1.2, har: this.har }; }
}
