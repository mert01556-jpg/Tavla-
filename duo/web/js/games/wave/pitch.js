// Mırıltıdan perde: YIN + oktav düzeltme + kendiliğinden ses aralığı ayarı.
import { clamp, damp, lerp } from '../../core/util.js';
const MIN_F = 75, MAX_F = 900;
/** buf: zaman verisi, sr: örnekleme hızı → {f, c (kesinlik 0..1), r (rms)}; f=0 → sessiz/gürültü */
export function detect(buf, sr, tmp = {}) {
  const N = buf.length >> 1; let x = tmp.x; if (!x || x.length !== N) { x = tmp.x = new Float32Array(N); tmp.d = new Float32Array(N); } let m = 0, r = 0; for (let i = 0; i < N; i++) { x[i] = (buf[2 * i] + buf[2 * i + 1]) * .5; m += x[i]; } m /= N; for (let i = 0; i < N; i++) { x[i] -= m; r += x[i] * x[i]; } r = Math.sqrt(r / N); if (r < .0012) return { f: 0, c: 0, r };
  const s = sr / 2, hi = Math.min(N >> 1, Math.ceil(s / MIN_F) + 2), lo = Math.max(2, Math.floor(s / MAX_F)), W = N - hi, d = tmp.d; let sum = 0; d[0] = 1;
  for (let t = 1; t <= hi; t++) { let e = 0; for (let i = 0; i < W; i++) { const q = x[i] - x[i + t]; e += q * q; } sum += e; d[t] = sum > 0 ? e * t / sum : 1; }
  let T = -1; for (let t = lo; t < hi; t++) if (d[t] < .16) { while (t + 1 < hi && d[t + 1] < d[t]) t++; T = t; break; }
  if (T < 0) { let b = 1; for (let t = lo; t < hi; t++) if (d[t] < b) { b = d[t]; T = t; } if (b > .3) return { f: 0, c: 1 - b, r }; }
  const a = d[T - 1] ?? d[T], b = d[T], c = d[T + 1] ?? d[T], q = a + c - 2 * b, p = q ? T + (a - c) / (2 * q) : T; return { f: s / p, c: 1 - b, r };
}
/** Ham ölçümleri oyuna uygun, sakin bir perde/güç değerine çevirir. Aralık kişiye göre kendiliğinden oturur. */
export class VoiceTracker {
  /** range: {lo, hi} log2(Hz) ; sens 0..1 (1 = en duyarlı) */
  constructor(range, sens = .6) { this.lo = range?.lo ?? Math.log2(140); this.hi = range?.hi ?? Math.log2(330); this.known = !!range; this.sens = sens; this.hist = []; this.f = 0; this.p = .5; this.a = 0; this.voiced = false; this.sil = 9; this.oct = 0; this.ref = .08; this.stab = 0; this.floor = .004; this.age = 0; }
  get gate() { return Math.max(.0025, this.floor * 1.7, .03 * (1 - this.sens) ** 2 + .003); }
  push({ f, c, r }, dt) {
    const loud = r > this.gate, ok = f > 0 && loud && c > .72; if (!f && r < .03) this.floor = damp(this.floor, r, .5, dt); else this.floor = Math.min(this.floor, .03);
    if (ok) { let l = Math.log2(f);
      if (this.f && this.sil < .3) { const df = l - this.f, k = Math.round(df); if (k && Math.abs(df - k) < .12) { this.oct += dt; if (this.oct < .28) l -= k; else { this.oct = 0; this.hist.length = 0; } } else this.oct = Math.max(0, this.oct - dt); } else this.hist.length = 0;
      this.hist.push(l); if (this.hist.length > 5) this.hist.shift(); const s = [...this.hist].sort((a, b) => a - b), md = s[s.length >> 1]; this.stab = this.f && Math.abs(md - this.f) < .06 ? this.stab + dt : 0; this.f = this.sil < .3 ? damp(this.f, md, 22, dt) : md; this.sil = 0; this.age += dt; this.adapt(dt); this.ref = Math.max(.02, r > this.ref ? damp(this.ref, r, 3, dt) : damp(this.ref, r, .12, dt));
      this.p = clamp((this.f - this.lo) / (this.hi - this.lo)); }
    else this.sil += dt;
    this.voiced = this.sil < .22; const pow = clamp(Math.log2(Math.max(r, 1e-5) / this.gate) / Math.max(1.2, Math.log2(this.ref * 1.25 / this.gate))); this.a = damp(this.a, this.voiced ? .12 + .88 * pow : this.sil > 1.1 ? .3 : this.a, this.voiced ? 6 : 2, dt); return this;
  }
  /** Aralık: sabit tutulan notalar uçları zorlarsa pencere kayar/genişler; hiç bilinmiyorsa ilk nota ortaya oturur */
  adapt(dt) { if (!this.known) { if (this.stab > .25) { this.lo = this.f - .5; this.hi = this.f + .62; this.known = true; } return; } if (this.stab < .12) return; const w = this.hi - this.lo; if (this.f < this.lo + .02) this.lo = lerp(this.lo, this.f - .02, 1 - Math.exp(-dt * 1.6)); if (this.f > this.hi - .02) this.hi = lerp(this.hi, this.f + .02, 1 - Math.exp(-dt * 1.6)); const nw = this.hi - this.lo; if (nw > 1.75) { if (this.f < this.lo + nw / 2) this.hi -= nw - 1.75; else this.lo += nw - 1.75; } void w; }
  range() { return { lo: +this.lo.toFixed(3), hi: +this.hi.toFixed(3) }; }
}
