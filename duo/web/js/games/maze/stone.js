// Taş dünyanın yapı taşları: tek gölgelendirici (yosun, derz, temas gölgesi, renkli ışık haritası, sis), yontulmuş blok geometrileri, rün ve harf dokuları.
import { THREE } from '../../shared/gfx3d.js';
import { rng } from '../../core/util.js';
import { ALPHABET } from './words.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);

// ───────── taş malzemesi ─────────
/** U: dünyanın ortak uniform'ları (world.js kurar). kind: 'blok' | 'zemin' */
export function stoneMaterial(U, { color = '#8a9490', kind = 'blok', top = 1, wet = 0 } = {}) {
  const m = new THREE.MeshLambertMaterial({ color }), floor = kind === 'zemin'; m.userData.top = { value: top }; if (floor) m.defines = { ZEMIN: 1 };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uTopK: m.userData.top, uWet: { value: wet } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float edge; attribute vec3 iv; varying vec3 vW,vWN; varying vec4 vI;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 w4=vec4(transformed,1.); vec3 n4=objectNormal;
      #ifdef USE_INSTANCING
        w4=instanceMatrix*w4; n4=mat3(instanceMatrix)*n4;
      #endif
      w4=modelMatrix*w4; vW=w4.xyz; vWN=mat3(modelMatrix)*n4; vI=vec4(iv,edge);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uRock,uFloor,uMoss,uAO,uGlow; uniform vec4 uMap; uniform vec3 uTop,uTop2,uMist,uEye; uniform float uT,uTopK,uWet,uGlowK,uCaus,uFog,uMistY; varying vec3 vW,vWN; varying vec4 vI; vec3 gN; vec3 gGlow; float gFog;`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 wn=normalize(vWN), an=abs(wn); vec2 uv; vec3 T,B;
      if(an.y>an.x&&an.y>an.z){ uv=vW.xz; T=vec3(1.,0.,0.); B=vec3(0.,0.,-1.); } else if(an.x>an.z){ uv=vW.zy; T=vec3(0.,0.,1.); B=vec3(0.,1.,0.); } else { uv=vW.xy; T=vec3(1.,0.,0.); B=vec3(0.,1.,0.); }
      vec3 nz=texture2D(uMoss,vW.xz*.085).rgb; float up=wn.y, ton, moss;
      #ifdef ZEMIN
        vec2 fu=vW.xz*.2; vec3 t=texture2D(uFloor,fu).rgb; float hz=texture2D(uMoss,fu).r; ton=t.r;
        moss=smoothstep(.34,.08,hz)*(.2+.8*nz.g)+smoothstep(.56,.86,nz.g+.1*(ton-.5))*.62; gN=normalize(wn+T*(t.g-.5)*1.5+B*(t.b-.5)*1.5);
        diffuseColor.rgb*=.52+.62*smoothstep(.05,.45,hz);
      #else
        vec3 t=texture2D(uRock,uv*.42+vI.x*vec2(.37,.61)).rgb; ton=t.r; gN=normalize(wn+T*(t.g-.5)*1.05+B*(t.b-.5)*1.05);
        vec2 mq=vW.xz+vec2(vW.y*.7,vW.y*.5); float f2=texture2D(uMoss,mq*.23+vI.x*.13).g*.68+texture2D(uMoss,mq*.83+.4).b*.32; moss=smoothstep(.3,.95,up)*smoothstep(.6-.42*vI.z,1.06-.42*vI.z,f2+.2*(ton-.3))+smoothstep(.3,.8,vI.z)*smoothstep(.54,.8,f2+up*.14+(ton-.5)*.15)*.62;
        diffuseColor.rgb*=1.+vI.y*.34; diffuseColor.rgb*=1.+vI.w*(.1+.75*ton)*.62; diffuseColor.rgb*=mix(.5,1.,smoothstep(-.05,.55,vW.y+(vW.y<-.08?1.:0.)))*mix(.74,1.12,smoothstep(.1,.8,up));
      #endif
      diffuseColor.rgb*=.5+ton*1.02;
      moss=clamp(moss,0.,1.)*uTopK; vec3 mt=texture2D(uMoss,vW.xz*.55+vW.y*.3).rgb; vec3 mc=mix(uTop2,uTop,smoothstep(.2,.85,mt.b*.5+nz.g*.55))*(.62+.72*mt.b); diffuseColor.rgb=mix(diffuseColor.rgb,mc,moss); gN=normalize(mix(gN,normalize(wn+vec3(mt.g-.5,0.,mt.b-.5)*.9),moss*.8));
      vec2 mu=(vW.xz-uMap.xy)*uMap.zw; float in01=step(0.,mu.x)*step(0.,mu.y)*step(mu.x,1.)*step(mu.y,1.); float ao=mix(1.,texture2D(uAO,mu).r,in01);
      #ifdef ZEMIN
        diffuseColor.rgb*=mix(.2,1.,ao*ao);
      #else
        diffuseColor.rgb*=mix(mix(.62,1.,ao),1.,smoothstep(.1,.75,vW.y)); 
      #endif
      vec3 gl=texture2D(uGlow,mu+wn.xz*uMap.zw*.42).rgb*in01; gGlow=gl*gl*(3.4-1.6*ao)*exp(-max(0.,vW.y)*1.25)*step(-.6,vW.y);`)
    .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
    .replace('#include <opaque_fragment>', `outgoingLight+=gGlow*uGlowK*(diffuseColor.rgb*1.5+.035);
      if(uCaus>0.){ vec2 q=vW.xz*.33; float c1=texture2D(uMoss,q+uT*vec2(.021,.013)).r, c2=texture2D(uMoss,q*1.13-uT*vec2(.017,.02)).r; float cs=pow(1.-min(1.,abs(c1-c2)*2.4),5.); outgoingLight+=uCaus*cs*vec3(.35,.8,.75)*max(0.,wn.y)*(.35+diffuseColor.rgb); }
      float low=smoothstep(0.,uMistY,-vW.y); outgoingLight=mix(outgoingLight,uMist,low*.93);
      if(uFog>0.){ float d=distance(vW.xz,uEye.xy); gFog=smoothstep(uEye.z,uEye.z+1.5,d+(nz.g-.5)*1.4)*uFog; float mv=texture2D(uMoss,vW.xz*.06+uT*.006).g; outgoingLight=mix(outgoingLight,uMist*(.42+.75*mv),gFog*.965); }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'tas' + kind; return m;
}
/** Parlak yüzey (rün, harf, ışık): doku × renk, toplamsal */
export const glowMat = (map, color, { k = 1.6, opacity = 1, depthTest = true, side = THREE.FrontSide, blending = THREE.AdditiveBlending } = {}) => new THREE.MeshBasicMaterial({ map, color: C(color, k), transparent: true, opacity, blending, depthWrite: false, depthTest, side, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

// ───────── yontulmuş blok ─────────
/** Kenarları pahlı, köşeleri yıpranmış kutu. edge özniteliği: kenar parlaklığı. Merkez tabanda (y=0) */
export function stoneBox(w, h, d, { bev = .055, rough = .022, seed = 1, chip = .5, seg = 3 } = {}) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, e = new Float32Array(p.count), S = [w, h, d], half = S.map(s => s / 2), R = rng('blok' + seed), hs = new Map(), v = [0, 0, 0], q = [0, 0, 0];
  const jit = k => { let j = hs.get(k); if (!j) hs.set(k, j = [R() - .5, R() - .5, R() - .5, R()]); return j; }, map = (t, i) => { const s = Math.round((t + .5) * seg), H = half[i], b = Math.min(bev, H * .45); return s === 0 ? -H : s === seg ? H : seg === 3 ? (s === 1 ? -H + b : H - b) : (t * 2) * (H - b * .4); };
  for (let i = 0; i < p.count; i++) { v[0] = map(p.getX(i), 0); v[1] = map(p.getY(i), 1); v[2] = map(p.getZ(i), 2); const j = jit(v.map(x => x.toFixed(2)).join()); let ext = 0, l = 0; for (let k = 0; k < 3; k++) { const b = Math.min(bev, half[k] * .45), inn = half[k] - b; q[k] = v[k] - Math.max(-inn, Math.min(inn, v[k])); if (Math.abs(v[k]) > half[k] - 1e-4) ext++; l += q[k] * q[k]; }
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i); l = Math.sqrt(l); let r = bev; if (ext === 3 && j[3] < chip) r = bev * (1.1 + j[3] * 2.2); if (ext >= 2) { for (let k = 0; k < 3; k++) { const b = Math.min(bev, half[k] * .45), inn = half[k] - b; const c = Math.max(-inn, Math.min(inn, v[k])); v[k] = c + q[k] / l * b * .92 - (ext === 3 ? Math.sign(q[k]) * (r - bev) * .5 : 0); } n.setXYZ(i, nx * .45 + q[0] / l, ny * .45 + q[1] / l, nz * .45 + q[2] / l); e[i] = 1; } else e[i] = .12;
    p.setXYZ(i, v[0] + j[0] * rough * 2, v[1] + j[1] * rough * 2 + h / 2, v[2] + j[2] * rough * 2); }
  const N = V3(); for (let i = 0; i < n.count; i++) { N.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, N.x, N.y, N.z); } g.setAttribute('edge', new THREE.BufferAttribute(e, 1)); g.deleteAttribute('uv'); return g;
}
/** Dönüştürülmüş geometrileri tek geometride birleştir (dizinli). parts: [[geo, Matrix4|{p,r,s}, {iv}]] */
export function merge(parts) {
  let nv = 0, ni = 0; const keys = new Set(); for (const [g] of parts) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; for (const k in g.attributes) keys.add(k); } if (parts.some(p => p[2]?.iv)) keys.add('iv'); if (parts.some(p => p[2]?.color)) keys.add('color');
  const out = new THREE.BufferGeometry(), A = {}; for (const k of keys) A[k] = new Float32Array(nv * (k === 'edge' ? 1 : k === 'uv' ? 2 : 3)); const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0; const m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = V3(), q = new THREE.Quaternion(), eu = new THREE.Euler();
  for (const [g, t, x] of parts) { if (t?.isMatrix4) m4.copy(t); else m4.compose(V3(...(t?.p || [0, 0, 0])), q.setFromEuler(eu.set(...(t?.r || [0, 0, 0]))), Array.isArray(t?.s) ? V3(...t.s) : V3(t?.s ?? 1, t?.s ?? 1, t?.s ?? 1)); n3.getNormalMatrix(m4); const n = g.attributes.position.count;
    for (const k in g.attributes) { const a = g.attributes[k], w = a.itemSize; for (let i = 0; i < n; i++) { if (k === 'position') { v.fromBufferAttribute(a, i).applyMatrix4(m4); v.toArray(A[k], (vo + i) * 3); } else if (k === 'normal') { v.fromBufferAttribute(a, i).applyMatrix3(n3).normalize(); v.toArray(A[k], (vo + i) * 3); } else for (let j = 0; j < w; j++) A[k][(vo + i) * w + j] = a.array[i * w + j]; } }
    if (x?.iv) for (let i = 0; i < n; i++) A.iv.set(x.iv, (vo + i) * 3); if (x?.color) for (let i = 0; i < n; i++) A.color.set(x.color, (vo + i) * 3); if (keys.has('color') && !x?.color && !g.attributes.color) for (let i = 0; i < n; i++) A.color.set([1, 1, 1], (vo + i) * 3);
    const c = g.index ? g.index.count : n; for (let i = 0; i < c; i++) I[io + i] = (g.index ? g.index.getX(i) : i) + vo; vo += n; io += c; }
  for (const k of keys) out.setAttribute(k, new THREE.BufferAttribute(A[k], k === 'edge' ? 1 : k === 'uv' ? 2 : 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
/** Aynı geometriden çok kopya: add(matris, [tohum, ton, yosun]) sonra build(malzeme) */
export class Batch {
  constructor(geo) { this.geo = geo; this.m = []; this.iv = []; this.c = []; }
  add(p, r = [0, 0, 0], s = 1, iv = [0, 0, 0], color) { this.m.push(new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V3(...s) : V3(s, s, s))); this.iv.push(...iv); if (color) this.c.push(color); return this; }
  build(mat, { cast = true, receive = true } = {}) { if (!this.m.length) return null; const o = new THREE.InstancedMesh(this.geo, mat, this.m.length); this.m.forEach((m, i) => o.setMatrixAt(i, m)); if (this.c.length) this.c.forEach((c, i) => o.setColorAt(i, c)); this.geo.setAttribute('iv', new THREE.InstancedBufferAttribute(new Float32Array(this.iv), 3)); o.castShadow = cast; o.receiveShadow = receive; o.frustumCulled = false; return o; }
}

// ───────── çizim dokuları ─────────
const tex = (c, srgb = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Rün çizimleri (−1..1 karede çizgiler). İlk 6'sı plaka/kol eşleştirme işaretleri: birbirinden belirgin farklı. */
const P = {
  ay: g => { g.arc(.05, 0, .72, .75, 5.5); g.stroke(); g.beginPath(); g.arc(.32, 0, .5, 1.05, 5.2); }, yildiz: g => { for (let i = 0; i <= 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .34 : .82; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); },
  dalga: g => { for (const y of [-.42, 0, .42]) { g.moveTo(-.8, y); g.bezierCurveTo(-.45, y - .42, -.35, y + .42, 0, y); g.bezierCurveTo(.35, y - .42, .45, y + .42, .8, y); } }, ucgen: g => { g.moveTo(0, -.8); g.lineTo(.78, .6); g.lineTo(-.78, .6); g.closePath(); g.moveTo(0, -.18); g.lineTo(.28, .32); g.lineTo(-.28, .32); g.closePath(); },
  goz: g => { g.moveTo(-.85, 0); g.quadraticCurveTo(0, -.85, .85, 0); g.quadraticCurveTo(0, .85, -.85, 0); g.moveTo(.27, 0); g.arc(0, 0, .27, 0, 7); }, yaprak: g => { g.moveTo(-.6, .65); g.bezierCurveTo(-.75, -.4, .1, -.8, .7, -.7); g.bezierCurveTo(.8, .1, .3, .75, -.6, .65); g.lineTo(.3, -.3); },
  sarmal: g => { for (let i = 0; i < 60; i++) { const a = i * .26, r = .05 + i * .013; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }, elmas: g => { g.moveTo(0, -.85); g.lineTo(.62, 0); g.lineTo(0, .85); g.lineTo(-.62, 0); g.closePath(); g.moveTo(0, -.4); g.lineTo(.28, 0); g.lineTo(0, .4); g.lineTo(-.28, 0); g.closePath(); },
  kalp: g => { g.moveTo(0, .72); g.bezierCurveTo(-1.15, -.1, -.62, -.95, 0, -.38); g.bezierCurveTo(.62, -.95, 1.15, -.1, 0, .72); }, r1: g => { g.moveTo(-.4, .8); g.lineTo(-.4, -.8); g.lineTo(.4, -.3); g.lineTo(-.4, .1); g.moveTo(-.1, .3); g.lineTo(.45, .8); }, r2: g => { g.moveTo(0, .8); g.lineTo(0, -.8); g.moveTo(-.5, -.35); g.lineTo(0, -.8); g.lineTo(.5, -.35); g.moveTo(-.4, .3); g.lineTo(.4, .05); },
  r3: g => { g.moveTo(-.45, -.8); g.lineTo(-.45, .8); g.moveTo(.45, -.8); g.lineTo(.45, .8); g.moveTo(-.45, -.4); g.lineTo(.45, .3); }, r4: g => { g.moveTo(-.4, -.8); g.lineTo(.4, -.15); g.lineTo(-.4, .3); g.lineTo(.4, .8); }, r5: g => { g.moveTo(-.5, .8); g.lineTo(0, -.8); g.lineTo(.5, .8); g.moveTo(-.28, .15); g.lineTo(.28, .15); },
  gunes: g => { g.arc(0, 0, .3, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(Math.cos(a) * .5, Math.sin(a) * .5); g.lineTo(Math.cos(a) * .85, Math.sin(a) * .85); } }, dal: g => { g.moveTo(0, .85); g.lineTo(0, -.85); for (const [y, l] of [[.45, .55], [.05, .5], [-.35, .38]]) for (const s of [-1, 1]) { g.moveTo(0, y); g.lineTo(s * l, y - .32); } },
  halkali: g => { g.arc(0, -.35, .42, 0, 7); g.moveTo(0, .07); g.lineTo(0, .85); g.moveTo(-.4, .48); g.lineTo(.4, .48); g.moveTo(.1, -.35); g.arc(0, -.35, .1, 0, 7); }, dugum: g => { g.moveTo(-.75, -.3); g.lineTo(-.3, -.75); g.lineTo(.75, .3); g.lineTo(.3, .75); g.closePath(); g.moveTo(.75, -.3); g.lineTo(.3, -.75); g.lineTo(-.75, .3); g.lineTo(-.3, .75); g.closePath(); },
  oklar: g => { for (const y of [-.5, .05, .6]) { g.moveTo(-.6, y + .3); g.lineTo(0, y - .25); g.lineTo(.6, y + .3); } }, cift: g => { g.moveTo(-.25, -.45); g.lineTo(-.75, 0); g.lineTo(-.25, .45); g.moveTo(.25, -.45); g.lineTo(.75, 0); g.lineTo(.25, .45); },
};
export const GLYPHS = Object.keys(P), KEYS = ['ay', 'yildiz', 'dalga', 'ucgen', 'goz', 'yaprak'], KEYCOL = ['#ffc46b', '#8ff0a4', '#c39bff', '#ff9a70', '#9fe8ff', '#ffe27a'];
const G = new Map();
/** Parıltılı rün dokusu (beyaz çizgi + yumuşak hale). plate: çerçeveli */
export function glyphTex(name, { frame = 0, lw = .13, glow = 1 } = {}) { const key = name + frame + lw + glow; if (G.has(key)) return G.get(key); const c = cv(128), g = c.getContext('2d'); g.translate(64, 64); const draw = k => { g.save(); g.scale(k, k); g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P[name](g); g.stroke(); g.restore(); }, sc = frame ? 30 : 42; g.strokeStyle = '#fff'; if (glow) { g.filter = 'blur(7px)'; g.globalAlpha = .75; draw(sc); g.filter = 'none'; g.globalAlpha = 1; } draw(sc); if (frame) { g.lineWidth = 3.5; g.globalAlpha = .9; if (frame === 1) { g.beginPath(); g.roundRect(-52, -52, 104, 104, 14); g.stroke(); } else { g.beginPath(); g.arc(0, 0, 54, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); } } const t = tex(c); G.set(key, t); return t; }
/** Harf dokusu: beyaz gövde, renkli hale. sealed: harf yerine mühür */
export function letterTex(ch, color, sealed) { const key = 'h' + ch + color + sealed; if (G.has(key)) return G.get(key); const c = cv(192), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const put = () => { if (sealed) { g.save(); g.translate(96, 98); g.scale(44, 44); g.lineWidth = .17; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.elmas(g); g.stroke(); g.restore(); } else { g.font = '800 116px "Baloo 2"'; g.fillText(ch, 96, 137); } }; g.fillStyle = g.strokeStyle = color; g.filter = 'blur(13px)'; put(); g.filter = 'blur(5px)'; put(); g.filter = 'none'; if (!sealed) { const d = g.createRadialGradient(96, 84, 8, 96, 96, 78); d.addColorStop(0, 'rgba(24,40,92,.9)'); d.addColorStop(1, 'rgba(6,12,38,.86)'); g.fillStyle = d; g.beginPath(); g.arc(96, 96, 78, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = color; g.stroke(); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = 'rgba(4,12,24,.85)'; g.font = '800 116px "Baloo 2"'; g.strokeText(ch, 96, 137); } g.fillStyle = g.strokeStyle = sealed ? color : new THREE.Color(color).lerp(new THREE.Color('#fff'), .72).getStyle(); put(); const t = tex(c, true); G.set(key, t); return t; }
export const freeTextures = () => { for (const t of G.values()) t.dispose(); G.clear(); };
/** Duvarlara oyulmuş rünler: tek çizim çağrısı. 8 işaretlik atlas; örnek başına renk ve sıra. Yanından geçince uyanır, kelime bitince altına döner. */
export const RUNES = ['gunes', 'r2', 'dal', 'halkali', 'dugum', 'sarmal', 'elmas', 'oklar']; // harfe benzeyen rün yok: toplanacak harfle karışmasın
export function runeMesh(U, list) {
  const key = 'runatlas'; let t = G.get(key); if (!t) { const c = cv(1024, 128), g = c.getContext('2d'); RUNES.forEach((n, i) => { g.save(); g.translate(i * 128 + 64, 64); const d = (w, a, b) => { g.save(); g.filter = b; g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; g.scale(38, 38); g.lineWidth = w; g.beginPath(); P[n](g); g.stroke(); g.restore(); }; d(.2, .55, 'blur(7px)'); d(.15, 1, 'none'); g.restore(); }); t = tex(c); G.set(key, t); }
  const n = list.length, g = new THREE.PlaneGeometry(1, 1), a = new Float32Array(n * 4); list.forEach((r, i) => { r.c.toArray(a, i * 4); a[i * 4 + 3] = r.g + r.f * .99; }); g.setAttribute('ra', new THREE.InstancedBufferAttribute(a, 4));
  const u = { t: U.uT, m: { value: t }, fog: U.uFog, eye: U.uEye, a: { value: V3(99, 0, 99) }, b: { value: V3(99, 0, 99) }, gold: { value: 0 } }, mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute vec4 ra; uniform vec3 a,b,eye; uniform float t,fog,gold; varying vec2 q; varying vec3 c; void main(){ float g=floor(ra.w), f=fract(ra.w); q=vec2((uv.x+g)/8.,uv.y); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); float n=max(smoothstep(3.,.6,distance(w.xz,a.xz)),smoothstep(3.,.6,distance(w.xz,b.xz))); float k=.62+.22*sin(t*.9+f*40.)+1.3*n; c=mix(ra.xyz,vec3(1.,.62,.16)*(1.+.5*sin(t*3.+f*20.)),gold)*(k+gold*1.2)*(1.-fog*smoothstep(eye.z-.4,eye.z+.9,distance(w.xz,eye.xy))); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform sampler2D m; varying vec2 q; varying vec3 c; void main(){ gl_FragColor=vec4(c*texture2D(m,q).a,1.); }' });
  const o = new THREE.InstancedMesh(g, mat, n), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V3(0, 1, 0); list.forEach((r, i) => o.setMatrixAt(i, M4.compose(r.p, Q.setFromAxisAngle(Y, r.y), V3(r.s, r.s, r.s)))); o.frustumCulled = false; o.renderOrder = 3; o.u = u; return o;
}
/** Yumuşak ışık çizgisi/halkası dokuları */
export function lineTex() { const k = 'cizgi'; if (G.has(k)) return G.get(k); const c = cv(64, 64), g = c.getContext('2d'), im = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.abs(y - 31.5) / 32, a = Math.min(1, Math.exp(-d * d * 60) + Math.exp(-d * d * 7) * .34 * (1 - d)); im.data.set([255, 255, 255, a * 255], (y * 64 + x) * 4); } g.putImageData(im, 0, 0); const t = tex(c); G.set(k, t); return t; }
export function ringTex() { const k = 'halka'; if (G.has(k)) return G.get(k); const c = cv(256), g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = '#fff'; const d = () => { g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(0, 86); g.lineTo(0, i % 3 ? 94 : 112); g.stroke(); g.restore(); } }; g.filter = 'blur(6px)'; d(); g.filter = 'none'; d(); const t = tex(c); G.set(k, t); return t; }
export function footTex() { const k = 'ayak'; if (G.has(k)) return G.get(k); const c = cv(128), g = c.getContext('2d'); const foot = (x, y, f) => { g.save(); g.translate(x, y); g.scale(f, 1); g.beginPath(); g.ellipse(0, 10, 11, 19, .08, 0, 7); g.fill(); g.beginPath(); g.ellipse(-1, 40, 8.5, 9.5, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-10 + i * 5.2, -15 + Math.abs(i - 1) * 2.4, 3.9 - i * .4, 0, 7); g.fill(); } g.restore(); }; g.fillStyle = '#fff'; const d = () => { foot(42, 66, 1); foot(86, 40, -1); }; g.filter = 'blur(6px)'; d(); g.filter = 'none'; d(); const t = tex(c); G.set(k, t); return t; }
/** Hece kapısı levhası */
export function wordTex(text, color) { const k = 'w' + text + color; if (G.has(k)) return G.get(k); const c = cv(256, 128), g = c.getContext('2d'); g.textAlign = 'center'; const n = [...text].length; g.font = `800 ${n > 3 ? 70 : 88}px "Baloo 2"`; g.fillStyle = color; g.filter = 'blur(8px)'; g.fillText(text, 128, 96); g.filter = 'none'; g.fillStyle = '#fff'; g.fillText(text, 128, 96); const t = tex(c, true); G.set(k, t); return t; }
export const letters = ALPHABET;
