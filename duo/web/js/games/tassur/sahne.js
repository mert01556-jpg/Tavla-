// Taş Sür sahnesi: limon bahçesinde çini masa, iki ceviz tahta, fildişi yüzlü ağır taşlar. Kural bilmez; index.js ne derse onu oynatır.
// Koordinat: x sağa, z oyuncuya doğru (ekranda aşağı), y yukarı. Bir taş aralığı = 1. Her tahtanın kendi yeri ve ölçeği var (T0[p]).
import { THREE, createStage, createParticles, dust, loadTexture } from '../../shared/gfx3d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, damp, lerp } from '../../core/util.js';
import { LIMON, SIRA, rakam, sahip } from './motor.js';

const V = 'assets/games/tassur/', PI = Math.PI, EGIM = 24 * PI / 180, D = 27, KL = .30, TB = .93, YB = .10; // KL: taş kalınlığı, YB: oluk tabanı
export const TEMA = {
  gunduz: { ad: 'Öğle güneşi', gunes: ['#ffeccb', 2.25, [-5.2, 12.4, -4.6]], hemi: ['#d8ecff', '#caa77a', .85], env: ['#bfe0ff', '#ffe9c4', '#6a5338', .42], golge: '#5f7f9a', golgeG: .52, yaprak: .42, masa: '#ffffff', poz: 1, isik: '#ffd98a', toz: ['#fff1b8', '#ffe08a'], ahsap: '#ffffff' },
  aksam: { ad: 'Fener ışığı', gunes: ['#ffcf98', 1.9, [-2.4, 12, -2.2]], hemi: ['#8fa8e8', '#6a4a30', 1.0], env: ['#2a3a78', '#a06a48', '#1c1428', .7], golge: '#1a2348', golgeG: .62, yaprak: .22, masa: '#fff2e6', poz: 1, isik: '#ffc36a', toz: ['#ffd27a', '#ffb45a'], ahsap: '#e8d2c4' },
};
const HUE = ['#4fd0f0', '#ff7fba'];
const eIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, eO = t => 1 - (1 - t) ** 3, eI = t => t * t, eIt = t => t < .72 ? .92 * (t / .72) ** 2 : .92 + .08 * eO((t - .72) / .28), lin1 = t => t; // eIt: itiş — ağır başlar, yerine oturur
/** Bütün malzemelere ortak: hareketli yaprak gölgesi. w: dünya konumu */
const GOBO = `uniform sampler2D uYap; uniform vec4 uGo; float gobo(vec2 w){ float a=texture2D(uYap,w*.052+vec2(uGo.x,uGo.y)).r; float b=texture2D(uYap,w*.071+vec2(.37-uGo.y,.11+uGo.x)).r; return mix(1.,smoothstep(.12,.62,a*.62+b*.50),uGo.z); }`;

export function createSahne(ctx, { tema = 'gunduz', K = 8, ben = 0 } = {}) {
  const TM = TEMA[tema] || TEMA.gunduz, stage = createStage(ctx, { hfov: 20, bloom: .42, threshold: 1.0, shadows: true, tone: 'soft', saturation: 1.10, contrast: .10, vignette: .20, near: 4, far: 60, exposure: TM.poz }), { scene, camera, renderer } = stage;
  let sakin = false; try { sakin = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch {}
  const U = { uAt: { value: null }, uYap: { value: null }, uGo: { value: new THREE.Vector4(0, 0, TM.yaprak, 0) }, uT: { value: 0 }, uR0: { value: new THREE.Vector4() }, uR1: { value: new THREE.Vector4() } };
  const T0 = [{ x: 0, z: 0, s: 1 }, { x: 0, z: 0, s: .6 }], kam = { zoom: 1, zH: 1, x: 0, z: 0, xH: 0, zHd: 0 }; let olu = false, W = 390, H = 844, hiz = 1, hizH = 1, sure = 0;
  const gun = stage.sun({ color: TM.gunes[0], intensity: TM.gunes[1], pos: TM.gunes[2], size: 10.5, map: 2048, bias: -.0022, normalBias: .06 }), hemi = new THREE.HemisphereLight(TM.hemi[0], TM.hemi[1], TM.hemi[2]); scene.add(hemi); { const c = gun.shadow.camera; c.left = -6; c.right = 6; c.top = 10.5; c.bottom = -10.5; c.near = 2; c.far = 26; }
  stage.env({ top: TM.env[0], mid: TM.env[1], bottom: TM.env[2], intensity: TM.env[3], panels: [{ dir: [-.5, 1, -.5], color: TM.gunes[0], size: .5, power: 5 }, { dir: [.7, .5, .5], color: '#cfe6ff', size: .6, power: 1.6 }] });

  // ───────── masa: tek çizim, gölge + yaprak + tahta altı karartısı aynı gölgelendiricide ─────────
  const mm = new THREE.ShadowMaterial({ color: TM.golge, opacity: TM.golgeG, transparent: false }), mu = { uMap: { value: null }, uRenk: { value: new THREE.Color(TM.masa) }, uAtR: U.uR0, uBtR: U.uR1, uYap: U.uYap, uGo: U.uGo };
  mm.onBeforeCompile = s => { Object.assign(s.uniforms, mu); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vU; varying vec3 vW; void main() { vU=uv; vW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec2 vU; varying vec3 vW; uniform sampler2D uMap; uniform vec3 uRenk; uniform vec4 uAtR,uBtR; ${GOBO} float kt(vec4 r){ vec2 q=abs(vW.xz-r.xy-vec2(.10,.12))-r.zw; float d=length(max(q,0.))+min(max(q.x,q.y),0.); return smoothstep(-.1,.85,d); } void main() {`).replace(/gl_FragColor = vec4\([^;]+;/, 'vec3 tx=texture2D(uMap,vU).rgb*uRenk; float m=getShadowMask(); float y=min(gobo(vW.xz),1.); tx*=mix(color*opacity+vec3(1.-opacity),vec3(1.),min(m,y)); tx*=mix(.42,1.,kt(uAtR))*mix(.42,1.,kt(uBtR)); gl_FragColor=vec4(tx,1.);'); };
  const masa = new THREE.Mesh(new THREE.PlaneGeometry(13, 28).rotateX(-PI / 2), mm); masa.receiveShadow = true; scene.add(masa);

  // ───────── taşlar ─────────
  const NT = K * 8 + 2, tg = new RoundedBoxGeometry(TB, KL, TB, 2, .075); tg.deleteAttribute('uv'); const aV = new THREE.InstancedBufferAttribute(new Float32Array(NT * 4), 4); aV.setUsage(THREE.DynamicDrawUsage); tg.setAttribute('aV', aV);
  const tm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .42, metalness: 0 });
  tm.onBeforeCompile = s => { Object.assign(s.uniforms, { uAt: U.uAt, uYap: U.uYap, uGo: U.uGo, uAhs: { value: null }, uT: U.uT }); tm.userData.u = s.uniforms; s.uniforms.uAhs.value = ahsT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aV; varying vec4 vV; varying vec3 vL,vWp,vNl,vTx,vTz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTx=(modelViewMatrix*instanceMatrix*vec4(1.,0.,0.,0.)).xyz; vTz=(modelViewMatrix*instanceMatrix*vec4(0.,0.,1.,0.)).xyz; vV=aV; vL=position; vNl=normal; vWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vV; varying vec3 vL,vWp,vNl,vTx,vTz; uniform sampler2D uAt,uAhs; uniform float uT; ${GOBO} float gOn,gMur,gAlt; vec3 oku(vec2 q,float n){ vec2 c=vec2(floor(mod(n+.01,5.)),floor(n/5.+.002)); return texture2D(uAt,(vec2(c.x,c.y)+clamp(q,.02,.98))/vec2(5.,4.)).rgb; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fr=smoothstep(-.047,-.040,vL.y); gOn=step(.75,vNl.y); float ar=step(vNl.y,-.75); vec2 q=vec2(vL.x,vL.z*(gOn-ar))/${TB.toFixed(2)}+.5; float hn=gOn>.5?vV.x:17.; vec3 at=(gOn+ar)>.5?oku(q,hn):vec3(0.,1.,0.);
        vec3 fil=mix(vec3(.72,.60,.42),vec3(.84,.735,.55),smoothstep(-.05,.12,vL.y)); fil*=.965+.05*texture2D(uAhs,vL.xz*.35+vV.w*.03).g; vec3 ah=texture2D(uAhs,vec2(vL.x*.42+vL.y*.3,vL.z*.42+vL.y*.2)+vV.w*.137).rgb*vec3(1.55,1.18,.92);
        vec3 mu1=vV.y<.5?vec3(.010,.115,.205):vV.y<1.5?vec3(.40,.018,.105):vec3(.92,.52,.015), mu2=vV.y<.5?vec3(.03,.42,.62):vV.y<1.5?vec3(.86,.10,.30):vec3(.10,.27,.03);
        float alt=clamp(vV.z,0.,1.); vec3 yz=mix(fil,vec3(.94,.60,.17),alt); vec3 k1=mix(mu1,vec3(.30,.10,.01),alt), k2=mix(mu2,vec3(1.,.92,.66),alt); yz*=mix(.80,1.,at.g); yz=mix(yz,k1,at.r*gOn); yz=mix(yz,k2,at.b*gOn);
        ah*=mix(.62,1.,at.g); ah=mix(ah,vec3(.88,.60,.25),at.r*ar*.92); gMur=max(at.r,at.b)*gOn; gAlt=alt*fr; vec3 tk=mix(ah,yz,fr); tk*=1.-.45*smoothstep(.022,.0,abs(vL.y+.044))*(1.-gOn)*(1.-ar); diffuseColor.rgb=tk;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(mix(.52,.30,fr),.30,gAlt); roughnessFactor=mix(roughnessFactor,.5,gMur);`).replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gAlt*.62*(1.-gMur*.6)+ar*at.r*.6;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n if(gOn+ar>.5){ float e=1./256.; float hx=oku(q+vec2(e*1.6,0.),hn).g-oku(q-vec2(e*1.6,0.),hn).g, hy=oku(q+vec2(0.,e*1.6),hn).g-oku(q-vec2(0.,e*1.6),hn).g; normal=normalize(normal-(normalize(vTx)*hx+normalize(vTz)*(gOn-ar)*hy)*.95); }`)
      .replace('#include <emissivemap_fragment>', `float gz=max(0.,vV.z-1.)*.9; totalEmissiveRadiance+=vec3(1.,.62,.18)*gz*(.35+.65*gMur+.5*(1.-gOn));`)
      .replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(.60,.70,.80),vec3(1.),gobo(vWp.xz)); float pr=max(0.,fract(vV.w+.01)-.01); outgoingLight+=vec3(1.,.86,.52)*pr*pr*(.10+.9*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2)+.22*gOn); \n#include <opaque_fragment>'); };
  const tasM = new THREE.InstancedMesh(tg, tm, NT); tasM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tasM.frustumCulled = false; tasM.castShadow = tasM.receiveShadow = true; scene.add(tasM); let ahsT = null;
  /** t: taş kimliği (-1 bilinmiyor), f: 0 yüzü üstte, PI kapalı; al: altın 0..2 (1'den fazlası ışır), pr: parıltı 0..1 */
  const bosT = i => ({ i, on: false, t: -1, x: 0, y: 0, z: 0, s: 1, f: PI, ry: 0, rz: 0, al: 0, alH: 0, pr: 0, prH: 0 }), T = Array.from({ length: NT }, (_, i) => bosT(i)); let tah = [[], []]; // tah[p][c] = [taş × 4]
  const al = () => { for (const t of T) if (!t.on) { Object.assign(t, bosT(t.i)); t.on = true; return t; } return T[0]; };

  // ───────── tahtalar ─────────
  const GEN = K + .56, tahta = (renk, no) => {
    const l = [], ek = (w, h, d, x, y, z, k, r = .03, cr = 0) => { const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(r, h * .45, w * .45)); g.translate(x, y, z); const n = g.attributes.position.count, c = new Float32Array(n * 3), u = new Float32Array(n * 2), p = g.attributes.position, q = new THREE.Color(k), ox = x * .37 + z * .11; for (let i = 0; i < n; i++) { q.toArray(c, i * 3); const a = p.getX(i), b = p.getZ(i), y = p.getY(i); if (k?.isColor) { u[i * 2] = .31; u[i * 2 + 1] = .52; } else if (cr) { u[i * 2] = b * .16 + ox; u[i * 2 + 1] = a * .16 + y * .2 + ox * .7; } else { u[i * 2] = a * .16 + ox; u[i * 2 + 1] = b * .16 + y * .2; } } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); l.push(g); };
    const z0 = -3.12, z1 = 2.18, zo = (z0 + z1) / 2, bo = z1 - z0; ek(GEN, .10, bo, 0, .05, zo, '#8d6b52', .04, 1); // taban
    for (const s of [-1, 1]) { ek(.30, .46, bo + .12, s * (GEN / 2), .23, zo, '#d8ad86', .07, 1); ek(.10, .06, bo - .5, s * (GEN / 2), .455, zo, new THREE.Color(renk).multiplyScalar(4), .025); }
    for (let c = 1; c < K; c++) ek(.055, .20, 4.06, c - K / 2, .19, 0, '#c69670', .02, 1);
    ek(GEN + .3, .42, .20, 0, .21, z0 - .05, '#d8ad86', .06); // üst başlık
    const g = mergeGeometries(l); l.forEach(x => x.dispose()); return g;
  };
  const bm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .46, metalness: 0, color: TM.ahsap }); bm.onBeforeCompile = s => { Object.assign(s.uniforms, { uYap: U.uYap, uGo: U.uGo }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; ${GOBO}`).replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(.60,.70,.80),vec3(1.),gobo(vWp.xz));\n#include <opaque_fragment>'); };
  const tahM = [0, 1].map(p => { const m = new THREE.Mesh(tahta(['#35b4ff', '#ff6fb4'][p], p), bm); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; });
  // pirinç numara plakaları + sütun ışıkları
  const pg = new RoundedBoxGeometry(.72, .05, .72, 1, .02), aP = new THREE.InstancedBufferAttribute(new Float32Array(K * 2 * 2), 2); aP.setUsage(THREE.DynamicDrawUsage); pg.setAttribute('aP', aP); const pm = new THREE.MeshStandardMaterial({ color: '#c08a38', roughness: .42, metalness: .7 });
  pm.onBeforeCompile = s => { Object.assign(s.uniforms, { uAt: U.uAt, uYap: U.uYap, uGo: U.uGo }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aP; varying vec2 vP; varying vec3 vL,vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=aP; vL=position; vWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP; varying vec3 vL,vWp; uniform sampler2D uAt; ${GOBO} float rk;`).replace('#include <color_fragment>', `#include <color_fragment>\n vec2 q=vec2(vL.x,vL.z+.03)/.72*.98+.5; q.y=min(q.y,.76); vec2 c=vec2(floor(mod(vP.x+.01,5.)),floor(vP.x/5.+.002)); rk=texture2D(uAt,(c+clamp(q,.02,.98))/vec2(5.,4.)).r; float kn=max(abs(vL.x),abs(vL.z)); diffuseColor.rgb*=mix(1.,.55,smoothstep(.29,.30,kn)*smoothstep(.325,.315,kn)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.045,.015),rk*(1.-vP.y*.25));`).replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(.62,.70,.80),vec3(1.),gobo(vWp.xz)); outgoingLight+=vec3(1.,.72,.26)*vP.y*(.42*(1.-rk));\n#include <opaque_fragment>'); };
  const plk = new THREE.InstancedMesh(pg, pm, K * 2); plk.receiveShadow = true; plk.frustumCulled = false; scene.add(plk); const pl = Array.from({ length: K * 2 }, () => ({ v: 0, h: 0 }));
  const ig = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), aI = new THREE.InstancedBufferAttribute(new Float32Array(K * 2 * 4), 4); aI.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('aI', aI);
  const im = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT }, vertexShader: 'attribute vec4 aI; varying vec4 vI; varying vec2 vU; void main(){ vI=aI; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec4 vI; varying vec2 vU; uniform float uT; void main(){ float x=abs(vU.x-.5)*2.; float k=smoothstep(1.,.72,x)*.35+smoothstep(.72,.9,x)*smoothstep(1.,.93,x); float ak=.55+.45*sin((vU.y*2.2+uT*.9)*6.283); float u=smoothstep(0.,.10,vU.y)*smoothstep(1.,.94,vU.y); float a=k*u*(.45+.55*ak)*vI.a; if(a<.004) discard; gl_FragColor=vec4(vI.rgb*a,a); }' });
  const isk = new THREE.InstancedMesh(ig, im, K * 2); isk.frustumCulled = false; isk.renderOrder = 6; scene.add(isk); const is = Array.from({ length: K * 2 }, () => ({ v: 0, h: 0 })); { const c = new THREE.Color(); for (let p = 0; p < 2; p++) for (let k = 0; k < K; k++) { c.set(TM.isik); aI.setXYZW(p * K + k, c.r * 1.2, c.g * 1.2, c.b * 1.2, 0); } }
  const parca = createParticles(stage, { max: 260, map: 'spark', intensity: 1.7 }); if (!sakin) dust(stage, { count: 34, box: [9, 3, 17], center: [0, 2.2, 0], size: .07, colors: TM.toz, drift: [.06, .03, .05], opacity: .5, intensity: 1.1 });

  // ───────── yerleşim ve yazım ─────────
  /** Tahta p, sütun c, sıra r (-1: giriş, 0..3 yuvalar, 4+: çıkış) */
  const yer = (p, c, r, o = {}) => { const q = T0[p]; o.x = q.x + (c - (K - 1) / 2) * q.s; o.z = q.z + (r - 1.5) * q.s; o.y = (YB + KL / 2) * q.s; o.s = q.s; return o; }, y1 = {}, koy = (t, y) => { t.x = y.x; t.y = y.y; t.z = y.z; t.s = y.s; };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), yuzNo = t => t < 0 ? 17 : t === LIMON ? 16 : sahip(t) * 8 + rakam(t);
  function yaz() { let n = 0; for (const t of T) { if (!t.on) continue; E.set(t.f + (t.rx || 0), t.ry, t.rz); M4.compose(P3.set(t.x, t.y, t.z), Q.setFromEuler(E), S3.setScalar(t.s)); tasM.setMatrixAt(n, M4); aV.setXYZW(n, yuzNo(t.t), t.t === LIMON ? 2 : sahip(t.t) === 1 ? 1 : 0, t.al, (t.i % 9) + Math.min(.96, t.pr)); n++; } tasM.count = n; tasM.instanceMatrix.needsUpdate = aV.needsUpdate = true; }
  const sabitYaz = () => { for (let p = 0; p < 2; p++) { const q = T0[p]; tahM[p].position.set(q.x, 0, q.z); tahM[p].scale.setScalar(q.s); for (let c = 0; c < K; c++) { const y = yer(p, c, -1.06, y1); M4.compose(P3.set(y.x, (YB + .02) * q.s, y.z), Q.identity(), S3.setScalar(q.s)); plk.setMatrixAt(p * K + c, M4); M4.compose(P3.set(y.x, (YB + .012) * q.s, q.z - .45 * q.s), Q, S3.set(q.s * .97, 1, q.s * 5.2)); isk.setMatrixAt(p * K + c, M4); aP.setX(p * K + c, p * 8 + c); } } plk.instanceMatrix.needsUpdate = isk.instanceMatrix.needsUpdate = aP.needsUpdate = true; const r = (u, q) => u.value.set(q.x, q.z - .47 * q.s, (GEN / 2 + .15) * q.s, 2.72 * q.s); r(U.uR0, T0[0]); r(U.uR1, T0[1]); };

  // ───────── animasyon ─────────
  const an = []; /** ms süren hareket; f(0..1). yavas: ağır çekimden etkilensin */
  const oyna = (ms, f, e = eIO) => new Promise(ok => { if (olu) return ok(); an.push({ t: 0, d: Math.max(.001, ms / 1000), f, e, ok }); }), bekle = ms => oyna(ms, () => {}, lin1);
  function git(t, h, ms, { yay = 0, f, e = eIO, rz = 0, ry } = {}) { const a = { x: t.x, y: t.y, z: t.z, s: t.s, f: t.f, rz: t.rz, ry: t.ry }; return oyna(ms, (k, u) => { t.x = lerp(a.x, h.x, k); t.z = lerp(a.z, h.z, k); t.s = lerp(a.s, h.s, k); t.y = lerp(a.y, h.y, k) + Math.sin(PI * u) * yay; if (f !== undefined) t.f = lerp(a.f, f, k); t.rz = lerp(a.rz, 0, k) + Math.sin(PI * u) * rz; if (ry !== undefined) t.ry = lerp(a.ry, ry, k); }, e); }
  const KIV = { pos: [0, 0, 0], count: 12, color: '#ffd27a', speed: [1, 3], size: [.10, .24], life: [.35, .9], gravity: 4, drag: 1.6, jitter: .4, grow: .2 };
  const kivilcim = (x, y, z, { n = 12, renk = '#ffd27a', s = 1, h = 3 } = {}) => { KIV.pos = [x, y, z]; KIV.count = n; KIV.color = renk; KIV.speed[0] = h * .3 * s; KIV.speed[1] = h * 1.2 * s; parca.emit(KIV); };

  const api = {
    stage, T0, HUE, K, get tah() { return tah; }, yer, bekle, kivilcim,
    /** Durumu tek karede kurar. s: motor durumu; elde: elindeki taşın yeri ('giris' → sütununun başında) */
    kur(s) { an.splice(0).forEach(a => a.ok()); for (const t of T) t.on = false; tah = [0, 1].map(p => s.T[p].map((k, c) => k.map((id, r) => { const t = al(); koy(t, yer(p, c, r, y1)); t.t = id; t.f = id < 0 ? PI : 0; t.al = t.alH = s.kilit[p][c] ? 1 : 0; return t; }))); for (let p = 0; p < 2; p++) for (let c = 0; c < K; c++) { const q = pl[p * K + c]; q.v = q.h = s.kilit[p][c] ? 1 : 0; } api.isikla(-1); yaz(); },
    al, birak(t) { if (t) t.on = false; },
    /** Eldeki taşı sütunun başına getirir; hareketsiz bekler, hafifçe yüzer */
    async hazirla(t, p, c, ms = 380) { const h = yer(p, c, -1.02); h.y += .16 * h.s; const uz = Math.hypot(t.x - h.x, t.z - h.z); await git(t, h, ms, { yay: Math.min(1.7, .35 + uz * .16), f: 0, rz: (h.x - t.x) * .03 }); },
    /** Sütunu q (0..1) kadar kaydırır: parmakla itiş ve canlı görüntü */
    kaydir(p, c, t, q) { const o = yer(p, c, -1.02, y1), y0 = o.y + .16 * o.s; const kk = clamp(q * 5); t.x = o.x; t.s = o.s; t.y = lerp(y0, o.y, kk); t.z = yer(p, c, -1.02 + q * 1.02, y1).z; const k = tah[p][c], pay = clamp((q - .07) / .93); for (let r = 0; r < SIRA; r++) koy(k[r], yer(p, c, r + pay, y1)); const son = k[SIRA - 1]; if (pay > .55) { son.rx = -(pay - .55) * .5; son.y -= (pay - .55) * .16 * o.s; } else son.rx = 0; },
    /** İtişi q0'dan tamamlar. Çıkan taş masaya düşer; döner: düşen taş. vur(ne): 'otur' | 'dus' */
    async it(p, c, t, q0, { ms = 300, vur } = {}) {
      const k = tah[p][c], d = Math.max(90, ms * (1 - q0)); await oyna(d, x => api.kaydir(p, c, t, q0 + (1 - q0) * x), eIt); if (olu) return; vur?.('otur'); const son = k.pop(); k.unshift(t); koy(t, yer(p, c, 0, y1)); t.f = 0; k.forEach((x, r) => koy(x, yer(p, c, r, y1))); // yerine oturan taş küçük bir sekme yapar
      oyna(170, (x, u) => { t.y = yer(p, c, 0, y1).y + Math.sin(PI * u) * .05 * y1.s; }, lin1); const a = { y: son.y, z: son.z }, h = yer(p, c, 4.42); h.y = KL / 2 * h.s + .01; const rx0 = son.rx || 0; await oyna(190, (x, u) => { son.z = lerp(a.z, h.z, u); son.y = lerp(a.y, h.y, u * u); son.rx = rx0 * (1 - u) - Math.sin(PI * u) * .5; }, lin1); if (olu) return; son.rx = 0; vur?.('dus'); await oyna(150, (x, u) => { son.y = h.y + Math.sin(PI * u) * .09 * h.s; son.rx = Math.sin(PI * u) * .10; }, lin1); son.rx = 0; return son; },
    /** Kapalı taşın yüzünü çevirir */
    async cevir(t, id, { ms = 360, vur } = {}) { t.t = id; const y = t.y, s = t.s; await oyna(ms, (k, u) => { t.f = PI * (1 - k); t.y = y + Math.sin(PI * u) * 1.0 * s; }, eIO); if (olu) return; t.f = 0; vur?.(); },
    /** Karar taşı: ortada havada durur */
    async havala(t, h, ms = 360) { await git(t, h, ms, { yay: .8, f: 0 }); },
    git, /** Sütun kilitlenir: taşlar aşağıdan yukarı altına döner */
    async kilitle(p, c, vur) { const k = tah[p][c], q = pl[p * K + c]; for (let r = SIRA - 1; r >= 0; r--) { const t = k[r]; t.al = 2.1; t.alH = 1; const y = t.y; oyna(260, (x, u) => { t.y = y + Math.sin(PI * u) * .22 * t.s; }, lin1); kivilcim(t.x, t.y + .2, t.z, { n: stage.quality.detail > .5 ? 7 : 4, s: t.s }); vur?.(r); await bekle(75); if (olu) return; } q.v = 1.9; q.h = 1; await bekle(160); },
    /** Sütun ışıkları: liste ya da -1 */
    isikla(p, l = []) { for (let i = 0; i < is.length; i++) is[i].h = p >= 0 && (i / K | 0) === p && l.includes(i % K) ? 1 : 0; },
    /** Seçilebilir kapalı taşlar parlar */
    parlat(p, acik) { for (const k of tah[p] || []) for (const t of k) t.prH = acik && t.t < 0 ? .85 : 0; }, tasParla(t, v) { if (t) t.prH = v; },
    /** Takas: x taşı (c,r) yuvasına girer, oradaki kapalı taş dışarı çıkar ve havada bekler. Döner: çıkan taş */
    async takas(p, c, r, x, h, vur) { const k = tah[p][c], e = k[r], ic = yer(p, c, r), ust = { ...h, y: h.y }; vur?.('kal'); await Promise.all([git(e, { ...yer(p, c, r), y: 1.5 * T0[p].s }, 230, { e: eO }), git(x, { ...ic, y: 1.0 * T0[p].s }, 260)]); if (olu) return e; k[r] = x; const son = git(e, ust, 330, { yay: .4 }); await git(x, ic, 170, { e: eI }); vur?.('otur'); await son; return e; },
    /** Kapalı kalanların yüzünü açar (el sonu) */
    async ac(acik) { const l = []; acik.forEach((a, p) => a.forEach((k, c) => k.forEach((id, r) => { const t = tah[p][c][r]; if (t.t < 0 && id >= 0) { l.push([t, id, c * 30 + r * 45 + p * 60]); } }))); await Promise.all(l.map(async ([t, id, g]) => { await bekle(g + 1); if (olu) return; const y = t.y; t.t = id; await oyna(330, (k, u) => { t.f = PI * (1 - k); t.y = y + Math.sin(PI * u) * .55 * t.s; }); t.f = 0; })); },
    /** Yeni el: taşlar ortaya toplanır, kapanır, yeniden dizilir. s: yeni durum */
    async dagit(s, vur) {
      const on = T.filter(t => t.on), mz = (T0[0].z + T0[1].z) / 2 - .2; api.isikla(-1); for (let i = 0; i < pl.length; i++) pl[i].h = 0; if (on.length > 8) { vur?.('topla'); await Promise.all(on.map(async (t, i) => { t.alH = 0; t.prH = 0; await bekle((i % 16) * 12 + 1); const a = Math.random() * 6.28, r = Math.random() * 1.7; await git(t, { x: Math.cos(a) * r * 1.35, z: mz + Math.sin(a) * r * .8, y: .3 + (i / on.length) * 1.1, s: .8 }, 430, { yay: 1.2, f: PI, rz: (Math.random() - .5) * .8, ry: (Math.random() - .5) * 2.4 }); })); if (olu) return; vur?.('karis'); await Promise.all(on.map(t => { const x = t.x, z = t.z, r0 = t.ry; return oyna(420, (k, u) => { const a = u * 5.2, c = Math.cos(a), n = Math.sin(a), dz = z - mz; t.x = x * c - dz * n * 1.35; t.z = mz + x * n / 1.35 + dz * c; t.ry = r0 + u * 3; }, lin1); })); if (olu) return; }
      const l = []; for (let r = 0; r < SIRA; r++) for (let c = 0; c < K; c++) for (const p of [0, 1]) l.push([p, c, r]); const boslar = T.filter(t => t.on); while (boslar.length < l.length) { const t = al(); t.t = -1; t.f = PI; t.x = (Math.random() - .5) * 2; t.z = mz + Math.random() - .5; t.y = .5; t.s = .8; boslar.push(t); } while (boslar.length > l.length) boslar.pop().on = false; tah = [0, 1].map(() => Array.from({ length: K }, () => []));
      await Promise.all(l.map(async ([p, c, r], i) => { const t = boslar[i]; tah[p][c][r] = t; t.t = -1; await bekle(i * (K === 8 ? 13 : 17) + 1); if (olu) return; await git(t, yer(p, c, r), 330, { yay: 1.3, f: PI, ry: 0 }); vur?.('diz', i); })); if (!olu) { for (const t of T) { t.ry = 0; t.rz = 0; } }
    },
    /** Kamera: 0 olağan, + yaklaş. p: hangi tahtaya, c: sütun */
    yaklas(k = 0, x = 0, z = 0) { kam.zH = 1 - k * .075; kam.xH = x * k * .12; kam.zHd = z * k * .12; if (sakin) kam.zH = 1; }, yavasla(v) { hizH = v; }, get hiz() { return hiz; },
    /** Zafer: kilitli sütunlardan ışık dalgası */
    zafer(p) { tah[p].forEach((k, c) => { if (pl[p * K + c].h < 1) return; k.forEach((t, r) => { bekle(c * 60 + (3 - r) * 50 + 1).then(() => { if (olu) return; t.al = 2.4; const y = t.y; oyna(420, (x, u) => { t.y = y + Math.sin(PI * u) * .5 * t.s; }, lin1); if (r === 0) kivilcim(t.x, t.y + .4, t.z, { n: 10, s: t.s, h: 4 }); }); }); }); },
    ekran(x, y, z, o) { return stage.toScreen(P3.set(x, y, z), o); }, ekranYer(p, c, r, o) { const y = yer(p, c, r, y1); return stage.toScreen(P3.set(y.x, y.y, y.z), o); },
    /** Dokunulan yer: {p, c, r} ondalıklı sıra; tahtanın dışındaysa p = -1 */
    dokun(x, y, o = {}) { const w = stage.pickPlane(x, y, .25, api._w); o.p = -1; if (!w) return o; o.wx = w.x; o.wz = w.z; for (let p = 0; p < 2; p++) { const q = T0[p], c = (w.x - q.x) / q.s + K / 2, r = (w.z - q.z) / q.s + 2; if (c > -.25 && c < K + .25 && r > -2.6 && r < 5.4) { o.p = p; o.c = clamp(Math.floor(c), 0, K - 1); o.r = r; } } return o; }, _w: new THREE.Vector3(),
    /** o: {ust, alt} css px: iki tahtanın kullanabileceği dikey alan */
    yerlestir(w, h, o) {
      W = w; H = h; const sp = Math.cos(EGIM), alan = o.alt - o.ust, bosluk = clamp(alan * .15, 62, 130), birimW = w / (K + 1.12), oranK = K === 8 ? .64 : .60, boy = 6.55, birimH = (alan - bosluk) / (boy * sp * (1 + oranK)), u = Math.min(birimW, birimH, 58), gen = w / u; // u: css px / birim (kendi tahtan)
      camera.position.set(0, D * Math.cos(EGIM), D * Math.sin(EGIM)); camera.lookAt(0, 0, 0); stage.hfov = 2 * Math.atan(gen / 2 / (D - 1)) * 180 / PI; camera.aspect = w / h; camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(stage.hfov) / 2) / camera.aspect)); kam.fov = camera.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); stage.uniforms.px.value = (stage.composer.h || h) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      const rc = stage.canvas.getBoundingClientRect(), zAt = py => stage.pickPlane(rc.left + w / 2, rc.top + py, 0, api._w).z, a = T0[ben], b = T0[1 - ben]; a.s = 1; a.x = 0; a.z = zAt(o.alt) - 3.42; const zu = zAt(o.ust), arka = a.z - 3.2 - zu; b.s = Math.min(oranK + (K === 8 ? .18 : .20), Math.max(.5, (arka - bosluk / u / sp) / boy)); b.z = zu + 3.25 * b.s; { const yk = stage.toScreen(P3.set((GEN / 2 + .15) * b.s, .4, b.z), {}), tas = yk.x - (w - 70); b.x = tas > 0 && yk.y < 260 ? -tas / u * 1.08 : 0; }
      const kz = zAt(0), kx = Math.abs(stage.pickPlane(rc.left + 1, rc.top + 1, 0, api._w).x), gz = Math.max(Math.abs(kz), zAt(h)) * 1.03, k = Math.max((kx * 2 + .5) / 13, gz / 14); masa.scale.set(k, 1, k); sabitYaz(); gun.shadow.camera.updateProjectionMatrix(); for (let p = 0; p < 2; p++) (tah[p] || []).forEach((l, c) => l.forEach((t, r) => koy(t, yer(p, c, r, y1)))); yaz(); renderer.shadowMap.needsUpdate = true;
    },
    /** Karar taşının havada durduğu yer: iki tahtanın arası */
    orta(p, o = {}) { const a = T0[ben], b = T0[1 - ben], z0 = b.z + 2.5 * b.s, z1 = a.z - 3.2; o.x = 0; o.z = (z0 + z1) / 2 + (p === ben ? .35 : -.35); o.y = 1.5; o.s = p === ben ? 1.16 : .86; return o; },
    async preload() { const [m, a, y, w] = await Promise.all([loadTexture(V + `masa-${tema === 'aksam' ? 'aksam' : 'gunduz'}.webp`, { aniso: 4 }), loadTexture(V + 'yuz.webp', { srgb: false, flipY: false, aniso: 4 }), loadTexture(V + 'yaprak.webp', { srgb: false, repeat: 1 }), loadTexture(V + 'ahsap.webp', { repeat: 1 })]); if (olu) return; mu.uMap.value = m; U.uAt.value = a; U.uYap.value = y; ahsT = w; bm.map = w; bm.needsUpdate = true; },
    warm: () => stage.warm(),
    kare(dt) {
      if (olu) return; hiz = damp(hiz, hizH, hizH < hiz ? 14 : 5, dt); const d = dt * hiz; sure += d; U.uT.value = sure; const g = sakin ? 0 : 1; U.uGo.value.x = Math.sin(sure * .19) * .020 * g + Math.sin(sure * .53) * .006 * g; U.uGo.value.y = Math.cos(sure * .15) * .018 * g + Math.sin(sure * .71 + 1) * .005 * g;
      for (let i = 0; i < an.length; i++) { const a = an[i]; a.t += d; const u = a.t >= a.d ? 1 : a.t / a.d; a.f(a.e(u), u); if (u === 1) { an.splice(i--, 1); a.ok(); } }
      for (const t of T) { if (!t.on) continue; if (t.al !== t.alH) t.al = Math.abs(t.al - t.alH) < .004 ? t.alH : damp(t.al, t.alH, t.al > t.alH ? 3.2 : 9, d); const h = t.prH ? t.prH * (.72 + .28 * Math.sin(sure * 5 + t.x)) : 0; t.pr = Math.abs(t.pr - h) < .003 ? h : damp(t.pr, h, 9, d); }
      let yp = false, yi = false; for (let i = 0; i < pl.length; i++) { const q = pl[i]; if (q.v !== q.h || q.v !== aP.getY(i)) { q.v = Math.abs(q.v - q.h) < .004 ? q.h : damp(q.v, q.h, 4, d); aP.setY(i, q.v); yp = true; } const s = is[i]; if (s.v !== s.h) { s.v = Math.abs(s.v - s.h) < .004 ? s.h : damp(s.v, s.h, 8, d); aI.setW(i, s.v); yi = true; } } if (yp) aP.needsUpdate = true; if (yi) aI.needsUpdate = true; isk.visible = is.some(s => s.v > 0);
      kam.zoom = damp(kam.zoom, kam.zH, 4, dt); kam.x = damp(kam.x, kam.xH, 4, dt); kam.z = damp(kam.z, kam.zHd, 4, dt); camera.position.set(kam.x, D * Math.cos(EGIM), D * Math.sin(EGIM) + kam.z); if (kam.fov) stage.setFov(kam.fov * kam.zoom);
      yaz(); stage.render(dt);
    },
    /** Havada bekleyen taşa küçük salınım */ yuz(t, y0, fz = 0) { t.y = y0 + Math.sin(sure * 2.6 + fz) * .055; t.rz = Math.sin(sure * 1.7 + fz) * .035; }, get sure() { return sure; },
    kareAl: w => stage.snapshot(w), destroy() { olu = true; an.splice(0).forEach(a => a.ok()); stage.dispose(); },
  };
  return api;
}
