// Zar adaleti: “önce mühürle, sonra aç”. Her telefon maç başında gizli bir tohumdan karma zinciri kurar ve yalnız zincirin SON halkasını (mühür) yollar.
// n. zar için iki telefon da zincirin bir önceki halkasını açar; karması bir sonrakini vermiyorsa halka sahtedir. Zar = karma(A halkası | B halkası | n).
// Halkalar maç başında mühürlendiği için kimse zarı seçemez, değiştiremez.
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 0; const f = x => ((x - Math.floor(x)) * 4294967296) | 0; for (let p = 2; n < 64; p++) { let ok = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (!ok) continue; if (n < 8) H0[n] = f(Math.sqrt(p)); K[n++] = f(Math.cbrt(p)); } }
/** SHA-256: Uint8Array → Uint8Array(32). (WebView güvenli bağlam olmayabilir; crypto.subtle’a güvenmiyoruz.) */
export function sha256(m) {
  const l = m.length, b = new Uint8Array(((l + 8 >> 6) + 1) * 64), dv = new DataView(b.buffer), h = new Uint32Array(H0), w = new Uint32Array(64); b.set(m); b[l] = 128; dv.setUint32(b.length - 4, l * 8);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + w[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
    let [a, c, d, e, f, g, i2, j] = h;
    for (let i = 0; i < 64; i++) { const t = j + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + ((f & g) ^ (~f & i2)) + K[i] + w[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & c) ^ (a & d) ^ (c & d)) | 0; j = i2; i2 = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
    h[0] += a; h[1] += c; h[2] += d; h[3] += e; h[4] += f; h[5] += g; h[6] += i2; h[7] += j;
  }
  const out = new Uint8Array(32), od = new DataView(out.buffer); for (let i = 0; i < 8; i++) od.setUint32(i * 4, h[i]); return out;
}
const hx = u => { let s = ''; for (const b of u) s += (b < 16 ? '0' : '') + b.toString(16); return s; }, un = s => { const u = new Uint8Array(s.length >> 1); for (let i = 0; i < u.length; i++) u[i] = parseInt(s.substr(i * 2, 2), 16); return u; }, enc = new TextEncoder();
/** Halka karması: ilk 16 bayt yeter (mesajlar kısa kalsın) */
export const halka = s => hx(sha256(un(s)).subarray(0, 16));
export const BOY = 1600;
export const tohum = () => hx(crypto.getRandomValues(new Uint8Array(16)));
/** Zincir: z[0] = mühür (açık), z[k] = k. zar için açılacak halka */
export function zincir(t) { const z = new Array(BOY + 1); z[BOY] = t; for (let i = BOY - 1; i >= 0; i--) z[i] = halka(z[i + 1]); return z; }
/** v, k adım sonra `once`yi veriyor mu? */
export function dogru(v, k, once) { if (typeof v !== 'string' || v.length !== 32 || k < 1 || k > BOY) return false; for (let i = 0; i < k; i++) v = halka(v); return v === once; }
/** İki halkadan n. zar çifti: eşit olasılıklı (252 üstü bayt atılır) */
export function zar(a, b, n) { const o = []; for (let t = 0; o.length < 2; t++) for (const x of sha256(enc.encode(`${a}|${b}|${n}|${t}`))) if (x < 252 && o.length < 2) o.push(x % 6 + 1); return o; }
