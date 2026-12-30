// Mini golf fiziği: DOM'suz saf modül, sabit adım (240 Hz), yalnız + − × ÷ √ kullanır → iki telefonda birebir aynı yol.
// Birim: top yarıçapı R = .06. x sağ, y yukarı, z geri (ileri = −z). Parkur tanımları parkur.js'te, derlenmiş hâli derle()'den gelir.
export const R = .06, DT = 1 / 240, ARA = 2, HZ = 240 / ARA, G = 14, RC = .125, VMAX = 6.4, ENUZUN = 14;
/** Zeminler: s yuvarlanma sürtünmesi (birim/sn²), e zıplama */
export const YUZEY = { cim: { s: 1.15, e: .3 }, buz: { s: .3, e: .25 }, kum: { s: 3.6, e: .05 }, tahta: { s: .85, e: .34 }, kar: { s: 2.6, e: .08 } };
const YA = Object.keys(YUZEY), YS = YA.map(k => YUZEY[k]);

/** Her tarayıcıda aynı sonucu veren sinüs */
export function sn(x) { const T = 6.283185307179586; x = x / T; x -= Math.floor(x); let k = 1; if (x >= .5) { x -= .5; k = -1; } if (x > .25) x = .5 - x; x *= T; const q = x * x; return k * x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); }
export const cs = x => sn(x + 1.5707963267948966);

/** Güç (0..1) → ilk hız */
export const hiz = g => .3 + (VMAX - .3) * (g * (.45 + .55 * g));

/** Parça parça doğrusal, köşeleri yumuşatılmış profil: [[u, y], …] → {h(u), eğim} */
export function profil(P, yum = .12) {
  const n = P.length, u = P.map(p => p[0]), y = P.map(p => p[1]), e = []; for (let i = 0; i < n - 1; i++) e.push((y[i + 1] - y[i]) / (u[i + 1] - u[i]));
  const w = u.map((_, i) => i && i < n - 1 ? Math.min(yum, (u[i] - u[i - 1]) * .49, (u[i + 1] - u[i]) * .49) : 0);
  return (t, o) => { // köşenin çevresinde parabol geçiş
    let i = 0; while (i < n - 2 && t > u[i + 1]) i++; for (const j of [i, i + 1]) if (w[j] && t > u[j] - w[j] && t < u[j] + w[j]) { const a = e[j - 1], b = e[j], q = t - u[j] + w[j]; o.h = y[j] - a * w[j] + a * q + (b - a) * q * q / (4 * w[j]); o.m = a + (b - a) * q / (2 * w[j]); return o; }
    o.h = y[i] + e[i] * (t - u[i]); o.m = e[i]; return o;
  };
}

/** Çokgenin içinde mi + en yakın kenar (o.d uzaklık, o.nx/o.nz dışa birim) */
function cokgen(p, x, z, o) {
  let ic = false, en = 1e9, bx = 0, bz = 0; const n = p.length;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const ax = p[j], az = p[j + 1], ex = p[i] - ax, ez = p[i + 1] - az, wx = x - ax, wz = z - az; if ((az > z) !== (p[i + 1] > z) && x < ex * (z - az) / ez + ax) ic = !ic; let t = (wx * ex + wz * ez) / (ex * ex + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = wx - ex * t, dz = wz - ez * t, q = dx * dx + dz * dz; if (q < en) { en = q; bx = dx; bz = dz; } }
  const d = Math.sqrt(en); o.ic = ic; o.d = ic ? -d : d; const k = d > 1e-9 ? (ic ? -1 : 1) / d : 0; o.nx = bx * k; o.nz = bz * k; return o;
}

/** Hareketlinin t anındaki kayması ve hızı (yalnız x ve z) */
export function kayma(m, t, o) { const w = 6.283185307179586 / m.sure, a = w * t + (m.faz || 0), k = sn(a), v = cs(a) * w; o.x = m.x * k; o.z = (m.z || 0) * k; o.vx = m.x * v; o.vz = (m.z || 0) * v; return o; }

/** parkur.js tanımını fizik yapısına çevir (tanımda ileri +, burada z = −ileri) */
export function derle(T) {
  const P = { T, zemin: [], duvar: [], pervane: [], ray: [], har: T.hareket || [], cup: { x: T.cup[0], z: -T.cup[1], y: T.cup[2] || 0 }, tee: { x: T.tee[0], z: -T.tee[1], y: T.tee[2] || 0 }, su: T.su ?? -.3 };
  const cok = l => { const f = new Float64Array(l.length * 2); l.forEach((p, i) => { f[i * 2] = p[0]; f[i * 2 + 1] = -p[1]; }); return f; };
  for (const z of T.zemin) {
    const o = { y: YA.indexOf(z.y || 'cim'), m: z.m ?? -1, z }; if (z.p) { const e = z.e || [0, 0]; Object.assign(o, { t: 0, p: cok(z.p), h: z.h || 0, bx: e[0], bz: -e[1] }); const k = 1 / Math.sqrt(1 + e[0] * e[0] + e[1] * e[1]); o.nx = -o.bx * k; o.ny = k; o.nz = -o.bz * k; }
    else if (z.k) { const [x, f] = z.k, a = z.a || 0; Object.assign(o, { t: 1, ox: x, oz: -f, dx: sn(a), dz: -cs(a), w: z.w / 2, L: z.L, f: profil(z.pr, z.yum) }); }
    else Object.assign(o, { t: 2, ox: z.o[0], oz: -z.o[1], L: z.R, f: profil(z.pr, z.yum) });
    P.zemin.push(o);
  }
  for (const d of T.duvar || []) for (let i = 0; i < d.n.length - (d.kapali ? 0 : 1); i++) { const a = d.n[i], b = d.n[(i + 1) % d.n.length]; P.duvar.push({ ax: a[0], az: -a[1], bx: b[0], bz: -b[1], r: d.r ?? .07, y0: d.y0 ?? -9, y1: d.y1 ?? 99, e: d.e ?? .72, m: d.m ?? -1, tip: d.tip || '' }); }
  for (const q of T.pervane || []) P.pervane.push({ ...q, z: -q.f });
  for (const r of T.ray || []) { const n = r.n.length, p = new Float64Array(n * 3), s = new Float64Array(n); r.n.forEach((q, i) => { p[i * 3] = q[0]; p[i * 3 + 1] = q[2]; p[i * 3 + 2] = -q[1]; if (i) { const a = p[i * 3] - p[i * 3 - 3], b = p[i * 3 + 1] - p[i * 3 - 2], c = p[i * 3 + 2] - p[i * 3 - 1]; s[i] = s[i - 1] + Math.sqrt(a * a + b * b + c * c); } }); P.ray.push({ ...r, p, s, L: s[n - 1], n }); }
  // geniş evre: kareli ızgara
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const d of P.duvar) { x0 = Math.min(x0, d.ax, d.bx); x1 = Math.max(x1, d.ax, d.bx); z0 = Math.min(z0, d.az, d.bz); z1 = Math.max(z1, d.az, d.bz); } x0 -= .5; z0 -= .5; x1 += .5; z1 += .5;
  const H = .4, nx = Math.ceil((x1 - x0) / H), nz = Math.ceil((z1 - z0) / H), hz = [], hd = [], q = {}; const yak = H * .7072 + R + .04;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const cx = x0 + (i + .5) * H, cz = z0 + (j + .5) * H, a = [], b = [];
    P.zemin.forEach((s, k) => { if (s.m >= 0) return a.push(k); if (s.t === 0) { if (cokgen(s.p, cx, cz, q).d < yak) a.push(k); } else if (s.t === 1) { const u = (cx - s.ox) * s.dx + (cz - s.oz) * s.dz, v = (cx - s.ox) * -s.dz + (cz - s.oz) * s.dx; if (u > -yak && u < s.L + yak && Math.abs(v) < s.w + yak) a.push(k); } else if (Math.sqrt((cx - s.ox) ** 2 + (cz - s.oz) ** 2) < s.L + yak) a.push(k); });
    P.duvar.forEach((s, k) => { if (s.m >= 0 || seg(s, cx, cz, q) < yak) b.push(k); }); hz.push(a); hd.push(b); }
  P.iz = { x0, z0, nx, nz, H, hz, hd }; P.sinir = [x0, x1, z0, z1];
  // kalan yol (robot ve kamera): yol noktalarının kırık çizgisi
  const Y = T.yol.map(p => [p[0], -p[1]]), kal = new Array(Y.length).fill(0); for (let i = Y.length - 2; i >= 0; i--) kal[i] = kal[i + 1] + Math.hypot(Y[i + 1][0] - Y[i][0], Y[i + 1][1] - Y[i][1]);
  P.yol = Y; P.kalan = (x, z, o) => { let en = 1e9, bi = 0, bt = 0; for (let i = 0; i < Y.length - 1; i++) { const ex = Y[i + 1][0] - Y[i][0], ez = Y[i + 1][1] - Y[i][1], L = Math.hypot(ex, ez), t = Math.max(0, Math.min(1, ((x - Y[i][0]) * ex + (z - Y[i][1]) * ez) / (L * L))), d = Math.hypot(x - Y[i][0] - ex * t, z - Y[i][1] - ez * t), c = d * 1.35 + kal[i + 1] + L * (1 - t); if (c < en) { en = c; bi = i; bt = t; } } if (o) { o.i = bi; o.t = bt; } return en; };
  return P;
}
function seg(s, x, z, o) { const ex = s.bx - s.ax, ez = s.bz - s.az, wx = x - s.ax, wz = z - s.az, L = ex * ex + ez * ez; let t = L > 0 ? (wx * ex + wz * ez) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = wx - ex * t, dz = wz - ez * t, d = Math.sqrt(dx * dx + dz * dz); if (d > 1e-9) { o.nx = dx / d; o.nz = dz / d; } else { o.nx = 1; o.nz = 0; } return d - s.r; }

const _o = {}, _h = {}, _m = {};
/** Noktanın altındaki zemin yüksekliği (yoksa null). o.m: hareketli mi */
export function zeminY(P, x, z, t = 0, o) {
  let en = null; for (const s of P.zemin) { let px = x, pz = z; if (s.m >= 0) { kayma(P.har[s.m], t, _m); px -= _m.x; pz -= _m.z; } let h = null, mm = 0;
    if (s.t === 0) { if (cokgen(s.p, px, pz, _o).ic) h = s.h + s.bx * px + s.bz * pz; } else if (s.t === 1) { const u = (px - s.ox) * s.dx + (pz - s.oz) * s.dz, v = (px - s.ox) * -s.dz + (pz - s.oz) * s.dx; if (u >= 0 && u <= s.L && Math.abs(v) <= s.w) h = s.f(u, _h).h; } else { const d = Math.sqrt((px - s.ox) ** 2 + (pz - s.oz) ** 2); if (d < s.L) h = s.f(d, _h).h; }
    if (h != null && (en == null || h > en)) { en = h; if (o) { o.y = s.y; o.m = s.m; } } } return en;
}

/** Top durumu: d 0 duruyor · 1 yolda · 2 rayda · 3 delikte · 4 suda · -1 sahada değil */
export const top = (x, y, z, d = 0) => ({ x, y, z, vx: 0, vy: 0, vz: 0, d, kutle: 1, ruz: 0, rx: 0, rz: 0, mik: 0, dur: 0, yer: 1, ray: -1, s: 0, vs: 0, son: -1, t: 0, ck: 0 });

/** Bir vuruş (ya da aynı anda iki vuruş). toplar: [top|null, top|null], girdi: [{c, s, g, agir, mik, ruz}|null, …], T0: hareketlilerin saati */
export class Vurus {
  constructor(P, toplar, girdi, T0 = 0, { kayit = true, enuzun = ENUZUN } = {}) {
    this.P = P; this.T0 = T0; this.n = 0; this.bitti = false; this.olay = []; this.kayit = kayit; this.enuzun = enuzun; this.kare = [[], []]; this.sonZ = [];
    this.b = toplar.map((q, i) => { if (!q || q.d < 0 || q.d > 2) return null; const b = top(q.x, q.y, q.z), g = girdi[i]; if (g) { const v = hiz(g.g); b.vx = g.c * v; b.vz = g.s * v; b.d = 1; if (g.agir) b.kutle = 3.2; if (g.mik) b.mik = 1; if (g.ruz) { b.ruz = 1; b.rx = g.ruz[0]; b.rz = g.ruz[1]; } } return b; }); if (kayit) this.yaz();
  }
  get sure() { return this.n * DT; }
  yaz() { for (let i = 0; i < 2; i++) { const b = this.b[i], k = this.kare[i]; if (b) k.push(b.x, b.y, b.z); else k.push(0, -99, 0); } }
  ek(k, i, v, b) { const t = this.sure; if (k === 'd' || k === 'z') { const s = this.sonZ[i] || -1; if (t - s < .05) return; this.sonZ[i] = t; } this.olay.push({ k, i, v, t, x: b.x, y: b.y, z: b.z }); }
  /** n adım ilerlet; bitince true */
  ilerle(n = 1e9) {
    while (n-- > 0 && !this.bitti) { const t = this.sure; let yol = false; for (let i = 0; i < 2; i++) { const b = this.b[i]; if (b && b.d) { if (b.d === 1) { this.adim(b, i, t); } else if (b.d === 2) this.rayda(b, i); else if (b.d === 3) this.delikte(b); if (b.d === 1 || b.d === 2 || (b.d === 3 && b.dur < 90)) yol = true; } }
      const a = this.b[0], c = this.b[1]; if (a && c && a.d < 2 && c.d < 2) this.carp(a, c); this.n++; if (this.kayit && this.n % ARA === 0) this.yaz(); if (!yol && !(a && a.d === 1) && !(c && c.d === 1)) this.bitti = true; else if (this.sure >= this.enuzun) { this.bitti = true; for (const q of this.b) if (q && (q.d === 1 || q.d === 2)) q.d = 0; } }
    if (this.bitti && this.kayit && this.n % ARA) { this.yaz(); this.n += ARA - this.n % ARA; } return this.bitti;
  }
  carp(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, q = dx * dx + dy * dy + dz * dz; if (q >= 4 * R * R || q < 1e-12) return; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, nz = dz / d, ma = 1 / a.kutle, mb = 1 / b.kutle, S = ma + mb, ic = 2 * R - d;
    a.x -= nx * ic * ma / S; a.z -= nz * ic * ma / S; b.x += nx * ic * mb / S; b.z += nz * ic * mb / S; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (v >= 0) return; const j = -(1.94) * v / S; a.vx -= j * ma * nx; a.vz -= j * ma * nz; b.vx += j * mb * nx; b.vz += j * mb * nz; if (a.vy || b.vy || ny > .3 || ny < -.3) { a.vy -= j * ma * ny; b.vy += j * mb * ny; }
    if (!a.d) { a.d = 1; a.dur = 0; } if (!b.d) { b.d = 1; b.dur = 0; } this.ek('t', 0, -v, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
  }
  delikte(b) { const c = this.P.cup; b.dur++; b.vy -= G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; const dx = b.x - c.x, dz = b.z - c.z, d = Math.sqrt(dx * dx + dz * dz), m = RC - R; if (d > m && d > 1e-9) { const nx = dx / d, nz = dz / d, v = b.vx * nx + b.vz * nz; b.x = c.x + nx * m; b.z = c.z + nz * m; if (v > 0) { b.vx -= 1.4 * v * nx; b.vz -= 1.4 * v * nz; } } if (b.y < c.y - .17) { b.y = c.y - .17; if (b.vy < 0) b.vy *= -.35; b.vx *= .97; b.vz *= .97; } }
  adim(b, i, t) {
    const P = this.P, T = this.T0 + t, C = P.cup; b.vy -= G * DT; if (b.ruz && b.yer) { b.vx += b.rx * DT; b.vz += b.rz * DT; }
    const cx = b.x - C.x, cz = b.z - C.z, cq = cx * cx + cz * cz; if (b.mik && cq < .81 && b.y < C.y + .3) { const d = Math.sqrt(cq) + 1e-6, k = 3.4 * (1 - d / .9) + 1.1; b.vx -= cx / d * k * DT; b.vz -= cz / d * k * DT; const f = 1 - 1.6 * DT; b.vx *= f; b.vz *= f; }
    b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; if (!(b.x > P.sinir[0] - 1 && b.x < P.sinir[1] + 1 && b.z > P.sinir[2] - 1 && b.z < P.sinir[3] + 1) || b.y < P.su) { b.d = 4; this.ek('s', i, Math.sqrt(b.vx * b.vx + b.vz * b.vz), b); return; }
    const I = P.iz, gi = (b.x - I.x0) / I.H | 0, gj = (b.z - I.z0) / I.H | 0, g = gi >= 0 && gj >= 0 && gi < I.nx && gj < I.nz ? gj * I.nx + gi : -1; b.yer = 0; let yuz = 0, mvx = 0, mvz = 0, har = false; const agirlik = this.sure > 7 ? 1 + (this.sure - 7) * .9 : 1;
    // delik
    let del = false; { const dx = b.x - C.x, dz = b.z - C.z, q = dx * dx + dz * dz; if (q < (RC + R) * (RC + R) && b.y < C.y + R * 1.6 && b.y > C.y - .3) { const d = Math.sqrt(q); if (d < RC) { del = true; b.ck = 1; if (b.y < C.y - R * .35) { b.d = 3; b.dur = 0; this.ek('c', i, Math.sqrt(b.vx * b.vx + b.vz * b.vz), b); return; } }
        // delik ağzının çemberi
        if (d > 1e-6 && (del || b.y < C.y + R)) { const kx = C.x + dx / d * RC, kz = C.z + dz / d * RC, ex = b.x - kx, ey = b.y - C.y, ez = b.z - kz, e = Math.sqrt(ex * ex + ey * ey + ez * ez); if (del && e < R && e > 1e-6) { const nx = ex / e, ny = ey / e, nz = ez / e; b.x += nx * (R - e); b.y += ny * (R - e); b.z += nz * (R - e); const v = b.vx * nx + b.vy * ny + b.vz * nz; if (v < 0) { const j = -(1 + (v < -.5 ? .25 : 0)) * v; b.vx += j * nx; b.vy += j * ny; b.vz += j * nz; } b.vx *= .996; b.vz *= .996; } } }
      else if (b.ck) { b.ck = 0; if (q > (RC + R) * (RC + R)) this.ek('l', i, Math.sqrt(b.vx * b.vx + b.vz * b.vz), b); } }
    // zemin
    if (g >= 0 && !del) { const L = I.hz[g]; for (let a = 0; a < L.length; a++) { const s = P.zemin[L[a]]; let px = b.x, pz = b.z, svx = 0, svz = 0; if (s.m >= 0) { kayma(P.har[s.m], T, _m); px -= _m.x; pz -= _m.z; svx = _m.vx; svz = _m.vz; }
        let ic = false, h = 0, nx = 0, ny = 1, nz = 0, yd = 0, yx = 0, yz = 0;
        if (s.t === 0) { cokgen(s.p, px, pz, _o); ic = _o.ic; if (!ic && _o.d > R) continue; h = s.h + s.bx * px + s.bz * pz; nx = s.nx; ny = s.ny; nz = s.nz; yd = _o.d; yx = _o.nx; yz = _o.nz; }
        else if (s.t === 1) { const u = (px - s.ox) * s.dx + (pz - s.oz) * s.dz, v = (px - s.ox) * -s.dz + (pz - s.oz) * s.dx, du = u < 0 ? -u : u - s.L, dv = Math.abs(v) - s.w; if (du > R || dv > R) continue; ic = du <= 0 && dv <= 0; s.f(u < 0 ? 0 : u > s.L ? s.L : u, _h); h = _h.h; const k = 1 / Math.sqrt(1 + _h.m * _h.m); nx = -_h.m * s.dx * k; ny = k; nz = -_h.m * s.dz * k; if (du > dv) { yd = du; const q = u < 0 ? -1 : 1; yx = s.dx * q; yz = s.dz * q; } else { yd = dv; const q = v < 0 ? -1 : 1; yx = -s.dz * q; yz = s.dx * q; } }
        else { const dx = px - s.ox, dz = pz - s.oz, d = Math.sqrt(dx * dx + dz * dz); if (d > s.L) continue; ic = true; s.f(d, _h); h = _h.h; const k = 1 / Math.sqrt(1 + _h.m * _h.m), q = d > 1e-6 ? 1 / d : 0; nx = -_h.m * dx * q * k; ny = k; nz = -_h.m * dz * q * k; }
        const ust = (b.y - h) * ny; if (ic && ust > -.12) { if (ust >= R) continue; const it = R - ust; b.x += nx * it; b.y += ny * it; b.z += nz * it; const v = (b.vx - svx) * nx + b.vy * ny + (b.vz - svz) * nz; if (v < 0) { const Y = YS[s.y], j = -(1 + (v < -.55 ? Y.e : 0)) * v; if (v < -.9) this.ek('z', i, -v, b); b.vx += j * nx; b.vy += j * ny; b.vz += j * nz; } if (!b.yer || s.m >= 0) { b.yer = 1; yuz = s.y; mvx = svx; mvz = svz; har = s.m >= 0; } }
        else if (!ic && ust < -.005 && yd < R && b.y > h - 1.2 && s.t !== 2) { const it = Math.min(R - yd, .004); b.x += yx * it; b.z += yz * it; const v = (b.vx - svx) * yx + (b.vz - svz) * yz; if (v < 0) { b.vx -= 1.4 * v * yx; b.vz -= 1.4 * v * yz; if (v < -.6) this.ek('d', i, -v, b); } } } }
    // duvar
    if (g >= 0) { const L = I.hd[g]; for (let a = 0; a < L.length; a++) { const s = P.duvar[L[a]]; if (b.y - R > s.y1 || b.y + R < s.y0) continue; let px = b.x, pz = b.z, svx = 0, svz = 0; if (s.m >= 0) { kayma(P.har[s.m], T, _m); px -= _m.x; pz -= _m.z; svx = _m.vx; svz = _m.vz; } const d = seg(s, px, pz, _o); if (d >= R) continue; let nx = _o.nx, ny = 0, nz = _o.nz, dd = d; if (b.y > s.y1) { const yy = b.y - s.y1, q = d > 0 ? d : 0, e = Math.sqrt(yy * yy + q * q); if (e >= R) continue; nx *= q / e; nz *= q / e; ny = yy / e; dd = e; }
        const it = R - dd; b.x += nx * it; b.y += ny * it; b.z += nz * it; const v = (b.vx - svx) * nx + b.vy * ny + (b.vz - svz) * nz; if (v < 0) { const j = -(1 + (v < -.12 ? s.e : 0)) * v; b.vx += j * nx; b.vy += j * ny; b.vz += j * nz; if (v < -.12) { b.vx *= .985; b.vz *= .985; } if (v < -.15) this.ek(s.tip === 'yay' ? 'y' : 'd', i, -v, b); } } }
    // pervane
    for (const q of P.pervane) { if (b.z < q.z - .3 || b.z > q.z + .3) continue; const w = 6.283185307179586 / q.sure; for (let k = 0; k < q.kol; k++) { const A = (T * w + (q.faz || 0)) + k * 6.283185307179586 / q.kol, ux = sn(A), uy = cs(A), dx = b.x - q.x, dy = b.y - q.y, dz = b.z - q.z; let l = dx * ux + dy * uy; if (l < 0) continue; if (l > q.boy) l = q.boy; const ex = dx - ux * l, ey = dy - uy * l, e = Math.sqrt(ex * ex + ey * ey + dz * dz), m = R + q.r; if (e >= m || e < 1e-6) continue; const nx = ex / e, ny = Math.max(0, ey / e), nz = dz / e, it = m - e; b.x += nx * it; b.z += nz * it; const sx = uy * w * l, sy = -ux * w * l, v = (b.vx - sx) * nx + (b.vy - Math.max(0, sy)) * ny + b.vz * nz; if (v < 0) { const j = -1.5 * v; b.vx += j * nx; b.vy += j * ny * .3; b.vz += j * nz; this.ek('p', i, -v, b); } } }
    // ray girişi
    for (let k = 0; k < P.ray.length; k++) { const r = P.ray[k]; if (b.son === k && t - b.t < .5) continue; for (let u = 0; u < (r.tek ? 1 : 2); u++) { const j = u ? (r.n - 1) * 3 : 0, q = u ? j - 3 : 3, dx = b.x - r.p[j], dy = b.y - R - r.p[j + 1], dz = b.z - r.p[j + 2]; if (dx * dx + dz * dz > r.r * r.r || dy > .2 || dy < -.2) continue; let ex = r.p[q] - r.p[j], ez = r.p[q + 2] - r.p[j + 2]; const e = Math.sqrt(ex * ex + ez * ez); ex /= e; ez /= e; const v = b.vx * ex + b.vz * ez; if (v < (r.tek ? .02 : .25) || dx * ex + dz * ez < -.02) continue; b.d = 2; b.ray = k; b.s = u ? r.L : 0; b.vs = (u ? -1 : 1) * Math.sqrt(b.vx * b.vx + b.vz * b.vz) * (r.kayip || 1); this.ek('r', i, Math.abs(b.vs), b); b.kx = b.x - r.p[j]; b.kz = b.z - r.p[j + 2]; return; } }
    // yuvarlanma sürtünmesi (yüzeye göre)
    if (b.yer) { const ux = b.vx - mvx, uz = b.vz - mvz, uy = b.vy, v = Math.sqrt(ux * ux + uy * uy + uz * uz), f = YS[yuz].s * agirlik * DT; if (v <= f) { b.vx = mvx; b.vz = mvz; b.vy = 0; if (!har && ++b.dur > 24) { b.d = 0; b.vx = b.vz = b.vy = 0; } } else { const k = 1 - f / v; b.vx = mvx + ux * k; b.vz = mvz + uz * k; b.vy = uy * k; b.dur = 0; } } else b.dur = 0;
  }
  /** Ray (takla, tünel, boru): eğri boyunca enerji hesabı; takla tepesinde hız yetmezse düşer */
  rayda(b, i) {
    const r = this.P.ray[b.ray], p = r.p, S = r.s; let a = 0, z = r.n - 1; const ara = s => { a = 0; z = r.n - 1; while (z - a > 1) { const m = (a + z) >> 1; if (S[m] <= s) a = m; else z = m; } }; ara(b.s); const L = S[a + 1] - S[a], ty = (p[a * 3 + 4] - p[a * 3 + 1]) / L; b.vs -= (r.g ?? 7) * ty * DT; const f = (r.s1 ?? .5) * DT; b.vs -= b.vs > 0 ? Math.min(f, b.vs) : Math.max(-f, b.vs); if (r.enaz && Math.abs(b.vs) < r.enaz) b.vs = b.vs < 0 ? -r.enaz : r.enaz; if (r.encok && Math.abs(b.vs) > r.encok) b.vs += (Math.sign(b.vs) * r.encok - b.vs) * 5 * DT;
    b.s += b.vs * DT; const cik = b.s <= 0 ? -1 : b.s >= r.L ? 1 : 0; b.s = b.s < 0 ? 0 : b.s > r.L ? r.L : b.s; ara(b.s); const l = S[a + 1] - S[a], k = (b.s - S[a]) / l, q = a * 3, tx = (p[q + 3] - p[q]) / l, t2 = (p[q + 4] - p[q + 1]) / l, tz = (p[q + 5] - p[q + 2]) / l; b.kx *= 1 - 9 * DT; b.kz *= 1 - 9 * DT;
    // topun merkezi: yüzeyden içe R (takla için merkeze doğru)
    let ox = 0, oy = R, oz = 0; if (r.mer) { const my = r.mer[1], mz = -r.mer[0], ey = my - (p[q + 1] + (p[q + 4] - p[q + 1]) * k), ez = mz - (p[q + 2] + (p[q + 5] - p[q + 2]) * k), e = Math.sqrt(ey * ey + ez * ez); if (b.s > r.dz && b.s < r.L - r.dz) { oy = ey / e * R; oz = ez / e * R; } }
    const x = p[q] + (p[q + 3] - p[q]) * k + b.kx, y = p[q + 1] + (p[q + 4] - p[q + 1]) * k + oy, zz = p[q + 2] + (p[q + 5] - p[q + 2]) * k + oz + b.kz; b.x = x + ox; b.y = y; b.z = zz; b.vx = tx * b.vs; b.vy = t2 * b.vs; b.vz = tz * b.vs;
    if (!cik && Math.abs(b.vs) < .06 && !r.enaz && t2 < .1 && t2 > -.1) { b.d = 1; b.son = b.ray; b.t = this.sure + .8; b.vx = b.vz = b.vy = 0; return; }
    if (cik) { b.d = 1; b.son = b.ray; b.t = this.sure; b.vy = 0; const h = Math.sqrt(tx * tx + tz * tz), v = Math.abs(b.vs), q2 = Math.sign(b.vs); b.vx = tx / h * v * q2; b.vz = tz / h * v * q2; this.ek('o', i, v, b); }
    else if (r.mer && y > r.mer[1] && b.vs * b.vs < (r.g ?? 7) * r.yar * (oy < 0 ? -oy / R : 0)) { b.d = 1; b.son = b.ray; b.t = this.sure; this.ek('f', i, 0, b); }
  }
  /** Son durum: [{x,y,z,d}|null, …] */
  son() { return this.b.map(b => b && { x: b.x, y: b.y, z: b.z, d: b.d }); }
}
