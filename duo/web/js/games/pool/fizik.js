// Bilardo fiziği: sabit adımlı, içinde olay sıralı (önce ilk çarpışma çözülür). Yalnız + − × ÷ ve karekök kullanır:
// bu işlemler IEEE 754’te her motorda birebir aynıdır, iki telefon aynı vuruşu bit bit aynı oynatır. DOM ve three bilmez.
import { W, L, R, CEPLER, PARCALAR, KOSELER } from './masa.js';
export const N = 16, HZ = 60; const ALT = 4, H = 1 / (HZ * ALT), G = 9.81;
const MUS = .2, MUR = .0155, MUZ = 12, E_TOP = .955, E_FAZLA = .55, V_MAX = 7.6; // kayma, yuvarlanma sürtünmesi, yan falso sönümü (rad/sn²), top esnekliği
const S = Math.sqrt, R2 = 4 * R * R, KAY = 3.5 * MUS * G;
/** Güç 0..1 → beyazın çıkış hızı (m/sn) */
export const hiz = g => .32 + (V_MAX - .32) * (g * S(g) * .72 + g * g * g * .28);
export const KIRIS_CARPAN = 1.22;
/** Diziliş: '8' ya da '9'. r: rng → [ {x,y}|null ×16 ] */
export function dizilis(tip, r) {
  const t = Array(N).fill(null), d = 2 * R + .0002, dy = d * .8660254, ax = 0, ay = L / 2, j = () => (r() - .5) * .00016;
  t[0] = { x: 0, y: -L / 2 };
  if (tip === '9') { const o = r.shuffle([2, 3, 4, 5, 6, 7, 8]), sira = [1, 2, 3, 2, 1]; let k = 0; sira.forEach((c, i) => { for (let q = 0; q < c; q++) { const n = i === 0 ? 1 : i === 2 && q === 1 ? 9 : o[k++]; t[n] = { x: q4(ax + (q - (c - 1) / 2) * d + j()), y: q4(ay + i * dy + j()) }; } }); return t; }
  const duz = r.shuffle([1, 2, 3, 4, 5, 6, 7]), ciz = r.shuffle([9, 10, 11, 12, 13, 14, 15]), kose = r.chance(.5) ? [duz.pop(), ciz.pop()] : [ciz.pop(), duz.pop()], kalan = r.shuffle([...duz, ...ciz]); let k = 0;
  for (let i = 0; i < 5; i++) for (let q = 0; q <= i; q++) { const n = i === 2 && q === 1 ? 8 : i === 4 && q === 0 ? kose[0] : i === 4 && q === 4 ? kose[1] : kalan[k++]; t[n] = { x: q4(ax + (q - i / 2) * d + j()), y: q4(ay + i * dy + j()) }; }
  return t;
}
export const q4 = v => Math.round(v * 1e5) / 1e5; // duran topların saklandığı incelik: 0,01 mm

// Çalışma alanı (tek vuruş aynı anda) — çöp üretmesin
const X = new Float64Array(N), Y = new Float64Array(N), VX = new Float64Array(N), VY = new Float64Array(N), WX = new Float64Array(N), WY = new Float64Array(N), WZ = new Float64Array(N), can = new Uint8Array(N), hr = new Uint8Array(N), QQ = new Float64Array(N * 4);

function ilerle(i, h) { // tek topun h süreli hareketi (kayma → yuvarlanma geçişi tam hesaplanır)
  let vx = VX[i], vy = VY[i]; const ux = vx - R * WY[i], uy = vy + R * WX[i], u = S(ux * ux + uy * uy); let kal = h;
  if (u > 1e-7) {
    const t = Math.min(h, u / KAY), ax = -MUS * G * ux / u, ay = -MUS * G * uy / u, k = 2.5 / R;
    X[i] += vx * t + .5 * ax * t * t; Y[i] += vy * t + .5 * ay * t * t; vx += ax * t; vy += ay * t; WX[i] += k * ay * t; WY[i] -= k * ax * t; kal = h - t;
    if (kal > 1e-12) { WX[i] = -vy / R; WY[i] = vx / R; }
  }
  if (kal > 1e-12) { const v = S(vx * vx + vy * vy); if (v > 1e-9) { const a = MUR * G, t = Math.min(kal, v / a), o = 1 - .5 * a * t / v; X[i] += vx * t * o; Y[i] += vy * t * o; const y = v - a * t, f = y > 3e-3 ? y / v : 0; vx *= f; vy *= f; } else vx = vy = 0; WX[i] = -vy / R; WY[i] = vx / R; }
  VX[i] = vx; VY[i] = vy; const z = WZ[i]; if (z) { const d = MUZ * h; WZ[i] = z > d ? z - d : z < -d ? z + d : 0; }
  hr[i] = vx !== 0 || vy !== 0 || WX[i] !== 0 || WY[i] !== 0 || (WZ[i] > .6 || WZ[i] < -.6) ? 1 : 0; if (!hr[i]) WZ[i] = 0;
}
function topTop(i, j) { // eş kütle, esneklik + sürtünme (atma ve falso aktarımı)
  let nx = X[j] - X[i], ny = Y[j] - Y[i]; const d = S(nx * nx + ny * ny) || 1e-9; nx /= d; ny /= d;
  const vn = (VX[i] - VX[j]) * nx + (VY[i] - VY[j]) * ny, J = (1 + E_TOP) / 2 * vn, tx = -ny, ty = nx;
  // temas noktasındaki yüzey hızı farkı: yatay (t) ve düşey (z)
  const st = (VX[i] - VX[j]) * tx + (VY[i] - VY[j]) * ty + R * (WZ[i] + WZ[j]), wi = WX[i] * ny - WY[i] * nx, wj = WX[j] * ny - WY[j] * nx, sz = R * (wi + wj);
  const s = S(st * st + sz * sz), mu = .004 + .02 / (1 + 1.6 * s); let ft = 0, fz = 0; if (s > 1e-9) { const f = Math.min(mu * J, s / 7); ft = f * st / s; fz = f * sz / s; }
  VX[i] -= J * nx + ft * tx; VY[i] -= J * ny + ft * ty; VX[j] += J * nx + ft * tx; VY[j] += J * ny + ft * ty;
  const k = 2.5 / R; WZ[i] -= k * ft; WZ[j] -= k * ft; WX[i] -= k * fz * ny; WY[i] += k * fz * nx; WX[j] -= k * fz * ny; WY[j] += k * fz * nx; hr[i] = hr[j] = 1; return vn;
}
function topBant(i, nx, ny, burun) { // n: masanın içine
  const vn = -(VX[i] * nx + VY[i] * ny), tx = -ny, ty = nx, e = burun ? Math.max(.62, .86 - .032 * vn) : .5, J = (1 + e) * vn;
  const st = VX[i] * tx + VY[i] * ty - R * WZ[i], sz = R * (WY[i] * nx - WX[i] * ny), s = S(st * st + sz * sz); let ft = 0, fz = 0; if (s > 1e-9) { const f = Math.min(.17 * J, s / 3.5); ft = f * st / s; fz = f * sz / s; }
  VX[i] += J * nx - ft * tx; VY[i] += J * ny - ft * ty; const k = 2.5 / R; WZ[i] += k * ft; WX[i] += k * fz * ny; WY[i] -= k * fz * nx;
  if (burun) { const q = k * J * .17; WY[i] += q * nx; WX[i] -= q * ny; } // burun topun merkezinden yüksekte: üst falsoyu alır
  hr[i] = 1; return vn;
}
/**
 * Vuruş. toplar: [{x,y}|null ×16]; v: {c,s (yön), g (0..1), a,b (falso: sağ, üst; ±0.5), kir (açılış mı)}; kayit: çizim için kare kaydı.
 * → { son, pot:[{n,cep,t}], ilk, bant (ilk temastan sonra bant), bantN (açılışta banda değen top sayısı), beyazBant (ilk temastan önce beyazın bantı), olay:[{t,k,i,j,v}], sure, kare }
 */
export function vurus(toplar, v, { kayit = false, enCok = 26 } = {}) {
  for (let i = 0; i < N; i++) { const t = toplar[i]; can[i] = t ? 1 : 0; hr[i] = 0; X[i] = t ? t.x : 9; Y[i] = t ? t.y : 9; VX[i] = VY[i] = WX[i] = WY[i] = WZ[i] = 0; }
  const n = S(v.c * v.c + v.s * v.s), dx = v.c / n, dy = v.s / n, v0 = hiz(v.g) * (v.kir ? KIRIS_CARPAN : 1), k = 2.5 * v0 / R; VX[0] = dx * v0; VY[0] = dy * v0; WX[0] = -dy * k * v.b; WY[0] = dx * k * v.b; WZ[0] = k * v.a; hr[0] = 1;
  const pot = [], olay = [], banta = new Set(), temas = new Set(), vuran = new Array(N).fill(0); let ilk = null, bant = false, beyazBant = 0, t = 0, kare = 0, hepsi = true; // temas: beyazın değdiği toplar; vuran: topa son dokunan
  const max = kayit ? enCok * HZ + 2 : 0, FR = kayit ? new Float32Array(max * N * 6) : null; // x,y ve dönme (kuaterniyon)
  if (kayit) { for (let i = 0; i < N; i++) { QQ[i * 4] = QQ[i * 4 + 1] = QQ[i * 4 + 2] = 0; QQ[i * 4 + 3] = 1; } yazKare(FR, 0); }
  const adim = enCok * HZ * ALT; let s = 0;
  for (; s < adim; s++) {
    let kal = H, tur = 0; hepsi = true;
    while (kal > 1e-10) {
      let en = kal, ti = -1, tj = -1, tp = null, tk = null;
      if (tur++ < 60) for (let i = 0; i < N; i++) if (can[i]) {
        if (hr[i]) {
          const vx = VX[i], vy = VY[i];
          for (let j = 0; j < N; j++) if (j !== i && can[j] && (j > i || !hr[j])) {
            const rx = X[j] - X[i], ry = Y[j] - Y[i]; if (rx > .16 || rx < -.16 || ry > .16 || ry < -.16) continue; const wx = VX[j] - vx, wy = VY[j] - vy, b = rx * wx + ry * wy; if (b >= -1e-10) continue; const c = rx * rx + ry * ry - R2;
            if (c <= 0) { if (en > 0) { en = 0; ti = i; tj = j; tp = null; } continue; } const a = wx * wx + wy * wy, D = b * b - a * c; if (D <= 0) continue; const q = (-b - S(D)) / a; if (q >= 0 && q < en) { en = q; ti = i; tj = j; tp = null; }
          }
          if (X[i] > W - R - .04 || X[i] < -W + R + .04 || Y[i] > L - R - .04 || Y[i] < -L + R + .04) {
            for (const p of PARCALAR) { const vn = vx * p.nx + vy * p.ny; if (vn >= -1e-9) continue; const rx = X[i] - p.x, ry = Y[i] - p.y, d = rx * p.nx + ry * p.ny; if (d < -R || d > .1) continue; const q = d <= R ? 0 : (R - d) / vn; if (q >= en && !(q === 0 && en > 0)) continue; const o = (rx + vx * q) * p.tx + (ry + vy * q) * p.ty; if (o < 0 || o > p.len) continue; en = q; ti = i; tj = -2; tp = p; }
            for (const p of KOSELER) { const rx = p[0] - X[i], ry = p[1] - Y[i]; if (rx > .1 || rx < -.1 || ry > .1 || ry < -.1) continue; const b = -(rx * vx + ry * vy); if (b >= -1e-10) continue; const c = rx * rx + ry * ry - R * R; let q; if (c <= 0) q = 0; else { const a = vx * vx + vy * vy, D = b * b - a * c; if (D <= 0) continue; q = (-b - S(D)) / a; } if (q < 0 || q >= en) continue; en = q; ti = i; tj = -3; tk = p; }
          }
        }
      }
      if (en > 0) { for (let i = 0; i < N; i++) if (can[i] && hr[i]) ilerle(i, en); kal -= en; t += en; }
      if (ti < 0) break;
      if (tj >= 0) { const a = ti, b = tj, g = topTop(a, b); if (ilk == null && (a === 0 || b === 0)) { ilk = a === 0 ? b : a; } if (a === 0 || b === 0) temas.add(a || b); vuran[a] = b; vuran[b] = a; if (g > .02 && olay.length < 400) olay.push({ t, k: 't', i: a, j: b, v: g, x: (X[a] + X[b]) / 2, y: (Y[a] + Y[b]) / 2 }); }
      else { let nx, ny; if (tj === -2) { nx = tp.nx; ny = tp.ny; } else { nx = X[ti] - tk[0]; ny = Y[ti] - tk[1]; const d = S(nx * nx + ny * ny) || 1e-9; nx /= d; ny /= d; } const g = topBant(ti, nx, ny, tj === -2 && tp.burun);
        if (ilk != null) bant = true; else if (ti === 0) beyazBant++; if (ti) banta.add(ti); if (g > .02 && olay.length < 400) olay.push({ t, k: 'b', i: ti, v: g, x: X[ti] - nx * R, y: Y[ti] - ny * R, burun: tj === -2 && tp.burun }); }
    }
    for (let i = 0; i < N; i++) if (can[i]) {
      if (hr[i] && (X[i] > W - R || X[i] < -W + R || Y[i] > L - R || Y[i] < -L + R)) {
        let c = null; for (const p of CEPLER) { const ex = X[i] - p.x, ey = Y[i] - p.y; if (ex * ex + ey * ey < (p.r - .003) * (p.r - .003)) { c = p; break; } }
        if (!c && (X[i] > W + .05 || X[i] < -W - .05 || Y[i] > L + .05 || Y[i] < -L - .05)) { let e = 9; for (const p of CEPLER) { const q = (X[i] - p.x) * (X[i] - p.x) + (Y[i] - p.y) * (Y[i] - p.y); if (q < e) { e = q; c = p; } } }
        if (c) { can[i] = 0; hr[i] = 0; pot.push({ n: i, cep: c.n, t, vuran: vuran[i], x: X[i], y: Y[i], vx: VX[i], vy: VY[i] }); olay.push({ t, k: 'c', i, cep: c.n, v: S(VX[i] * VX[i] + VY[i] * VY[i]), x: c.x, y: c.y }); X[i] = Y[i] = 9; continue; }
      }
      if (hr[i]) hepsi = false;
    }
    if (kayit) { for (let i = 0; i < N; i++) if (can[i] && hr[i]) cevir(i); if ((s + 1) % ALT === 0) yazKare(FR, ++kare); }
    if (hepsi) break;
  }
  const son = []; for (let i = 0; i < N; i++) son.push(can[i] ? { x: q4(X[i]), y: q4(Y[i]) } : null);
  if (kayit && (s + 1) % ALT) yazKare(FR, ++kare);
  return { son, pot, ilk, bant, bantN: banta.size, beyazBant, temas: [...temas], olay, sure: t, kare: FR, kareN: kare + 1 };
}
function cevir(i) { const k = i * 4, a = WX[i] * H * .5, b = WY[i] * H * .5, c = WZ[i] * H * .5, x = QQ[k], y = QQ[k + 1], z = QQ[k + 2], w = QQ[k + 3]; let X1 = x + a * w + b * z - c * y, Y1 = y + b * w + c * x - a * z, Z1 = z + c * w + a * y - b * x, W1 = w - a * x - b * y - c * z; const n = 1 / S(X1 * X1 + Y1 * Y1 + Z1 * Z1 + W1 * W1); QQ[k] = X1 * n; QQ[k + 1] = Y1 * n; QQ[k + 2] = Z1 * n; QQ[k + 3] = W1 * n; }
function yazKare(F, f) { let o = f * N * 6; for (let i = 0; i < N; i++, o += 6) { F[o] = X[i]; F[o + 1] = Y[i]; F[o + 2] = QQ[i * 4]; F[o + 3] = QQ[i * 4 + 1]; F[o + 4] = QQ[i * 4 + 2]; F[o + 5] = QQ[i * 4 + 3]; } }

// ---------- nişan yardımcıları ----------
/** (x,y)'den (c,s) yönünde giden topun ilk değeceği şey → {t:mesafe, x,y (merkez), n: top no | null, nx,ny} */
export function isin(toplar, x, y, c, s, { haric = 0, r = R } = {}) {
  let en = 9, o = { t: 9, x, y, n: null, nx: 0, ny: 0 };
  for (let j = 0; j < N; j++) { const p = toplar[j]; if (!p || j === haric) continue; const rx = p.x - x, ry = p.y - y, b = rx * c + ry * s; if (b <= 0) continue; const d2 = rx * rx + ry * ry - b * b, q = (r + R) * (r + R); if (d2 >= q) continue; const t = b - S(q - d2); if (t < en && t > -.002) { en = Math.max(0, t); o = { t: en, x: x + c * en, y: y + s * en, n: j }; } }
  if (o.n != null) { const p = toplar[o.n], ex = p.x - o.x, ey = p.y - o.y, d = S(ex * ex + ey * ey); o.nx = ex / d; o.ny = ey / d; }
  for (const p of PARCALAR) { const vn = c * p.nx + s * p.ny; if (vn >= 0) continue; const d = (x - p.x) * p.nx + (y - p.y) * p.ny; if (d < r - .003) continue; const t = (r - d) / vn; if (t < 0 || t >= en) continue; const k = (x + c * t - p.x) * p.tx + (y + s * t - p.y) * p.ty; if (k < 0 || k > p.len) continue; en = t; o = { t, x: x + c * t, y: y + s * t, n: null, nx: p.nx, ny: p.ny }; }
  for (const p of CEPLER) { const rx = p.x - x, ry = p.y - y, b = rx * c + ry * s; if (b <= 0) continue; const d2 = rx * rx + ry * ry - b * b, q = p.r * p.r; if (d2 >= q) continue; const t = b - S(q - d2); if (t < en) { en = t; o = { t, x: x + c * t, y: y + s * t, n: null, cep: p.n, nx: 0, ny: 0 }; } }
  return o;
}
/** Beyaz buraya konabilir mi? */
export function bosYer(toplar, x, y, mutfak) { if (x < -W + R || x > W - R || y < -L + R || y > (mutfak ? -L / 2 : L - R)) return false; for (let j = 1; j < N; j++) { const p = toplar[j]; if (p && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < R2 * 1.01) return false; } return true; }
const YON24 = Array.from({ length: 24 }, (_, k) => [Math.cos(k * Math.PI / 12), Math.sin(k * Math.PI / 12)].map(v => Math.round(v * 1e6) / 1e6)); // yuvarlak: her motorda aynı
/** İstenen yere en yakın boş nokta */
export function enYakinBos(toplar, x, y, mutfak) {
  x = Math.max(-W + R, Math.min(W - R, x)); y = Math.max(-L + R, Math.min(mutfak ? -L / 2 : L - R, y)); if (bosYer(toplar, x, y, mutfak)) return { x: q4(x), y: q4(y) };
  for (let d = .004; d < .8; d += .004) for (let k = 0; k < 24; k++) { const u = x + YON24[k][0] * d, w = y + YON24[k][1] * d; if (bosYer(toplar, u, w, mutfak)) return { x: q4(u), y: q4(w) }; } return { x: 0, y: q4(-L / 2) };
}
