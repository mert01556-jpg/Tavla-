// Aynı anda kipinin mührü: önce iki taraf da vuruşunun özetini bırakır, ikisi de gelince vuruşlar açılır. Böylece partnerin ne çektiği hiçbir kayıtta önceden okunamaz.
const KS = [], H0 = []; { const asal = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, f = x => ((x - Math.floor(x)) * 4294967296) | 0; for (let n = 2; KS.length < 64; n++) if (asal(n)) { if (H0.length < 8) H0.push(f(Math.sqrt(n))); KS.push(f(Math.cbrt(n))); } }
/** SHA-256, eşzamanlı (kısa metinler için) */
export function sha256(s) {
  const b = new TextEncoder().encode(s), n = b.length, w = new Int32Array(64), m = new Uint8Array(((n + 72) >> 6) << 6), H = Int32Array.from(H0), r = (x, k) => (x >>> k) | (x << (32 - k)), g = new DataView(m.buffer); m.set(b); m[n] = 128; g.setUint32(m.length - 4, n * 8);
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = g.getInt32(o + i * 4); for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10)); }
    const v = [...H]; for (let i = 0; i < 64; i++) { const e = v[4], a = v[0], t = (v[7] + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & v[5]) ^ (~e & v[6])) + KS[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & v[1]) ^ (a & v[2]) ^ (v[1] & v[2]))) | 0; v.pop(); v.unshift((t + u) | 0); v[4] = (v[4] + t) | 0; } v.forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  } return [...H].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
export const tuz = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
export const ozet = (i, rol, v, t) => sha256([i, rol, v.c, v.s, v.g, v.j, t].join('|')).slice(0, 40);
