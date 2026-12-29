// Model takımı (assets/games/worlds/kit.bin): Blender'da üretilen parçalar → BufferGeometry. Birleştirme yardımcıları.
import { THREE } from '../../shared/gfx3d.js';
let P; const M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3();
export const loadKit = () => P ||= (async () => {
  const r = await fetch(new URL('../../../assets/games/worlds/kit.bin', import.meta.url)); if (!r.ok) throw new Error('kit.bin ' + r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), kit = {}; let o = 4 + n;
  for (const [name, nv, ni, sc] of head) { const p0 = new Int16Array(b, o, nv * 4); o += nv * 8; const nr = new Int8Array(b, o, nv * 4); o += nv * 4; const c = new Uint8Array(b, o, nv * 4); o += nv * 4; const u = new Uint8Array(b, o, nv * 2); o += nv * 2; if (o % 2) o++; const ix = new Uint16Array(b, o, ni); o += ni * 2; while ((o - 4 - n) % 4) o++;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), m = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p0[i * 4 + k] * sc; nor[i * 3 + k] = nr[i * 4 + k] / 127; } if (!nr[i * 4] && !nr[i * 4 + 1] && !nr[i * 4 + 2]) nor[i * 3 + 1] = 1; m[i * 2] = u[i * 2] / 32; m[i * 2 + 1] = u[i * 2 + 1] / 255; } kit[name] = { pos, nor, c, m, ix, nv }; }
  return kit; })();
/** Tek modelden geometri (paylaşılmaz; dispose sahne tarafından) */
export function geo(d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3)); g.setAttribute('aC', new THREE.BufferAttribute(d.c, 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(d.m, 2)); g.setIndex(new THREE.BufferAttribute(d.ix, 1)); return g; }
export const place = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(v.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
/** [{d: model, m: Matrix4, tint?}] → tek geometri. filter: aM.x'e göre seç (kristal/katı ayrımı) */
export function merge(items) {
  let nv = 0, ni = 0; for (const i of items) { nv += i.d.nv; ni += i.d.ix.length; } const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), c = new Uint8Array(nv * 4), m = new Float32Array(nv * 2), ix = new Uint32Array(ni); let a = 0, b = 0;
  for (const { d, m: mt, tint, sway } of items) { N3.getNormalMatrix(mt); for (let i = 0; i < d.nv; i++) { v.fromArray(d.pos, i * 3).applyMatrix4(mt).toArray(pos, (a + i) * 3); v.fromArray(d.nor, i * 3).applyMatrix3(N3).normalize().toArray(nor, (a + i) * 3); for (let k = 0; k < 4; k++) c[(a + i) * 4 + k] = tint && k < 3 ? Math.min(255, d.c[i * 4 + k] * tint[k]) : d.c[i * 4 + k]; m[(a + i) * 2] = d.m[i * 2]; m[(a + i) * 2 + 1] = d.m[i * 2] > 2.5 && d.m[i * 2] < 3.5 ? Math.max(0, d.pos[i * 3 + 1]) * (sway ?? 1) : d.m[i * 2 + 1]; } for (let i = 0; i < d.ix.length; i++) ix[b + i] = d.ix[i] + a; a += d.nv; b += d.ix.length; }
  return geo({ pos, nor, c, m, ix, nv });
}
