// Yol geometrisi: eğrilik ve eğim dizilerinden kurulan, iki telefonda aynı çıkan omurga. Saf hesap (Node'da da çalışır).
import { rng, clamp, lerp } from '../../core/util.js';
export const LANE = 3.3, LANES = 4, HALF = 7.1, WALL = 7.9, DS = 4; // şerit, sürülebilir yarı genişlik, korkuluk, örnek aralığı
export const laneX = i => (i - 1.5) * LANE;
export const Z = { s: 0, v: 1, c: 2, k: 3, d: 4, t: 5 };
const HEIGHT = [7, 11, 1.2, 26, 14, 14]; // bölgeye göre su/zemin üstü yol yüksekliği

export class Track {
  constructor(def, seed) {
    this.def = def; this.len = def.len; const R = rng(seed + ':yol'), n = this.n = Math.ceil((def.len + 900) / DS) + 40, off = this.off = 40; // başlangıçtan 160 m geriye pay
    // --- bölge dizilimi
    this.zones = []; const zs = def.zones; let s = 0;
    if (def.endless) { let i = 0; while (s < def.len + 900) { const z = zs[i++ % zs.length], L = z === 't' ? 520 + R() * 260 : z === 'k' ? 1100 : 800 + R() * 500; this.zones.push({ z: Z[z], a: s, b: s += L }); } }
    else { const w = [...zs].map(z => z === 't' && zs.length > 1 ? .7 : z === 'k' ? 1.1 : 1), W = w.reduce((a, b) => a + b); [...zs].forEach((z, i) => { const L = (def.len + 260) * w[i] / W; this.zones.push({ z: Z[z], a: s, b: s += L }); }); this.zones.at(-1).b += 2000; }
    this.zones[0].a = -400;
    // --- eğrilik + eğim (parçalı sabit → iki kez yumuşatma)
    const K = new Float64Array(n), G = new Float64Array(n); let i = 0, head = 0; const kMax = .0062 * (.35 + def.curve * .65);
    i = off + 34; while (i < n) { const L = 26 + R() * 40 | 0, st = R() < .22, sg = Math.abs(head) > .75 ? -Math.sign(head) : (R() < .5 - head * .5 ? 1 : -1), z = this.zoneAt((i - off) * DS).z, k = st ? 0 : sg * kMax * (.45 + R() * .55) * (z === 3 ? .35 : z === 2 ? .8 : 1); for (let j = 0; j < L && i < n; j++, i++) { K[i] = k; head += k * DS; } }
    const box = (A, r) => { const B = new Float64Array(n + 1); for (let q = 0; q < n; q++) B[q + 1] = B[q] + A[q]; const O = new Float64Array(n); for (let q = 0; q < n; q++) { const a = Math.max(0, q - r), b = Math.min(n, q + r + 1); O[q] = (B[b] - B[a]) / (b - a); } return O; };
    this.k = box(box(K, 9), 7);
    // yükseklik: bölge tabanı + yumuşak tepeler
    const H = new Float64Array(n), hills = def.zones.includes('d') ? 1.35 : 1; let ph = R() * 9, ph2 = R() * 9; for (let q = 0; q < n; q++) { const ss = (q - off) * DS, z = this.zoneAt(ss).z, w = z === 3 ? .25 : z === 2 ? .35 : hills; H[q] = HEIGHT[z] + w * (Math.sin(ss / 210 + ph) * 3.6 + Math.sin(ss / 117 + ph2) * 1.5) + (z === 2 ? 1.5 : 0); }
    this.y = box(box(box(H, 26), 18), 8);
    this.x = new Float64Array(n); this.z = new Float64Array(n); this.th = new Float64Array(n); this.g = G; let th = 0, x = 0, z = 0;
    for (let q = off; q < n - 1; q++) { this.x[q] = x; this.z[q] = z; this.th[q] = th; th += this.k[q] * DS; x += Math.sin(th) * DS; z -= Math.cos(th) * DS; } this.x[n - 1] = x; this.z[n - 1] = z; this.th[n - 1] = th;
    for (let q = off - 1; q >= 0; q--) { this.th[q] = 0; this.x[q] = this.x[q + 1]; this.z[q] = this.z[q + 1] + DS; }
    for (let q = 0; q < n; q++) G[q] = (this.y[Math.min(n - 1, q + 1)] - this.y[Math.max(0, q - 1)]) / (2 * DS);
  }
  zoneAt(s) { let i = this._zi || 0; const Q = this.zones; if (!(s >= Q[i].a)) i = 0; while (i < Q.length - 1 && s >= Q[i].b) i++; this._zi = i; return Q[i]; }
  /** Bölgenin içine girme payı (0 kenarda → 1 içeride, w metrede) */
  inZone(s, z, w = 40) { const q = this.zoneAt(s); return q.z === z ? clamp(Math.min(s - q.a, q.b - s) / w) : 0; }
  at(s, o = {}) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0, t = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * t; o.x = L(this.x); o.y = L(this.y); o.z = L(this.z); o.th = L(this.th); o.g = L(this.g); o.k = L(this.k); return o; }
  kAt(s) { const f = clamp(s / DS + this.off, 0, this.n - 1.001), i = f | 0; return lerp(this.k[i], this.k[i + 1], f - i); }
}
