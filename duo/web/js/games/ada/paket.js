// paketle.mjs çıktısını okur: gzip + meshopt. Yükleme dilimlenir; ağlar istenince kurulur.
import { THREE } from '../../shared/gfx3d.js';
import { MeshoptDecoder as M } from 'three/addons/libs/meshopt_decoder.module.js';
export const nefes = () => new Promise(r => setTimeout(r, 0));
const TIP = { p: ['position', 4, Int16Array, false, 8], n: ['normal', 4, Int8Array, true, 4], c: ['c', 4, Uint8Array, true, 4], m: ['m', 4, Uint8Array, false, 4], s: ['s', 4, Uint8Array, true, 4], u: ['u', 2, Int16Array, false, 4] };
/** {bas, geo(ad), izgara…}. geo: BufferGeometry; konum 1/512 ölçekli tam sayıdır, taşıyan nesnenin ölçeği 1/512 olmalı (OLCEK) */
export const OLCEK = 1 / 512;
export async function paketYukle(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' yüklenemedi'); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await M.ready;
  const n = new DataView(b).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, al = ([a, l]) => new Uint8Array(b, o + a, l);
  return {
    bas, veri: bas.veri, adlar: Object.keys(bas.ag),
    geo(ad) {
      const a = bas.ag[ad]; if (!a) return null; const g = new THREE.BufferGeometry(); for (const k in a.a) { const [isim, adet, T, norm, st] = TIP[k], u = new Uint8Array(a.nv * st); M.decodeVertexBuffer(u, a.nv, st, al(a.a[k])); g.setAttribute(isim, new THREE.BufferAttribute(new T(u.buffer), adet, norm)); }
      const l = a.l?.[0] || 0, ix = new Uint16Array(a.ni + l); M.decodeIndexBuffer(new Uint8Array(ix.buffer, 0, a.ni * 2), a.ni, 2, al(a.i)); if (l) M.decodeIndexBuffer(new Uint8Array(ix.buffer, a.ni * 2, l * 2), l, 2, al(a.l.slice(1))); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, a.ni); g.userData = { tam: [0, a.ni], uzak: l ? [a.ni, l] : null, tur: a.t };
      const [x0, y0, z0, x1, y1, z1] = a.k; g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
    },
    izgara(ad) { const I = bas.izgara, u = al(I[ad]), N = I.nx * I.nz; let a; if (ad === 'sdf') a = new Int8Array(u); else { a = new Int16Array(N); const q = new Uint8Array(a.buffer); for (let i = 0; i < N; i++) { q[i * 2] = u[i]; q[i * 2 + 1] = u[N + i]; } } for (let i = 1; i < N; i++) a[i] += i % I.nx ? a[i - 1] : a[i - I.nx]; return a; },
  };
}
export const resim = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
