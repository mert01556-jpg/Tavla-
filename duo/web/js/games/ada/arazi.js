// Yükseklik, yürünebilirlik ve engeller. Izgara 0,25 m; yürüme yüzeyi köprü, iskele ve basamakları da içerir. Her karede çağrılır: çöp bırakmaz.
import { clamp } from '../../core/util.js';
export function createArazi(P) {
  const I = P.bas.izgara, H = P.izgara('yuk'), Y = P.izgara('yurume'), S = P.izgara('sdf'), { x0, z0, r, nx, nz } = I, K = [], hucre = new Map(), zem = []; // K: sonradan eklenen engeller
  const orn = (A, k, x, z) => { let u = (x - x0) / r, v = (z - z0) / r; u = u < 0 ? 0 : u > nx - 1.001 ? nx - 1.001 : u; v = v < 0 ? 0 : v > nz - 1.001 ? nz - 1.001 : v; const i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * nx + i; return ((A[q] * (1 - a) + A[q + 1] * a) * (1 - b) + (A[q + nx] * (1 - a) + A[q + nx + 1] * a) * b) * k; };
  /** Çizilen toprağın yüksekliği */ const toprak = (x, z) => orn(H, 1 / 512, x, z);
  /** Basılan yüzey (köprü, iskele, döşeme dahil). Uçurum kenarında ara değer aranmaz: en yakın yüzey alınır */
  const taban = (x, z) => { let u = clamp((x - x0) / r, 0, nx - 1.001), v = clamp((z - z0) / r, 0, nz - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * nx + i, c0 = Y[q], c1 = Y[q + 1], c2 = Y[q + nx], c3 = Y[q + nx + 1], n = Y[q + (a > .5 ? 1 : 0) + (b > .5 ? nx : 0)], L = 230; const f = c => c - n > L || n - c > L ? n : c; return ((f(c0) * (1 - a) + f(c1) * a) * (1 - b) + (f(c2) * (1 - a) + f(c3) * a) * b) / 512; };
  /** y: şu anki yükseklik. Üst üste katlarda (zemin()) o yükseklikten çıkılabilen en üst yüzey seçilir; verilmezse yer katı */
  const yer = (x, z, y) => { const b = taban(x, z); if (!zem.length) return b; const ust = (y === undefined ? b + .15 : y) + .55; let e = b; for (let i = 0; i < zem.length; i++) { const k = zem[i], dx = x - k.x, dz = z - k.z, u = dx * k.c - dz * k.s, v = dx * k.s + dz * k.c; if (u < -k.w / 2 || u > k.w / 2 || v < -k.d / 2 || v > k.d / 2) continue; const h = k.y2 === undefined ? k.y : k.y + (k.y2 - k.y) * (v / k.d + .5); if (h > e && h <= ust) e = h; } return e; };
  const hk = (a, b) => (a + 100) * 1000 + b + 100, HB = 4;
  const kutuUz = (k, x, z) => { const dx = x - k.x, dz = z - k.z; if (k.r !== undefined) return Math.hypot(dx, dz) - k.r; const u = Math.abs(dx * k.c - dz * k.s) - k.w / 2, v = Math.abs(dx * k.s + dz * k.c) - k.d / 2; return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); };
  /** Yürünebilirliğe işaretli uzaklık (m): + açık, − engel içi. y: yükseklik (y0–y1 verilmiş engeller yalnız o aralıkta sayılır) */
  const acik = (x, z, y) => { let d = orn(S, 1 / 32, x, z); const L = hucre.size && hucre.get(hk(Math.floor(x / HB), Math.floor(z / HB))); if (L) for (let i = 0; i < L.length; i++) { const k = L[i]; if (k.y0 !== undefined) { if (y === undefined) y = yer(x, z); if (y < k.y0 || y > k.y1) continue; } const e = kutuUz(k, x, z); if (e < d) d = e; } return d; };
  const hucreler = (k, f) => { const R = (k.r ?? Math.hypot(k.w, k.d) / 2) + 1; for (let a = Math.floor((k.x - R) / HB); a <= Math.floor((k.x + R) / HB); a++) for (let b = Math.floor((k.z - R) / HB); b <= Math.floor((k.z + R) / HB); b++) f(hk(a, b)); };
  let surum = 0;
  const cik = { x: 0, z: 0 };
  return {
    izgara: I, H, toprak, yer, acik, get surum() { return surum; }, kutuUz,
    /** Basılabilir yüzey ekle (döşeme, üst kat, merdiven): {x,z,w,d,aci,y, y2?}. y2: yerel z boyunca −d/2'de y, +d/2'de y2 (rampa). Dönen işlevle kalkar */
    zemin(k) { k.c = Math.cos(k.aci || 0); k.s = Math.sin(k.aci || 0); zem.push(k); return () => { const i = zem.indexOf(k); if (i >= 0) zem.splice(i, 1); }; },
    /** Engel ekle: {x,z,r} daire ya da {x,z,w,d,aci} kutu (aci: rotation.y); isteğe bağlı y0,y1: yalnız bu yükseklikte. Dönen işlevle kalkar */
    engel(k) { if (k.r === undefined) { k.c = Math.cos(k.aci || 0); k.s = Math.sin(k.aci || 0); } K.push(k); hucreler(k, h => { const L = hucre.get(h); L ? L.push(k) : hucre.set(h, [k]); }); surum++; return () => { const i = K.indexOf(k); if (i < 0) return; K.splice(i, 1); hucreler(k, h => { const L = hucre.get(h); L.splice(L.indexOf(k), 1); if (!L.length) hucre.delete(h); }); surum++; }; },
    /** (x,z) → yarıçapı yr olan gövdeyi engelden dışarı iter; duvar boyunca kayma buradan gelir */
    it(x, z, yr = .3, y) { for (let n = 0; n < 4; n++) { const d = acik(x, z, y); if (d >= yr) break; const e = .14; let gx = acik(x + e, z, y) - acik(x - e, z, y), gz = acik(x, z + e, y) - acik(x, z - e, y); const l = Math.hypot(gx, gz); if (l < 1e-4) break; const p = Math.min(.5, yr - d) / l; x += gx * p; z += gz * p; } cik.x = x; cik.z = z; return cik; },
    /** İki nokta arası düz yürünebilir mi? */
    gorur(ax, az, bx, bz, yr = .34, y) { const L = Math.hypot(bx - ax, bz - az); if (L < .01) return true; for (let t = 0; t <= L;) { const d = acik(ax + (bx - ax) * t / L, az + (bz - az) * t / L, y); if (d < yr) return false; t += Math.max(.12, d - yr * .8); } return true; },
  };
}
