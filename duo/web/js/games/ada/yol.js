// Dokununca yürü: 0,5 m ızgarada A*, sonra ip germe. Tamponlar bir kez ayrılır; en uzun arama ~10 ms.
export function createYol(arazi) {
  const { x0, z0, nx, nz, r } = arazi.izgara, H = r * 2, W = nx >> 1, D = nz >> 1, N = W * D, G = new Float32Array(N), P = new Int32Array(N), T = new Uint32Array(N), yuk = new Int32Array(N + 8), key = new Float32Array(N + 8), acikM = new Float32Array(N); let tur = 0, n = 0, surum = -1;
  const X = i => x0 + (i % W) * H, Z = i => z0 + ((i / W) | 0) * H;
  const hazirla = () => { if (surum === arazi.surum) return; surum = arazi.surum; for (let i = 0; i < N; i++) acikM[i] = kenar(X(i), Z(i)) ? 0 : arazi.acik(X(i), Z(i)); };
  const Q = r, kenar = (x, z) => arazi.ucurum(x, z) || arazi.ucurum(x + Q, z) || arazi.ucurum(x - Q, z) || arazi.ucurum(x, z + Q) || arazi.ucurum(x, z - Q);
  /** Düz yürünür mü: engel yok, basamak uçurumu da yok */ const duz = (ax, az, bx, bz, yr) => { if (!arazi.gorur(ax, az, bx, bz, yr)) return false; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (Q * .8)); for (let i = 1; i < n; i++) if (arazi.ucurum(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  const koy = (i, k) => { let c = n++; while (c) { const p = (c - 1) >> 1; if (key[p] <= k) break; key[c] = key[p]; yuk[c] = yuk[p]; c = p; } key[c] = k; yuk[c] = i; };
  const al = () => { const o = yuk[0], k = key[--n], v = yuk[n]; let c = 0; for (;;) { let m = c * 2 + 1; if (m >= n) break; if (m + 1 < n && key[m + 1] < key[m]) m++; if (key[m] >= k) break; key[c] = key[m]; yuk[c] = yuk[m]; c = m; } key[c] = k; yuk[c] = v; return o; };
  const yakin = (x, z, yr, y) => { const a = Math.round((x - x0) / H), b = Math.round((z - z0) / H); let e = -1, ed = 1e9; for (let R = 0; R < 9 && e < 0; R++) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== R) continue; const p = a + i, q = b + j; if (p < 1 || q < 1 || p >= W - 1 || q >= D - 1) continue; const c = q * W + p; if (acikM[c] < yr || y !== undefined && Math.abs(arazi.yer(X(c), Z(c)) - y) > .5) continue; const d = Math.hypot(X(c) - x, Z(c) - z); if (d < ed) { ed = d; e = c; } } return e; };
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  return {
    hazirla,
    /** [[x,z]…] ya da null. Varış engelin içindeyse en yakın açık noktaya gider */
    bul(ax, az, bx, bz, yr = .32) {
      hazirla(); if (arazi.acik(bx, bz) >= yr && duz(ax, az, bx, bz, yr)) return [[bx, bz]]; const s = yakin(ax, az, yr, arazi.yer(ax, az)), h = yakin(bx, bz, yr); if (s < 0 || h < 0) return null; tur++; n = 0; const hx = X(h), hz = Z(h); G[s] = 0; T[s] = tur; P[s] = -1; koy(s, 0); let ok = false;
      while (n) { const c = al(); if (c === h) { ok = true; break; } const g = G[c]; for (let k = 0; k < 8; k++) { const d = c + DX[k] + DZ[k] * W, a = acikM[d]; if (a < yr) continue; const e = g + (k < 4 ? H : H * 1.4142) * (a < .7 ? 1.35 : 1); if (T[d] === tur && G[d] <= e + 1e-5) continue; T[d] = tur; G[d] = e; P[d] = c; koy(d, e + Math.hypot(X(d) - hx, Z(d) - hz)); } }
      if (!ok) return null; const L = []; for (let c = h; c >= 0; c = P[c]) L.push([X(c), Z(c)]); L.reverse(); if (arazi.acik(bx, bz) >= yr) L[L.length - 1] = [bx, bz];
      const o = []; let i = 0, px = ax, pz = az; while (i < L.length) { let j = Math.min(L.length - 1, i + 60); while (j > i && !duz(px, pz, L[j][0], L[j][1], yr - .03)) j--; o.push(L[j]); px = L[j][0]; pz = L[j][1]; i = j + 1; } return o;
    },
  };
}
