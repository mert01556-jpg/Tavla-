// Tekil ağların ayrıntı düzeyleri (hayvanlar, karakterler, araba): bütün düzeyler tek dizinde art arda durur, çizimden hemen önce uzaklığa göre
// dilim seçilir. Gölge geçişi hep kaba dilimi kullanır. Paketteki modellerin düzeyleri hazır gelir (g.lod); ötekiler ilk kullanımda sadeleştirilir.
import { THREE } from '../../shared/gfx3d.js';
import { MeshoptSimplifier as MS } from './meshopt_simplifier.js';

const v = new THREE.Vector3(), AY = { T: 1.1 }; /** kalite (0.4…1): düşükte kaba düzeyler daha erken */ export const ayrintiKalite = d => { AY.T = d < .7 ? 2.2 : d < 1 ? 1.5 : 1.1; };
/** g dizinini [tam | kaba…] yapar. lod: [{ix, e}] */
export function diz(g, ix, lod) {
  const L = [[0, ix.length, 0]]; let n = ix.length; for (const l of lod) { L.push([n, l.ix.length, l.e]); n += l.ix.length; } const a = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(n); a.set(ix); let o = ix.length; for (const l of lod) { a.set(l.ix, o); o += l.ix.length; }
  g.setIndex(new THREE.BufferAttribute(a, 1)); g.setDrawRange(0, ix.length); g.userData.L = L; return g;
}
/** Ağı uzaklığa duyarlı yapar. golge: gölge geçişinde kullanılacak en ince düzey */
export function bagla(m, golge = 1) {
  const tam = g => g.setDrawRange(0, g.userData.L[0][1]);
  m.onBeforeRender = (r, s, cam) => { const g = m.geometry, L = g.userData.L; if (!L) return; const k = m.matrixWorld.getMaxScaleOnAxis(), d = Math.max(.4, v.setFromMatrixPosition(m.matrixWorld).distanceTo(cam.position) - .4), px = 844 / (2 * Math.tan(cam.fov * Math.PI / 360)); let i = 0; for (let j = 1; j < L.length; j++) if (L[j][2] * k * px / d < AY.T) i = j; g.setDrawRange(L[i][0], L[i][1]); };
  m.onAfterRender = () => m.geometry.userData.L && tam(m.geometry); m.onBeforeShadow = () => { const g = m.geometry, L = g.userData.L; if (L) { const q = L[Math.min(golge, L.length - 1)]; g.setDrawRange(q[0], q[1]); } }; m.onAfterShadow = m.onAfterRender; return m;
}
/** Hazır düzeyi olmayan ağ: es = izin verilen sapmalar (m). Dizinsiz ağ önce kaynaştırılır */
export async function sadele(m, es, golge = 1) {
  await MS.ready; const g = m.geometry; if (g.userData.L) return bagla(m, golge); if (!g.attributes.position) return; const P = g.attributes.position, n = P.count, p = P.isInterleavedBufferAttribute || !(P.array instanceof Float32Array) || P.itemSize !== 3 ? Float32Array.from({ length: n * 3 }, (_, i) => P.getComponent(i / 3 | 0, i % 3)) : P.array;
  let ix, oz = null; if (g.index) ix = g.index.array; else { // aynı yer ve yön → aynı köşe
    const N = g.attributes.normal, A = g.attributes.ma2 || N, son = new Map(), sira = new Int32Array(n).fill(-1); ix = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = (Math.round(p[i * 3] * 5e3) + 65536) * 17179869184 + (Math.round(p[i * 3 + 1] * 5e3) + 65536) * 131072 + Math.round(p[i * 3 + 2] * 5e3) + 65536; let q = son.get(k) ?? -1, b = -1; for (; q >= 0; q = sira[q]) if (Math.abs(N.getX(q) - N.getX(i)) + Math.abs(N.getY(q) - N.getY(i)) + Math.abs(N.getZ(q) - N.getZ(i)) + Math.abs(A.getX(q) - A.getX(i)) < .03) { b = q; break; } if (b < 0) { b = i; sira[i] = son.get(k) ?? -1; son.set(k, i); } ix[i] = b; }
    oz = new Float32Array(n * 4); for (let i = 0; i < n; i++) { oz[i * 4] = N.getX(i); oz[i * 4 + 1] = N.getY(i); oz[i * 4 + 2] = N.getZ(i); oz[i * 4 + 3] = A.getX(i); } } // yön ve malzeme sınırları korunur
  const kay = Uint32Array.from(ix), lod = []; for (const e of es) { const [q, er] = oz ? MS.simplifyWithAttributes(kay, p, 3, oz, 4, [.02, .02, .02, 2], null, 36, e, ['ErrorAbsolute', 'Permissive']) : MS.simplify(kay, p, 3, 36, e, ['ErrorAbsolute']); if (q.length < (lod.at(-1)?.ix.length ?? ix.length) * .8) lod.push({ ix: q, e: Math.max(er, e * .6) * (oz ? 2.8 : 1) }); } if (m.geometry !== g) return; if (lod.length) diz(g, ix, lod); return bagla(m, golge);
}
const son = new WeakMap(); /** Karakter: kıyafet değişince ağ yenilenir, düzeyleri yeniden çıkar. Her kare çağrılabilir */
export function insan(ch) { for (const m of ch.group.children) if (m.isSkinnedMesh && m.castShadow) { if (son.get(ch) !== m) { son.set(ch, m); sadele(m, [.006, .016, .034], 2).catch(() => {}); } return; } }
