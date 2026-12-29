// Demet: birleşik ağ + nesne başına görünürlük ve ayrıntı. Köşeler bir kez yüklenir; kamera yeterince kıpırdayınca yalnız dizin yeniden yazılır:
// görüş dışında kalan ve bir iki pikselden küçük nesneler atlanır, uzaktakiler kaba ağıyla çizilir. Gölge geçişi aynı dizinin ikinci dilimini
// (yalnız gölge alanındakiler, kaba ağ) kullanır. Böylece bir bölge iki çizim çağrısında kalır, her karede yalnız görünen üçgenler işlenir.
import { THREE } from '../../shared/gfx3d.js';
import { mergeGeo, thin } from './pack.js';

const V = THREE.Vector3, tum = new Set(), v = new V(), I4 = new THREE.Matrix4(), kut = new WeakMap(), inceC = new WeakMap(), kabaC = new WeakMap();
const kutu = g => { let b = kut.get(g); if (b) return b; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], p = g.pos; for (let i = 0; i < p.length; i++) { const a = i % 3; if (p[i] < lo[a]) lo[a] = p[i]; if (p[i] > hi[a]) hi[a] = p[i]; } b = { c: new V((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }; kut.set(g, b); return b; };
/** Yaprak kartlarının seyrek hâli. sv 1: orta uzaklık ve gölge, 2: başka bölgeden görünüş */
export function ince(g, sv = 1) { let c = inceC.get(g); if (!c) inceC.set(g, c = {}); return c[sv] ||= sv === 1 ? thin(g, g.nv > 300 ? 3 : 2, g.nv > 300 ? 1.62 : 1.35) : thin(g, g.nv > 900 ? 6 : g.nv > 300 ? 4 : 2, g.nv > 900 ? 2.2 : g.nv > 300 ? 1.86 : 1.35); }
/** Katı modelin en kaba ağı, kullanılmayan köşeleri atılmış olarak */
export function kaba(g) {
  if (!g.lod?.length) return g; let o = kabaC.get(g); if (o) return o; const ix = g.lod.at(-1).ix, map = new Int32Array(g.nv).fill(-1), L = []; const yeni = new Uint16Array(ix.length); for (let i = 0; i < ix.length; i++) { const q = ix[i]; if (map[q] < 0) { map[q] = L.length; L.push(q); } yeni[i] = map[q]; }
  const al = (a, n) => { const r = new a.constructor(L.length * n); L.forEach((q, i) => { for (let j = 0; j < n; j++) r[i * n + j] = a[q * n + j]; }); return r; }; o = { pos: al(g.pos, 3), nor: al(g.nor, 4), col: al(g.col, 4), mat: al(g.mat, 4), uv: al(g.uv, 2), part: al(g.part, 1), nv: L.length, ix: yeni }; kabaC.set(g, o); return o;
}

const CAM = { p: new V(1e9, 0, 0), d: new V(), u: new V(), t: new V(1e9, 0, 0), T: 0 }, n1 = new V(), ex = new V(), ey = new V(), ez = new V(), lx = new V(), ly = new V();
/** list: bkz. mergeGeo; id verilenler show(id, açık) ile gizlenir. depth: gölge malzemesi (yaprak) */
export function demet(list, material, depth, { golge = true } = {}) {
  // yaprakların seyrek hâli ek köşe ister: girdinin arkasına eklenir
  const hep = [], G = []; for (const e of list) { const q = { e, i: hep.length, j: -1 }; hep.push(e); if (depth && e.g.nv >= 48) { q.j = hep.length; hep.push({ ...e, g: ince(e.g) }); } G.push(q); }
  const g = mergeGeo(hep), { rg, of } = g.userData, src = g.index.array, eks = [], dl = []; let top = src.length;
  for (const q of G) {
    const { e } = q, m = e.m, k = m.getMaxScaleOnAxis(), b = kutu(e.g); q.c = b.c.clone().applyMatrix4(m); q.r = b.r * k + .05; q.id = e.id; q.on = true; q.sv = 0; q.L = [[rg[q.i][0], rg[q.i][1], 0]];
    if (q.j >= 0) q.L.push([rg[q.j][0], rg[q.j][1], .032 * k]);
    else for (const l of e.g.lod || []) { let ix = l.ix; if (e.part != null) { const f = []; for (let i = 0; i < ix.length; i += 3) if (e.g.part[ix[i]] === e.part) f.push(ix[i], ix[i + 1], ix[i + 2]); ix = f; } const o = of[q.i], a = new Uint32Array(ix.length); for (let i = 0; i < ix.length; i++) a[i] = ix[i] + o; q.L.push([top, a.length, l.e * k]); eks.push(a); top += a.length; }
    q.gl = q.L[q.j >= 0 && b.r * k > 3 ? 0 : Math.min(1, q.L.length - 1)]; dl.push(q); // ulu ağacın yaprak gölgesi yüzlere düşer: tam ağ
  }
  const kay = new src.constructor(top); kay.set(src); { let o = src.length; for (const a of eks) { kay.set(a, o); o += a.length; } }
  let kap = 0; for (const q of dl) kap += q.L[0][1] + (golge ? q.gl[1] : 0); const ix = new THREE.BufferAttribute(new src.constructor(Math.max(3, kap)), 1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix); g.userData = {};
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.castShadow = golge; if (depth) m.customDepthMaterial = depth; m.frustumCulled = false; const ids = new Map(); for (const q of dl) if (q.id != null) (ids.get(q.id) || ids.set(q.id, []).get(q.id)).push(q);
  let n0 = 0, n1_ = 0, kirli = true; const say = { ana: 0, golge: 0 };
  m.onBeforeRender = () => { g.setDrawRange(0, n0); }; m.onBeforeShadow = () => { g.setDrawRange(n0, n1_); }; m.onAfterShadow = () => { g.setDrawRange(0, n0); };
  m.show = (id, on) => { for (const q of ids.get(id) || []) if (q.on !== on) { q.on = on; kirli = true; } }; m.has = id => ids.has(id); m.say = say;
  const gor = []; m.sec = (F, zorla) => {
    if (!zorla && !kirli) return; kirli = false; const A = ix.array; let o = 0; gor.length = 0;
    for (const q of dl) { if (!q.on) continue; const x = q.c.x - F.p.x, y = q.c.y - F.p.y, z = q.c.z - F.p.z, dz = x * ez.x + y * ez.y + z * ez.z, r = q.r + F.pay; if (dz < -r) continue; if (Math.abs(x * ex.x + y * ex.y + z * ex.z) * F.cx - dz * F.sx > r || Math.abs(x * ey.x + y * ey.y + z * ey.z) * F.cy - dz * F.sy > r) continue; const d = Math.max(.5, Math.hypot(x, y, z) - q.r * .7); if (q.r * F.px / d < F.enk) continue; let s = 0; for (let i = 1; i < q.L.length; i++) if (q.L[i][2] * F.px / d < F.T * (i <= q.sv ? 1.12 : 1)) s = i; q.sv = s; q.d = d; gor.push(q); }
    gor.sort((a, b) => a.d - b.d); for (const q of gor) { const [a, n] = q.L[q.sv]; A.set(kay.subarray(a, a + n), o); o += n; } n0 = o;
    if (golge && F.g) for (const q of dl) { if (!q.on || q.r < .12) continue; const x = q.c.x - F.t.x, y = q.c.y - F.t.y, z = q.c.z - F.t.z; if (Math.abs(x * lx.x + y * lx.y + z * lx.z) > F.g + q.r || Math.abs(x * ly.x + y * ly.y + z * ly.z) > F.g + q.r) continue; const [a, n] = q.gl; A.set(kay.subarray(a, a + n), o); o += n; }
    n1_ = o - n0; m.castShadow = n1_ > 0; say.ana = n0 / 3; say.golge = n1_ / 3; g.setDrawRange(0, n0); if (o) { ix.clearUpdateRanges(); ix.addUpdateRange(0, o); ix.needsUpdate = true; }
  };
  { const c = new V(); for (const q of dl) c.addScaledVector(q.c, 1 / dl.length); g.boundingSphere = new THREE.Sphere(c, 1e4); } tum.add(m); g.addEventListener('dispose', () => tum.delete(m)); return m;
}
/** Kareden önce: kamera ya da ışık yeterince kıpırdadıysa (ya da bir demet kirlendiyse) seçimi yenile. isik: gölge ışığı, detay: kalite 0.4..1 */
export function demetSec(cam, isik, detay = 1, H = 844) {
  cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; ex.set(e[0], e[1], e[2]); ey.set(e[4], e[5], e[6]); ez.set(-e[8], -e[9], -e[10]); const p = v.setFromMatrixPosition(cam.matrixWorld), F = CAM; F.T0 = detay < .7 ? 1.9 : detay < 1 ? 1.35 : 1.1;
  const deg = p.distanceToSquared(F.p) > .36 || ez.dot(F.d) < .9965 || Math.abs(ey.dot(F.u)) < .9965 || F.T !== F.T0 || F.f !== cam.fov || F.a !== cam.aspect || F.H !== H || isik.target.position.distanceToSquared(F.t) > .8;
  if (deg) { F.p.copy(p); F.d.copy(ez); F.u.copy(ey); F.T = F.T0; F.f = cam.fov; F.a = cam.aspect; F.H = H; F.t.copy(isik.target.position); }
  // Seçim, son yenilendiği andaki kameraya göre yapılır: pay, aradaki kıpırtıyı karşılar
  const ty = Math.tan(cam.fov * Math.PI / 360), ay = Math.atan(ty) + .10, ax = Math.atan(ty * cam.aspect) + .10; F.sx = Math.sin(ax); F.cx = Math.cos(ax); F.sy = Math.sin(ay); F.cy = Math.cos(ay); F.px = H / (2 * ty); F.pay = .7; F.enk = detay < .7 ? 2.6 : 1.7;
  F.g = isik.castShadow ? isik.shadow.camera.right + 1 : 0; n1.copy(isik.position).sub(isik.target.position).normalize(); lx.set(0, 1, 0).cross(n1).normalize(); ly.copy(n1).cross(lx); if (deg) for (const m of tum) m.sec(F, true); else for (const m of tum) m.sec(F, false); return deg;
}
export const demetler = tum; void I4;
