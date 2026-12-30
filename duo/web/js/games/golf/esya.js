// Eşya paketi (assets/games/golf/esya.bin; tools/uretim/golf/esya.py üretir): tek geometride birleştirme, ortak malzemeler.
import { THREE } from '../../shared/gfx3d.js';
const DIR = new URL('../../../assets/games/golf/', import.meta.url).href;
export const varlik = ad => DIR + ad;
let paket = null; const lut = new Uint16Array(256); for (let i = 0; i < 256; i++) { const s = i / 255; lut[i] = Math.round((s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4) * 65535); }
export async function esyaYukle() {
  if (paket) return paket; const r = await fetch(varlik('esya.bin')); if (!r.ok) throw Error('golf: eşya paketi yok'); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = {}; let p = 4 + n; const al = (T, k) => { const a = new T(b, p, k); p += a.byteLength + 3 & ~3; return a; };
  for (const e of h) { const pos = al(Int16Array, e.v * 3), nor = al(Int8Array, e.v * 3), renk = al(Uint8Array, e.v * 4), ix = al(e.v < 65536 ? Uint16Array : Uint32Array, e.i); o[e.ad] = { n: e.v, m: e.m / 32767, pos, nor, renk, ix, b: e.b }; } return paket = o;
}
export const kutusu = ad => paket[ad].b;
const L8 = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
/** Üçgen biriktirici: eşyalar ve elle örülen yüzeyler tek geometride toplanır */
/** Gölgesi seçilmeyecek kadar küçük eşyalar: dizinin sonuna konur, gölge çiziminde atlanır */
const GOLGESIZ = /^(cicek|ot$|kartop)/;
export class Yigin {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.v = 0; this.bol = []; }
  /** Paketten eşya: [ad, x, y, z, dönüş(y), ölçek], renk çarpanı */
  esya(ad, x, y, z, ry = 0, s = 1, ton = null, egim = 0) { this.bol.push([ad, x, y, z, ry, s, ton, egim]); return this; }
  yuz(a, b, c, d, renk, isi = 0, n) { // dörtgen; renk: [r,g,b] doğrusal ya da köşe başına
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; if (!n) { n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const q = Math.hypot(...n) || 1; n = n.map(t => t / q); } const k = this.v; [a, b, c, d].forEach((q, j) => { this.p.push(...q); this.n.push(...(Array.isArray(n[0]) ? n[j] : n)); const r = Array.isArray(renk[0]) ? renk[j] : renk; this.c.push(r[0], r[1], r[2], isi); }); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); this.v += 4;
  }
  kose(p, n, c, isi = 0) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2], isi); return this.v++; }
  bitir() {
    const kucuk = b => GOLGESIZ.test(b[0]) ? 1 : 0; this.bol.sort((a, b) => kucuk(a) - kucuk(b)); let golge = this.i.length;
    let V = this.v, I = this.i.length; for (const [ad] of this.bol) { const e = paket[ad]; if (!e) throw Error('golf: eşya yok: ' + ad); V += e.n; I += e.ix.length; } const pos = new Float32Array(V * 3), nor = new Int8Array(V * 4), renk = new Uint16Array(V * 4), ix = V > 65535 ? new Uint32Array(I) : new Uint16Array(I);
    pos.set(this.p); for (let k = 0; k < this.v; k++) { nor[k * 4] = this.n[k * 3] * 127; nor[k * 4 + 1] = this.n[k * 3 + 1] * 127; nor[k * 4 + 2] = this.n[k * 3 + 2] * 127; for (let q = 0; q < 4; q++) renk[k * 4 + q] = Math.max(0, Math.min(1, this.c[k * 4 + q])) * 65535; } ix.set(this.i); let v = this.v, i = this.i.length;
    for (const [ad, x, y, z, ry, s, ton, eg] of this.bol) { const e = paket[ad], c = Math.cos(ry), t = Math.sin(ry), S = Array.isArray(s) ? s : [s, s, s], ce = Math.cos(eg), se = Math.sin(eg); for (let k = 0; k < e.n; k++) { const j = k * 3, X = e.pos[j] * e.m * S[0], Y0 = e.pos[j + 1] * e.m * S[1], Z0 = e.pos[j + 2] * e.m * S[2], Y = Y0 * ce - Z0 * se, Z = Y0 * se + Z0 * ce, o = v + k; pos[o * 3] = x + X * c + Z * t; pos[o * 3 + 1] = y + Y; pos[o * 3 + 2] = z - X * t + Z * c; const nx = e.nor[j], ny = e.nor[j + 1] * ce - e.nor[j + 2] * se, nz = e.nor[j + 1] * se + e.nor[j + 2] * ce; nor[o * 4] = nx * c + nz * t; nor[o * 4 + 1] = ny; nor[o * 4 + 2] = -nx * t + nz * c; for (let q = 0; q < 3; q++) renk[o * 4 + q] = Math.min(65535, lut[e.renk[k * 4 + q]] * (ton ? ton[q] : 1)); renk[o * 4 + 3] = e.renk[k * 4 + 3] * 257; } for (let k = 0; k < e.ix.length; k++) ix[i + k] = e.ix[k] + v; v += e.n; i += e.ix.length; if (!GOLGESIZ.test(ad)) golge = i; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('renk', new THREE.BufferAttribute(renk, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); g.userData.golge = golge; this.p = this.n = this.c = this.i = this.bol = null; return g;
  }
}
export const renk = L8;
export const karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
