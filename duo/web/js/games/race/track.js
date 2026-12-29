// Pist geometrisi: kısa bir tarif metninden (düz, sağ, sol, tepe, rampa…) kurulan omurga. Saf hesap; iki telefonda aynı çıkar, Node'da da çalışır.
import { clamp, lerp } from '../../core/util.js';
export const LANE = 3.3, LANES = 4, HALF = 7.1, WALL = 7.9, DS = 4; // şerit, sürülebilir yarı genişlik, korkuluk, örnek aralığı
export const CUTW = 3.0; // kestirmenin sürülebilir yarı genişliği
export const laneX = i => (i - 1.5) * LANE;
export const Z = { s: 0, v: 1, c: 2, k: 3, d: 4, t: 5, l: 6, n: 7 }; // sahil, viyadük, şehir, köprü, dağ, tünel, liman, çarşı
const HEIGHT = [6, 11, 2, 24, 16, 14, 3, 3]; // bölgeye göre su üstü yol yüksekliği
const box = (A, r, wrap) => { const n = A.length, O = new Float64Array(n); let s = 0; const g = i => wrap ? A[((i % n) + n) % n] : A[clamp(i, 0, n - 1)]; for (let i = -r; i <= r; i++) s += g(i); for (let i = 0; i < n; i++) { O[i] = s / (2 * r + 1); s += g(i + r + 1) - g(i - r); } return O; };
const smooth = t => t * t * (3 - 2 * t);

/** Tarif: 'c:' bölge · D200 düz · S90/80 sağa 90° yarıçap 80 · L45/120 sola · ^12 bitiş yüksekliği
 *  r1 rampa (şerit çifti 0-2) · h5/26 tümsek · p2 hız şeridi · b kutu sırası · n nitro dizisi · e1 yol çalışması (boş çift) · K20 sonraki virajda kestirme (içeri 20 m) */
function parse(txt) {
  const seg = [], ev = []; let z = 's', cut = 0; for (const w of txt.trim().split(/\s+/)) { let m;
    if ((m = /^([a-z]):$/.exec(w))) z = m[1]; else if ((m = /^K(\d+)$/.exec(w))) cut = +m[1];
    else if ((m = /^([DSL])([\d.]+)(?:\/(\d+))?(?:\^([\d.]+))?$/.exec(w))) { const t = m[1], a = t === 'D' ? 0 : +m[2] * Math.PI / 180, R = +m[3] || 0; seg.push({ z, len: t === 'D' ? +m[2] : a * R, k: t === 'D' ? 0 : (t === 'S' ? 1 : -1) / R, a: t === 'S' ? a : -a, h: m[4] ? +m[4] : null, cut: t === 'D' ? 0 : cut }); if (t !== 'D') cut = 0; }
    else if ((m = /^([rhpbne])([\d./]*)$/.exec(w))) ev.push({ t: m[1], i: seg.length, v: m[2].split('/').map(Number) }); else throw new Error('pist tarifi: ' + w); }
  return { seg, ev };
}
export class Track {
  /** def: {id, yol, closed, laps} */
  constructor(def) {
    this.def = def; const { seg, ev } = parse(def.yol), closed = this.closed = !!def.closed; this.laps = closed ? def.laps || 3 : 1;
    if (closed) for (let it = 0; it < 6; it++) { // düzlerin boyunu en az oynayarak çizgiyi başladığı yerde bitir
      let th = 0, x = 0, z = 0, aa = 0, ab = 0, bb = 0; const F = []; for (const g of seg) { if (g.k) { const R = 1 / g.k, t = th + g.a; x += R * (Math.cos(th) - Math.cos(t)); z += R * (Math.sin(t) - Math.sin(th)); th = t; } else { const u = Math.sin(th), v = Math.cos(th); x += u * g.len; z += v * g.len; if (!(it && g.len <= 50)) { F.push([g, u, v]); aa += u * u; ab += u * v; bb += v * v; } } }
      this.turn = th; const D = aa * bb - ab * ab, p = (-x * bb + z * ab) / D, r = (-z * aa + x * ab) / D; for (const [g, u, v] of F) g.len = Math.max(50, g.len + p * u + r * v); }
    let L0 = seg.reduce((a, s) => a + s.len, 0); const L = this.lap = closed ? Math.round(L0 / 48) * 48 : Math.round(L0 / 4) * 4, q = L / L0; // lamba ve dilim aralığına oturt
    let s = 0; for (const g of seg) { g.s = s * q; s += g.len; g.e = s * q; } const N = Math.round(L / DS), segAt = u => seg.find(g => u < g.e) || seg.at(-1);
    this.len = L * this.laps; // bitiş çizgisi
    // --- bir turun dizileri
    const pad = closed ? 0 : 260, K = new Float64Array(N + pad * 2), H = new Float64Array(N + pad * 2); // açık pistte iki uçta düz pay
    let hh = HEIGHT[Z[seg[0].z]]; for (let i = 0; i < K.length; i++) { const u = (i - pad) * DS, g = u < 0 ? seg[0] : segAt(u); K[i] = u < 0 || u > L ? 0 : g.k / q; const p = seg.indexOf(g), h0 = p ? seg[p - 1].hE : hh; g.hE ??= g.h ?? HEIGHT[Z[g.z]]; H[i] = u < 0 ? hh : lerp(h0, g.hE, smooth(clamp((u - g.s) / Math.max(1, g.e - g.s)))); }
    if (closed) { const a = seg.at(-1).hE; for (let i = 0; i < K.length; i++) { const g = segAt(i * DS); if (g !== seg[0]) break; H[i] = lerp(a, g.hE, smooth(clamp(i * DS / Math.max(1, g.e)))); } }
    const k1 = box(box(K, 5, closed), 4, closed); let y1 = box(box(H, 12, closed), 9, closed);
    // --- olaylar (tur içi metre)
    this.ev = ev.map(e => ({ ...e, s: e.i < seg.length ? seg[e.i].s : L })); for (const e of this.ev) if (e.t === 'h') for (let i = 0; i < y1.length; i++) { let d = (i - pad) * DS - e.s; if (closed) d = ((d + L / 2) % L + L) % L - L / 2; y1[i] += e.v[0] * Math.exp(-d * d / (2 * e.v[1] ** 2)); }
    // --- bütün yarış boyu aç
    const off = this.off = 80, n = this.n = off + Math.ceil(this.len / DS) + 260; this.k = new Float64Array(n); this.y = new Float64Array(n); this.x = new Float64Array(n); this.z = new Float64Array(n); this.th = new Float64Array(n); this.g = new Float64Array(n);
    const ix = i => closed ? (((i - off) % N) + N) % N : clamp(i - off + pad, 0, K.length - 1); for (let i = 0; i < n; i++) { this.k[i] = k1[ix(i)]; this.y[i] = y1[ix(i)]; }
    if (closed) { // yön toplamı tam tur, konum artığı tura yayılır
      const X = new Float64Array(N + 1), ZZ = new Float64Array(N + 1), T = new Float64Array(N + 1); let sum = 0; for (let i = 0; i < N; i++) sum += k1[i] * DS; const fix = (Math.sign(sum) * 2 * Math.PI - sum) / N; this.err = [sum]; for (let i = 0; i < N; i++) { const t = T[i], dt = k1[i] * DS + fix; T[i + 1] = t + dt; X[i + 1] = X[i] + Math.sin(t + dt / 2) * DS; ZZ[i + 1] = ZZ[i] - Math.cos(t + dt / 2) * DS; } const ex = X[N], ez = ZZ[N]; this.err.push(ex, ez); const TT = T[N];
      for (let i = 0; i < n; i++) { const j = i - off, r = ((j % N) + N) % N, l = Math.floor(j / N); this.x[i] = X[r] - ex * r / N; this.z[i] = ZZ[r] - ez * r / N; this.th[i] = T[r] + l * TT; } }
    else { let th = 0, x = 0, z = 0; for (let i = off; i < n; i++) { this.x[i] = x; this.z[i] = z; this.th[i] = th; const d = this.k[i] * DS; x += Math.sin(th + d / 2) * DS; z -= Math.cos(th + d / 2) * DS; th += d; } for (let i = off - 1; i >= 0; i--) { this.x[i] = this.x[i + 1]; this.z[i] = this.z[i + 1] + DS; } }
    for (let i = 0; i < n; i++) this.g[i] = (this.y[Math.min(n - 1, i + 1)] - this.y[Math.max(0, i - 1)]) / (2 * DS);
    // --- bölgeler (ardışık aynıları birleşir)
    const zl = []; for (const g of seg) { const l = zl.at(-1); if (l && l.z === Z[g.z]) l.b = g.e; else zl.push({ z: Z[g.z], a: g.s, b: g.e }); } this.zones = []; for (let l = closed ? -1 : 0; l < this.laps + (closed ? 1 : 0); l++) for (const w of zl) { const p = this.zones.at(-1), a = w.a + l * L, b = w.b + l * L; if (p && p.z === w.z) p.b = b; else this.zones.push({ z: w.z, a, b }); } this.zones[0].a = Math.min(this.zones[0].a, -900); this.zones.at(-1).b += 3000;
    // --- kestirmeler: virajın içinden geçen dar yol
    this.cuts = []; for (let l = closed ? -1 : 0; l < this.laps + (closed ? 1 : 0); l++) for (const g of seg) if (g.cut) this.cuts.push({ a: g.s + l * L - 62, b: g.e + l * L + 62, side: Math.sign(g.k), off: g.cut });
    this.has = c => seg.some(g => g.z === c);
  }
  zoneAt(s) { let i = this._zi || 0; const Q = this.zones; if (!(s >= Q[i].a)) i = 0; while (i < Q.length - 1 && s >= Q[i].b) i++; this._zi = i; return Q[i]; }
  /** Bölgenin içine girme payı (0 kenarda → 1 içeride, w metrede) */
  inZone(s, z, w = 40) { const q = this.zoneAt(s); return q.z === z ? clamp(Math.min(s - q.a, q.b - s) / w) : 0; }
  at(s, o = {}) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0, t = f - i, L = A => A[i] + (A[i + 1] - A[i]) * t; o.x = L(this.x); o.y = L(this.y); o.z = L(this.z); o.th = L(this.th); o.g = L(this.g); o.k = L(this.k); return o; }
  kAt(s) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0; return lerp(this.k[i], this.k[i + 1], f - i); }
  yAt(s) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0; return lerp(this.y[i], this.y[i + 1], f - i); }
  gAt(s) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0; return lerp(this.g[i], this.g[i + 1], f - i); }
  cutAt(s) { for (const c of this.cuts) if (s > c.a && s < c.b) return c; return null; }
  /** Kestirmenin ortası (işaretli x) */
  cutX(c, s) { const p = clamp((s - c.a) / (c.b - c.a)), w = Math.min(.42, 108 / (c.b - c.a)), e = smooth(clamp(p / w)) * smooth(clamp((1 - p) / w)); return c.side * (4 + (c.off - 4) * e); }
  lapOf(s) { return clamp(Math.floor(s / this.lap), 0, this.laps - 1); }
}
