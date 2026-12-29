p='world.js'; s=open(p).read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,('YOK',a[:90]); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
R("// Adanın doğası: arazi, çim, deniz, tepeler, gökyüzü, saat/mevsim ışığı, fener haritası.","// Takımadanın doğası: arazi, çim, deniz, tepeler, gökyüzü, saat/mevsim ışığı, fener haritaları. Coğrafya geo.js'te.")
R("import { WIND, LAMP, LIN } from './pack.js';","import { WIND, LAMP, LIN, PUS } from './pack.js';\nimport { SEA, HALF, BIDS, BOLGE, n2, sm, inlandEv, inlandB, inlandAll, heightB, heightAll } from './geo.js';")
R("CENTER = new THREE.Vector3(0, 0, -1.2), SEA = -.62, MAP = 17;","CENTER = new THREE.Vector3(0, 0, -1.2), MAP = 17; export { SEA };")
i=s.index("const n2 = "); j=s.index("// ───────── saat ─────────"); s=s[:i]+s[j:]
R("export function createWorld(stage, { R: R0 = 9.2, low = false } = {}) {","/** genis: bütün takımadayı kur (oyun). false: yalnız bahçe (mağaza önizlemesi) */\nexport function createWorld(stage, { R: R0 = 9.2, low = false, genis = false } = {}) {")
R("  const W = { uTime:","""  // dünya haritaları (±64 m): fener, zemin gölgesi/toprak, alan (yükseklik, kıyı, çim, kum)
  const big = genis ? 1024 : 16, lamp2C = mkCanvas(big, big / 2), lamp2T = new THREE.CanvasTexture(lamp2C), gnd2C = mkCanvas(big, big), gnd2T = new THREE.CanvasTexture(gnd2C); for (const t of [lamp2T, gnd2T]) { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  { const g = gnd2C.getContext('2d'); g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, big, big); }
  const AN = 512, AS = HALF * 2 / AN, alan = new Uint16Array(AN * AN * 4), hf = THREE.DataUtils.toHalfFloat, alanT = new THREE.DataTexture(alan, AN, AN, THREE.RGBAFormat, THREE.HalfFloatType); alanT.magFilter = alanT.minFilter = THREE.LinearFilter; { const a = hf(-1.25), b = hf(-20); for (let i = 0; i < alan.length; i += 4) { alan[i] = a; alan[i + 1] = b; } }
  const W = { uLamp2: { value: lamp2T }, uGnd2: { value: gnd2T }, uAlan: { value: alanT }, uKes: { value: new THREE.Vector4(0, 0, 0, 0) }, uEvCim: { value: 1 }, uGc: { value: new THREE.Vector3(0, 0, 11) }, uTime:""")
R("map: 2048, bias: -.0008, normalBias: .04 });","map: 2048, bias: -.0008, normalBias: .04 }); const odak = new THREE.Vector3(), key0 = key.target.position.clone(); let odakli = false;")
R("let terr, grass, scat;","let grass; const terr = {}, engel = {};")
R("attribute float aIn; varying float vIn; varying vec3 vW;')","attribute vec3 aIn; varying vec3 vIn; varying vec3 vW; varying float vNy;')")
R("vIn=aIn;')","vIn=aIn; vNy=normal.y;')")
R("uniform sampler2D uGnd; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC; varying float vIn; varying vec3 vW;${LAMP}${GN}`)","uniform sampler2D uGnd,uGnd2; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC; varying vec3 vIn; varying vec3 vW; varying float vNy;${LAMP}${PUS}${GN}${GNDAT}`)")
R("`vec2 gq=vW.xz/${MAP.toFixed(1)}*.5+.5; vec4 gd=texture2D(uGnd,gq); vec4 t1","`vec4 gd=gndAt(vW.xz); vec4 t1")
R("float e=vIn+(t1.a-.5)*.5+(gn(vW.xz*1.7)-.5)*.5; float sd=1.-smoothstep(.75,1.25,e); float wet=1.-smoothstep(-.55,.05,vIn);","float e=vIn.x-vIn.y*6.5*(.7+.6*gn(vW.xz*.23))+(t1.a-.5)*.5+(gn(vW.xz*1.7)-.5)*.5; float sd=1.-smoothstep(.75,1.25,e); float wet=1.-smoothstep(-.55,.05,vIn.x);")
R("c=mix(c,sa*mix(1.,.55,wet),max(sd,smoothstep(.4,.6,gd.b)));","{ vec4 t4=texture(uDet,vec3(vW.xz*.34+vW.y*.21,4.)); float rk=max(1.-smoothstep(.70,.86,vNy),vIn.z*smoothstep(.34,.60,gn(vW.xz*.33+2.)*.75+gn(vW.xz*1.1)*.25+(t4.a-.5)*.2)); c=mix(c,vec3(.30,.275,.265)*t4.rgb*2.,rk*(1.-smoothstep(.3,.6,gd.g))); } c=mix(c,sa*mix(1.,.55,wet),max(sd,smoothstep(.4,.6,gd.b)));")
R("reflectedLight.directDiffuse*=.4+.6*gao;');\n  }; lam.customProgramCacheKey","reflectedLight.directDiffuse*=.4+.6*gao;').replace('#include <opaque_fragment>', 'outgoingLight=pus(outgoingLight,length(vViewPosition));\\n#include <opaque_fragment>');\n  }; lam.customProgramCacheKey")
i=s.index("  function buildTerrain() {"); j=s.index("  // ── çim: her örnek küçük bir tutam ──")
s=s[:i]+"""  /** Bölge arazisi: kıyının dışına kadar süren kare ağ */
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
"""+s[j:]
R("${WIND}`).replace('#include <begin_vertex>', `float cs","${WIND}${low_ph}`).replace('#include <begin_vertex>', `float cs") if False else None
R("`vec4 gd=texture2D(uGnd,vRoot.xz/${MAP.toFixed(1)}*.5+.5); float gao=gd.r;","`vec4 gd=gndAt(vRoot.xz); float gao=gd.r;")
R("uniform sampler2D uGnd; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC,uBackD,uBackC; varying float vT; varying vec3 vW,vRoot;${LAMP}${GN}`)","uniform sampler2D uGnd,uGnd2; uniform vec4 uGrass; uniform float uSnow; uniform vec3 uSnowC,uBackD,uBackC; varying float vT; varying vec3 vW,vRoot;${LAMP}${PUS}${GN}${GNDAT}`)")
R("  const gm = new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide });\n  gm.onBeforeCompile = s => {","  // kayan: oyuncunun çevresinde dolanan pencere; yükseklik ve maske alan dokusundan okunur, bölge değişince yeniden kurulmaz\n  const cimM = kayan => { const gm = new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide });\n  gm.onBeforeCompile = s => {")
R("attribute float aT; varying float vT; varying vec3 vW,vRoot; ${WIND}`).replace('#include <begin_vertex>', `float cs=cos(aG.w),sn=sin(aG.w); vec3 transformed=position*vec3(1.,aG.z,1.); transformed.xz=mat2(cs,-sn,sn,cs)*transformed.xz; vRoot=vec3(aG.x,0.,aG.y); vec3 wp=transformed+vec3(aG.x,aH,aG.y);","attribute float aT; varying float vT; varying vec3 vW,vRoot; ${kayan ? 'uniform sampler2D uAlan; uniform vec3 uGc; uniform float uEvCim;' : ''} ${WIND}`).replace('#include <begin_vertex>', `float cs=cos(aG.w),sn=sin(aG.w); vec4 G=aG; float H=0.,K=1.; ${kayan ? 'float S=uGc.z*2.; G.xy=mod(aG.xy*S-uGc.xy,S)-uGc.z+uGc.xy; vec4 al=texture2D(uAlan,G.xy/128.+.5); H=al.r-.015; float gd=length(G.xy-uGc.xy); K=smoothstep(uGc.z,uGc.z-3.2,gd)*step(uEvCim>.5?.72:.36,al.b);' : 'H=aH;'} vec3 transformed=position*vec3(1.,G.z,1.)*K; transformed.xz=mat2(cs,-sn,sn,cs)*transformed.xz; vRoot=vec3(G.x,0.,G.y); vec3 wp=transformed+vec3(G.x,H,G.y);")
R(".replace('attribute float aT;', 'attribute float aT,aH;');",".replace('attribute float aT;', kayan ? 'attribute float aT;' : 'attribute float aT,aH;');")
R("reflectedLight.directDiffuse*=(.4+.6*gao)*(.45+.55*vT);');\n  }; gm.customProgramCacheKey = () => 'ada-cim';","reflectedLight.directDiffuse*=(.4+.6*gao)*(.45+.55*vT);').replace('#include <opaque_fragment>', 'outgoingLight=pus(outgoingLight,length(vViewPosition));\\n#include <opaque_fragment>');\n  }; gm.customProgramCacheKey = () => kayan ? 'ada-cim2' : 'ada-cim'; return gm; }, gm = cimM(false);")
R("const blade = () => {","const blade = (nb = low ? 5 : 7) => {").__class__ if False else None
s=s.replace("const blade = () => {","const blade = (nb = low ? 5 : 7) => {",1).replace("b < (low ? 5 : 7); b++","b < nb; b++",1)
R("const d = inland(x, z, R); if (d < .95","const d = inlandEv(x, z, R, false); if (d < .95")
R("hh.push(heightAt(x, z, R) - .012);","hh.push(heightB('ev', x, z, R) - .012);")
R("st = low ? .30 : stage.quality.detail < 1 ? .245 : .205,","st = (low ? .30 : stage.quality.detail < 1 ? .245 : .205) * Math.max(1, R / 11.2),")
R("  // ── deniz ──","""  let cim2 = null, cimMat = null; if (genis) { // oyuncuyla kayan çim penceresi: tek çizim çağrısı, sabit bedel
    const q = blade(low ? 4 : 5), r = rng('cim2'), HW = low ? 8 : 11, n = Math.round((HW * 2 / (low ? .30 : stage.quality.detail < 1 ? .26 : .225)) ** 2), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = .10 + .13 * r() * r() + .03 * r(); a[i * 4 + 3] = r() * 6.28; } W.uGc.value.z = HW;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(q.t, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(q.ix); g.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; cim2 = new THREE.Mesh(g, cimMat = cimM(true)); cim2.frustumCulled = false; cim2.receiveShadow = true; cim2.visible = false; scene.add(cim2);
  }

  // ── deniz ──""")
R("new THREE.CircleGeometry(170, 64)","new THREE.CircleGeometry(240, 64)")
R("uniform float uTime,uR; uniform vec3 uSeaA,uSeaB,uSunC,uBackD0,uHaze,uCenter; ${GN}","uniform float uTime,uR; uniform sampler2D uAlan; uniform vec3 uSeaA,uSeaB,uSunC,uBackD0,uHaze,uCenter; ${GN}")
R("float d=length(q)-uR*(1.+.055*sin(a*3.+.7)+.035*sin(a*5.+2.1)+.02*sin(a*9.+4.));","vec2 aq=p/128.+.5; float d=abs(aq.x-.5)<.498&&abs(aq.y-.5)<.498?-texture2D(uAlan,aq).g:20.;")
R("smoothstep(35.,150.,D)*.85)","smoothstep(45.,190.,D)*.85)")
R("ring(96, 34, 19, .74, 3,","ring(148, 50, 29, .74, 3,"); R("ring(62, 26, 15, .50, 17,","ring(108, 40, 25, .56, 17,"); R("ring(38, 16, 9.5, .26, 29,","ring(80, 26, 18, .40, 29,")
# ışıklar
R("""  function setLights(list) {
    if (bulbs) { scene.remove(bulbs); bulbs.geometry.dispose(); } const p""","""  function setLights(list) { bulbs = ampul(bulbs, list); boya(lampC, MAP, list); lampT.needsUpdate = true; }
  /** Bahçe dışındaki bütün ışıklar */ let bulbs2; function setLights2(list) { bulbs2 = ampul(bulbs2, list); boya(lamp2C, HALF, list); lamp2T.needsUpdate = true; }
  function ampul(bulbs, list) {
    if (bulbs) { scene.remove(bulbs); bulbs.geometry.dispose(); } const p""")
R("""bulbs.frustumCulled = false; bulbs.renderOrder = 16; scene.add(bulbs);
    const x = lampC.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, 512, 256);""","""bulbs.frustumCulled = false; bulbs.renderOrder = 16; scene.add(bulbs); return bulbs;
  }
  function boya(cv, MAP, list) {
    const q2 = cv.height, hh = q2 / 2, k = new THREE.Color(), x = cv.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, q2 * 2, q2);""")
R("x.rect(half * 256, 0, 256, 256);","x.rect(half * q2, 0, q2, q2);")
R("const hi = l.p[1] > 2.2 ? 1 : 0;","const hi = l.p[1] - (l.g || 0) > 2.2 ? 1 : 0;")
R("const u = half * 256 + (l.p[0] / MAP * .5 + .5) * 256, w = (l.p[2] / MAP * .5 + .5) * 256, r = (hi ? 1.5 + l.i * 1.0 : .9 + l.i * 1.25) / MAP * 128,","const u = half * q2 + (l.p[0] / MAP * .5 + .5) * q2, w = (l.p[2] / MAP * .5 + .5) * q2, r = (hi ? 1.5 + l.i * 1.0 : .9 + l.i * 1.25) / MAP * hh,")
R("x.fillRect(u - r, w - r, r * 2, r * 2); } x.restore(); }\n    lampT.needsUpdate = true;\n  }","x.fillRect(u - r, w - r, r * 2, r * 2); } x.restore(); }\n  }")
R("  function setGround(list) {\n    const g = gndC.getContext('2d'), P = 512 / (MAP * 2), X = x => (x + MAP) * P; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, 512, 512); blocks = [];","""  function setGround(list) { zemin(gndC, MAP, list); blocks = []; for (const b of list) if (b.grass !== false) blocks.push({ x: b.x, z: b.z, r: b.r, bx: b.bx, bz: b.bz, c: Math.cos(b.rot || 0), s: Math.sin(b.rot || 0), oval: b.oval }); gndT.needsUpdate = true; buildGrass(); }
  /** Bahçe dışının zemini. list: ayak izleri, yol: [[x,z],…] patikaları (genişlik w) */
  function setGround2(list, yol = []) { zemin(gnd2C, HALF, list, yol); gnd2T.needsUpdate = true; }
  function zemin(cv, MAP, list, yol = []) {
    const N = cv.width, g = cv.getContext('2d'), P = N / (MAP * 2), X = x => (x + MAP) * P; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; for (const y of yol) for (const [w, a] of [[1.5, .16], [1.15, .22], [.75, .34]]) { g.strokeStyle = `rgba(0,${y.kum ? 0 : 255},${y.kum ? 255 : 0},${a})`; g.lineWidth = (y.w || 1.5) * w * P; g.beginPath(); y.p.forEach((q, i) => i ? g.lineTo(X(q[0]), X(q[1])) : g.moveTo(X(q[0]), X(q[1]))); g.stroke(); }""")
i=s.index("    for (const b of list) if (b.grass !== false) blocks.push({ x: b.x, z: b.z, r: b.r, bx: b.bx, bz: b.bz, c: Math.cos(b.rot || 0), s: Math.sin(b.rot || 0), oval: b.oval }); gndT.needsUpdate = true; buildGrass();\n  }"); 
s=s[:i]+"  }\n"+s[i+len("    for (const b of list) if (b.grass !== false) blocks.push({ x: b.x, z: b.z, r: b.r, bx: b.bx, bz: b.bz, c: Math.cos(b.rot || 0), s: Math.sin(b.rot || 0), oval: b.oval }); gndT.needsUpdate = true; buildGrass();\n  }\n"):]
R("  buildTerrain();\n  return {","  buildTerrain(); if (genis) for (const id of BIDS) if (id !== 'ev') buildTerrain(id);\n  return {")
R("height: (x, z) => heightAt(x, z, R), inland: (x, z) => inland(x, z, R),","""height: (x, z) => heightAll(x, z, R), /** ev adası kıyısına uzaklık */ inland: (x, z) => inlandEv(x, z, R), /** herhangi bir karanın kıyısına uzaklık */ kara: (x, z) => inlandAll(x, z, R), setLights2, setGround2,
    /** Bölgede çim çıkmayacak ayak izleri: [{x,z,r|bx,bz,rot}] */ setEngel(id, list) { engel[id] = list; alanYaz(id); }, terr,
    /** Gezinti odağı: gölge alanı, çim penceresi ve havadakiler bu noktayı izler. null → bahçe */
    odak(p, bak) { odakli = !!p; if (cim2) { cim2.visible = !!p; W.uEvCim.value = grass?.visible ? 1 : 0; } if (p) { odak.copy(p); if (bak) W.uGc.value.set(p.x + bak.x * W.uGc.value.z * .34, p.z + bak.z * W.uGc.value.z * .34, W.uGc.value.z); } const s = .5, tx = p ? Math.round(p.x / s) * s : key0.x, tz = p ? Math.round(p.z / s) * s : key0.z, ty = p ? Math.round(p.y / s) * s : key0.y, t = key.target.position; if (tx !== t.x || tz !== t.z || ty !== t.y) { key.position.x += tx - t.x; key.position.y += ty - t.y; key.position.z += tz - t.z; t.set(tx, ty, tz); } }, set evCim(v) { if (grass) grass.visible = v; evG = v; }, get evCim() { return evG; },""")
R("let grass; const terr","let grass, evG = true; const terr")
R("grass.frustumCulled = false; grass.receiveShadow = true; scene.add(grass);","grass.frustumCulled = false; grass.receiveShadow = true; grass.visible = evG; scene.add(grass);")
R("if (fall) { const c = stage.camera; fall.position.set(c.position.x * .5, 4, c.position.z * .5); } },","if (odakli) { fall?.position.set(odak.x, odak.y + 4, odak.z); flies.position.set(odak.x, odak.y + 1.2, odak.z); } else { flies.position.set(0, 1.2, 0); if (fall) { const c = stage.camera; fall.position.set(c.position.x * .5, 4, c.position.z * .5); } } },")
R("for (const t of [lampT, gndT]) t.dispose(); lam.dispose(); gm.dispose();","for (const t of [lampT, gndT, lamp2T, gnd2T, alanT]) t.dispose(); lam.dispose(); gm.dispose(); cimMat?.dispose();")
s=s.replace("const GN = `float gh","const GNDAT = `vec4 gndAt(vec2 p){ vec2 q=p/${MAP.toFixed(1)}*.5+.5; return abs(q.x-.5)<.495&&abs(q.y-.5)<.495?texture2D(uGnd,q):texture2D(uGnd2,p/128.+.5); }`;\nconst GN = `float gh")
open(p,'w').write(s)
