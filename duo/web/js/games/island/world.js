// Takımadanın doğası: arazi, çim, deniz, tepeler, gökyüzü, saat/mevsim ışığı, fener haritaları. Coğrafya geo.js'te.
import { THREE, gradientSky, starField, dust, glowSprite, sprite } from '../../shared/gfx3d.js';
import { clamp, lerp, rng } from '../../core/util.js';
import { WIND, LAMP, LIN, PUS } from './pack.js';
import { SEA, HALF, BIDS, BOLGE, n2, sm, inlandEv, inlandB, inlandAll, bolgeAt, heightB, heightAll } from './geo.js';

export const TREE = new THREE.Vector3(0, 0, -2.5), CENTER = new THREE.Vector3(0, 0, -1.2), MAP = 17; export { SEA };
/** Ortak seviyeye göre ada evresi (0..4) */
export const STAGES = [{ lv: 1, r: 9.2, name: 'Filiz Koyu' }, { lv: 5, r: 10.4, name: 'Çiçekli Bahçe' }, { lv: 10, r: 11.6, name: 'Işıklı Koru' }, { lv: 18, r: 12.8, name: 'Gün Batımı Sahili' }, { lv: 28, r: 14, name: 'Rüya Adası' }];
export const stageOf = lv => { let s = 0; STAGES.forEach((x, i) => { if (lv >= x.lv) s = i; }); return s; };

// ───────── saat ─────────
const C = h => new THREE.Color(h), NS = 6;
// stops: gök renkleri alttan üste; key: ana ışık; hem: gök/yer; back: ufuktaki güneşin arka ışığı
const SKY = {
  night: { st: [[-.12, '#141c44'], [.02, '#2c2f6c'], [.14, '#28306e'], [.34, '#1a2256'], [.65, '#10173f'], [1, '#0a0f2c']], sun: ['#aebfff', .022, .28, .9], dir: [-.42, .46, -1], key: ['#a9b8ff', .95, [-4, 8, 6]], hs: '#6f7fd8', hg: '#3a3358', hi: 1.02, back: ['#8fa2ff', .5], cloud: ['#3d4684', '#1d2454', .42], star: 1, lamp: 1, sea: ['#0c1840', '#31418c'], haze: '#343a7a', em: 1.0, grass: 1 },
  dawn: { st: [[-.12, '#ffd9b8'], [.02, '#ffd2ae'], [.13, '#ffb0a6'], [.32, '#c79ad0'], [.6, '#7f8fdc'], [1, '#4f6cc4']], sun: ['#ffc78c', .04, .7, 2.4], dir: [.16, .06, -1], key: ['#ffd2ba', 1.75, [-5, 6, 6]], hs: '#d3c2f5', hg: '#8f6f68', hi: 1.35, back: ['#ffb489', 1.0], cloud: ['#ffd9cf', '#b58fc0', .5], star: .12, lamp: .55, sea: ['#3a5b96', '#e8a9a6'], haze: '#dba9b6', em: .75, grass: 1 },
  day: { st: [[-.12, '#d8efff'], [.02, '#cfeaff'], [.14, '#a9d8fb'], [.36, '#79bdf2'], [.7, '#4b95e0'], [1, '#3478cc']], sun: ['#fff3d6', .035, .45, 2.6], dir: [.55, .62, -1], key: ['#fff0d8', 2.55, [5, 9, 5]], hs: '#cfe4ff', hg: '#8c8a68', hi: 1.35, back: ['#fff0c4', .5], cloud: ['#ffffff', '#b9cfe8', .52], star: 0, lamp: 0, sea: ['#1c7fb4', '#8fd4f0'], haze: '#b6dcf4', em: .32, grass: 1.05 },
  sunset: { st: [[-.12, '#ffc27c'], [.02, '#ffc986'], [.10, '#ffa474'], [.22, '#d27f96'], [.42, '#6a5aa0'], [.85, '#28306e']], sun: ['#ffb45e', .045, .95, 3.2], dir: [.085, .058, -1], key: ['#ffcfa6', 1.38, [-4.5, 6.5, 6.5]], hs: '#b9a8f0', hg: '#7a5644', hi: 1.08, back: ['#ff9a4a', 1.45], cloud: ['#ff9f86', '#7a5490', .56], star: .6, lamp: .62, sea: ['#33407c', '#f0a07e'], haze: '#b97f94', em: .95, grass: 1 },
};
const PHASE_TR = { night: 'Gece', dawn: 'Şafak', day: 'Gündüz', sunset: 'Gün batımı' };
export const SKIES = [['auto', 'Gerçek saat'], ['dawn', 'Şafak'], ['day', 'Gündüz'], ['sunset', 'Gün batımı'], ['night', 'Yıldızlı gece']];
/** Yerel tarihe göre yaklaşık gündoğumu/günbatımı (39° enlem) */
export function sunTimes(d = new Date()) { const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), dec = -.4093 * Math.cos(2 * Math.PI * (n + 10) / 365), L = 24 / Math.PI * Math.acos(clamp(-Math.tan(.68) * Math.tan(dec), -1, 1)); return { rise: 12.75 - L / 2, set: 12.75 + L / 2 }; }
export function skyMix(d = new Date()) { // → [a, b, t]
  const h = d.getHours() + d.getMinutes() / 60, { rise, set } = sunTimes(d), K = [[0, 'night'], [rise - 1.2, 'night'], [rise - .1, 'dawn'], [rise + .7, 'dawn'], [rise + 2, 'day'], [set - 2, 'day'], [set - .8, 'sunset'], [set + .7, 'sunset'], [set + 2.1, 'night'], [24, 'night']];
  for (let i = 0; i < K.length - 1; i++) if (h <= K[i + 1][0]) return [K[i][1], K[i + 1][1], sm(0, 1, (h - K[i][0]) / Math.max(.01, K[i + 1][0] - K[i][0]))]; return ['night', 'night', 0];
}
export const season = (d = new Date()) => ['kis', 'kis', 'ilkbahar', 'ilkbahar', 'ilkbahar', 'yaz', 'yaz', 'yaz', 'sonbahar', 'sonbahar', 'sonbahar', 'kis'][d.getMonth()];
export const SEASON_TR = { kis: 'Kış', ilkbahar: 'İlkbahar', yaz: 'Yaz', sonbahar: 'Sonbahar' };

/** genis: bütün takımadayı kur (oyun). false: yalnız bahçe (mağaza önizlemesi) */
export function createWorld(stage, { R: R0 = 9.2, low = false, genis = false } = {}) {
  const { scene } = stage; let R = R0;
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const lampC = mkCanvas(512, 256), lampT = new THREE.CanvasTexture(lampC); lampT.colorSpace = THREE.NoColorSpace; lampT.generateMipmaps = false; lampT.minFilter = THREE.LinearFilter; lampT.flipY = false;
  const gndC = mkCanvas(512, 512), gndT = new THREE.CanvasTexture(gndC); gndT.colorSpace = THREE.NoColorSpace; gndT.flipY = false; gndT.generateMipmaps = false; gndT.minFilter = THREE.LinearFilter;
  // dünya haritaları (±64 m): fener, zemin gölgesi/toprak, alan (yükseklik, kıyı, çim, kum)
  const big = genis ? 1024 : 16, lamp2C = mkCanvas(big, big / 2), lamp2T = new THREE.CanvasTexture(lamp2C), gnd2C = mkCanvas(big, big), gnd2T = new THREE.CanvasTexture(gnd2C); for (const t of [lamp2T, gnd2T]) { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  { const g = gnd2C.getContext('2d'); g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, big, big); }
  const AN = 512, AS = HALF * 2 / AN, alan = new Uint16Array(AN * AN * 4), hf = THREE.DataUtils.toHalfFloat, alanT = new THREE.DataTexture(alan, AN, AN, THREE.RGBAFormat, THREE.HalfFloatType); alanT.magFilter = alanT.minFilter = THREE.LinearFilter; { const a = hf(-1.25), b = hf(-20); for (let i = 0; i < alan.length; i += 4) { alan[i] = a; alan[i + 1] = b; } }
  const W = { uLamp2: { value: lamp2T }, uGnd2: { value: gnd2T }, uAlan: { value: alanT }, uKes: { value: new THREE.Vector4(0, 0, 0, 0) }, uEvCim: { value: 1 }, uGc: { value: new THREE.Vector3(0, 0, 11) }, uTime: stage.uniforms.time, uWind: { value: 1 }, uLamp: { value: lampT }, uLampS: { value: MAP }, uLampK: { value: 1 }, uEm: { value: 1 }, uBackD: { value: new THREE.Vector3(0, 0, -1) }, uBackC: { value: C('#ff9c4a') }, uSnow: { value: 0 }, uSnowC: { value: C('#e9f0ff') }, uFade: { value: 0 }, uFoc: { value: new THREE.Vector3(0, -1, 0) }, uTree: { value: TREE }, uAut: { value: 0 }, uAutC: { value: C('#ffb457') }, uGnd: { value: gndT }, uGrass: { value: new THREE.Vector4(1, 1, 1, 1) } };
  W.uHaze = { value: C('#b97f94') }; W.uSeaA = { value: C('#33407c') }; W.uSeaB = { value: C('#f0a07e') }; W.uSunC = { value: C('#ffb45e') }; W.uR = { value: R };

  // ── gök ──
  const sky = gradientSky(stage, { stops: SKY.sunset.st, sun: { dir: [0, .06, -1], color: '#ffb45e', size: .045, glow: .9, power: 3 }, clouds: { amount: .5, color: '#ff9f86', shade: '#7a5490', speed: .006, scale: 1.3, height: .12 } });
  const U = sky.material.uniforms, stars = starField(stage, { count: low ? 500 : 1000, minY: .10, size: 1.9 });
  const hemi = new THREE.HemisphereLight('#c3aef0', '#8a6450', 1.2); scene.add(hemi);
  const key = stage.sun({ color: '#ffd0a6', intensity: 1.7, pos: [-4.5, 6.5, 6.5], target: [0, 0, -.8], size: 10.5, map: 2048, bias: -.0008, normalBias: .04 }); const odak = new THREE.Vector3(), key0 = key.target.position.clone(); let odakli = false;

  // ── arazi ──
  let grass, evG = true; const terr = {}, engel = {}; const lam = new THREE.MeshLambertMaterial({ color: '#fff' });
  lam.onBeforeCompile = s => {
    Object.assign(s.uniforms, W); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aIn; varying vec3 vIn; varying vec3 vW; varying float vNy;').replace('#include <begin_vertex>', 'vec3 transformed=position; vW=(modelMatrix*vec4(position,1.)).xyz; vIn=aIn; vNy=normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uDet; uniform sampler2D uGnd,uGnd2; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC; varying vec3 vIn; varying vec3 vW; varying float vNy;${LAMP}${PUS}${GN}${GNDAT}`)
      .replace('#include <map_fragment>', `vec4 gd=gndAt(vW.xz); vec4 t1=texture(uDet,vec3(vW.xz*.42,8.)),t2=texture(uDet,vec3(vW.xz*.55,7.)),t3=texture(uDet,vec3(vW.xz*.30,7.));
        vec3 g=grassC(vW.xz)*uGrass.rgb*t1.rgb*2.35*(.80+.42*gn(vW.xz*.55+21.));
        { vec2 dc=vW.xz*2.6,di=floor(dc); float dh=gh(di+3.7),dk=gh(di+91.); vec2 dp=fract(dc)-.5-.32*(vec2(gh(di+17.),gh(di+53.))-.5)*2.; float dr=length(dp),da=.5+.5*cos(atan(dp.y,dp.x)*6.+dh*40.); float dm=step(.80,dh)*smoothstep(.0,.35,gn(vW.xz*.4+5.)-.28)*(1.-smoothstep(.07+.045*da,.10+.05*da,dr)); vec3 dq=mix(dk>.6?vec3(.95,.55,.72):vec3(.92,.90,.86),vec3(1.,.66,.12),1.-smoothstep(.028,.042,dr)); g=mix(g,dq*.62,dm); } vec3 so=vec3(.198,.126,.080)*t2.rgb*2.; vec3 sa=vec3(.72,.54,.36)*(.80+.4*t3.a)*mix(vec3(1.),t3.rgb*2.,.35);
        float e=vIn.x-vIn.y*6.5*(.7+.6*gn(vW.xz*.23))+(t1.a-.5)*.5+(gn(vW.xz*1.7)-.5)*.5; float sd=1.-smoothstep(.75,1.25,e); float wet=1.-smoothstep(-.55,.05,vIn.x); vec3 c=mix(g,so,smoothstep(.35,.65,gd.g+(t2.a-.5)*.4)); { vec4 t4=texture(uDet,vec3(vW.xz*.34+vW.y*.21,4.)); float rk=max(1.-smoothstep(.70,.86,vNy),vIn.z*smoothstep(.34,.60,gn(vW.xz*.33+2.)*.75+gn(vW.xz*1.1)*.25+(t4.a-.5)*.2)); c=mix(c,vec3(.30,.275,.265)*t4.rgb*2.,rk*(1.-smoothstep(.3,.6,gd.g))); } c=mix(c,sa*mix(1.,.55,wet),max(sd,smoothstep(.4,.6,gd.b)));
        float sn=uSnow*smoothstep(.22,.5,gn(vW.xz*.9)*.6+t1.a*.5)*(1.-sd*.6); c=mix(c,uSnowC,sn); diffuseColor.rgb=c; float gao=gd.r;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*lamps(vW,vec3(0.,1.,0.))*(.4+.6*gao);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gao; reflectedLight.directDiffuse*=.4+.6*gao;').replace('#include <opaque_fragment>', 'outgoingLight=pus(outgoingLight,length(vViewPosition));\n#include <opaque_fragment>');
  }; lam.customProgramCacheKey = () => 'ada-arazi';
  /** Bölge arazisi: kıyının dışına kadar süren kare ağ */
  function buildTerrain(id = 'ev') {
    const b = BOLGE[id], S = id === 'ev' ? .46 : .55, x0 = id === 'ev' ? -R - 2.6 : b.x - b.r - 3, x1 = id === 'ev' ? 24.4 : b.x + b.r + 3, z0 = id === 'ev' ? CENTER.z - R - 2.6 : b.z - b.r - 3, z1 = id === 'ev' ? 23.8 : b.z + b.r + 3, nx = Math.ceil((x1 - x0) / S), nz = Math.ceil((z1 - z0) / S);
    const ii = new Int32Array((nx + 1) * (nz + 1)).fill(-1), D = new Float32Array(ii.length), p = [], a = [], ix = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) D[j * (nx + 1) + i] = inlandB(id, x0 + i * S, z0 + j * S, R);
    const vi = (i, j) => { const q = j * (nx + 1) + i; if (ii[q] < 0) { ii[q] = p.length / 3; const x = x0 + i * S, z = z0 + j * S; p.push(x, heightB(id, x, z, R, D[q]), z); a.push(D[q], b.kum || 0, b.tas || 0); } return ii[q]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; if (Math.max(D[q], D[q + 1], D[q + nx + 1], D[q + nx + 2]) < -2.4) continue; const A = vi(i, j), B = vi(i + 1, j), C = vi(i, j + 1), E = vi(i + 1, j + 1); if ((i + j) & 1) ix.push(A, C, B, B, C, E); else ix.push(A, C, E, A, E, B); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aIn', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); terr[id]?.geometry.dispose(); if (terr[id]) terr[id].geometry = g; else { const m = terr[id] = new THREE.Mesh(g, lam); m.receiveShadow = true; scene.add(m); } if (id === 'ev') W.uR.value = R; alanYaz(id);
  }
  /** Alan dokusuna bölgenin yüksekliği, kıyı uzaklığı ve çim maskesi */
  function alanYaz(id) {
    const b = BOLGE[id], ev = id === 'ev', r = (ev ? 27 : b.r) + 5, cx = ev ? 5 : b.x, cz = ev ? 5 : b.z, i0 = Math.max(0, Math.floor((cx - r + HALF) / AS)), i1 = Math.min(AN - 1, Math.ceil((cx + r + HALF) / AS)), j0 = Math.max(0, Math.floor((cz - r + HALF) / AS)), j1 = Math.min(AN - 1, Math.ceil((cz + r + HALF) / AS)), E = engel[id] || [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) * AS - HALF, z = (j + .5) * AS - HALF, d = inlandB(id, x, z, R); if (d < -6) { if (ev) { const q = (j * AN + i) * 4; if (inlandAll(x, z, R) === d) { alan[q + 1] = hf(Math.max(-20, d)); alan[q + 2] = 0; } } continue; } const q = (j * AN + i) * 4; if (!ev && inlandAll(x, z, R) > d) continue; alan[q] = hf(heightB(id, x, z, R, d)); alan[q + 1] = hf(Math.max(-20, d)); let c = d < 1.1 ? 0 : 1; if (b.kum && d < 7.2 + (n2(x * .5, z * .5) - .5) * 3) c = 0; if (b.tas && c) { const v = n2(x * .33 + 2, z * .33); if (b.tas > .6 ? v > .40 : v > .8) c = 0; if (Math.abs(heightB(id, x + .3, z, R) - heightB(id, x - .3, z, R)) + Math.abs(heightB(id, x, z + .3, R) - heightB(id, x, z - .3, R)) > .5) c = 0; } if (c && ev && inlandEv(x, z, R, false) > .4) c = .5; alan[q + 2] = hf(c); }
    for (const o of E) kes(o); alanT.needsUpdate = true;
  }
  const kes = o => { const m = Math.max(o.bx || o.r, o.bz || o.r) * 1.42, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0); for (let j = Math.max(0, Math.floor((o.z - m + HALF) / AS)); j <= Math.min(AN - 1, (o.z + m + HALF) / AS); j++) for (let i = Math.max(0, Math.floor((o.x - m + HALF) / AS)); i <= Math.min(AN - 1, (o.x + m + HALF) / AS); i++) { const dx = (i + .5) * AS - HALF - o.x, dz = (j + .5) * AS - HALF - o.z; if (o.bx ? Math.abs(dx * c - dz * s) < o.bx && Math.abs(dx * s + dz * c) < o.bz : dx * dx + dz * dz < o.r * o.r) alan[(j * AN + i) * 4 + 2] = 0; } };
  // ── çim: her örnek küçük bir tutam ──
  // kayan: oyuncunun çevresinde dolanan pencere; yükseklik ve maske alan dokusundan okunur, bölge değişince yeniden kurulmaz
  const cimM = kayan => { const gm = new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide });
  gm.onBeforeCompile = s => {
    Object.assign(s.uniforms, W); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aG; attribute float aT; varying float vT; varying vec3 vW,vRoot; ${kayan ? 'uniform sampler2D uAlan; uniform vec3 uGc; uniform float uEvCim;' : ''} ${WIND}`).replace('#include <begin_vertex>', `float cs=cos(aG.w),sn=sin(aG.w); vec4 G=aG; float H=0.,K=1.; ${kayan ? 'float S=uGc.z*2.; G.xy=mod(aG.xy*S-uGc.xy,S)-uGc.z+uGc.xy; vec4 al=texture2D(uAlan,G.xy/128.+.5); H=al.r-.015; float gd=length(G.xy-uGc.xy); K=smoothstep(uGc.z,uGc.z-3.2,gd)*step(uEvCim>.5?.72:.36,al.b);' : 'H=aH;'} vec3 transformed=position*vec3(1.,G.z,1.)*K; transformed.xz=mat2(cs,-sn,sn,cs)*transformed.xz; vRoot=vec3(G.x,0.,G.y); vec3 wp=transformed+vec3(G.x,H,G.y); wp=sway(wp,aT*.62); transformed=wp; vW=wp; vT=aT;`).replace('attribute float aT;', kayan ? 'attribute float aT;' : 'attribute float aT,aH;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uGnd,uGnd2; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC,uBackD,uBackC; varying float vT; varying vec3 vW,vRoot;${LAMP}${PUS}${GN}${GNDAT}`)
      .replace('#include <map_fragment>', `vec4 gd=gndAt(vRoot.xz); float gao=gd.r; vec3 g=grassC(vRoot.xz)*uGrass.rgb; diffuseColor.rgb=mix(g*.52,g*1.55+vec3(.035,.045,.0),vT); diffuseColor.rgb=mix(diffuseColor.rgb,uSnowC,uSnow*vT*.7);`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 nonPerturbedNormal=normal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*lamps(vW,vec3(0.,1.,0.))*(.35+.65*gao)*(.6+.6*vT); { vec3 vd=normalize(vViewPosition); float b=max(dot(-vd,uBackD),0.); totalEmissiveRadiance+=diffuseColor.rgb*uBackC*b*b*vT*.75*gao; }')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gao*(.45+.55*vT); reflectedLight.directDiffuse*=(.4+.6*gao)*(.45+.55*vT);').replace('#include <opaque_fragment>', 'outgoingLight=pus(outgoingLight,length(vViewPosition));\n#include <opaque_fragment>');
  }; gm.customProgramCacheKey = () => kayan ? 'ada-cim2' : 'ada-cim'; return gm; }, gm = cimM(false);
  const blade = (nb = low ? 5 : 7) => { const p = [], t = [], ix = [], r = rng(5); for (let b = 0; b < nb; b++) { const a = r() * 6.28, d = r() * .11, x = Math.cos(a) * d, z = Math.sin(a) * d, f = r() * 6.28, w = .0105 + r() * .006, h = .6 + r() * .55, le = (r() - .3) * .5, dx = Math.cos(f), dz = Math.sin(f), i = p.length / 3; for (const [y, k] of [[0, 1], [.55, .8]]) { const o = le * y * y * .28; p.push(x - dz * w * k + dx * o, y * h, z + dx * w * k + dz * o, x + dz * w * k + dx * o, y * h, z - dx * w * k + dz * o); t.push(y, y); } p.push(x + dx * le * .28, h, z + dz * le * .28); t.push(1); ix.push(i, i + 1, i + 3, i, i + 3, i + 2, i + 2, i + 3, i + 4); } return { p, t, ix }; };
  let blocks = []; // {x,z,r|bx,bz,c,s}
  const blocked = (x, z) => { for (const b of blocks) { const dx = x - b.x, dz = z - b.z; if (b.bx) { const q = Math.abs(dx * b.c - dz * b.s) / b.bx, w = Math.abs(dx * b.s + dz * b.c) / b.bz; if (b.oval ? q * q + w * w < 1 : q < 1 && w < 1) return true; } else if (dx * dx + dz * dz < b.r * b.r) return true; } return false; };
  function buildGrass() {
    if (grass) { scene.remove(grass); grass.geometry.dispose(); } const q = blade(), r = rng('cim'), st = (low ? .30 : stage.quality.detail < 1 ? .245 : .205) * Math.max(1, R / 11.2), a = [], hh = [];
    const N = Math.ceil((R + 1) / st); for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = CENTER.x + (i + (r() - .5) * .95) * st, z = CENTER.z + (j + (r() - .5) * .95) * st, k = r(), k2 = r(); const d = inlandEv(x, z, R, false); if (d < .95 + k * .5) continue; if (blocked(x, z)) continue; const c = n2(x * .8 + 4, z * .8); a.push(x, z, (.085 + .11 * c + .05 * k2) * (d < 2 ? 1.35 : 1), k * 6.28); hh.push(heightB('ev', x, z, R) - .012); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(q.t, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(q.ix); g.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aH', new THREE.InstancedBufferAttribute(new Float32Array(hh), 1)); g.instanceCount = hh.length;
    grass = new THREE.Mesh(g, gm); grass.frustumCulled = false; grass.receiveShadow = true; grass.visible = evG; scene.add(grass);
  }

  let cim2 = null, cimMat = null; if (genis) { // oyuncuyla kayan çim penceresi: tek çizim çağrısı, sabit bedel
    const q = blade(4), r = rng('cim2'), HW = low ? 8 : 10, n = Math.round((HW * 2 / (low ? .30 : stage.quality.detail < 1 ? .27 : .24)) ** 2), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = .10 + .13 * r() * r() + .03 * r(); a[i * 4 + 3] = r() * 6.28; } W.uGc.value.z = HW;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(q.t, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(q.ix); g.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; cim2 = new THREE.Mesh(g, cimMat = cimM(true)); cim2.frustumCulled = false; cim2.receiveShadow = true; cim2.visible = false; scene.add(cim2);
  }

  // ── deniz ──
  const sea = new THREE.Mesh(new THREE.CircleGeometry(240, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...W, uCenter: { value: CENTER } }, vertexShader: 'varying vec3 vW; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: `varying vec3 vW; uniform float uTime,uR; uniform sampler2D uAlan; uniform vec3 uSeaA,uSeaB,uSunC,uBackD0,uHaze,uCenter; ${GN}
      void main(){ vec2 p=vW.xz; float D=length(vW-cameraPosition); vec3 V=normalize(vW-cameraPosition); float t=uTime*.6; float lod=1./(1.+D*.035);
        vec2 g=vec2(0.); g+=(vec2(gn(p*.9+vec2(t*.5,t*.2)),gn(p*.9+7.+vec2(-t*.3,t*.45)))-.5)*.34; g+=(vec2(gn(p*2.6+vec2(-t*.7,t*.5)),gn(p*2.6+3.+vec2(t*.6,-t*.4)))-.5)*.20*lod; g+=(vec2(gn(p*.22+t*.12),gn(p*.22+5.-t*.1))-.5)*.30; vec3 n=normalize(vec3(g.x*.5,1.,g.y*.5));
        float f=pow(1.-max(dot(-V,n),0.),4.); vec2 q=p-uCenter.xz; float a=atan(q.y,q.x); vec2 aq=p/128.+.5; float d=abs(aq.x-.5)<.498&&abs(aq.y-.5)<.498?-texture2D(uAlan,aq).g:20.;
        vec3 c=mix(uSeaA,uSeaB,clamp(f*.95+.06,0.,1.)); float sh=exp(-max(d+.4,0.)*.42); c=mix(c,uSeaB*.55+vec3(.05,.32,.33)*(.35+.65*length(uSeaB)),sh*.62);
        vec3 r=reflect(V,n); vec3 sd=normalize(vec3(uBackD0.x,max(uBackD0.y,.05),uBackD0.z)); float sp=pow(max(dot(r,sd),0.),120.)*3.2+pow(max(dot(r,sd),0.),18.)*.35; c+=uSunC*sp*(.6+.8*gn(p*5.+t*2.));
        float w=d*2.2-uTime*.55+gn(p*.8)*2.2; float fo=smoothstep(.72,1.,sin(w))*exp(-max(d,0.)*.75)*step(-.6,d); fo+=smoothstep(.5,.0,abs(d+.05-.22*sin(uTime*.7+a*3.)+(gn(p*3.)-.5)*.4))*.7; c=mix(c,vec3(1.)*(.55+.45*length(uSeaB)*.6)*mix(vec3(1.),uSeaB,.35),clamp(fo*(.45+.55*gn(p*4.+t)),0.,.85));
        c=mix(c,uHaze,smoothstep(45.,190.,D)*.85); gl_FragColor=vec4(c,1.); }` }));
  W.uBackD0 = { value: new THREE.Vector3(0, .06, -1) }; sea.material.uniforms.uBackD0 = W.uBackD0; sea.position.y = SEA; scene.add(sea);

  // ── uzak tepeler: üç sıra, puslu ──
  const hm = new THREE.ShaderMaterial({ uniforms: W, side: THREE.DoubleSide, vertexShader: 'attribute vec2 aK; varying vec3 vW; varying vec3 vN; varying vec2 k; void main(){ k=aK; vN=normal; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vW,vN; varying vec2 k; uniform vec3 uHaze,uBackC,uBackD0,uSeaA; uniform vec4 uGrass; uniform vec3 uHillK; ${GN}
      void main(){ float tr=gn(vW.xz*.55+vW.y*.8)*.6+gn(vW.xz*1.6+vW.y*2.)*.4; vec3 g=mix(vec3(.030,.075,.045),vec3(.10,.165,.065),tr)*uGrass.rgb; vec3 N=normalize(vN); float l=.5+.5*dot(N,normalize(vec3(uBackD0.x,.5,uBackD0.z))); vec3 c=g*uHillK*(.55+l*.9); c+=g*uBackC*pow(max(dot(N,normalize(vec3(uBackD0.x,.35,uBackD0.z))),0.),2.)*.8;
        float hz=clamp(k.x+exp(-max(vW.y,0.)*.35)*.35,0.,.96); gl_FragColor=vec4(mix(c,uHaze,hz),1.); }` }); W.uHillK = { value: new THREE.Vector3(1, 1, 1) }; hm.uniforms.uHillK = W.uHillK;
  { const p = [], k = [], ix = []; const ring = (r0, dep, H, hz, seed, mask) => { const na = 200, nr = 9, b = p.length / 3; for (let i = 0; i <= na; i++) for (let j = 0; j <= nr; j++) { const a = i / na * Math.PI * 2, v = j / nr, r = r0 + dep * v, m = mask(a), x = CENTER.x + Math.cos(a) * r, z = CENTER.z + Math.sin(a) * r; let q = 0, am = 1; for (let o = 0; o < 4; o++) { q += (1 - Math.abs(n2(x * .035 * 2 ** o + seed, z * .035 * 2 ** o) * 2 - 1)) * am; am *= .5; } const y = m * H * Math.sin(Math.PI * Math.min(1, v * 1.02)) ** .8 * (.35 + .55 * q) - 1.2; p.push(x, y, z); k.push(hz, v); if (i < na && j < nr) { const s = b + i * (nr + 1) + j; ix.push(s, s + 1, s + nr + 2, s, s + nr + 2, s + nr + 1); } } };
    const F = -Math.PI / 2, ang = a => Math.atan2(Math.sin(a - F), Math.cos(a - F)), bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
    ring(148, 50, 29, .74, 3, a => { const d = ang(a); return .34 + .75 * bump(d, -.42, .22) + .55 * bump(d, .30, .16) + .5 * bump(d, 1.4, .5) + .5 * bump(d, -1.7, .5); });
    ring(108, 40, 25, .56, 17, a => { const d = ang(a); return 1.0 * bump(d, .55, .24) + .62 * bump(d, -.62, .20) + .7 * bump(d, 2.2, .35) + .5 * bump(d, -2.3, .3); });
    ring(80, 26, 18, .40, 29, a => { const d = ang(a); return .92 * bump(d, .86, .27) + .5 * bump(d, -.98, .22) + .55 * bump(d, -2.9, .25); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, hm); m.frustumCulled = false; scene.add(m); }

  // ── parlak noktalar (ampuller) ──
  const gu = { map: { value: sprite('glow') }, px: stage.uniforms.px, uK: { value: 1 }, uTime: W.uTime }; let bulbs;
  const bm = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: gu, vertexShader: 'attribute vec4 a; attribute vec3 c; uniform float px,uTime; varying vec4 v; void main(){ vec4 p=viewMatrix*vec4(position,1.); float f=.86+.14*sin(uTime*2.1+position.x*9.+position.z*7.)*sin(uTime*3.7+position.y*5.); v=vec4(c,a.x*f); p.z+=.06; gl_Position=projectionMatrix*p; gl_PointSize=clamp(a.y*px/max(.1,-p.z),1.5,190.); }', fragmentShader: 'varying vec4 v; uniform sampler2D map; uniform float uK; void main(){ float f=texture2D(map,gl_PointCoord).a; vec3 c=mix(v.rgb*v.rgb,v.rgb,.4+.5*f)*(f*f*1.5+f*.42)*v.a*uK; gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.)); }' });
  /** list: [{p:[x,y,z], i, size, color, kind}] — ampul parıltıları + fener haritası */
  function setLights(list) { bulbs = ampul(bulbs, list); boya(lampC, MAP, list); lampT.needsUpdate = true; }
  /** Bahçe dışındaki bütün ışıklar */ let bulbs2; function setLights2(list) { bulbs2 = ampul(bulbs2, list); boya(lamp2C, HALF, list); lamp2T.needsUpdate = true; }
  function ampul(bulbs, list) {
    if (bulbs) { scene.remove(bulbs); bulbs.geometry.dispose(); } const p = [], a = [], c = [], k = new THREE.Color(); for (const l of list) { p.push(...l.p); a.push(Math.min(1.1, .35 + l.i * .42), l.size * 1.25, 0, 0); k.set(l.color); c.push(k.r, k.g, k.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('c', new THREE.Float32BufferAttribute(c, 3)); bulbs = new THREE.Points(g, bm); bulbs.frustumCulled = false; bulbs.renderOrder = 16; scene.add(bulbs); return bulbs;
  }
  function boya(cv, MAP, list) {
    const q2 = cv.height, hh = q2 / 2, k = new THREE.Color(), x = cv.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, q2 * 2, q2); x.globalCompositeOperation = 'lighter';
    for (const half of [0, 1]) { x.save(); x.beginPath(); x.rect(half * q2, 0, q2, q2); x.clip(); for (const l of list) { const hi = l.p[1] - (l.g || 0) > 2.2 ? 1 : 0; if (hi !== half) continue; const u = half * q2 + (l.p[0] / MAP * .5 + .5) * q2, w = (l.p[2] / MAP * .5 + .5) * q2, r = (hi ? 1.5 + l.i * 1.0 : .9 + l.i * 1.25) / MAP * hh, s = clamp((hi ? .30 : .50) * Math.sqrt(l.i)); k.set(l.color); const gr = x.createRadialGradient(u, w, 0, u, w, r), rgb = [k.r, k.g, k.b].map(q => Math.round(255 * Math.sqrt(q))); gr.addColorStop(0, `rgba(${rgb},${s})`); gr.addColorStop(.35, `rgba(${rgb},${s * .55})`); gr.addColorStop(.7, `rgba(${rgb},${s * .16})`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(u - r, w - r, r * 2, r * 2); } x.restore(); }
  }
  /** Zemindeki ayak izleri: çim boşluğu, temas gölgesi, toprak. list: [{x,z,r|bx,bz,rot, oval, soil, ao, grass}] */
  function setGround(list) { zemin(gndC, MAP, list); blocks = []; for (const b of list) if (b.grass !== false) blocks.push({ x: b.x, z: b.z, r: b.r, bx: b.bx, bz: b.bz, c: Math.cos(b.rot || 0), s: Math.sin(b.rot || 0), oval: b.oval }); gndT.needsUpdate = true; buildGrass(); }
  /** Bahçe dışının zemini. list: ayak izleri, yol: [[x,z],…] patikaları (genişlik w) */
  function setGround2(list, yol = []) { zemin(gnd2C, HALF, list, yol); gnd2T.needsUpdate = true; }
  function zemin(cv, MAP, list, yol = []) {
    const N = cv.width, g = cv.getContext('2d'), P = N / (MAP * 2), X = x => (x + MAP) * P; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; for (const y of yol) for (const [w, a] of [[1.5, .16], [1.15, .22], [.75, .34]]) { g.strokeStyle = `rgba(0,${y.kum ? 0 : 255},${y.kum ? 255 : 0},${a})`; g.lineWidth = (y.w || 1.5) * w * P; g.beginPath(); y.p.forEach((q, i) => i ? g.lineTo(X(q[0]), X(q[1])) : g.moveTo(X(q[0]), X(q[1]))); g.stroke(); }
    const blob = (b, grow, col, inner) => { g.save(); g.translate(X(b.x), X(b.z)); g.rotate(-(b.rot || 0)); const rx = ((b.bx || b.r) + grow) * P, rz = ((b.bz || b.r) + grow) * P; g.scale(rx, rz); const q = g.createRadialGradient(0, 0, inner, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const b of list) if (b.soil) { g.globalCompositeOperation = 'lighter'; blob(b, .25, `rgba(0,255,0,${b.soil})`, .6); }
    for (const b of list) if (b.sand) { g.globalCompositeOperation = 'lighter'; blob(b, .3, `rgba(0,0,255,${b.sand})`, .75); }
    g.globalCompositeOperation = 'multiply'; for (const b of list) if (b.ao) blob(b, b.aoGrow ?? .45, `rgba(0,255,255,${b.ao})`, (b.bx || b.r) / ((b.bx || b.r) + .6) * .8);
  }

  // ── havada uçuşanlar ──
  const flies = dust(stage, { count: low ? 26 : 46, box: [16, 2.4, 13], center: [0, 1.2, 0], size: .13, color: '#ffe08a', drift: [.04, .03, .02], wander: .9, blink: 1, intensity: 2 }); let fall = null, fallKind = '';
  const FALL = { petal: { map: 'petal', count: 46, colors: ['#ffc3da', '#ffe3ee', '#ff9fc4'], size: .11, drift: [.28, -.32, .08], intensity: 1 }, leaf: { map: 'leaf', count: 34, colors: ['#e88a3a', '#f0b050', '#c9562e'], size: .15, drift: [.3, -.42, .06], intensity: .9 }, snow: { map: 'dot', count: 170, colors: ['#ffffff', '#eaf2ff'], size: .055, drift: [.12, -.55, .05], intensity: 1.15 }, rain: { map: 'streak', count: 210, colors: ['#bcd4f4'], size: .30, drift: [.05, -7.5, 0], intensity: .7 } };
  function setFall(k) { if (k === fallKind) return; fallKind = k; if (fall) { scene.remove(fall); fall.geometry.dispose(); fall.material.dispose(); fall = null; } const f = FALL[k]; if (!f) return; fall = dust(stage, { ...f, box: [15, 9, 14], center: [0, 4, 1], additive: false, spin: k === 'rain' || k === 'snow' ? 0 : 1, blink: 0, wander: k === 'rain' ? .02 : .5, opacity: k === 'rain' ? .4 : .95 }); if (k !== 'rain') fall.material.vertexShader = fall.material.vertexShader.replace('gl_Position=', 'v.a*=smoothstep(.7,2.6,-w.z); gl_Position='); } // merceğe değen tane dev bir beyaz leke olmasın

  // ── saat uygulaması ──
  let mode = 'auto', cur = null, tgt = null, T = 9, env; const lc = (a, b, t) => C(a).lerp(C(b), t), mix = (A, B, t) => ({ st: A.st.map((s, i) => [lerp(s[0], B.st[i][0], t), lc(s[1], B.st[i][1], t)]), sun: [lc(A.sun[0], B.sun[0], t), lerp(A.sun[1], B.sun[1], t), lerp(A.sun[2], B.sun[2], t), lerp(A.sun[3], B.sun[3], t)], dir: A.dir.map((v, i) => lerp(v, B.dir[i], t)), key: [lc(A.key[0], B.key[0], t), lerp(A.key[1], B.key[1], t), A.key[2].map((v, i) => lerp(v, B.key[2][i], t))], hs: lc(A.hs, B.hs, t), hg: lc(A.hg, B.hg, t), hi: lerp(A.hi, B.hi, t), back: [lc(A.back[0], B.back[0], t), lerp(A.back[1], B.back[1], t)], cloud: [lc(A.cloud[0], B.cloud[0], t), lc(A.cloud[1], B.cloud[1], t), lerp(A.cloud[2], B.cloud[2], t)], star: lerp(A.star, B.star, t), lamp: lerp(A.lamp, B.lamp, t), sea: [lc(A.sea[0], B.sea[0], t), lc(A.sea[1], B.sea[1], t)], haze: lc(A.haze, B.haze, t), em: lerp(A.em, B.em, t), grass: lerp(A.grass, B.grass, t) });
  const wx = { snow: 0, dim: 1, cloud: 0 }; let label = 'sunset', icP = null, karV = 0;
  function put(s) {
    cur = s; if (icP) s = { ...s, ...icP }; W.uSnow.value = icP ? 0 : karV; for (let i = 0; i < NS; i++) { U.y.value[i] = s.st[i][0]; U.c.value[i].copy(C(s.st[i][1])).lerp(C(s.haze), wx.cloud * .45); } U.sd.value.set(...s.dir).normalize(); U.sc.value.copy(C(s.sun[0])); U.ss.value.set(s.sun[1], s.sun[2], s.sun[3] * (1 - wx.cloud)); U.cc.value.copy(C(s.cloud[0])); U.ch.value.copy(C(s.cloud[1])); U.cp.value.x = s.cloud[2] + wx.cloud * .25;
    stars.opacity = s.star * (1 - wx.cloud); stars.visible = s.star > .02; hemi.color.copy(C(s.hs)); hemi.groundColor.copy(C(s.hg)); hemi.intensity = s.hi; key.color.copy(C(s.key[0])); key.intensity = s.key[1] * wx.dim; key.position.set(...s.key[2]).add(key.target.position); W.uBackD0.value.set(...s.dir).normalize(); W.uBackC.value.copy(C(s.back[0])).multiplyScalar(s.back[1] * wx.dim); W.uLampK.value = s.lamp; W.uEm.value = s.em; W.uHaze.value.copy(C(s.haze)); W.uSeaA.value.copy(C(s.sea[0])); W.uSeaB.value.copy(C(s.sea[1])); W.uSunC.value.copy(C(s.sun[0])).multiplyScalar(wx.dim);
    gu.uK.value = .25 + s.lamp * .95; flies.opacity = clamp(s.lamp * 1.15 - .1); flies.visible = flies.opacity > .02; const hk = s.hi * .75 + s.key[1] * .4; W.uHillK.value.set(hk * (.6 + .4 * hemi.color.r), hk * (.6 + .4 * hemi.color.g), hk * (.6 + .4 * hemi.color.b)); scene.environmentIntensity = .35 + s.hi * .35; stage.composer.bloom = .42 + s.lamp * .2;
  }
  const want = () => { if (mode !== 'auto' && SKY[mode]) { label = mode; return SKY[mode]; } const [a, b, t] = skyMix(); label = t < .5 ? a : b; return a === b ? SKY[a] : mix(SKY[a], SKY[b], t); };
  let from = null, k = 1; const setSky = (m, now) => { mode = m || 'auto'; const w = want(); if (now || !cur) { from = null; k = 1; put(mix(w, w, 0)); } else { from = cur; tgt = w; k = 0; } };
  const view = new THREE.Vector3();
  buildTerrain(); if (genis) for (const id of BIDS) if (id !== 'ev') buildTerrain(id);
  return {
    W, key, hemi, get R() { return R; }, get label() { return label; }, get labelTR() { return PHASE_TR[label]; }, get lampK() { return W.uLampK.value; }, get night() { return label === 'night'; }, height: (x, z) => heightAll(x, z, R), bolge: (x, z) => bolgeAt(x, z, R), /** ev adası kıyısına uzaklık */ inland: (x, z) => inlandEv(x, z, R, false), /** herhangi bir karanın kıyısına uzaklık */ kara: (x, z) => inlandAll(x, z, R), setLights2, setGround2,
    /** Bölgede çim çıkmayacak ayak izleri: [{x,z,r|bx,bz,rot}] */ setEngel(id, list) { engel[id] = list; alanYaz(id); }, terr,
    /** Kapalı mekân ışığı: {hs, hg, hi, key, lamp, em, haze} saatin ışığını ezer; null → dışarı */ ic(p) { icP = p; if (cur) put(cur); if (fall) fall.visible = !p; },
    /** Gezinti odağı: gölge alanı, çim penceresi ve havadakiler bu noktayı izler. null → bahçe */
    odak(p, bak) { odakli = !!p; if (cim2) { cim2.visible = !!p && !(evG && Math.hypot(p.x, p.z + 1.2) < R - 3.5); W.uEvCim.value = grass?.visible ? 1 : 0; } if (p) { odak.copy(p); if (bak) W.uGc.value.set(p.x + bak.x * W.uGc.value.z * .34, p.z + bak.z * W.uGc.value.z * .34, W.uGc.value.z); } const s = .5, tx = p ? Math.round(p.x / s) * s : key0.x, tz = p ? Math.round(p.z / s) * s : key0.z, ty = p ? Math.round(p.y / s) * s : key0.y, t = key.target.position; if (tx !== t.x || tz !== t.z || ty !== t.y) { key.position.x += tx - t.x; key.position.y += ty - t.y; key.position.z += tz - t.z; t.set(tx, ty, tz); } }, set evCim(v) { if (grass) grass.visible = v; evG = v; }, get evCim() { return evG; },
    setR(r) { if (r === R) return; R = r; buildTerrain(); buildGrass(); }, setLights, setGround, setSky, buildGrass, setFall, blocked,
    /** kind: '' | 'snow' | 'rain' | 'petal' | 'leaf' ; snow 0..1 yer örtüsü */
    weather({ fall = '', snow = 0, autumn = 0, cloud = 0, dim = 1, warm = [1, 1, 1] }) { setFall(fall); karV = snow; W.uSnow.value = icP ? 0 : snow; W.uAut.value = autumn; wx.cloud = cloud; wx.dim = dim; W.uGrass.value.set(...warm, 1); if (cur) put(cur); },
    env() { env = stage.env({ top: '#8fa0dc', mid: '#f3b490', bottom: '#4a3a3c', intensity: .7, panels: [{ dir: [-.6, .8, .6], color: '#ffe6cc', size: .7, power: 3 }, { dir: [.3, .1, -1], color: '#ffb070', size: .6, power: 4 }] }); void env; },
    tick(dt) { if (k < 1) { k = Math.min(1, k + dt / 2.2); put(mix(from, tgt, sm(0, 1, k))); } else if ((T -= dt) < 0) { T = 20; if (mode === 'auto') put(mix(want(), want(), 0)); } W.uBackD.value.copy(view.copy(W.uBackD0.value).transformDirection(stage.camera.matrixWorldInverse)); if (odakli) { fall?.position.set(odak.x, odak.y + 4, odak.z); flies.position.set(odak.x, odak.y + 1.2, odak.z); } else { flies.position.set(0, 1.2, 0); if (fall) { const c = stage.camera; fall.position.set(c.position.x * .5, 4, c.position.z * .5); } } },
    dispose() { for (const t of [lampT, gndT, lamp2T, gnd2T, alanT]) t.dispose(); lam.dispose(); gm.dispose(); cimMat?.dispose(); },
  };
}
const GNDAT = `vec4 gndAt(vec2 p){ vec2 q=p/${MAP.toFixed(1)}*.5+.5; return abs(q.x-.5)<.495&&abs(q.y-.5)<.495?texture2D(uGnd,q):texture2D(uGnd2,p/128.+.5); }`;
const GN = `float gh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); } float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }
  vec3 grassC(vec2 p){ float a=gn(p*.42+3.),b=gn(p*1.35),c=gn(p*.16+9.); vec3 g=mix(vec3(.062,.125,.030),vec3(.150,.235,.050),a*.6+b*.4); return mix(g,vec3(.235,.245,.062),smoothstep(.55,.9,c)*.45); }`;
void glowSprite; void LIN;
