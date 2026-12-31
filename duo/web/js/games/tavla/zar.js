// Zarlar: yuvarlak kenarlı küp + küçük katı cisim fiziği. Yuvarlanma önceden hesaplanır; hangi yüzün üste geleceği fizikten çıkar,
// sonra küpün yüzleri adil zar sonucuna göre etiketlenir (sonuç fizikten DEĞİL, iki telefonun mühürlü sayısından gelir).
import { THREE } from '../../shared/gfx3d.js';
import { rng, clamp } from '../../core/util.js';

export const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const YUZ = [3, 4, 1, 6, 2, 5]; // BoxGeometry sırası: +x −x +y −y +z −z
export const EKSEN = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };

export function zarGeometri(a = 1, r = .17, n = 7) {
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, uv = g.attributes.uv, N = g.attributes.normal, v = new THREE.Vector3(), i = new THREE.Vector3(), k = .5 - r, bas = (n + 1) * (n + 1);
  for (let j = 0; j < p.count; j++) { const f = YUZ[Math.floor(j / bas)] - 1; v.fromBufferAttribute(p, j); i.set(clamp(v.x, -k, k), clamp(v.y, -k, k), clamp(v.z, -k, k)); v.sub(i); const u = clamp(uv.getX(j), .01, .99), w = clamp(uv.getY(j), .01, .99); if (v.lengthSq() > 1e-9) v.normalize(); N.setXYZ(j, v.x, v.y, v.z); v.multiplyScalar(r).add(i).multiplyScalar(a); p.setXYZ(j, v.x, v.y, v.z); uv.setXY(j, (f % 3 + u) / 3, 1 - ((f > 2 ? 1 : 0) + 1 - w) / 2); }
  g.clearGroups(); g.computeBoundingSphere(); return g;
}
// 24 dönme
const GRUP = []; { const q = new THREE.Quaternion(), e = new THREE.Euler(), gor = new Set(); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) { q.setFromEuler(e.set(a * Math.PI / 2, b * Math.PI / 2, c * Math.PI / 2)); if (q.w < -1e-6 || (Math.abs(q.w) < 1e-6 && (q.x < -1e-6 || (Math.abs(q.x) < 1e-6 && (q.y < -1e-6 || (Math.abs(q.y) < 1e-6 && q.z < 0)))))) q.set(-q.x, -q.y, -q.z, -q.w); const k = [q.x, q.y, q.z, q.w].map(x => Math.round(x * 100)).join().replace(/-0\b/g, '0'); if (!gor.has(k)) { gor.add(k); GRUP.push(q.clone()); } } }
const U = new THREE.Vector3(), Q = new THREE.Quaternion();
/** Son duruşu Qf olan küpte `deger` üste gelsin diye uygulanacak yerel dönme */
export function etiket(Qf, deger, sec = 0) { let b = -2, ek = null; for (const v in EKSEN) { U.set(...EKSEN[v]).applyQuaternion(Qf); if (U.y > b) { b = U.y; ek = EKSEN[v]; } } const l = GRUP.filter(r => { U.set(...EKSEN[deger]).applyQuaternion(r); return U.x * ek[0] + U.y * ek[1] + U.z * ek[2] > .99; }); return l[sec % l.length].clone(); }
/** `deger` üstte, y ekseni etrafında `don` dönmüş duruş */
export function durus(deger, don = 0, out = new THREE.Quaternion()) { return out.setFromAxisAngle(U.set(0, 1, 0), don).multiply(etiket(Q.identity(), deger)); }

const G = 62, DT = 1 / 240;
/** Tek deneme. o = {h: yarı kenar, yer(x,z): zemin yüksekliği, x0,x1,z0,z1: duvarlar}; bas: [{p,v}] */
function dene(o, bas, R) {
  const h = o.h, B = bas.map(b => ({ p: [...b.p], v: [...b.v], w: [(R() - .5) * 26 + b.v[2] * .7, (R() - .5) * 16, (R() - .5) * 26 - b.v[0] * .7], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.3, R() * 6.3, R() * 6.3)) }));
  const kare = [], ses = [], K = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) K.push([x * h, y * h, z * h]); const I = h * h * .72, r = new THREE.Vector3(), dq = new THREE.Quaternion(); let sessiz = 0, t = 0;
  /** b zarının r köşesine (nx,ny,nz) yüzeyinden itme uygula; döner: itme gücü */
  const it = (b, nx, ny, nz, e, mu, gir) => { const ux = b.v[0] + b.w[1] * r.z - b.w[2] * r.y, uy = b.v[1] + b.w[2] * r.x - b.w[0] * r.z, uz = b.v[2] + b.w[0] * r.y - b.w[1] * r.x, un = ux * nx + uy * ny + uz * nz; b.p[0] += nx * gir * .3; b.p[1] += ny * gir * .3; b.p[2] += nz * gir * .3; if (un >= 0) return 0;
          const cx = r.y * nz - r.z * ny, cy = r.z * nx - r.x * nz, cz = r.x * ny - r.y * nx, j = -(1 + (un < -1.6 ? e : 0)) * un / (1 + (cx * cx + cy * cy + cz * cz) / I); let tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl; const kx = r.y * tz - r.z * ty, ky = r.z * tx - r.x * tz, kz = r.x * ty - r.y * tx, jt = Math.min(mu * j, tl / (1 + (kx * kx + ky * ky + kz * kz) / I));
          const jx = nx * j - tx * jt, jy = ny * j - ty * jt, jz = nz * j - tz * jt; b.v[0] += jx; b.v[1] += jy; b.v[2] += jz; b.w[0] += (r.y * jz - r.z * jy) / I; b.w[1] += (r.z * jx - r.x * jz) / I; b.w[2] += (r.x * jy - r.y * jx) / I; return j; };
  for (let s = 0; s < 240 * 3; s++) {
    t = s * DT; if (s % 4 === 0) kare.push(B.map(b => [...b.p, b.q.x, b.q.y, b.q.z, b.q.w])); let en = 0;
    for (const b of B) {
      b.v[1] -= G * DT; let dok = 0;
      if (b.p[1] < 1.6) for (const k of K) { // havadayken köşelere bakma
        r.set(k[0], k[1], k[2]).applyQuaternion(b.q); const x = b.p[0] + r.x, y = b.p[1] + r.y, z = b.p[2] + r.z;
        const g = o.yer(x, z); if (y < g) { dok++; const j = it(b, 0, 1, 0, .34, .42, Math.min(g - y, .14)); if (j > 1.6) ses.push([t, Math.min(1, j / 11), g > .05 ? 'pul' : 'zemin']); }
        if (y < o.duvar) { let j = 0; if (x < o.x0) j = it(b, 1, 0, 0, .5, .2, o.x0 - x); else if (x > o.x1) j = it(b, -1, 0, 0, .5, .2, x - o.x1); if (z < o.z0) j = it(b, 0, 0, 1, .5, .2, o.z0 - z); else if (z > o.z1) j = it(b, 0, 0, -1, .5, .2, z - o.z1); if (j > 1.6) ses.push([t, Math.min(1, j / 9), 'duvar']); }
      }
      if (dok) { const f = 1 - DT * 1.6; for (let i = 0; i < 3; i++) { b.v[i] *= f; b.w[i] *= 1 - DT * 2.6; } }
      const e = b.v[0] ** 2 + b.v[1] ** 2 + b.v[2] ** 2 + (b.w[0] ** 2 + b.w[1] ** 2 + b.w[2] ** 2) * I; en = Math.max(en, e);
      for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * DT; dq.set(b.w[0] * DT / 2, b.w[1] * DT / 2, b.w[2] * DT / 2, 0).multiply(b.q); b.q.x += dq.x; b.q.y += dq.y; b.q.z += dq.z; b.q.w += dq.w; b.q.normalize();
    }
    if (B[1]) { const [a, b] = B, d = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], l = Math.hypot(...d), m = h * 2.45; if (l < m && l > 0) { const n = d.map(x => x / l), u = (b.v[0] - a.v[0]) * n[0] + (b.v[1] - a.v[1]) * n[1] + (b.v[2] - a.v[2]) * n[2]; for (let i = 0; i < 3; i++) { a.p[i] -= n[i] * (m - l) * .12; b.p[i] += n[i] * (m - l) * .12; } if (u < 0) { for (let i = 0; i < 3; i++) { a.v[i] += n[i] * u * .72; b.v[i] -= n[i] * u * .72; } if (u < -2) ses.push([t, Math.min(1, -u / 14), 'zar']); } } }
    sessiz = en < .5 ? sessiz + 1 : 0; if (sessiz > 20) break;
  }
  return { kare, ses, B, t };
}
/** Atış: güzel biten bir yuvarlanma bul (düz, ayrı, pulsuz bir yerde). bas: [{p,v}…]. Denemeler karelere bölünür: orta telefonda atış anında takılma olmaz. */
export async function yuvarla(o, bas, tohum, { sure = 110 } = {}) {
  let iyi = null, ep = -1e9; const t0 = performance.now(); // sonuçla ilgisi yok: yalnız “nereye, nasıl yuvarlanacak”
  let dilim = t0; for (let k = 0; k < 24; k++) {
    if (performance.now() - dilim > 5) { await new Promise(r => setTimeout(r)); dilim = performance.now(); }
    const R = rng(tohum + ':' + k), r = dene(o, bas.map(b => ({ p: b.p, v: [b.v[0] * (.8 + R() * .4) + (R() - .5) * 2.5, b.v[1], b.v[2] * (.72 + R() * .42)] })), R); let p = 0;
    for (const b of r.B) { let m = 0; for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { U.set(...v).applyQuaternion(b.q); m = Math.max(m, Math.abs(U.y)); } if (m < .985) p -= 60 * (1 - m) + 8; const y = b.p[1] - o.h; p -= Math.max(0, y) * 6; for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (o.yer(b.p[0] + dx * o.h * .9, b.p[2] + dz * o.h * .9) > .05) p -= 1.2; }
    if (r.B[1]) { const d = Math.hypot(r.B[0].p[0] - r.B[1].p[0], r.B[0].p[2] - r.B[1].p[2]); if (d < o.h * 3) p -= (o.h * 3 - d) * 6; if (d > 4.5) p -= (d - 4.5) * .5; } p -= Math.abs(r.t - 1.35) * 1.4;
    if (p > ep) { ep = p; iyi = r; } if (p > -.45 || (k > 1 && performance.now() - t0 > sure)) break;
  }
  // tam düz bitir: son duruşu en yakın düz duruşa yumuşat
  iyi.B.forEach((b, i) => { let ey = null, m = 0; for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { U.set(...v).applyQuaternion(b.q); if (Math.abs(U.y) > m) { m = Math.abs(U.y); ey = U.clone().multiplyScalar(Math.sign(U.y)); } } const duz = new THREE.Quaternion().setFromUnitVectors(ey, new THREE.Vector3(0, 1, 0)).multiply(b.q), y = Math.max(...[[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]].map(([dx, dz]) => o.yer(b.p[0] + dx * o.h * .8, b.p[2] + dz * o.h * .8))) + o.h, n = iyi.kare.length, S = Math.min(14, n);
    for (let j = 0; j < S; j++) { const f = iyi.kare[n - S + j][i], u = (j + 1) / S, w = u * u * (3 - 2 * u); Q.set(f[3], f[4], f[5], f[6]).slerp(duz, w); f[1] += (y - f[1]) * w; f[3] = Q.x; f[4] = Q.y; f[5] = Q.z; f[6] = Q.w; } b.q.copy(duz); b.p[1] = y; });
  return { kare: iyi.kare, ses: iyi.ses, son: iyi.B.map(b => ({ p: b.p, q: b.q })), sure: iyi.kare.length / 60, puan: ep };
}
