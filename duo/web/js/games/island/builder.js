// Yerleşimi sahneye kurar: durağan her şey iki ağda birleşir; dönen, akan, yanan parçalar ayrı küçük nesnelerdir.
import { THREE, sprite } from '../../shared/gfx3d.js';
import { rng, clamp } from '../../core/util.js';
import { itemById } from '../../shared/items.js';
import { mergeGeo, geoOf } from './pack.js';
import { TREE, stageOf } from './world.js';

const V = THREE.Vector3, Y = new V(0, 1, 0), v = new V(), q = new THREE.Quaternion(), mI = new THREE.Matrix4(); export const DECK_Y = .165, SWING = new V(0, .72, -1.05);
export const onDeck = (x, z) => (x / 2.98) ** 2 + (z / 2.02) ** 2 < 1;
const mat4 = (x, y, z, r, k) => new THREE.Matrix4().compose(new V(x, y, z), q.setFromAxisAngle(Y, r), new V(k, k, k));

const WATER = { vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `varying vec2 u; varying vec3 w; uniform float uTime; uniform vec3 uSeaA,uSeaB,uSunC,uBackD0; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 V=normalize(w-cameraPosition); float t=uTime*.7; vec2 p=w.xz*3.; vec2 g=vec2(n(p+t),n(p+9.-t))-.5; vec3 N=normalize(vec3(g.x*.22,1.,g.y*.22)); float f=pow(1.-max(dot(-V,N),0.),3.); vec3 c=mix(uSeaA*.8+vec3(.02,.10,.12),uSeaB,.18+f*.8); vec3 r=reflect(V,N); c+=uSunC*pow(max(dot(r,normalize(vec3(uBackD0.x,.12,uBackD0.z))),0.),40.)*.8; float d=length(u-.5)*2.; c+=vec3(.5)*smoothstep(.93,1.,d+.05*n(p*2.+t*2.))*.25*(uSeaB+.3); c+=vec3(.6)*smoothstep(.86,.93,n(p*1.7+vec2(t*1.4,-t)))*.12; gl_FragColor=vec4(c,.90); }` };
const FALL = { vertexShader: WATER.vertexShader, fragmentShader: `varying vec2 u; varying vec3 w; uniform float uTime; uniform vec3 uSeaB; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float a=n(vec2(u.x*13.,u.y*3.+uTime*2.6))*.6+n(vec2(u.x*30.,u.y*7.+uTime*4.))*.4; float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x); gl_FragColor=vec4(mix(uSeaB*.55+vec3(.18,.32,.40),vec3(.95),smoothstep(.45,.8,a)),e*(.45+a*.55)); }` };
const DROPS = { vertexShader: 'attribute vec4 a; uniform float uTime,px; uniform vec3 J; varying float k; void main(){ float t=fract(uTime*(.7+.3*a.x)+a.y); float T=J.y*t; vec3 p=vec3(cos(a.z)*J.x*t,J.z*4.*t*(1.-t)*.35+(-J.y*t*t),sin(a.z)*J.x*t); k=(1.-t)*.9+.1; vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp((.020+.022*a.w)*px/max(.1,-q.z),1.,24.); }', fragmentShader: 'varying float k; uniform sampler2D map; void main(){ float f=texture2D(map,gl_PointCoord).a; gl_FragColor=vec4(vec3(.85,.95,1.),f*k*.75); }' };
const FIRE = { vertexShader: 'attribute vec4 a; uniform float uTime,px; varying float k; void main(){ float t=fract(uTime*(.75+.5*a.x)+a.y); float r=(.17*(1.-t)+.02)*sqrt(a.w); vec3 p=vec3(cos(a.z+t*2.)*r+sin(uTime*3.+a.z)*.03*t,t*(.55+.35*a.x),sin(a.z+t*2.)*r); k=t; vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp((.27*(1.-t*.75))*px/max(.1,-q.z),1.,150.); }', fragmentShader: 'varying float k; uniform sampler2D map; void main(){ float f=texture2D(map,gl_PointCoord).a; vec3 c=mix(vec3(1.5,.95,.30),vec3(1.,.18,.05),smoothstep(.15,.8,k)); gl_FragColor=vec4(c*f*f*(1.-k)*.62,1.); }' };
const PORTAL = { vertexShader: WATER.vertexShader, fragmentShader: `varying vec2 u; uniform float uTime; void main(){ vec2 p=(u-.5)*2.; float r=length(p),a=atan(p.y,p.x); float s=sin(a*3.+r*9.-uTime*1.6)*.5+.5,s2=sin(a*5.-r*14.+uTime*2.3)*.5+.5; vec3 c=mix(vec3(.10,.35,.95),vec3(.72,.25,.95),smoothstep(-.8,.8,p.x+sin(uTime+r*4.)*.3)); c+=vec3(.55,.85,1.)*pow(s,4.)*.65*(1.-r*.6)+vec3(1.,.6,.9)*pow(s2,6.)*.5; c+=vec3(1.)*exp(-r*r*9.)*.8; float e=smoothstep(1.,.80,max(abs(p.x)*1.02,(p.y>.2?length(vec2(p.x,(p.y-.2)*1.25)):abs(p.x)))); gl_FragColor=vec4(c,e); }` };
const quadPts = n => { const a = new Float32Array(n * 4), r = rng(n); for (let i = 0; i < n * 4; i++) a[i] = i % 4 === 2 ? r() * 6.283 : r(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); return g; };

export function createBuilder(stage, world, P, M, { low }) {
  const { scene } = stage, W = world.W, dynG = new THREE.Group(); scene.add(dynG); const items = new Map(), dyn = new Map(), held = new Map(); let base = [], live = [], list = [], obst = [], decorSig = '', sig = '', extra = [];
  const sm = (d, o) => new THREE.ShaderMaterial({ ...d, transparent: true, depthWrite: false, uniforms: { uTime: W.uTime, uSeaA: W.uSeaA, uSeaB: W.uSeaB, uSunC: W.uSunC, uBackD0: W.uBackD0, px: stage.uniforms.px, map: { value: sprite('glow') }, ...o?.u }, ...o?.o });
  const waterM = sm(WATER), fallM = sm(FALL, { o: { side: THREE.DoubleSide } }), fireM = sm(FIRE, { o: { blending: THREE.AdditiveBlending } }), portalM = sm(PORTAL, { o: { side: THREE.DoubleSide } }), beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { K: W.uLampK }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float K; void main(){ gl_FragColor=vec4(vec3(1.,.88,.62)*pow(1.-u.y,1.6)*sin(u.x*3.1416)*.30*K,1.); }' });
  const mesh = (g, m, d) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (d) o.customDepthMaterial = d; return o; };
  const groundY = (x, z) => onDeck(x, z) ? DECK_Y : world.height(x, z);
  const K = d => d.k || 1;
  const place = i => { const d = itemById(i.t), y = groundY(i.x, i.z); return { ...i, d, p: P[d.m], y, k: K(d), m: mat4(i.x, y, i.z, i.r, K(d)) }; };
  /** Çarpışma çemberleri [x,z,r] */
  function feet(o) { const p = o.p, k = o.k, c = Math.cos(o.r), s = Math.sin(o.r); if (!p.bx) return [[o.x, o.z, (p.r || .4) * k]]; const [a, b] = p.bx, lx = a >= b, L = Math.max(a, b) * k, w = Math.max(.12, Math.min(a, b) * k), n = Math.max(1, Math.ceil(L / w)), out = []; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) * 2 - 1) * (L - w); out.push([o.x + (lx ? c : s) * t, o.z + (lx ? -s : c) * t, w]); } return out; }
  /** Buraya sığar mı? '' → uygun; değilse neden */
  function why(i) {
    const o = place(i), f = feet(o), flat = o.d.flat; if (f.some(([x, z, r]) => world.inland(x, z) < Math.min(1, r * .6 + .35))) return 'Denize çok yakın'; const dk = f.some(([x, z]) => onDeck(x, z)); if (dk && !o.d.on) return 'Güverteye sığmaz'; if (f.some(([x, z, r]) => Math.hypot(x - TREE.x, z - TREE.z) < .95 + r * .8)) return 'Ulu ağacın kökleri var'; if (f.some(([x, z, r]) => Math.abs(x) < 1.05 + r * .7 && Math.abs(z + 1.0) < .45 + r * .7) && !flat) return 'Salıncağa yer kalmalı'; if ((!o.d.walk || o.z > 4.2) && !flat && o.d.cat !== 'dost' && (o.p.h || 0) * o.k > (o.z > 3.4 ? .75 : 1.05) && f.some(([x, z, r]) => z > .2 && z < 7.2 + r && Math.abs(x) < r * .9 + .5 + .13 * Math.max(0, 6.5 - z))) return 'Salıncak manzarasını kapatır';
    if (!flat) for (const e of extra) if (e.n && f.some(([x, z, r]) => Math.hypot(x - e.at[0], z - e.at[2]) < ((e.p.r || .5) * e.at[4] + r) * .8)) return `${e.n} orada duruyor`;
    if (!flat && o.d.cat !== 'dost') for (const b of items.values()) { if (b.id === i.id || b.d.flat || b.d.cat === 'dost') continue; for (const [x, z, r] of feet(b)) for (const [x2, z2, r2] of f) if (Math.hypot(x - x2, z - z2) < (r + r2) * .82) return `${b.d.name} orada duruyor`; } return '';
  }
  // ── durağan taban: ağaç, güverte, kendiliğinden büyüyen bitkiler ──
  function decor(lv, visits) {
    const st = stageOf(lv), R = world.R, r = rng('doğa'), out = [], n = 34 + st * 9, flowers = Math.min(70, 14 + visits * 2 + st * 5), hits = (x, z, rad) => obst.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + rad) || onDeck(x * .9, z * .86) || Math.hypot(x - TREE.x, z - TREE.z) < 1.9 || (Math.abs(x) < 1.1 && z > 1.5);
    for (let i = 0; i < n; i++) { const a = (i + r() * .8) / n * 6.283, d = R - 1.0 - r() * 1.0, x = Math.cos(a) * d, z = -1.2 + Math.sin(a) * d, t = r(), k = .75 + r() * .5, ry = r() * 6.28; if (z > 4.6 && Math.abs(x) < 3.2) continue; const m = t < .42 ? 'cali' : t < .68 ? 'egrelti' : t < .85 ? 'tasdemet' : 'cali'; if (!hits(x, z, .5)) out.push([m, x, z, ry, k * (m === 'cali' ? 1.05 : 1)]); } api.cali = out.slice();
    for (let i = 0; i < flowers; i++) { const a = r() * 6.283, d = 2.6 + (R - 4) * Math.sqrt(r()), x = Math.cos(a) * d, z = -1.2 + Math.sin(a) * d * .95, t = r(), ry = r() * 6.28, k = .7 + r() * .45; if (world.inland(x, z) < 1.1 || hits(x, z, .25)) continue; out.push([t < .4 ? 'kir2' : t < .72 ? 'kir1' : 'kir3', x, z, ry, k]); }
    return out;
  }
  const lightsOf = (p, m, k, L) => { for (const l of p.lights) { v.set(l[0], l[1], l[2]).applyMatrix4(m); L.push({ p: [v.x, v.y, v.z], i: l[3], size: l[4] * k, color: l[5] }); } };
  let baseL = [], baseG = [];
  const swap = (arr, g) => { for (const o of arr) { scene.remove(o); o.geometry.dispose(); } return g; };
  function buildBase(lv, visits) {
    const S = [], L = [], T = [mat4(TREE.x, -.02, TREE.z, 0, 1), new THREE.Matrix4().makeScale(1, 1, .68)]; baseL = []; baseG = [{ x: TREE.x, z: TREE.z, r: 1, soil: .75, ao: .8, aoGrow: 3 }, { x: 0, z: 0, bx: 3.02, bz: 2.05, rot: 0, oval: 1, ao: .6 }]; S.push({ g: P.tree.s, m: T[0] }, { g: P.deck.s, m: T[1] }); L.push({ g: P.tree.l, m: T[0] }); lightsOf(P.tree, T[0], 1, baseL);
    for (const [m, x, z, r, k] of decor(lv, visits)) { const p = P[m], M4 = mat4(x, world.height(x, z) - (m === 'tasdemet' ? .03 : .01), z, r, k); if (p.s) S.push({ g: p.s, m: M4 }); if (p.l) L.push({ g: p.l, m: M4 }); baseG.push({ x, z, r: (p.r || .3) * k * .8, ao: m[0] === 'k' ? .15 : .5, grass: m === 'tasdemet' ? undefined : false }); }
    for (const e of extra) { const M4 = mat4(...e.at); if (e.p.s) S.push({ g: e.p.s, m: M4, part: 0 }); if (e.p.l) L.push({ g: e.p.l, m: M4 }); lightsOf(e.p, M4, e.at[4], baseL); if (e.g !== false) baseG.push({ x: e.at[0], z: e.at[2], r: (e.p.r || .4) * e.at[4] * .9, ao: .5 }); }
    base = swap(base, [mesh(mergeGeo(S), M.solid), mesh(mergeGeo(L), M.leaf, M.leafDepth)]); scene.add(...base);
  }
  let gT = 0; const light = () => { const li = [...baseL], gr = [...baseG]; for (const o of items.values()) if (!held.has(o.id) && o.d.cat !== 'dost') footprint(o, li, gr); world.setLights(li); world.setGround(gr); };
  const footprint = (o, li, gr) => { lightsOf(o.p, o.m, o.k, li); const b = o.p.bx; gr.push({ x: o.x, z: o.z, r: (o.p.r || .4) * o.k * .92, bx: b && b[0] * o.k * 1.02, bz: b && b[1] * o.k * 1.02, rot: o.r, oval: !['yol', 'yapi'].includes(o.d.cat) && !!b, ao: o.y === DECK_Y ? 0 : o.d.flat ? .25 : .55, grass: o.y === DECK_Y || (o.d.walk && !o.d.flat) ? false : undefined }); };
  /** Eşya ele alınınca birleşik ağı baştan kurmak yerine yalnız onun üçgenlerini kapat: takılma olmaz */
  function lift(id) { for (const m of live) { const i = m.userData.ids.indexOf(id); if (i < 0) continue; const [a, n] = m.geometry.userData.rg[i], ix = m.geometry.index; ix.array.fill(0, a, a + n); ix.addUpdateRange(a, n); ix.needsUpdate = true; } clearTimeout(gT); gT = setTimeout(light, 240); }
  function buildItems() {
    clearTimeout(gT); const S = [], L = [], li = [...baseL], gr = [...baseG];
    for (const o of items.values()) { if (held.has(o.id) || o.d.cat === 'dost') continue; if (o.p.s) S.push({ g: o.p.s, m: o.m, part: 0, id: o.id }); if (o.p.l) L.push({ g: o.p.l, m: o.m, id: o.id }); footprint(o, li, gr); }
    live = swap(live, [[S, M.solid], [L, M.leaf, M.leafDepth]].filter(q => q[0].length).map(([q, a, b]) => { const o = mesh(mergeGeo(q), a, b); o.userData.ids = q.map(e => e.id); return o; })); if (live.length) scene.add(...live); world.setLights(li); world.setGround(gr);
  }
  // ── hareketli parçalar ──
  function makeDyn(o) {
    const g = new THREE.Group(), p = o.p, fx = []; g.position.set(o.x, o.y, o.z); g.rotation.y = o.r; g.scale.setScalar(o.k);
    if (p.spin || p.bob) { const m = mesh(geoOf(p.s, 1), M.solid), piv = new THREE.Group(); if (p.spin) { const [x, y, z, , sp] = p.spin; m.geometry.translate(-x, -y, -z); piv.position.set(x, y, z); fx.push((dt, t) => { piv.rotation.z = -t * sp * W.uWind.value; }); } else { const [am, w] = p.bob; fx.push((dt, t) => { piv.position.y = Math.sin(t * w) * am; piv.rotation.z = Math.sin(t * w * .7) * .025; piv.rotation.y = Math.sin(t * .2) * .2; }); } piv.add(m); g.add(piv); }
    for (const w of p.water || []) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), waterM); m.scale.set(w[3], 1, w[4]); m.position.set(w[0], w[1], w[2]); m.renderOrder = 3; g.add(m); }
    for (const j of p.jets || []) { const m = new THREE.Points(quadPts(low ? 60 : 130), sm(DROPS, { u: { J: { value: new V(j[3], j[4] === 1.3 ? .44 : .56, .42) } } })); m.position.set(j[0], j[1], j[2]); m.frustumCulled = false; m.renderOrder = 6; g.add(m); }
    for (const f of p.fall || []) { const [x, y, z, w, hh, d] = f, geo = new THREE.PlaneGeometry(1, 1, 1, 10), a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const t = .5 - a.getY(i); a.setXYZ(i, a.getX(i) * w * 2 * (1 + t * .35), -t * hh, d * Math.sqrt(t) * 1.6); } const m = new THREE.Mesh(geo, fallM); m.position.set(x, y, z); m.renderOrder = 5; g.add(m); }
    if (p.fire) { const m = new THREE.Points(quadPts(low ? 26 : 44), fireM); m.position.set(...p.fire); m.frustumCulled = false; m.renderOrder = 12; g.add(m); }
    if (p.portal) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.72), portalM); m.position.set(0, .92, .06); m.renderOrder = 4; g.add(m); }
    if (p.beam) { const b = new THREE.Group(); b.position.set(...p.beam); for (const s of [0, Math.PI]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.10, 1.3, 9, 20, 1, true, 0, 6.283).translate(0, -4.5, 0).rotateX(-Math.PI / 2), beamM); const uv = c.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); c.rotation.y = s; c.renderOrder = 14; c.frustumCulled = false; b.add(c); } g.add(b); fx.push((dt, t) => { b.rotation.y = t * .45; }); }
    const n = { g, fx, o }; if (!o.dis) api.onDyn?.(o, n); if (!g.children.length && !fx.length) return null; if (!o.dis) dynG.add(g); return n;
  }
  const dropDyn = id => { const n = dyn.get(id); if (!n) return; dyn.delete(id); n.off?.(); dynG.remove(n.g); n.g.traverse(m => { m.geometry?.dispose?.(); }); };
  // ── elde tutulan eşya ──
  const ring = () => { const m = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#6fdcf5', transparent: true, opacity: .95, depthTest: false })); m.renderOrder = 20; return m; };
  function hold(id, i, color = '#6fdcf5') {
    let hh = held.get(id); const o = place(i); if (!hh) { const g = new THREE.Group(); if (o.p.s) g.add(mesh(geoOf(o.p.s), M.solid)); if (o.p.l) g.add(mesh(geoOf(o.p.l), M.leaf, M.leafDepth)); g.scale.setScalar(o.k); const rg = ring(), r2 = ring(); r2.scale.setScalar(.8); r2.material.opacity = .28; scene.add(g, rg); held.set(id, hh = { g, rg, color, y: o.y, t: i.t, o }); rg.add(r2); if (items.has(id)) { dropDyn(id); lift(id); } }
    hh.o = o; hh.i = i; hh.bad = why(i); hh.rg.material.color.set(hh.bad ? '#ff6b6b' : color); return hh.bad;
  }
  function release(id) { const hh = held.get(id); if (!hh) return; held.delete(id); scene.remove(hh.g, hh.rg); hh.g.traverse(m => m.geometry?.dispose()); hh.rg.geometry.dispose(); sig = ''; }

  const api = {
    /** Kıyıdaki çalılar (çarpması yok): [model, x, z, r, k] */
    cali: [],
    /** Bölge eşyasının canlı parçaları (kanat, alev, su): {g, fx} */ canli: e => makeDyn({ p: e.p, x: e.x, y: e.y, z: e.z, r: e.rot, k: e.k, d: {}, dis: 1 }), sizeOf: t => P[itemById(t)?.m]?.h || 0, items, held, why, place, groundY, get obstacles() { return obst; }, get dyn() { return dyn; }, onDyn: null, onSync: null,
    set extra(e) { extra = e; decorSig = ''; }, hold, release,
    /** Yerleşimi uygula. rows: layout(store) */
    sync(rows, lv, visits, force) {
      const pl = rows.filter(r => !r.inv); const s = pl.map(r => [r.id, r.t, r.x, r.z, r.r].join()).sort().join('|') + '#' + [...held.keys()], ds = [lv, visits, world.R, extra.length, s.length].join(); if (!force && s === sig && ds === decorSig) return false; sig = s; const old = new Map(items); items.clear(); for (const r of pl.sort((a, b) => a.id < b.id ? -1 : 1)) items.set(r.id, place(r));
      obst = [[TREE.x, TREE.z, .95]]; for (const o of items.values()) if (!o.d.flat && !o.d.walk && o.d.cat !== 'dost') obst.push(...feet(o).map(f => [f[0], f[1], f[2] * .86, o.id])); for (const e of extra) obst.push([e.at[0], e.at[2], (e.p.r || .4) * e.at[4] * .8, '#']);
      if (ds !== decorSig || force) { decorSig = ds; buildBase(lv, visits); } buildItems();
      for (const [id, n] of [...dyn]) { const o = items.get(id), p = old.get(id); if (!o || held.has(id) || !p || p.x !== o.x || p.z !== o.z || p.r !== o.r || p.t !== o.t || p.y !== o.y) dropDyn(id); else n.o = o; }
      for (const o of items.values()) if (!held.has(o.id) && !dyn.has(o.id)) { const n = makeDyn(o); if (n) dyn.set(o.id, n); }
      api.onSync?.(); return true;
    },
    refreshDyn(id) { const o = items.get(id); dropDyn(id); if (o) { const n = makeDyn(o); if (n) dyn.set(id, n); } },
    /** Işın altındaki eşya */
    pickItem(cx, cy, f) {
const r = stage.ray(cx, cy).ray, inv = new THREE.Matrix4(), lr = new THREE.Ray(), box = new THREE.Box3(), h = new V(), A = new V(), B = new V(), C = new V(), near = [];
      for (const o of items.values()) { if (o.d.cat === 'dost' || (f && !f(o))) continue; const b = o.p.bb, pad = Math.max(0, .22 - (b[3] - b[0]) * .25); inv.copy(o.m).invert(); lr.copy(r).applyMatrix4(inv); box.min.set(b[0] - pad, b[1], b[2] - pad); box.max.set(b[3] + pad, Math.max(b[4], .25), b[5] + pad); if (!lr.intersectBox(box, h)) continue; near.push({ o, lr: lr.clone(), d: h.clone().applyMatrix4(o.m).distanceTo(r.origin), c: box.getCenter(new V()) }); } if (!near.length) return null;
      // Önce gerçek üçgenler: arkadaki teleskop öndeki tarhın kutusuna takılmasın
      let best = null, bd = 1e9; const tri = (g, q) => { const { ix, pos } = g; let m = 1e9; for (let i = 0; i < ix.length; i += 3) { A.fromArray(pos, ix[i] * 3); B.fromArray(pos, ix[i + 1] * 3); C.fromArray(pos, ix[i + 2] * 3); if (q.lr.intersectTriangle(A, B, C, false, h)) m = Math.min(m, h.applyMatrix4(q.o.m).distanceTo(r.origin)); } return m; };
      for (const q of near) { const d = Math.min(q.o.p.s ? tri(q.o.p.s, q) : 1e9, q.o.p.l ? tri(q.o.p.l, q) : 1e9) + (q.o.d.flat ? .6 : 0); if (d < bd) { bd = d; best = q.o; } } if (best) return { o: best, d: bd };
      for (const q of near) { const e = q.lr.distanceToPoint(q.c), rr = q.o.p.r || .5; if (e > Math.max(.3, Math.min(rr, 1) * .42)) continue; const d = e / rr * 3 + q.d * .15 + (q.o.d.flat ? 3 : 0); if (d < bd) { bd = d; best = q.o; } } return best && { o: best, d: near.find(q => q.o === best).d };
    },
    /** Oturma yerleri: [{x,y,z,yaw,id,i}] */
    seats(o) { return o.p.seats.map((s, i) => { v.set(s[0], s[1], s[2]).applyMatrix4(o.m); return { x: v.x, y: v.y, z: v.z, yaw: o.r + s[3], id: o.id, i, h: s[4] }; }); },
    tick(dt, t) { for (const n of dyn.values()) for (const f of n.fx) f(dt, t); for (const hh of held.values()) { const o = hh.o, k = 1 - Math.exp(-16 * dt), lift = .16 + Math.sin(t * 5) * .02; hh.y += (o.y + lift - hh.y) * k; const g = hh.g; if (!g.userData.on) { g.position.set(o.x, hh.y, o.z); g.rotation.y = o.r; g.userData.on = 1; } g.position.x += (o.x - g.position.x) * k; g.position.z += (o.z - g.position.z) * k; g.position.y = hh.y; g.rotation.y += Math.atan2(Math.sin(o.r - g.rotation.y), Math.cos(o.r - g.rotation.y)) * k; const b = o.p.bx, R = o.k; hh.rg.position.set(g.position.x, o.y + .03, g.position.z); hh.rg.rotation.y = g.rotation.y; hh.rg.scale.set((b ? b[0] : o.p.r || .4) * R * 1.12, 1, (b ? b[1] : o.p.r || .4) * R * 1.12); } },
    dispose() { clearTimeout(gT); for (const id of [...held.keys()]) release(id); for (const m of [waterM, fallM, fireM, portalM, beamM]) m.dispose(); },
  };
  void mI; void clamp; return api;
}
