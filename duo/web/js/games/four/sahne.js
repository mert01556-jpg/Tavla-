// Dörtle sahnesi: render edilmiş bahçe, cam tahta, ışıyan taşlar, iki izleyici chibi, yıldırım ve buz. Kural bilmez; index.js ne derse onu oynatır.
import { THREE, createStage, createParticles, dust, glowSprite, blobShadow, loadTexture } from '../../shared/gfx3d.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';
import { lookFor } from '../../shared/looks.js';
import { lookOf } from '../../shared/items.js';
import { store } from '../../core/store.js';
import { clamp, damp, ease, lerp } from '../../core/util.js';
import * as G from './glsl.js';

export const TEMA = {
  bahce: { c0: '#0a1a63', c1: '#2f6cff', k: '#a9ccff', metal: '#16245f', cizgi: '#ffc766', su: '#5f7fd8', al: '#101a48', isik: '#cfe0ff', dust: ['#ffd27a', '#8fe6ff', '#ffb0d8'], hemi: ['#a8c0ff', '#3a3a70'] },
  kutup: { c0: '#0b3560', c1: '#5fc6f2', k: '#e6fbff', metal: '#2a5680', cizgi: '#d9f6ff', su: '#9fd6ff', al: '#123050', isik: '#e6f6ff', dust: ['#ffffff', '#d5efff', '#bfe4ff'], hemi: ['#cfe8ff', '#3a5a88'], kar: 1 },
  aksam: { c0: '#3a0e4a', c1: '#c0469c', k: '#ffd2e4', metal: '#5a2450', cizgi: '#ffc27a', su: '#d88a9c', al: '#3a1638', isik: '#ffe2cf', dust: ['#ffd27a', '#ffb0c8', '#ffd9a0'], hemi: ['#ffcfc4', '#5a3860'], yaprak: 1 },
};
const B0 = .72, TZ = 3.5, D0 = 15.6, EL = 8 * Math.PI / 180, W0 = 8.35; // B0: ızgaranın altı; W0: ekran genişliğine sığan dünya genişliği
const RENK = { 1: ['#0a56a8', '#25aef2', '#d6f8ff'], 2: ['#a81d62', '#ff5fa6', '#ffe3f0'] }, HUE = { 1: '#6fdcf5', 2: '#ff8fc4', 3: '#cfeeff' }, KIND = { can: 'boy', deniz: 'boy', elif: 'girl', mira: 'girl' };
export const KAB = { yildiz: 0, kalp: 1, bomba: 2, buz: 3, kaydir: 4, agir: 5, renk: 6, soru: 7, cek: 8 };
const V = 'assets/games/four/', lin = c => new THREE.Color(c), BEYAZ = new THREE.Color('#fff'), HX = c => c - 3, HY = r => B0 + .5 + r, UST = B0 + 6 + .98;

/** Kabartma atlası: şekil önce keskin çizilir, sonra hafif bulanır → kenarda yumuşak eğim */
function atlas() {
  const s = 256, c = document.createElement('canvas'); c.width = s * 4; c.height = s * 3; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const at = (n, f) => { g.save(); g.beginPath(); g.rect((n % 4) * s, (n / 4 | 0) * s, s, s); g.clip(); g.translate((n % 4) * s + s / 2, (n / 4 | 0) * s + s / 2); g.scale(s / 100, s / 100); f(); g.restore(); };
  g.filter = 'blur(3.2px)';
  at(0, () => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 12.5 : 25; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 1); } g.closePath(); g.lineWidth = 5; g.stroke(); g.fill(); });
  at(1, () => { g.beginPath(); g.moveTo(0, 25); g.bezierCurveTo(-32, 4, -26, -22, -12, -22); g.bezierCurveTo(-5, -22, -1, -17, 0, -12); g.bezierCurveTo(1, -17, 5, -22, 12, -22); g.bezierCurveTo(26, -22, 32, 4, 0, 25); g.fill(); });
  at(2, () => { g.beginPath(); g.arc(-3, 6, 18, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(9, -9); g.quadraticCurveTo(13, -20, 21, -17); g.stroke(); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2.4 : 7; g.lineTo(23 + Math.cos(a) * r, -18 + Math.sin(a) * r); } g.fill(); });
  at(3, () => { g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -25); g.moveTo(-7.5, -21); g.lineTo(0, -14); g.lineTo(7.5, -21); g.stroke(); g.restore(); } });
  at(4, () => { g.lineWidth = 6.5; for (const [y, d] of [[-9.5, 1], [9.5, -1]]) { g.beginPath(); g.moveTo(-20 * d, y); g.lineTo(20 * d, y); g.moveTo(11 * d, y - 8.5); g.lineTo(20 * d, y); g.lineTo(11 * d, y + 8.5); g.stroke(); } });
  at(5, () => { g.beginPath(); g.moveTo(-14, -9); g.lineTo(14, -9); g.lineTo(23, 23); g.lineTo(-23, 23); g.closePath(); g.lineWidth = 4; g.stroke(); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(0, -16, 7, 0, 7); g.stroke(); });
  at(6, () => { g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 19, .5, Math.PI - .2); g.stroke(); g.beginPath(); g.arc(0, 0, 19, Math.PI + .5, -.2); g.stroke(); g.beginPath(); g.moveTo(27, -9); g.lineTo(18.6, 3); g.lineTo(9, -7); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-27, 9); g.lineTo(-18.6, -3); g.lineTo(-9, 7); g.closePath(); g.fill(); });
  at(7, () => { g.lineWidth = 8; g.beginPath(); g.arc(0, -9, 11.5, Math.PI * 1.02, Math.PI * 2.32); g.quadraticCurveTo(0, 3, 0, 9.5); g.stroke(); g.beginPath(); g.arc(0, 21, 4.6, 0, 7); g.fill(); });
  at(8, () => { g.lineWidth = 7; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 11); g.moveTo(-12, 1); g.lineTo(0, 13); g.lineTo(12, 1); g.stroke(); g.lineWidth = 5.5; g.beginPath(); g.moveTo(-20, 23); g.lineTo(20, 23); g.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 2; return t;
}
const yuvar = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
const kutu = (w, h, d, b = .05) => { const g = new THREE.ExtrudeGeometry(yuvar(w - b * 2, h - b * 2, Math.min(b * 1.4, h * .3)), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - b * 2) / 2); return g; };

export function createSahne(ctx, { tema = 'bahce' } = {}) {
  const T0 = TEMA[tema] || TEMA.bahce, stage = createStage(ctx, { hfov: 2 * Math.atan(W0 / 2 / D0) * 180 / Math.PI, bloom: .62, threshold: .96, shadows: false, tone: 'soft', saturation: 1.1, contrast: .1, vignette: .30, near: 1, far: 80 }), { scene, camera } = stage;
  const rest = new THREE.Vector3(0, TZ + D0 * Math.sin(EL), D0 * Math.cos(EL)); camera.position.copy(rest); camera.rotation.set(-EL, 0, 0);
  const pano = new THREE.Group(); pano.position.set(0, TZ, 0); scene.add(pano); const ic = new THREE.Group(); ic.position.set(0, -TZ, 0); pano.add(ic); // ic: tahta koordinatları, pano: eğim ekseni
  const tex = atlas(), L = new Uint8Array(42 * 4), Lt = new THREE.DataTexture(L, 7, 6, THREE.RGBAFormat); Lt.minFilter = Lt.magFilter = THREE.LinearFilter; Lt.needsUpdate = true;
  const U = { uL: { value: Lt }, uC0: { value: lin(T0.c0) }, uC1: { value: lin(T0.c1) }, uK: { value: lin(T0.k) }, uSu: { value: lin(T0.su).multiplyScalar(.5) }, uAl: { value: lin(T0.al).multiplyScalar(.6) }, uSira: { value: lin('#6fdcf5') }, uSol: { value: new THREE.Vector4(3, 0, 0, 0) }, uHed: { value: new THREE.Vector4(-9, 0, 0, 0) }, uT: { value: 0 }, uEg: { value: 0 }, uB: { value: B0 }, uKaz: { value: 0 }, uSat: { value: -1 }, uGoz: { value: new THREE.Vector3() }, uAt: { value: tex } };
  for (const [k, p] of [['A', 1], ['B', 2]]) RENK[p].forEach((c, i) => { U[`u${k}${i}`] = { value: lin(c).multiplyScalar(i === 2 ? 1.12 : 1) }; });
  const pick = (...k) => Object.fromEntries(k.map(x => [x, U[x]])); let W = 390, H = 844, dead = false, sakin = false; try { sakin = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch {}

  // ───────── taşlar ─────────
  const N = 72, R = .462, prof = [[0, -.115], [.33, -.115], [.365, -.135], [.42, -.135], [.452, -.105], [R, -.06], [R, .06], [.452, .105], [.42, .135], [.365, .135], [.33, .115], [0, .115]].map(([x, y]) => new THREE.Vector2(x, y)); const tg = new THREE.LatheGeometry(prof, 44); tg.rotateX(Math.PI / 2); // yüzü +z
  const aS = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aT = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); aS.setUsage(THREE.DynamicDrawUsage); aT.setUsage(THREE.DynamicDrawUsage); tg.setAttribute('aS', aS); tg.setAttribute('aT', aT);
  const tm = new THREE.InstancedMesh(tg, new THREE.ShaderMaterial({ uniforms: pick('uSu', 'uAl', 'uAt', 'uT', 'uA0', 'uA1', 'uA2', 'uB0', 'uB1', 'uB2'), vertexShader: G.TAS_V, fragmentShader: G.TAS_F, transparent: true }), N); tm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tm.frustumCulled = false; tm.renderOrder = 2; ic.add(tm);
  const bosT = () => ({ on: false, p: 1, x: 0, y: 0, z: 0, hx: 0, hy: 0, vy: 0, vx: 0, rx: 0, ry: 0, rz: 0, vrz: 0, s: 1, kab: 0, renk: 0, par: 0, parH: 0, kar: 0, karH: 0, alt: 0, altH: 0, buz: 0, buzH: 0, pat: 0, al: 1, sis: 0, sisH: 0, dus: false, vur: null, son: null, kay: 0 }), taslar = Array.from({ length: N }, bosT), hc = new Array(42).fill(null);
  const al = (p, x, y, kab) => { const t = taslar.find(t => !t.on) || taslar[0]; Object.assign(t, bosT(), { on: true, p, renk: p - 1, kab: kab ?? p - 1, x, y, hx: x, hy: y }); if (p === 3) { t.renk = .5; t.kab = KAB.buz; t.buz = t.buzH = 1; } return t; }, birak = t => { if (t) t.on = false; };

  // ───────── cam tahta ─────────
  const sek = yuvar(7.24, 6.24, .16); for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { const p = new THREE.Path(); p.absarc(HX(c), r - 2.5, .425, 0, Math.PI * 2, true); sek.holes.push(p); }
  const cg = new THREE.ExtrudeGeometry(sek, { depth: .10, bevelEnabled: true, bevelThickness: .045, bevelSize: .035, bevelOffset: -.035, bevelSegments: 3, curveSegments: 26 }); cg.translate(0, B0 + 3, .20);
  const cam = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: pick('uSu', 'uAl', 'uL', 'uC0', 'uC1', 'uK', 'uSira', 'uSol', 'uT', 'uEg', 'uB', 'uKaz'), vertexShader: G.CAM_V, fragmentShader: G.CAM_F, transparent: true, depthWrite: false })); cam.renderOrder = 5; ic.add(cam);
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 6.3), new THREE.ShaderMaterial({ uniforms: pick('uL', 'uC0', 'uC1', 'uSira', 'uSol', 'uHed', 'uT', 'uB', 'uGoz', 'uSat'), vertexShader: G.ARKA_V, fragmentShader: G.ARKA_F, transparent: true, depthWrite: false })); arka.geometry.translate(0, B0 + 3, 0); arka.position.z = -.22; arka.renderOrder = 1; ic.add(arka);
  const buzD = new Float32Array(7), buzH = new Float32Array(7), buzM = new THREE.Mesh(new THREE.PlaneGeometry(7, 6.5), new THREE.ShaderMaterial({ uniforms: { uD: { value: buzD }, uB: U.uB, uT: U.uT }, vertexShader: G.BUZ_V, fragmentShader: G.BUZ_F, transparent: true, depthWrite: false })); buzM.geometry.translate(0, B0 + 3.2, .37); buzM.renderOrder = 7; buzM.visible = false; ic.add(buzM);
  // çerçeve
  const metal = new THREE.MeshStandardMaterial({ color: T0.metal, roughness: .22, metalness: .75 }), altin = new THREE.MeshStandardMaterial({ color: '#e0a040', roughness: .2, metalness: 1 }), cizgi = new THREE.MeshBasicMaterial({ color: lin(T0.cizgi).multiplyScalar(1.5) }), cf = new THREE.Group(); ic.add(cf);
  const ek = (g, m, x, y, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); cf.add(o); return o; };
  ek(kutu(8.3, .32, 1.7, .06), metal, 0, .16); ek(kutu(7.95, .34, 1.05, .06), metal, 0, .47); ek(new THREE.BoxGeometry(7.9, .035, .03), cizgi, 0, .33, .80); ek(new THREE.BoxGeometry(7.5, .028, .03), cizgi, 0, .60, .53);
  const surgu = ek(kutu(7.3, .10, .42, .03), altin, 0, B0 - .07, 0); ek(kutu(7.5, .13, .13, .04), metal, 0, B0 + 6.16, .30); ek(kutu(7.5, .13, .13, .04), metal, 0, B0 + 6.16, -.30).renderOrder = -1; ek(new THREE.BoxGeometry(7.3, .026, .02), cizgi, 0, B0 + 6.16, .375);
  const isaret = { k: 0, m: new THREE.Mesh(new THREE.RingGeometry(.415, .472, 48), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })) }; isaret.m.renderOrder = 6; isaret.m.visible = false; ic.add(isaret.m); let sonT = null; // son oynanan taşın halkası
  const kure = {}, tepe = new THREE.LatheGeometry([[0, 0], [.27, 0], [.29, .06], [.18, .12], [.13, .22], [.17, .28], [0, .28]].map(p => new THREE.Vector2(...p)), 28);
  for (const [s, p] of [[-1, 1], [1, 2]]) { ek(kutu(.36, 6.55, .80, .07), metal, s * 3.82, .5 + 3.275); const c = new THREE.MeshBasicMaterial({ color: lin(HUE[p]).multiplyScalar(1.3) }); ek(new THREE.BoxGeometry(.04, 6.0, .03), c, s * 3.82, .5 + 3.3, .405); ek(tepe, altin, s * 3.82, 7.05); const o = ek(new THREE.SphereGeometry(.23, 24, 16), new THREE.MeshBasicMaterial({ color: HUE[p] }), s * 3.82, 7.50), g = glowSprite({ color: HUE[p], size: 1.6, opacity: .5 }); g.position.copy(o.position); g.renderOrder = 8; cf.add(g); kure[p] = { o, g, c, k: 0, h: 0 }; }

  // ───────── çevre ─────────
  scene.add(new THREE.HemisphereLight(T0.hemi[0], T0.hemi[1], 1.55)); stage.sun({ pos: [-3, 6, 7], color: T0.isik, intensity: 1.9, shadow: false }); stage.env({ top: T0.su, mid: T0.c1, bottom: T0.al, intensity: .9 });
  const kendi = new THREE.Group(), fwd = new THREE.Vector3(0, -Math.sin(EL), -Math.cos(EL)), up = new THREE.Vector3(0, Math.cos(EL), -Math.sin(EL)); scene.add(kendi); let plaka;
  const halka = {}; for (const [s, p] of [[-1, 1], [1, 2]]) { const m = new THREE.Mesh(new THREE.RingGeometry(.50, .66, 56), new THREE.MeshBasicMaterial({ color: lin(HUE[p]).multiplyScalar(1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(s * 1.98, .13, 6); m.renderOrder = -10; scene.add(m); const g = glowSprite({ color: HUE[p], size: 2.4, opacity: 0 }); g.position.set(s * 1.98, .5, 5.7); g.renderOrder = -9; scene.add(g); halka[p] = { m, g, k: 0 }; }
  const P = createParticles(stage, { max: 460, map: 'spark' }), K = createParticles(stage, { max: 220, map: 'glow' }), DU = createParticles(stage, { max: 90, map: 'smoke', additive: false }), KI = createParticles(stage, { max: 160, map: 'dot', additive: false }); P.renderOrder = K.renderOrder = 12;
  const zerre = dust(stage, T0.kar ? { count: 90, box: [9, 12, 7], center: [0, 4, 3], size: .07, colors: T0.dust, map: 'dot', drift: [.12, -.55, .02], wander: .25, blink: .1, intensity: .9, opacity: .7 } : T0.yaprak ? { count: 34, box: [10, 12, 6], center: [0, 4, 3], size: .17, colors: ['#ff8fbc', '#ffb7d4', '#ffd0a0'], map: 'petal', additive: false, intensity: 1, spin: 1, blink: 0, drift: [.25, -.35, 0], opacity: .85 } : { count: 46, box: [9, 11, 6], center: [0, 4, 2.5], size: .085, colors: T0.dust, drift: [.05, .07, 0] }); zerre.renderOrder = 9;

  // ───────── yıldırım ─────────
  const SN = 34, serit = Array.from({ length: 5 }, () => { const g = new THREE.BufferGeometry(), v = new Float32Array(SN * 6), u = new Float32Array(SN * 4), ix = []; for (let i = 0; i < SN; i++) { u.set([i / (SN - 1), 0, i / (SN - 1), 1], i * 4); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', new THREE.BufferAttribute(v, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uC: { value: lin('#ffb43c').multiplyScalar(2) }, uO: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: G.SIM_F, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 10; m.visible = false; ic.add(m); return m; });
  let sim = null; // {a, b, t, u}
  function simCiz(m, a, b, gen, sap, uc) { const v = m.geometry.attributes.position.array, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; let o = 0, h = 0; for (let i = 0; i < SN; i++) { const t = i / (SN - 1) * uc; if (i % 3 === 0) h = (Math.random() - .5) * 2 * sap; o += (h - o) * .62; const k = Math.sin(Math.PI * Math.min(1, t)) * .75 + .25, x = a.x + dx * t + nx * o * k, y = a.y + dy * t + ny * o * k, w = gen * (.65 + Math.random() * .5); v.set([x + nx * w, y + ny * w, .45, x - nx * w, y - ny * w, .45], i * 6); } m.geometry.attributes.position.needsUpdate = true; }

  // ───────── chibiler ─────────
  const chi = {}, bakV = new THREE.Vector3(0, 5, 1); async function chibiler() {
    const tur = r => KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl'), kd = { 1: tur('A'), 2: tur('B') }; await loadChibi([...new Set(Object.values(kd))]);
    for (const [r, p, s] of [['A', 1, -1], ['B', 2, 1]]) { let l; try { l = store.get('isl/look/' + r) ? lookOf(store, r, ctx.players[r].avatar) : lookFor(kd[p], p === 1 ? 'gezgin' : 'lila'); if (!l) throw 0; } catch { l = lookFor(kd[p]); }
      const ch = createChibi({ ...l, rim: HUE[p], rimPower: .8 }); ch.group.position.set(s * 1.98, .12, 6); ch.group.rotation.y = -s * .34; ch.group.scale.setScalar(1.02); scene.add(ch.group); const g = blobShadow({ size: 1.1, opacity: .55 }); g.position.set(s * 1.98, .125, 6); scene.add(g); chi[p] = { ch, t: 0, ad: 'idle' }; }
  }
  const HAL = { bos: ['idle', 'neutral'], dusun: ['think', 'think'], sevin: ['cheer', 'happy'], alkis: ['clap', 'happy'], dans: ['dance', 'laugh'], uzul: ['sad', 'sad'], sasir: ['idle', 'surprised'], gul: ['idle', 'laugh'], salla: ['wave', 'happy'], zipla: ['jump', 'happy'], goster: ['point', 'wink'] };
  /** Chibi tepkisi: sn kadar sürer, sonra duruşuna döner */
  function hal(p, ad, sn = 0) { const c = chi[p]; if (!c) return; if (!sn) { c.kal = ad; if (c.t > 0) return; } c.t = sn; const [a, e] = HAL[ad]; c.ch.play(a, a === 'jump' ? { height: .4 } : a === 'point' ? { dir: [p === 1 ? .5 : -.5, .75, .1], arm: p === 1 ? 'R' : 'L' } : {}); c.ch.setEmotion(e, sn); }

  // ───────── eğim ─────────
  const eg = { x: 0, y: 0, hx: 0, hy: 0, sx: 0, sy: 0, vsx: 0, vsy: 0, dy: 0, vdy: 0, gx: 0, gy: 0, bx: null, by: 0 }; const jir = e => { if (e.gamma == null || sakin) return; const x = clamp(e.gamma, -50, 50), y = clamp(e.beta, -20, 100); if (eg.bx === null) { eg.bx = x; eg.by = y; } eg.bx += (x - eg.bx) * .01; eg.by += (y - eg.by) * .01; eg.gx = clamp((x - eg.bx) / 22, -1, 1); eg.gy = clamp((y - eg.by) / 22, -1, 1); }; ctx.listen(window, 'deviceorientation', jir);
  const vuru = (x, g) => { eg.vdy -= g * .55; eg.vsx += g * .035; eg.vsy += (x / 3.5) * g * .03; };

  // ───────── nişan (sıradaki oyuncunun elindeki taş) ─────────
  const ns = { t: null, p: 0, x: 0, h: 0, on: 0, onH: 0, r: 0, hed: 0, kab: 0, canli: 0 };
  const yk = new THREE.Vector3(), gt = (x, y, z = .3) => ic.localToWorld(yk.set(x, y, z)).clone();
  /** Olay noktası → css px */
  const ekran = (c, r) => { scene.updateMatrixWorld(); const o = stage.toScreen(gt(HX(c), HY(r))); return { x: o.x, y: o.y }; };

  const Q = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), col = [[37, 174, 242], [255, 95, 166], [255, 180, 60], [150, 170, 225]]; let zoom = 0, zoomH = 0, zx = 0, zy = 0, zhx = 0, zhy = 0, giris = 1, yc = 380, yavas = 1, acik = 0, acikH = 0;
  function adim(t, dt) { // tek taşın hareketi
    if (t.kay) return; if (t.dus) { let kalan = dt; while (kalan > 0 && t.dus) { const h = Math.min(.012, kalan); kalan -= h; t.vy -= 60 * h; t.y += t.vy * h; if (t.y <= t.hy) { const v = -t.vy; t.y = t.hy; if (t.gir) { t.dus = false; t.gir(); break; } const f = t.vur; if (v > 2.6) { t.vy = v * .30; t.vrz += (Math.random() - .5) * v * .12; } else { t.vy = 0; t.dus = false; } t.n = (t.n || 0) + 1; f?.(v, t.n); if (!t.dus) { const s = t.son; t.son = null; s?.(); } } } }
    else if (t !== ns.t) { t.y = damp(t.y, t.hy, 16, dt); t.x = damp(t.x, t.hx, 16, dt); }
    if (t !== ns.t) { t.rz += t.vrz * dt * 3; t.vrz = damp(t.vrz, 0, 5, dt); t.rz = damp(t.rz, 0, 4, dt); } t.par = damp(t.par, t.parH, 5, dt); t.kar = damp(t.kar, t.karH, 5, dt); t.alt = damp(t.alt, t.altH, 8, dt); t.buz = damp(t.buz, t.buzH, 5, dt); t.pat = damp(t.pat, 0, 7, dt); t.sis = damp(t.sis, t.sisH, 3.2, dt);
  }
  let onSat = -1, onDx = 0, onDxH = 0;
  function guncelle(dt) {
    const dy = dt * yavas; U.uT.value = (U.uT.value + dt) % 1000;
    // nişan
    const t = ns.t; ns.on = damp(ns.on, ns.onH, 12, dt); if (t) { const x0 = ns.x; ns.x = damp(ns.x, ns.h, ns.canli ? 26 : 12, dt); const v = (ns.x - x0) / Math.max(.001, dt); t.x = ns.x; const bob = Math.sin(U.uT.value * 2.6) * .05; t.y = damp(t.y, UST + bob + ns.on * .06, 12, dt); t.z = .12 * ns.on; t.rz = damp(t.rz, clamp(-v * .055, -.6, .6), 10, dt); t.ry = Math.sin(U.uT.value * 1.7) * .22 * (1 - ns.on * .6); t.s = damp(t.s, 1 + ns.on * .10, 12, dt); t.parH = .15 + ns.on * .45; }
    U.uSol.value.set(ns.x + 3.5, ns.r, 0, t && ns.isik ? .25 + ns.on * .75 : 0); U.uSat.value = onSat; U.uHed.value.set(Math.round(ns.h + 3), ns.hed, 0, t && ns.hed >= 0 ? .25 + ns.on * .75 : 0);
    // taş ışığı dokusu + örnekler
    L.fill(0); onDx = damp(onDx, onDxH, 24, dt); let n = 0; for (const t of taslar) { if (!t.on) continue; adim(t, dy); if (!t.on) continue; let x = t.x, a = t.al; if (onSat >= 0 && t !== ns.t && Math.abs(t.hy - HY(onSat)) < .1 && Math.abs(onDx) > .001) { x += onDx; if (x > 3.5) x -= 7; if (x < -3.5) x += 7; a *= clamp((3.62 - Math.abs(x)) * 8, 0, 1); }
      const c = x + 3, r = t.y - B0 - .5; if (c > -.5 && c < 6.5 && r > -.5 && r < 5.9) { const i = Math.round(c), r0 = Math.floor(r), f = r - r0; for (const [q, w] of [[r0, 1 - f], [r0 + 1, f]]) if (q >= 0 && q < 6) { const j = (q * 7 + i) * 4, k = col[t.alt > .5 ? 2 : t.sis > .5 || t.p === 3 ? 3 : t.renk > .5 ? 1 : 0], g = w * a * (.62 + t.par * .9) * (1 - t.kar * .8); for (let u = 0; u < 3; u++) L[j + u] = Math.min(255, L[j + u] + k[u] * k[u] / 255 * g); } }
      E.set(t.rx, t.ry, t.rz); Q.setFromEuler(E); M4.compose(P3.set(x, t.y, t.z), Q, S3.setScalar(t.s)); tm.setMatrixAt(n, M4); const sn = t === sonT && !t.dus ? .20 + .22 * Math.sin(U.uT.value * 4) : 0; aS.setXYZW(n, t.sis > .5 ? KAB.soru : t.kab, t.renk + (.5 - t.renk) * t.sis, t.par * (1 - t.sis * .7) + sn, t.kar); aT.setXYZW(n, t.alt, Math.max(t.buz, t.sis * .55), t.pat + Math.max(0, .22 - Math.abs(t.sis - .5)) * 1.2, a); n++; }
    tm.count = n; tm.instanceMatrix.needsUpdate = aS.needsUpdate = aT.needsUpdate = Lt.needsUpdate = true;
    { const v = sonT && sonT.on && !sonT.dus && !sim ? 1 : 0; isaret.k = damp(isaret.k, v, 9, dt); isaret.m.visible = isaret.k > .02; if (v) isaret.m.position.set(sonT.x, sonT.y, .36); if (isaret.m.visible) { const q = .5 + .5 * Math.sin(U.uT.value * 4); isaret.m.material.opacity = isaret.k * (.45 + .4 * q); isaret.m.scale.setScalar(1 + q * .05); } }
    let bz = false; for (let i = 0; i < 7; i++) { buzD[i] = buzH[i] ? Math.min(1, buzD[i] + dt * 1.7) : Math.max(0, buzD[i] - dt * 4); if (buzD[i] > 0) bz = true; } buzM.visible = bz;
    // yıldırım
    if (sim) { sim.t += dt; sim.u -= dt; if (sim.u <= 0) { sim.u = .045; const uc = clamp(sim.t / .28, .05, 1); serit.forEach((m, i) => { m.visible = true; if (i < 3) simCiz(m, sim.a, sim.b, [.17, .09, .06][i], [.10, .26, .42][i], uc); else { const q = Math.random(), a = { x: lerp(sim.a.x, sim.b.x, q), y: lerp(sim.a.y, sim.b.y, q) }, an = Math.random() * 6.28, l = .8 + Math.random() * 1.3; simCiz(m, a, { x: a.x + Math.cos(an) * l, y: a.y + Math.sin(an) * l }, .05, .22, 1); } }); } const o = sim.kapat ? Math.max(0, 1 - (sim.t - sim.kapat) / .4) : 1; serit.forEach((m, i) => { m.material.uniforms.uO.value = o * (i < 1 ? .8 : i < 3 ? .6 : sim.t < .9 || Math.random() < .25 ? .6 : 0) * (.75 + Math.random() * .4); }); if (sim.kapat && o <= 0) { sim = null; serit.forEach(m => { m.visible = false; }); } }
    // eğim + sarsıntı yayı
    eg.vsx += (-eg.sx * 160 - eg.vsx * 9) * Math.min(dt, .03); eg.sx += eg.vsx * dt; eg.vsy += (-eg.sy * 160 - eg.vsy * 9) * Math.min(dt, .03); eg.sy += eg.vsy * dt; eg.vdy += (-eg.dy * 320 - eg.vdy * 15) * Math.min(dt, .03); eg.dy += eg.vdy * dt; if (Math.abs(eg.dy) > .3 || !isFinite(eg.dy)) { eg.dy = clamp(eg.dy || 0, -.3, .3); eg.vdy = 0; } eg.sx = clamp(eg.sx || 0, -.06, .06); eg.sy = clamp(eg.sy || 0, -.06, .06);
    const fx = t ? ns.on * ns.x / 3 : 0; eg.x = damp(eg.x, eg.gy * .05 + Math.sin(U.uT.value * .5) * .006, 5, dt); eg.y = damp(eg.y, eg.gx * .085 + fx * .035 + Math.sin(U.uT.value * .37) * .010, 5, dt); pano.rotation.set(eg.x + eg.sx, eg.y + eg.sy, 0); pano.position.y = TZ + eg.dy; U.uEg.value = eg.y + eg.x * .5; zerre.position.x = eg.y * -4;
    // kamera
    giris = damp(giris, 0, 2.6, dt); zoom = damp(zoom, zoomH, 3, dt); zx = damp(zx, zhx, 3, dt); zy = damp(zy, zhy, 3, dt); camera.position.set(zx * zoom + eg.gx * .25, rest.y + zy * zoom + giris * 1.4, rest.z - zoom * 2.6 - giris * 3.2); camera.rotation.set(-EL - giris * .05, -eg.gx * .012, 0);
    ic.updateWorldMatrix(true, false); U.uGoz.value.copy(ic.worldToLocal(P3.copy(camera.position)));
    acik = damp(acik, acikH, 8, dt); surgu.position.y = B0 - .07 - acik * .35; surgu.position.z = acik * .2; surgu.visible = acik < .6;
    for (const p of [1, 2]) { const k = kure[p], h = halka[p]; k.k = damp(k.k, k.h, 5, dt); const n = .5 + .5 * Math.sin(U.uT.value * 3); k.g.material.opacity = .18 + k.k * (.55 + n * .15); k.o.material.color.set(HUE[p]).multiplyScalar(.55 + k.k * 1.3); k.c.color.set(HUE[p]).multiplyScalar(.5 + k.k * 1.1); h.m.material.opacity = k.k * (.45 + n * .35); h.m.scale.setScalar(1 + k.k * n * .05); h.g.material.opacity = k.k * .30;
      const c = chi[p]; if (c) { if (c.t > 0 && (c.t -= dt) <= 0) { c.t = 0; hal(p, c.kal || 'bos'); } c.ch.update(dt); } }
    if (t) { bakV.set(ns.x, UST - .6, .5); } else if (son) bakV.lerp(son, .1);
  }
  let son = null, bir = false;
  const api = {
    stage, P, K, taslar, hc, HUE, ekran, hal, gt, get W() { return W; }, get H() { return H; },
    async preload() {
      const t = await loadTexture(V + 'zemin-' + (TEMA[tema] ? tema : 'bahce') + '.webp'); if (dead) return; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
      plaka = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 20), new THREE.MeshBasicMaterial({ map: t, depthTest: false, depthWrite: false })); plaka.position.copy(rest).addScaledVector(fwd, D0).addScaledVector(up, -1.5); plaka.rotation.x = -EL; plaka.renderOrder = -900; kendi.add(plaka);
      await chibiler(); if (dead) return; for (const p of [1, 2]) if (chi[p]) chi[p].ch.setLook(bakV); al(1, 0, HY(0)); guncelle(.016); await stage.warm(); taslar[0].on = false; bir = true;
    },
    /** yc: tahta merkezinin css y'si; k: birim başına px */
    yerlestir(w, h, y, k) { W = w; H = h; yc = y; stage.hfov = 2 * Math.atan(W / k / 2 / D0) * 180 / Math.PI; camera.aspect = W / H; camera.fov = 2 * Math.atan(Math.tan(stage.hfov * Math.PI / 360) / camera.aspect) * 180 / Math.PI; camera.setViewOffset(W, H, 0, Math.round(H / 2 - yc), W, H); stage.resize(true); if (plaka) plaka.scale.setScalar(Math.max(1, W / k / 9.0)); },
    cerceve(dt) { if (dead) return; guncelle(Math.min(.25, dt)); stage.render(Math.min(.25, dt)); },
    /** Dokunulan yer → tahta koordinatı {c, r} (kesirli) */
    dokun(x, y) { const r = stage.ray(x, y).ray, q = r.origin.clone().addScaledVector(r.direction, -r.origin.z / r.direction.z); return { c: q.x + 3, r: q.y - B0 - .5, y: q.y }; },
    sirada(p) { for (const k of [1, 2]) kure[k].h = p === k ? 1 : 0; if (p) U.uSira.value.set(HUE[p]); },
    /** Eldeki taş: null → yok. {p, kab} */
    el(o) { if (!o) { if (ns.t) birak(ns.t); ns.t = null; ns.onH = 0; return; } if (ns.t && ns.t.p === o.p) { if (ns.t.kab !== (o.kab ?? o.p - 1)) { ns.t.kab = o.kab ?? o.p - 1; ns.t.pat = .8; ns.t.s = 1.35; } return; } if (ns.t) birak(ns.t); ns.t = al(o.p, ns.x, UST + 1.6, o.kab); ns.t.s = .2; ns.p = o.p; },
    /** c: sütun (kesirli olabilir), on: parmak üstünde, r: düşeceği satır (-1: yok) */
    nisan(c, on, r, canli) { ns.h = clamp(HX(c), -3.25, 3.25); ns.onH = on ? 1 : 0; ns.hed = r ?? -1; ns.isik = r !== -2; ns.r = Math.max(0, r ?? 0); ns.canli = canli ? 1 : 0; }, get nisanX() { return ns.x + 3; },
    satirOnizle(r, dx) { if (r !== onSat) onDx = 0; onSat = r; onDxH = dx; if (r < 0) onDx = 0; },
    vurgula(list, v = .9) { for (const i of vurgu) if (hc[i]) hc[i].parH = 0; vurgu = list || []; for (const i of vurgu) if (hc[i]) hc[i].parH = v; },
    /** Durumdan anında kur */
    kur(b) { for (const t of taslar) t.on = false; ns.t = null; sonT = null; hc.fill(null); vurgu = []; for (let i = 0; i < 42; i++) if (b[i]) hc[i] = al(b[i], HX(i / 6 | 0), HY(i % 6)); for (let c = 0; c < 7; c++) { buzH[c] = b[49 + c] ? 1 : 0; buzD[c] = buzH[c]; } sim = null; serit.forEach(m => { m.visible = false; }); U.uKaz.value = 0; zoomH = zoom = 0; yavas = 1; acikH = acik = 0; onSat = -1; },
    /** Eldeki taşı (ya da yenisini) sütuna bırakır. vur(hız, kaçıncı) her sekmede. Döner: ilk çarpmada çözülen söz */
    dusur(p, c, r, { kab, vur, yer = true } = {}) { const t = ns.t && ns.t.p === p ? ns.t : al(p, HX(c), UST, kab); ns.t = null; ns.onH = 0; if (kab != null) t.kab = kab; t.hx = HX(c); t.z = 0; t.ry = 0; t.hy = HY(r); t.vy = -3; t.s = 1; const x0 = t.x; t.x = HX(c); if (Math.abs(x0 - t.x) > .3) t.y = Math.max(t.y, UST); t.parH = .25; t.n = 0; if (yer) hc[c * 6 + r] = t; son = gt(HX(c), HY(r)); return new Promise(ok => { t.dus = true; t.vur = (v, n) => { if (n === 1) { t.par = 1.1; t.parH = 0; vuru(t.x, clamp(v / 26, .15, 1)); const k = hc[c * 6 + r - 1]; if (k) { k.par = .7; k.vrz += (Math.random() - .5) * .8; } ok(t); } vur?.(v, n); }; }); },
    kivilcim(c, r, { p, renk, n = 14, hiz = [1.5, 4], boy = [.10, .26], yon } = {}) { P.emit({ pos: gt(HX(c), HY(r), .35), count: n, color: renk || HUE[p] || '#ffd27a', speed: hiz, size: boy, life: [.3, .8], gravity: 7, drag: 1.4, ...(yon ? { dir: yon, spread: .8 } : {}) }); },
    parilti(c, r, { p, renk, n = 8 } = {}) { K.emit({ pos: gt(HX(c), HY(r), .4), count: n, color: renk || HUE[p], speed: [.3, 1.5], size: [.12, .34], life: [.5, 1.2], drag: 1.6 }); },
    kaldir(i) { const t = hc[i]; hc[i] = null; if (t) t.on = false; return t; },
    async patlat(c, r) { // taş + altındaki parçalanır
      const t = hc[c * 6 + r]; hc[c * 6 + r] = null; const renk = t?.renk > .5 ? RENK[2] : RENK[1]; if (t) birak(t); K.emit({ pos: gt(HX(c), HY(r) + .3, .5), count: 26, colors: ['#ffd27a', '#ff9a4a', '#fff0c0'], speed: [1, 5], size: [.3, .9], life: [.25, .7], drag: 3 }); P.emit({ pos: gt(HX(c), HY(r) + .2, .5), count: 46, colors: ['#ffd27a', '#ff8a3c', '#ffffff'], speed: [3, 9], size: [.12, .34], life: [.35, .95], gravity: 8, drag: 1.6 }); KI.emit({ pos: gt(HX(c), HY(r), .5), count: 30, colors: renk.slice(1), speed: [2, 6], size: [.07, .18], life: [.6, 1.2], gravity: 14, drag: .6, grow: .7 }); DU.emit({ pos: gt(HX(c), HY(r) + .4, .6), count: 10, colors: ['#4a4066', '#6a5a80'], speed: [.4, 1.6], size: [.6, 1.3], life: [.7, 1.4], drag: 1.5, grow: 1.8 }); vuru(HX(c), 1.7); stage.shake(.55, .5); for (const [dc, dr] of [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) { const q = c + dc >= 0 && c + dc < 7 && r + dr >= 0 ? hc[(c + dc) * 6 + r + dr] : null; if (q) { q.vrz += (Math.random() - .5) * 5; q.par = .8; } }
    },
    /** Ağır taş: sütunu bir aşağı iter; en alttaki ezilir */
    bastir(c, h) { const a = c * 6, alt = hc[a]; if (alt) { const k = RENK[alt.p]; KI.emit({ pos: gt(HX(c), HY(0) - .3, .5), count: 26, colors: [k[1], k[2]], speed: [1.5, 5], size: [.07, .17], life: [.5, 1.1], gravity: 13, drag: .8, dir: [0, .4, 1], spread: 1, grow: .7 }); birak(alt); } for (let r = 1; r < h; r++) { const t = hc[a + r]; hc[a + r - 1] = t; if (t) { t.hy = HY(r - 1); t.vy = -9; t.n = 0; t.dus = true; t.vur = null; t.par = .7; } } hc[a + h - 1] = null; DU.emit({ pos: gt(HX(c), HY(0) - .4, .7), count: 9, colors: ['#6a6a90', '#8a86a8'], speed: [.6, 2], size: [.5, 1], life: [.6, 1.1], drag: 2, dir: [0, .5, .6], spread: 1, grow: 1.8 }); vuru(HX(c), 2.2); stage.shake(.7, .55); },
    /** Satır kaydırma. dus: [[c, eskiSatır, yeniSatır]] */
    async kaydir(r, d, dus, vur) {
      const s = Array.from({ length: 7 }, (_, c) => hc[c * 6 + r]), b0 = onSat === r ? onDx : 0; onSat = -1; onDx = onDxH = 0; const t0 = performance.now(), D = 460 * (1 - Math.abs(b0) * .6); for (const t of s) if (t) { t.kay = 1; t.x0 = t.hx; t.par = .6; }
      await new Promise(ok => { const f = () => { if (dead) return ok(); const q = clamp((performance.now() - t0) / D), u = lerp(b0, d, ease.inOut(q)); for (const t of s) if (t) { let x = t.x0 + u; if (x > 3.5) x -= 7; if (x < -3.5) x += 7; t.x = x; t.al = clamp((3.62 - Math.abs(x)) * 8, 0, 1); t.rz = -u * .9 * (1 - q); } if (q < 1) requestAnimationFrame(f); else ok(); }; f(); });
      for (let c = 0; c < 7; c++) { const n = (c + d + 7) % 7, t = s[c]; hc[n * 6 + r] = t; if (t) { t.kay = 0; t.al = 1; t.x = t.hx = HX(n); t.rz = 0; } } vuru(d * 3, 1); eg.vsy += d * .12;
      if (dus.length) await new Promise(ok => { let k = dus.length; for (const [c, a, z] of dus) { const t = hc[c * 6 + a]; hc[c * 6 + a] = null; hc[c * 6 + z] = t; if (!t) { if (!--k) ok(); continue; } t.hy = HY(z); t.vy = 0; t.n = 0; t.dus = true; t.vur = (v, n) => { if (n === 1) { t.par = .6; vur?.(v, c); if (!--k) ok(); } }; } });
    },
    async boya(c, r, p) { const t = hc[c * 6 + r]; if (!t) return; const t0 = performance.now(); let d = false; t.par = 1; t.kay = 1; await new Promise(ok => { const f = () => { if (dead) return ok(); const q = clamp((performance.now() - t0) / 620), e = ease.inOut(q); t.ry = e * Math.PI * 3; t.s = 1 - Math.sin(q * Math.PI) * .10; if (!d && q > .5) { d = true; t.p = p; t.renk = p - 1; t.kab = p - 1; t.pat = .9; api.kivilcim(c, r, { p, n: 22 }); } if (q < 1) requestAnimationFrame(f); else { t.ry = 0; t.s = 1; t.kay = 0; ok(); } }; f(); }); },
    buzla(c, v) { buzH[c] = v ? 1 : 0; for (let r = 0; r < 6; r++) if (hc[c * 6 + r]) hc[c * 6 + r].buzH = v ? 1 : 0; if (v) K.emit({ pos: gt(HX(c), HY(2.5), .6), count: 34, colors: ['#bfeaff', '#ffffff', '#8fd8ff'], speed: [.6, 3.4], size: [.10, .3], life: [.6, 1.5], drag: 2 }); else KI.emit({ pos: gt(HX(c), HY(2.5), .6), count: 34, colors: ['#dff6ff', '#9fdcff'], speed: [.8, 3.4], size: [.07, .2], life: [.6, 1.3], gravity: 9, drag: .8, jitter: 1.4 }); }, buzlu: c => !!buzH[c],
    /** Son oynanan taşı işaretler (i: hücre, null: yok) */ sonTas(i) { sonT = i == null ? null : hc[i]; if (sonT) isaret.m.material.color.set(HUE[sonT.p]).lerp(BEYAZ, .4).multiplyScalar(1.6); },
    /** Sis: listedeki taşların sahibi görünmez olur, ötekiler açılır */
    sisle(list, hemen) { for (let i = 0; i < 42; i++) { const t = hc[i]; if (!t) continue; const v = list.includes(i) ? 1 : 0; if (t.sisH !== v) { t.sisH = v; if (hemen) t.sis = v; else DU.emit({ pos: gt(HX(i / 6 | 0), HY(i % 6), .5), count: v ? 4 : 2, colors: ['#b9c4f0', '#d8dcff'], speed: [.15, .6], size: [.4, .8], life: [.6, 1.2], drag: 1.5, grow: 1.5 }); } } },
    /** Alttan çekme: en alt taş düşer, sütun iner. vur(hız, kaçıncı taş) */
    async cek(c, h, vur) { const a = c * 6, t = hc[a], l = []; for (let r = 1; r < h; r++) l.push(hc[a + r]); for (let r = 0; r < h; r++) hc[a + r] = l[r] || null; acikH = 1; if (t) { t.par = 1; t.pat = .5; await new Promise(ok => setTimeout(ok, 170)); if (dead) return; t.vy = 0; t.hy = B0 - .85; t.vur = null; t.gir = () => { t.gir = null; birak(t); P.emit({ pos: gt(HX(c), B0 - .1, .6), count: 16, color: HUE[t.p], speed: [1, 4], size: [.1, .26], life: [.3, .8], gravity: 7, drag: 1.2, dir: [0, .5, 1], spread: 1 }); }; t.dus = true; } await new Promise(ok => setTimeout(ok, 210)); acikH = 0; if (!l.length || dead) return; await new Promise(ok => { let k = l.length; l.forEach((t, r) => { if (!t) { if (!--k) ok(); return; } t.hy = HY(r); t.vy = 0; t.n = 0; t.dus = true; t.vur = (v, n) => { if (n === 1) { t.par = .6; vur?.(v, r); if (!--k) ok(); } }; }); setTimeout(ok, 1500); }); vuru(HX(c), .8); },
    parlat(list, v = 1.3) { for (const i of list) if (hc[i]) { hc[i].par = v; hc[i].pat = .35; } },
    /** Kazanan dizi: yıldırım, altına dönen taşlar, kararan tahta */
    zafer(list, k = 1) { const a = list[0], b = list[list.length - 1], n = i => ({ x: HX(i / 6 | 0), y: HY(i % 6) }), A = n(a), B = n(b), l = Math.hypot(B.x - A.x, B.y - A.y) || 1, u = { x: (B.x - A.x) / l * .3, y: (B.y - A.y) / l * .3 }; sim = { a: { x: A.x - u.x, y: A.y - u.y }, b: { x: B.x + u.x, y: B.y + u.y }, t: 0, u: 0 }; for (const t of taslar) if (t.on) t.karH = 1; list.forEach((i, j) => setTimeout(() => { const t = hc[i]; if (dead || !t) return; t.karH = 0; t.kar = 0; t.altH = 1; t.parH = .12; t.par = 1.1; t.pat = .9; api.kivilcim(i / 6 | 0, i % 6, { renk: '#ffd27a', n: 18, hiz: [2, 6] }); api.parilti(i / 6 | 0, i % 6, { renk: '#ffc14f', n: 8 }); }, 70 + j * 85)); U.uKaz.value = 1; zhx = (A.x + B.x) / 2 * .55; zhy = ((A.y + B.y) / 2 - TZ) * .5; zoomH = k; stage.shake(.8, .7); vuru(zhx, 2); eg.vsx += .2; },
    sakinles() { if (sim && !sim.kapat) sim.kapat = sim.t; zoomH = 0; }, yavasla(v) { yavas = v; },
    /** Alttaki sürgü açılır, taşlar akar */
    async bosalt(vur) { sonT = null; api.sakinles(); const l = hc.map((t, i) => ({ t, i })).filter(x => x.t); hc.fill(null); vurgu = []; U.uKaz.value = 0; for (let c = 0; c < 7; c++) if (buzH[c]) api.buzla(c, 0); if (!l.length) return; acikH = 1; await new Promise(ok => { let k = l.length; for (const { t, i } of l) { t.karH = 0; t.altH = 0; t.parH = .3; if (t.p < 3) t.buzH = 0; const c = i / 6 | 0; setTimeout(() => { if (dead) return ok(); t.vy = 0; t.hy = B0 - .75; t.vur = null; t.gir = () => { t.gir = null; birak(t); K.emit({ pos: gt(HX(c), B0 - .1, .5), count: 3, color: HUE[t.p], speed: [.5, 2.2], size: [.14, .32], life: [.3, .7], drag: 2, dir: [0, .5, 1], spread: 1 }); vur?.(k); if (!--k) ok(); }; t.dus = true; }, 40 + c * 46 + Math.random() * 40); } }); acikH = 0; },
    bak(v) { son = v; }, salla: g => vuru(0, g), get hazir() { return bir; },
    kare(w = 640) { return stage.snapshot(w); },
    destroy() { dead = true; for (const p of [1, 2]) chi[p]?.ch.dispose?.(); stage.dispose(); },
  };
  let vurgu = []; return api;
}
