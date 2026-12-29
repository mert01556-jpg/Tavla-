// Ada modelleri (ada.bin) ve malzemeleri. Bütün nesneler iki malzeme kullanır: 'katı' (doku dizisi + köşe rengi/ao) ve 'yaprak' (kart atlası).
// Köşe biçimi: position f32x3, normal i8x4, aCol u8x4 (sRGB rgb + ao), aMat u8x4 (katman, pürüz, ışıma, rüzgâr), uv f32x2. Böylece yerleşik nesneler tek ağda birleşir.
import { THREE } from '../../shared/gfx3d.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const DIR = new URL('../../../assets/games/island/', import.meta.url).href;

const packs = {};
/** ada.bin (bahçe eşyaları) → { ad: {s?:geo, l?:geo, lights, seats, r, h, …} }; geo: {pos, nor, col, mat, uv, part, ix, lod: [{ix, e}]}.
 *  lod: aynı köşeleri kullanan kaba dizinler, e: en büyük sapma (m). Paketler tools/uretim/island/sade.mjs ile hazırlanır */
export const loadPack = () => readPack('ada.bin');
/** ada2.bin: ekinler, yapı parçaları, kaynaklar, köy ve ev */
export const loadPack2 = () => readPack('ada2.bin');
/** Aynı biçimdeki bir paketi oku (bir kez indirilir). url: bu klasördeki dosya adı ya da tam adres */
export function readPack(file) {
  return packs[file] ||= (async () => {
    await MeshoptDecoder.ready; const r = await fetch(/^[a-z]+:|^\//.test(file) ? file : DIR + file); if (!r.ok) throw new Error('ada modelleri yüklenemedi'); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const n = new DataView(b).getUint32(0), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), u = new Uint8Array(b, 4 + n), D = head._; delete head._; let top = 0; const O = D.map(l => (top += l) - l); // düzlem başları, bkz. sade.mjs
    const d16 = (w, c, f) => { let a = 0; const o = O[w], q = O[w + 1]; for (let i = 0; i < c; i++) { a = (a + u[o + i] + (u[q + i] << 8)) & 65535; f(i, a); } O[w] += c; O[w + 1] += c; }, d8 = (w, c, f) => { let a = 0; const o = O[w]; for (let i = 0; i < c; i++) { a = (a + u[o + i]) & 255; f(i, a); } O[w] += c; };
    for (const name in head) { const it = head[name]; for (const k in it.g) {
      const [nv, nf, x, y, z, sz, iskelet, nb, kabaL] = it.g[k], lo = [x, y, z], pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), mat = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2), part = new Uint8Array(nv), ox = new Uint8Array(nv), oy = new Uint8Array(nv);
      for (let j = 0; j < 3; j++) d16(0, nv, (i, a) => pos[i * 3 + j] = a / 65535 * sz + lo[j]); d8(2, nv, (i, a) => ox[i] = a); d8(2, nv, (i, a) => oy[i] = a);
      for (let i = 0; i < nv; i++) { let a = ox[i] / 127.5 - 1, c = oy[i] / 127.5 - 1; const w = 1 - Math.abs(a) - Math.abs(c); if (w < 0) { const t = a; a = (1 - Math.abs(c)) * (t >= 0 ? 1 : -1); c = (1 - Math.abs(t)) * (c >= 0 ? 1 : -1); } const m = 127 / (Math.hypot(a, c, w) || 1); nor[i * 4] = a * m; nor[i * 4 + 1] = c * m; nor[i * 4 + 2] = w * m; }
      for (let j = 0; j < 4; j++) d8(j < 3 ? 3 : 4, nv, (i, a) => col[i * 4 + j] = a); for (let j = 0; j < 4; j++) d8(5, nv, (i, a) => mat[i * 4 + j] = a); const us = k === 'l' ? 16384 : 512; for (let j = 0; j < 2; j++) d16(6, nv, (i, a) => uv[i * 2 + j] = a / us); d8(8, nv, (i, a) => part[i] = a); let ek = null; if (iskelet) { ek = { b2: new Uint8Array(nv), w2: new Uint8Array(nv), pal: new Uint8Array(nv) }; for (const n of ['b2', 'w2', 'pal']) d8(9, nv, (i, a) => ek[n][i] = a); } const dizin = (w, n, b) => { const q = new Uint8Array(n * 6); MeshoptDecoder.decodeIndexBuffer(q, n * 3, 2, u.subarray(O[w], O[w] + b)); O[w] += b; return new Uint16Array(q.buffer); }, ix = dizin(10, nf, nb), lod = kabaL.map(([n, e, b]) => ({ ix: dizin(11, n, b), e }));
      it[k] = { pos, nor, col, mat, uv, part, ix, nv, lod, ...ek };
    } delete it.g; } return head;
  })().catch(e => { packs[file] = null; throw e; });
}

const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src + ' yüklenemedi')); i.src = DIR + src; });
/** 3×3 + 3×1 atlas → 12 katmanlı doku dizisi (RGB ayrıntı, A yükseklik). 9 tuğla, 10 kiremit, 11 saman */
export const LAY = { duz: 0, tahta: 1, ahsap: 2, kabuk: 3, tas: 4, siva: 5, kumas: 6, toprak: 7, cim: 8, tugla: 9, kiremit: 10, saman: 11 };
async function detailArray(low) {
  const [a, b, a2, b2] = await Promise.all(['detail', 'detail_h', 'detail2', 'detail2_h'].map(n => img(n + '.webp'))), N = low ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = N * 3; const g = c.getContext('2d', { willReadFrequently: true });
  const out = new Uint8Array(N * N * 4 * 12), cut = (im, hm, rows, l0) => {
    g.drawImage(im, 0, 0, N * 3, N * rows); const A = g.getImageData(0, 0, N * 3, N * rows).data; g.drawImage(hm, 0, 0, N * 3, N * rows); const B = g.getImageData(0, 0, N * 3, N * rows).data;
    for (let l = 0; l < rows * 3; l++) { const x0 = l % 3 * N, y0 = (l / 3 | 0) * N; for (let y = 0; y < N; y++) { let s = ((y0 + y) * N * 3 + x0) * 4, d = ((l0 + l) * N * N + y * N) * 4; for (let x = 0; x < N; x++, s += 4, d += 4) { out[d] = A[s]; out[d + 1] = A[s + 1]; out[d + 2] = A[s + 2]; out[d + 3] = B[s]; } } }
  }; cut(a, b, 3, 0); cut(a2, b2, 1, 9); c.width = 1;
  const t = new THREE.DataArrayTexture(out, N, N, 12); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
async function leafAtlas() { const i = await img('leaf.webp'), t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; }

// ───────── GLSL ortak parçaları ─────────
export const WIND = `uniform float uTime,uWind;
  vec3 sway(vec3 w,float k){ float t=uTime; float g=.6+.4*sin(t*.35+w.x*.15+w.z*.1); vec3 o=vec3(sin(t*1.3+w.x*.7+w.y*.4)*.5+sin(t*2.7+w.z*1.9+w.x)*.25,sin(t*1.9+w.x*1.7+w.z*.6)*.22,cos(t*1.1+w.z*.8+w.y*.3)*.45); return w+o*k*k*uWind*g*.22; }`;
export const LIN = 'vec3 lin(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }';
/** Fener haritaları: bahçe (±17 m, ince) ve bütün dünya (±64 m). Sol yarı alçak ışıklar, sağ yarı ağaçtaki ışıklar. uAlan: R yükseklik, G kıyıya uzaklık, B çim, A kum */
export const LAMP = `uniform sampler2D uLamp,uLamp2,uAlan; uniform float uLampS,uLampK;
  vec3 lamps(vec3 w,vec3 n){ if(uLampK<.01) return vec3(0.); vec2 q=w.xz/uLampS*.5+.5; vec3 a,b; float y=w.y; if(abs(q.x-.5)<.49&&abs(q.y-.5)<.49){ a=texture2D(uLamp,vec2(q.x*.5,q.y)).rgb; b=texture2D(uLamp,vec2(.5+q.x*.5,q.y)).rgb; }
    else { q=w.xz/64.*.5+.5; if(abs(q.x-.5)>.49||abs(q.y-.5)>.49) return vec3(0.); a=texture2D(uLamp2,vec2(q.x*.5,q.y)).rgb; b=texture2D(uLamp2,vec2(.5+q.x*.5,q.y)).rgb; y-=max(0.,texture2D(uAlan,q).r); }
    a*=a; b*=b; float ya=max(y-.5,0.),yb=y-3.4; return (a*exp(-ya*ya*.55)*(.62+.38*n.y)*1.9+b*exp(-yb*yb*.16)*(.75-.25*n.y)*2.4)*uLampK; }`;
/** Uzakta denizin pusuna karışma */
export const PUS = 'uniform vec3 uHaze; vec3 pus(vec3 c,float d){ return mix(c,uHaze,smoothstep(24.,105.,d)*.66); }';
const PUSF = 'outgoingLight=pus(outgoingLight,length(vViewPosition));\n#include <opaque_fragment>';
const V_ATTR = 'attribute vec4 aCol,aMat; varying vec4 vCol,vMt; varying vec3 vW;';
const SUN = 'uniform vec3 uBackD,uBackC,uSnowC; uniform float uSnow;';

const KES = `if(uKes.w>.01){ vec3 cf=uKes.xyz-cameraPosition,cp=vW-cameraPosition; float L=length(cf); vec3 dr=cf/L; float t=dot(cp,dr),r=length(cp-dr*t),k=smoothstep(uKes.w,uKes.w*.62,r)*smoothstep(L-.35,L-1.1,t)*smoothstep(-.9,-.5,vW.y-uKes.y); if(k>.02){ float bn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(bn<k*.97) discard; } }`;
/** W: dünya uniform'ları (world.js kurar) */
export async function createMaterials(stage, W) {
  const [det, leaf] = await Promise.all([detailArray(stage.quality.low), leafAtlas()]);
  W.uDet = { value: det }; W.uMs = { value: 1 }; const isle = [];
  // ── katı ──
  // kesik: kamera ile karakter arasına giren duvar/çatı noktalı erir (evler ve yapılar)
  const makeSolid = kesik => { const solid = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, metalness: 0 });
  solid.onBeforeCompile = s => {
    Object.assign(s.uniforms, W);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${V_ATTR}${WIND}${LIN} varying vec2 vU;`).replace('#include <begin_vertex>', `vec3 transformed=position; vCol=vec4(lin(aCol.rgb),aCol.a); vMt=aMat*vec4(255.,1.,1.,1.); vU=uv;
      #ifdef USE_INSTANCING
        vec3 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;
      #endif
      if(aMat.a>0.){ vec3 q=sway(wp,aMat.a); transformed+=(q-wp); wp=q; } vW=wp;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uDet; varying vec4 vCol,vMt; varying vec3 vW; varying vec2 vU; uniform float uEm;${SUN}${LAMP}${PUS}${kesik ? 'uniform vec4 uKes;' : ''}`)
      .replace('#include <map_fragment>', `${kesik ? KES : ''} vec4 dt=texture(uDet,vec3(vU,floor(vMt.x+.5))); vec3 al=vCol.rgb*mix(vec3(1.),dt.rgb*2.,.92); diffuseColor.rgb*=al;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMt.y+(.5-dt.a)*.25*step(.5,vMt.x),.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(1.-smoothstep(.30,.46,vMt.y))*step(vMt.x,.5)*step(vMt.z,.02)*.72;')
      .replace('#include <normal_fragment_maps>', `{ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float hx=dFdx(dt.a),hy=dFdy(dt.a); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float de=dot(dx,r1); vec3 gr=sign(de)*(hx*r1+hy*r2); float am=step(.5,vMt.x)*.035; normal=normalize(abs(de)*normal-gr*am*faceDirection); }
        vec3 wn=inverseTransformDirection(normal,viewMatrix); float sn=uSnow*smoothstep(.62,.95,wn.y)*smoothstep(.35,.62,sin(vW.x*2.3+sin(vW.z*1.7)*1.5)*sin(vW.z*2.9+vW.x)*.22+.38+(dt.a-.5)*.9)*step(vMt.z,.02); diffuseColor.rgb=mix(diffuseColor.rgb,uSnowC,sn);`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=al*(vMt.z*uEm)*(1.+vMt.z*2.); totalEmissiveRadiance+=diffuseColor.rgb*lamps(vW,wn)*(.35+.65*vCol.a);
        { vec3 vd=normalize(vViewPosition); float rm=pow(1.-max(dot(vd,normalize(mix(normal,nonPerturbedNormal,.8))),0.),3.)*max(dot(-vd,uBackD),0.); totalEmissiveRadiance+=uBackC*rm*(.25+.75*vCol.a)*(.5+.5*diffuseColor.rgb); }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vCol.a; reflectedLight.indirectSpecular*=vCol.a*vCol.a; reflectedLight.directDiffuse*=.45+.55*vCol.a; reflectedLight.directSpecular*=vCol.a;').replace('#include <opaque_fragment>', PUSF);
  };
  solid.customProgramCacheKey = () => kesik ? 'ada-kesik' : 'ada-kati'; return solid; }, solid = makeSolid(false), kesik = makeSolid(true);
  const cam = new THREE.MeshStandardMaterial({ color: '#cfeeff', roughness: .06, metalness: 0, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }); cam.onBeforeCompile = s => { s.uniforms.uKes = W.uKes; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uKes;').replace('#include <map_fragment>', 'if(uKes.w>.01){ vec3 cf=uKes.xyz-cameraPosition,cp=vW-cameraPosition; float L=length(cf); vec3 dr=cf/L; float t=dot(cp,dr),r=length(cp-dr*t); diffuseColor.a*=1.-.95*smoothstep(3.4,1.4,r)*smoothstep(L-.2,L-.9,t); }'); };
  // ── yaprak ──
  const leafM = new THREE.MeshLambertMaterial({ color: '#fff', map: leaf, side: THREE.DoubleSide, alphaTest: .5, alphaToCoverage: true });
  leafM.onBeforeCompile = s => {
    Object.assign(s.uniforms, W);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${V_ATTR}${WIND}${LIN}`).replace('#include <begin_vertex>', `vec3 transformed=position; vCol=vec4(lin(aCol.rgb),aCol.a); vMt=aMat; vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz; vec3 q=sway(wp,aMat.a); transformed+=q-wp; vW=q;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vCol,vMt; varying vec3 vW; uniform float uEm,uFade,uAut,uMs; uniform vec4 uKes; uniform vec3 uTree,uAutC,uFoc;${SUN}${LAMP}${PUS}`)
      .replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv); float ye=clamp((tx.r-tx.b)*2.6-.28,0.,1.); vec3 al=tx.rgb*mix(vCol.rgb,vec3(1.),ye)*1.12;
        float gr=smoothstep(.0,.10,vCol.g-max(vCol.r,vCol.b)*.92); al=mix(al,al*uAutC*1.5,uAut*gr*smoothstep(2.,4.,vW.y)); diffuseColor.rgb*=al; diffuseColor.a=tx.a; float kp=1.; if(uKes.w>.01){ vec3 cf=uKes.xyz-cameraPosition,cp=vW-cameraPosition; float L=length(cf); vec3 dr=cf/L; float t=dot(cp,dr),r=length(cp-dr*t); kp=1.-.93*smoothstep(uKes.w*1.05,uKes.w*.55,r)*smoothstep(L-.7,L-1.7,t)*smoothstep(-.8,-.3,vW.y-uKes.y)-.9*smoothstep(3.2,1.8,length(cp)); }
        if(vW.y>.85&&uFoc.y>0.){ vec2 cf=uFoc.xz-cameraPosition.xz,cp=vW.xz-cameraPosition.xz; float L=length(cf); vec2 dr=cf/L; float t=dot(cp,dr),q=.90*smoothstep(1.75,1.1,abs(cp.x*dr.y-cp.y*dr.x))*smoothstep(L-.95,L-1.35,t)*smoothstep(.85,1.05,vW.y); kp=min(kp,1.-q); }
        if(uFade>.01&&vW.y>2.6){ float d=length(vW.xz-uTree.xz); kp-=uFade*smoothstep(7.5,5.5,d)*.97; }`)
      .replace('#include <alphatest_fragment>', 'diffuseColor.a=(diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.0001)+.5; if(diffuseColor.a<.02) discard; diffuseColor.a=min(diffuseColor.a,1.); if(kp<.995){ float bn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(uMs>.5){ diffuseColor.a=min(diffuseColor.a,kp+(bn-.5)*.24); if(diffuseColor.a<.12) discard; } else if(bn>kp) discard; }')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; vec3 wn=inverseTransformDirection(normal,viewMatrix); diffuseColor.rgb=mix(diffuseColor.rgb,uSnowC,uSnow*.75*smoothstep(.62,1.12,wn.y+tx.g*.45)*vCol.a);')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*vMt.z*uEm; totalEmissiveRadiance+=diffuseColor.rgb*lamps(vW,vec3(0.,.3,0.))*(.30+.70*vCol.a);
        { vec3 vd=normalize(vViewPosition); float b=max(dot(-vd,uBackD),0.); float ed=.35+.65*vCol.a; totalEmissiveRadiance+=diffuseColor.rgb*uBackC*(pow(b,7.)*1.7+b*b*.16)*ed*ed*vec3(1.25,1.05,.5); }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vCol.a; reflectedLight.directDiffuse*=.30+.70*vCol.a;').replace('#include <opaque_fragment>', PUSF);
  };
  leafM.customProgramCacheKey = () => 'ada-yaprak';
  const leafD = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaf, alphaTest: .4, side: THREE.DoubleSide });
  leafD.onBeforeCompile = s => { Object.assign(s.uniforms, W); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aMat;${WIND}`).replace('#include <begin_vertex>', 'vec3 transformed=sway(position,aMat.a);'); };
  void isle; return { kesik, cam, ms(st) { W.uMs.value = st.quality.cfg.msaa ? 1 : 0; }, solid, leaf: leafM, leafDepth: leafD, det, atlas: leaf, dispose() { det.dispose(); leaf.dispose(); solid.dispose(); kesik.dispose(); cam.dispose(); leafM.dispose(); leafD.dispose(); } };
}

/** Model parçasından BufferGeometry (tek nesne; birleştirmeden) */
export function geoOf(g, part) {
  let { pos, nor, col, mat, uv, ix } = g; if (part != null) { const f = []; for (let i = 0; i < ix.length; i += 3) if (g.part[ix[i]] === part) f.push(ix[i], ix[i + 1], ix[i + 2]); ix = new Uint16Array(f); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); b.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); b.setAttribute('aMat', new THREE.BufferAttribute(mat, 4, true)); b.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); b.setIndex(new THREE.BufferAttribute(ix, 1)); b.computeBoundingSphere(); return b;
}
const v = new THREE.Vector3(), nm = new THREE.Matrix3();
/** list: [{g, m:Matrix4, part?, tint?:[r,g,b], lay?, us?}] → tek geometri. part verilirse yalnız o parça (0 = durağan gövde). tint/lay/us 0. parçayı boyar, dokusunu ve doku sıklığını değiştirir. userData.rg: girdi başına [başlangıç, uzunluk] */
export function mergeGeo(list) {
  let nv = 0, ni = 0; const L = []; for (const e of list) { const { g, m, part } = e; let ix = g.ix; if (part != null) { let any = false; for (let i = 0; i < g.nv; i++) if (g.part[i] !== part) { any = true; break; } if (any) { const f = []; for (let i = 0; i < ix.length; i += 3) if (g.part[ix[i]] === part) f.push(ix[i], ix[i + 1], ix[i + 2]); ix = f; } } L.push({ g, m, ix, o: nv, e }); nv += g.nv; ni += ix.length; }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), mat = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), rg = [], of = []; let q = 0;
  for (const { g, m, ix: sx, o, e } of L) { nm.getNormalMatrix(m); for (let i = 0; i < g.nv; i++) { v.fromArray(g.pos, i * 3).applyMatrix4(m).toArray(pos, (o + i) * 3); v.set(g.nor[i * 4], g.nor[i * 4 + 1], g.nor[i * 4 + 2]).applyMatrix3(nm).normalize().multiplyScalar(127); const k = (o + i) * 4; nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z; } col.set(g.col, o * 4); mat.set(g.mat, o * 4); uv.set(g.uv, o * 2); if (e.tint || e.lay != null) { const T = e.tint, us = e.us || 1; for (let i = 0; i < g.nv; i++) if (g.part[i] === 0) { const k = (o + i) * 4; if (T) { col[k] = Math.min(255, col[k] * T[0]); col[k + 1] = Math.min(255, col[k + 1] * T[1]); col[k + 2] = Math.min(255, col[k + 2] * T[2]); } if (e.lay != null) mat[k] = e.lay; if (us !== 1) { uv[(o + i) * 2] *= us; uv[(o + i) * 2 + 1] *= us; } if (e.pur != null) mat[k + 1] = e.pur * 255; } } rg.push([q, sx.length]); of.push(o); for (let i = 0; i < sx.length; i++) ix[q++] = sx[i] + o; }
  const out = geoOf({ pos, nor, col, mat, uv, ix }); out.userData.rg = rg; out.userData.of = of; return out;
}
/** Uzak görünüm: yaprak kartlarının her n'incisini k kat büyütüp tutar (dörtlü köşe öbekleri) */
export function thin(g, n = 3, k = 1.6) {
  const m = Math.ceil(g.nv / 4 / n), o = { pos: new Float32Array(m * 12), nor: new Int8Array(m * 16), col: new Uint8Array(m * 16), mat: new Uint8Array(m * 16), uv: new Float32Array(m * 8), part: new Uint8Array(m * 4), nv: m * 4 }, ix = []; const at = new Map(); for (let i = 0; i < g.ix.length; i += 3) { const q = g.ix[i] >> 2; if (g.ix[i + 1] >> 2 !== q || g.ix[i + 2] >> 2 !== q) continue; (at.get(q) || at.set(q, []).get(q)).push(g.ix[i] & 3, g.ix[i + 1] - (q << 2), g.ix[i + 2] - (q << 2)); }
  for (let q = 0, d = 0; q * 4 + 3 < g.nv && d < m; q += n, d++) { const s = q * 4; for (let a = 0; a < 3; a++) { let c = 0; for (let i = 0; i < 4; i++) c += g.pos[(s + i) * 3 + a] / 4; for (let i = 0; i < 4; i++) o.pos[(d * 4 + i) * 3 + a] = c + (g.pos[(s + i) * 3 + a] - c) * k; } o.nor.set(g.nor.subarray(s * 4, s * 4 + 16), d * 16); o.col.set(g.col.subarray(s * 4, s * 4 + 16), d * 16); o.mat.set(g.mat.subarray(s * 4, s * 4 + 16), d * 16); o.uv.set(g.uv.subarray(s * 2, s * 2 + 8), d * 8); for (const i of at.get(q) || []) ix.push(d * 4 + i); }
  o.ix = new Uint16Array(ix); return o;
}
