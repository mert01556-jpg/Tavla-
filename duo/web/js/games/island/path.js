// Ada içinde yol bulma: 25 cm ızgarada A*, sonra düz görüşle kısaltma.
const S = .25, N = 128, OX = -16, OZ = -17;
/** free(x,z) → bool. Döner: [{x,z}…] (son nokta hedefin kendisi) */
export function route(ax, az, bx, bz, free) {
  const end = { x: bx, z: bz }, see = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .12); for (let i = 1; i < n; i++) if (!free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
  if (see(ax, az, bx, bz)) return [end]; const cx = x => Math.max(0, Math.min(N - 1, Math.round((x - OX) / S))), cz = z => Math.max(0, Math.min(N - 1, Math.round((z - OZ) / S))), px = i => OX + (i % N) * S, pz = i => OZ + (i / N | 0) * S;
  const a = cz(az) * N + cx(ax), b = cz(bz) * N + cx(bx), G = new Float32Array(N * N).fill(1e9), P = new Int32Array(N * N).fill(-1), W = new Int8Array(N * N), done = new Uint8Array(N * N), heap = [];
  const push = (i, f) => { let k = heap.push([f, i]) - 1; while (k && heap[(k - 1) >> 1][0] > heap[k][0]) { const p = (k - 1) >> 1; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let c = k * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[k][0]) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return t[1]; };
  const H = i => Math.hypot(px(i) - bx, pz(i) - bz) / S, cost = i => (W[i] ||= free(px(i), pz(i)) ? 1 : 2) === 1 ? 1 : 14; // dolu hücre pahalıdır, yasak değil: hedef bir eşyanın dibinde olabilir
  G[a] = 0; push(a, H(a)); while (heap.length) { const i = pop(); if (done[i]) continue; done[i] = 1; if (i === b) break; const x = i % N, z = i / N | 0; for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const j = Z * N + X, g = G[i] + cost(j) * (dx && dz ? 1.414 : 1); if (g < G[j]) { G[j] = g; P[j] = i; push(j, g + H(j)); } } }
  const pts = []; for (let i = b; i !== a && i >= 0; i = P[i]) pts.push({ x: px(i), z: pz(i) }); pts.reverse(); if (pts.length) pts[pts.length - 1] = end; else pts.push(end);
  const out = []; let x = ax, z = az, i = 0; while (i < pts.length) { let j = i; for (let k = Math.min(pts.length - 1, i + 40); k > i; k--) if (see(x, z, pts[k].x, pts[k].z)) { j = k; break; } out.push(pts[j]); x = pts[j].x; z = pts[j].z; i = j + 1; } return out;
}
