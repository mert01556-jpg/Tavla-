// Papaz Kaçtı, Birini Çek ve Saatli Bavul'un ortak araçları: saniyeye bağlı canlandırıcı, dokunma, dosyadan gelen parçaların düz geometrisi, eldivenler.
import { THREE, loadGLTF } from '../../shared/gfx3d.js';
import { smooth } from '../../core/util.js';
import { boya, birles } from './esya.js';
const V = 'assets/games/sonkat/oda/';
export const say = (n, r) => Math.floor(r() * n), dogru = x => x;
export const geri = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; // hafif taşıp oturan eğri
export const buyuk = s => s.toLocaleUpperCase('tr-TR');

/** Canlandırıcı: yol(sn, f(0..1), eğri) → söz. kare(dt, T) her karede; kaçan kareleri kat saatinden yakalar */
export function createCanli() {
  const l = []; let sonT = null; const yol = (sn, f, e = smooth) => new Promise(r => { l.push({ t: 0, sn, f, e, r }); });
  return { yol, bekle: sn => yol(sn, bos), kare(dt, T) { const d = Math.max(dt, Math.min(.6, sonT == null ? 0 : T - sonT)); sonT = T; for (let i = 0; i < l.length; i++) { const a = l[i]; a.t += d; const k = Math.min(1, a.t / a.sn); a.f(a.e(k)); if (k >= 1) { l.splice(i--, 1); a.r(); } } return d; }, sil() { l.length = 0; } };
}
const bos = () => {};
/** Tuvale dokunma: basla/surukle/bitir (x, y, e) kutu içi piksel */
export function dokun(K, { basla, surukle, bitir }) {
  const c = K.otel.stage.canvas; let kutu = null; const olc = () => { kutu = c.getBoundingClientRect(); }, f = g => e => { if (!kutu) olc(); g(e.clientX - kutu.left, e.clientY - kutu.top, e); };
  K.temizlik(K.ctx.listen(window, 'resize', () => { kutu = null; })); K.temizlik(K.ctx.listen(c, 'pointerdown', e => { olc(); try { c.setPointerCapture(e.pointerId); } catch {} f(basla)(e); })); if (surukle) K.temizlik(K.ctx.listen(c, 'pointermove', f(surukle))); if (bitir) { K.temizlik(K.ctx.listen(c, 'pointerup', f(bitir))); K.temizlik(K.ctx.listen(c, 'pointercancel', e => bitir(-1, -1, e))); }
}
/** glb'deki adlı ağları sıkıştırılmamış, ortak geometriye çevirir: {ad: BufferGeometry} */
const kasa = {};
export const parcalar = ad => kasa[ad] ||= (async () => {
  const g = await loadGLTF(V + ad + '.glb'), o = {}, l = [], v = new THREE.Vector3(); g.scene.updateMatrixWorld(true); g.scene.traverse(m => m.isMesh && l.push(m));
  for (const m of l) { const a = m.geometry.attributes, n = a.position.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2), N = new THREE.Matrix3().getNormalMatrix(m.matrixWorld); for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld).toArray(p, i * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize().toArray(q, i * 3); if (a.uv) { u[i * 2] = a.uv.getX(i); u[i * 2 + 1] = a.uv.getY(i); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setAttribute('uv', new THREE.BufferAttribute(u, 2)); b.setIndex(m.geometry.index); b.computeBoundingSphere(); b.userData.ortak = true; o[m.name.replace(/[._]?\d+$/, '')] = b; }
  return o;
})();
/** Oyuncu renginde kukla eldiven: el(poz) 'tas' | 'kagit' | 'makas' | 'isaret'. Parmaklar -Z, elin sırtı +Y */
export async function eldivenKur(otel, renk, { kol = true } = {}) {
  const g = await parcalar('el2'), kok = new THREE.Group(), pal = otel.esya({ doku: otel.doku.palet, parlak: 1 }), ten = otel.esya({ renk: '#f6f1e8', parlak: .22 }), kum = otel.esya({ renk, parlak: .3 }), poz = {};
  for (const a of ['tas', 'kagit', 'makas', 'isaret']) { const m = new THREE.Mesh(g[a], ten); m.visible = a === 'isaret'; poz[a] = m; kok.add(m); } kok.add(new THREE.Mesh(g.manset, pal)); if (kol) kok.add(new THREE.Mesh(g.kol, kum)); return Object.assign(kok, { el(a) { for (const k in poz) poz[k].visible = k === a; kok.userData.el = a; } });
}
/** Kumaş ve kıyafet rengi: arayüz renginin koyusu */
export const KUMAS = { A: '#2f8fb0', B: '#c24a86' };
export const yuvarlak = (w, h, r, d = 0) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return d ? new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }) : new THREE.ShapeGeometry(s, 5); };
export { boya, birles, THREE };
