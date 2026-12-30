// Kaldırıma o an çizilen tebeşir işaretleri: geçerli renk, biriken ceza, DUR, gülen/ağlayan yüz. Tek örneklemeli ağ, tek çizim çağrısı.
import { THREE } from '../../shared/gfx3d.js';
import { damp } from '../../core/util.js';

const N = 12, SUT = 6, SAT = 4; // tebesir.webp: 6×4 göz. 0-3 takım, 4 artı, 5-14 rakam, 15 DUR, 16 gülen, 17 ağlayan, 18 kalp, 19 kum saati, 20 TEK, 21 ok, 22 çarpı, 23 halka
export const GOZ = { arti: 4, sayi: n => 5 + n, dur: 15, gulen: 16, aglayan: 17, kalp: 18, bekle: 19, tek: 20 };
export const TAKIM_RENK = ['#8f9cff', '#ff6b86', '#4fdca4', '#ffa64a'];
const VS = `attribute vec4 yr,rk,ek; varying vec2 u,p; varying vec4 vr; varying vec3 ve; void main(){ p=position.xz; u=(vec2(mod(ek.x,${SUT}.),floor(ek.x/${SUT}.))+position.xz+.5)/vec2(${SUT}.,${SAT}.); vr=rk; ve=ek.yzw; float s=sin(ek.w),c=cos(ek.w); vec2 q=position.xz*yr.z; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*viewMatrix*vec4(yr.x+q.x,.001,yr.y+q.y,1.); }`;
const FS = `uniform sampler2D t; varying vec2 u,p; varying vec4 vr; varying vec3 ve; void main(){ vec4 c=texture2D(t,u); float w=(p.x+p.y*.55)/1.55+.5, k=1.-smoothstep(ve.x*1.2-.18,ve.x*1.2,w+(c.r-.5)*.22); float a=c.a*vr.a*k; if(a<.01) discard; gl_FragColor=vec4(vr.rgb*(.7+.42*c.r),a); }`;

export function createTebesir(masa, doku) {
  const kare = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), geo = new THREE.InstancedBufferGeometry(), A = {}; geo.setIndex(kare.index); geo.setAttribute('position', kare.getAttribute('position'));
  for (const a of ['yr', 'rk', 'ek']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(a, b); A[a] = b; } geo.instanceCount = N;
  const mat = new THREE.ShaderMaterial({ uniforms: { t: doku }, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false }), ag = new THREE.Mesh(geo, mat); ag.frustumCulled = false; ag.renderOrder = 0; masa.stage.scene.add(ag);
  const L = Array.from({ length: N }, () => ({ g: 0, x: 0, z: 0, s: 1, sh: 1, r: 0, c: new THREE.Color(1, 1, 1), a: 0, ah: 0, ac: 0, hz: 4, om: 1e9 })), eski = new Float64Array(N * 6);
  masa.ekKare = dt => {
    let dg = false; for (let i = 0; i < N; i++) { const d = L[i], j = i * 4; d.om -= dt; if (d.om < 0) d.ah = 0; if (d.ah > 0) d.ac = Math.min(1, d.ac + dt * d.hz); d.a = damp(d.a, d.ah, d.ah > d.a ? 26 : 7, dt); if (d.a < .004) d.a = 0; d.s = damp(d.s, d.sh, 12, dt); const y = A.yr.array, r = A.rk.array, e = A.ek.array; y[j] = d.x; y[j + 1] = d.z; y[j + 2] = d.s; r[j] = d.c.r; r[j + 1] = d.c.g; r[j + 2] = d.c.b; r[j + 3] = d.a; e[j] = d.g; e[j + 1] = d.ac; e[j + 3] = d.r; const f = i * 6; if (Math.abs(eski[f] - d.a) > .003 || Math.abs(eski[f + 1] - d.ac) > .002 || Math.abs(eski[f + 2] - d.s) > .001 || eski[f + 3] !== d.x || eski[f + 4] !== d.z || eski[f + 5] !== d.g) { dg = true; eski[f] = d.a; eski[f + 1] = d.ac; eski[f + 2] = d.s; eski[f + 3] = d.x; eski[f + 4] = d.z; eski[f + 5] = d.g; } }
    if (dg) { A.yr.needsUpdate = A.rk.needsUpdate = A.ek.needsUpdate = true; } return dg;
  };
  return {
    /** i. yuvaya çiz. sure: sn sonra silinir, hiz: çizilme hızı (1/sn) */
    ciz(i, goz, x, z, s, { renk = '#ffffff', don = 0, sure = 1e9, hiz = 3.4, sicra = 0 } = {}) { const d = L[i]; const ayni = d.g === goz && d.ah > 0; Object.assign(d, { g: goz, x, z, sh: s, s: s * (1 + sicra), r: don, ah: 1, hz: hiz, om: sure }); if (!ayni) { d.ac = 0; d.a = 1; } d.c.set(renk); },
    sil(i) { L[i].ah = 0; }, silHep(a = 0, b = N) { for (let i = a; i < b; i++) L[i].ah = 0; },
    dispose() { geo.dispose(); mat.dispose(); kare.dispose(); },
  };
}
