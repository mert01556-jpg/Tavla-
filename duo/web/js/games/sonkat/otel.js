// Pervane Oteli: gecenin tek sahnesi. Pişirilmiş ışıklı odalar, asansör, kamera, eldiven ve hareketli nesnelerin malzemesi. Işık sayısı hiç değişmez.
import { THREE, createStage, loadGLTF, loadTexture, glowSprite, createParticles, blobShadow } from '../../shared/gfx3d.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';
import { lookFor } from '../../shared/looks.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, damp, smooth } from '../../core/util.js';
import { store } from '../../core/store.js';
import { lookOf } from '../../shared/items.js';

const V = 'assets/games/sonkat/', DOKU = ['kagit', 'dama', 'ahsap', 'hali', 'fayans', 'tavan', 'kadife', 'palet', 'bordo'], KIND = { can: 'boy', elif: 'girl' }, RENK = { A: '#6fdcf5', B: '#ff8fc4' };
/** Odalar: ışık haritasının üst değeri (kit.py'deki M), yansıma, kendi ışıyan parçaların rengi */
const ODALAR = {
  asansor: { M: 3, isik: ['k', 'b'], cevre: { k: 'kabin', b: 'koridor' } }, lobi: { M: 3 }, cati: { M: 3.5 }, kasa: { M: 3 }, camasir: { M: 3.5 }, salon: { M: 3 }, tiyatro: { M: 3 }, emanet: { M: 3 },
  balo: { M: 3 }, kuyu: { M: 3.5 },
};
const ISI = { isik_vitray: ['#59e0c8', 1.5], isik_abajur: ['#ffb066', 2.1], isik_kabin: ['#ffd49a', 1.9], isik_neon: ['#ff4a38', 3.2], isik_kirmizi: ['#ff3a22', 2], isik_yesil: ['#4dffa0', 1.6], isik_tepe: ['#ffdca8', 3], isik_ayak: ['#ffd8a0', 2.6], isik_kor: ['#ff7a2a', 2.2], isik_masa: ['#ffdba0', 3], isik_avize: ['#ffd9a0', 1.9], isik_ampul: ['#ffd08a', 2.6], isik_pencere: ['#ffcf7a', 1.7] };

const VS = `varying vec2 vU,vL; varying vec3 vN,vW,vR; uniform vec4 uTr;
#ifdef LM
attribute vec2 uv1;
#endif
void main(){ vU=uv*uTr.xy+uTr.zw; vR=vec3(1.);
#ifdef LM
 vL=uv1;
#endif
 vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vR=instanceColor;
#endif
 p=modelMatrix*p; vW=p.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*p; }`;
const FS = `varying vec2 vU,vL; varying vec3 vN,vW,vR; uniform sampler2D uD,uI,uE; uniform float uM,uK,uG,uYan; uniform vec3 uT,uIsi,uHi,uLo,uKp,uKc; uniform vec4 uP0,uP1; uniform vec3 uC0,uC1;
vec3 nokta(vec4 p,vec3 c,vec3 N){ vec3 d=p.xyz-vW; float q=dot(d,d); return c*(max(dot(N,d)/sqrt(q+1e-4),0.)*.75+.25)/(1.+q*p.w); }
void main(){ vec4 d=texture2D(uD,vU); vec3 a=d.rgb*uT*vR, V=normalize(cameraPosition-vW), N=normalize(vN); if(!gl_FrontFacing) N=-N; float g=d.a*uG, nv=max(dot(N,V),0.), metal=smoothstep(.7,.82,g); vec3 L; float spec=0.;
#ifdef LM
 vec3 l=texture2D(uI,vL).rgb; L=l*l*uM*uK;
#else
 L=mix(uLo,uHi,N.y*.5+.5)*uK; vec3 k=uKp-vW; float q=dot(k,k); k/=sqrt(q); L+=uKc*uK*max(dot(N,k)*.85+.15,0.)/(1.+q*.22); float s=max(dot(N,normalize(k+V)),0.); s*=s; s*=s; s*=s; s*=s; spec=s*s*g*.9;
#endif
 L+=nokta(uP0,uC0,N)+nokta(uP1,uC1,N);
 vec3 R=reflect(-V,N); vec2 e=vec2(atan(R.x,-R.z)*.15915494+.5,asin(clamp(R.y,-1.,1.))*.31830989+.5); vec3 v=textureLod(uE,e,mix(5.5,.6,g)).rgb; v=v*v*8.*uK*uYan+uC0*.25*spec; float f=1.-nv; f*=f*f*f*f; vec3 F=mix(vec3(.04),a*1.15,metal); F+=(1.-F)*f*g*.7;
 gl_FragColor=vec4(a*L*(1.-metal*.8)+v*F*mix(.7*g+.1,1.7,metal)+uKc*spec*mix(vec3(.5),a*1.6,metal)*uK*.4+uIsi,1.); }`;

export async function createOtel(ctx) {
  const stage = createStage(ctx, { shadows: false, bloom: .62, threshold: .92, tone: 'soft', vignette: .34, saturation: 1.08, contrast: .1, fov: 60, near: .05, far: 60 }), { scene, camera } = stage; scene.background = new THREE.Color('#05090c'); let olu = false;
  // sabit ışık takımı: yalnız kahramanları aydınlatır, odalar pişmiştir
  const hemi = new THREE.HemisphereLight('#ffd9a8', '#123634', 1.5), gun = new THREE.DirectionalLight('#ffd2a0', 2.1), arka = new THREE.DirectionalLight('#5fb8c8', 1.1); gun.position.set(1.2, 3, 2.4); arka.position.set(-1.6, 2, -2.5); for (const l of [hemi, gun, arka]) { l.layers.enable(31); scene.add(l); }
  const taban = { hemi: 1.5, gun: 2.1, arka: 1.1 };

  /* ---------- malzemeler ---------- */
  const ortak = { uK: { value: 1 }, uP0: { value: new THREE.Vector4(0, -9, 0, 1) }, uP1: { value: new THREE.Vector4(0, -9, 0, 1) }, uC0: { value: new THREE.Color(0) }, uC1: { value: new THREE.Color(0) }, uHi: { value: new THREE.Color('#a8784a') }, uLo: { value: new THREE.Color('#16302f') }, uKp: { value: new THREE.Vector3(0, 2.4, .2) }, uKc: { value: new THREE.Color('#ffc987').multiplyScalar(1.5) } };
  const doku = {}, beyaz = new THREE.DataTexture(new Uint8Array([255, 255, 255, 90]), 1, 1); beyaz.colorSpace = THREE.SRGBColorSpace; beyaz.needsUpdate = true; const cevreler = {}; let anaCevre = { value: beyaz };
  const golgelendirici = (u, def) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, defines: def, side: THREE.DoubleSide, uniforms: { ...ortak, uTr: { value: new THREE.Vector4(1, 1, 0, 0) }, uD: { value: beyaz }, uI: { value: beyaz }, uE: { value: beyaz }, uM: { value: 1 }, uG: { value: 1 }, uYan: { value: 1 }, uT: { value: new THREE.Color(1, 1, 1) }, uIsi: { value: new THREE.Color(0) }, ...u } });
  const esyaKas = new Map();
  /** Hareketli nesne malzemesi. renk; parlak 0..1 (>.8 metal); doku: canvas/texture; isi: kendi ışığı; ozel: paylaşma */
  function esya({ renk = '#ffffff', parlak = .35, doku: d = null, isi = null, ozel = false } = {}) { const a = [renk, parlak, isi, d?.uuid].join(); if (!ozel && esyaKas.has(a)) return esyaKas.get(a); const m = golgelendirici({ uT: { value: new THREE.Color(renk) }, uG: { value: parlak / (d ? 1 : 90 / 255) }, uD: { value: d || beyaz }, uE: anaCevre, uIsi: { value: new THREE.Color(isi || 0) } }, {}); if (!ozel) esyaKas.set(a, m); return m; }
  const yukDoku = (ad, o) => loadTexture(V + ad + '.webp', o);
  const ilk = Promise.all(DOKU.map(async a => { const t = await yukDoku('doku/' + a, { flipY: false, aniso: 4 }); if (a !== 'palet') t.wrapS = t.wrapT = THREE.RepeatWrapping; else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } doku[a] = t; }));

  /* ---------- odalar ---------- */
  const odalar = {}, bekle = {}; let acik = null;
  const cevreAl = async ad => cevreler[ad] ||= await (async () => { const t = await yukDoku('oda/' + ad + '-cevre', { srgb: false }); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; })();
  function oda(ad) {
    return bekle[ad] ||= (async () => {
      await ilk; const T = ODALAR[ad], coklu = T.isik, kok = new THREE.Group(); kok.name = 'oda-' + ad; const [g, ...h] = await Promise.all([loadGLTF(V + 'oda/' + ad + '.glb'), ...(coklu ? coklu.flatMap(k => [yukDoku(`oda/${ad}-${k}-isik`, { srgb: false, flipY: false }), cevreAl(T.cevre[k])]) : [yukDoku(`oda/${ad}-isik`, { srgb: false, flipY: false }), cevreAl(ad)])]); if (olu) return null;
      const u = {}, isilar = {}, isik = coklu ? Object.fromEntries(coklu.map((k, i) => [k, { I: h[i * 2], E: h[i * 2 + 1] }])) : { '': { I: h[0], E: h[1] } }; for (const k in isik) u[k] = { value: 1 };
      const l = []; g.scene.updateMatrixWorld(true); g.scene.traverse(m => m.isMesh && l.push(m));
      for (const m of l) { let n = m.name.replace(/[._]?\d+$/, ''), k = ''; if (coklu) { k = n[0]; n = n.slice(2); } m.geometry = m.geometry; m.matrixAutoUpdate = false; m.matrix.copy(m.matrixWorld); if (n.startsWith('isik')) { const [c, s] = ISI[n]; m.material = isilar[k + n] ||= Object.assign(new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(s), side: THREE.DoubleSide }), { userData: { c: new THREE.Color(c).multiplyScalar(s) } }); } else m.material = golgelendirici({ uD: { value: doku[n] }, uI: { value: isik[k].I }, uE: { value: isik[k].E }, uM: { value: T.M }, uK: u[k] }, { LM: 1 }); m.renderOrder = -1; kok.add(m); }
      kok.visible = false; scene.add(kok); return odalar[ad] = { ad, kok, u, isilar, cevre: isik[coklu ? coklu[0] : ''].E, /** Işığı kıs: k 0..1; bolum: 'k'|'b'|'' */ isik(k, bolum) { for (const x in u) if (bolum === undefined || bolum === x) u[x].value = k; for (const x in isilar) if (!coklu || bolum === undefined || x[0] === bolum) isilar[x].color.copy(isilar[x].userData.c).multiplyScalar(k * k); } };
    })();
  }
  /** Yalnız bu odayı göster */
  function goster(ad) { if (acik === ad) return odalar[ad]; for (const k in odalar) odalar[k].kok.visible = k === ad; acik = ad; const o = odalar[ad]; if (o) anaCevre.value = o.cevre; return o; }

  /* ---------- parça parça ısıtma: oyun akarken sonraki katın dokusu ve geometrisi karta azar azar gider ---------- */
  const nefes = () => new Promise(f => setTimeout(f, 0)), kucuk = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), isiKam = new THREE.PerspectiveCamera(60, 1, .1, 50); isiKam.layers.set(31); isiKam.position.set(0, 1.5, 6);
  async function isit(kok) {
    const r = stage.renderer; if (!kok || olu) return; const dk = new Set(), mal = new Set(), l = []; kok.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) l.push(o); for (const m of [].concat(o.material || [])) { mal.add(m); for (const k in m) if (m[k]?.isTexture) dk.add(m[k]); for (const k in m.uniforms || {}) { const x = m.uniforms[k]?.value; if (x?.isTexture) dk.add(x); } } });
    for (const t of dk) if (t.version > 0 && !t.isRenderTargetTexture) { try { r.initTexture(t); } catch {} await nefes(); if (olu) return; }
    const zincir = []; for (let p = kok; p; p = p.parent) zincir.push(p); const t0 = r.info.programs?.length;
    for (const o of l) { const g = zincir.map(z => z.visible), v = [], a = []; for (let p = o; p && p !== kok; p = p.parent) { a.push(p); v.push(p.visible); p.visible = true; } zincir.forEach(z => { z.visible = true; }); const fc = o.frustumCulled; o.frustumCulled = false; o.layers.enable(31); const bg = scene.background; scene.background = null; const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping;
      try { r.setRenderTarget(kucuk); r.render(scene, isiKam); } catch (e) { console.warn('ısıt', e); } r.setRenderTarget(null); r.toneMapping = tm; scene.background = bg; o.layers.disable(31); o.frustumCulled = fc; a.forEach((p, i) => { p.visible = v[i]; }); zincir.forEach((z, i) => { z.visible = g[i]; }); await nefes(); if (olu) return; }
    return (r.info.programs?.length || 0) - (t0 || 0);
  }

  /* ---------- kamera: yumuşak yolculuk + çok hafif el titremesi ---------- */
  const K = { p: new THREE.Vector3(0, 1.5, 2), h: new THREE.Vector3(0, 1.4, 0), yat: 44, dik: 60 }, B = { p: new THREE.Vector3(), h: new THREE.Vector3(), yat: 44, dik: 60 }, S = { p: new THREE.Vector3(), h: new THREE.Vector3(), yat: 44, dik: 60 }; let kt = 1, ks = 1, ke = smooth, kbit = null, ks0 = 0, sal = 1; const tmp = new THREE.Vector3();
  const kurFov = () => { const a = stage.width / Math.max(1, stage.height), f = Math.max(2 * Math.atan(Math.tan(K.yat * Math.PI / 360) / a) * 180 / Math.PI, K.dik); if (Math.abs(f - camera.fov) > .01) { camera.fov = f; camera.updateProjectionMatrix(); } };
  const kamera = {
    /** yer: {p:[x,y,z], h:[x,y,z], yat: yatay görüş açısı, dik: en az dikey açı}; sn: 0 = anında */
    git(y, sn = 1, egri = smooth) { S.p.set(...y.p); S.h.set(...y.h); S.yat = y.yat || 44; S.dik = y.dik || 60; kbit?.(); kbit = null; if (!sn) { K.p.copy(S.p); K.h.copy(S.h); K.yat = S.yat; K.dik = S.dik; kt = 1; kurFov(); return Promise.resolve(); } B.p.copy(K.p); B.h.copy(K.h); B.yat = K.yat; B.dik = K.dik; kt = 0; ks = sn; ke = egri; return new Promise(f => { kbit = f; }); },
    salin: k => { sal = k; }, /** Her karede doğrudan yerleştir (koşucuyu izlemek için): nesne üretmez. Süren yolculuk varsa onun hedefini değiştirir */
    izle(px, py, pz, hx, hy, hz, yat) { if (kt < 1) { S.p.set(px, py, pz); S.h.set(hx, hy, hz); if (yat) S.yat = yat; } else { K.p.set(px, py, pz); K.h.set(hx, hy, hz); if (yat) K.yat = yat; } },
  };
  function kamKare(dt) { ks0 += dt; if (kt < 1) { kt = Math.min(1, kt + dt / ks); const e = ke(kt); K.p.lerpVectors(B.p, S.p, e); K.h.lerpVectors(B.h, S.h, e); K.yat = B.yat + (S.yat - B.yat) * e; K.dik = B.dik + (S.dik - B.dik) * e; if (kt >= 1) { kbit?.(); kbit = null; } } kurFov(); const a = .006 * sal; camera.position.set(K.p.x + Math.sin(ks0 * .53) * a, K.p.y + Math.sin(ks0 * .41 + 1) * a, K.p.z); tmp.set(K.h.x + Math.sin(ks0 * .37 + 2) * a, K.h.y, K.h.z); camera.lookAt(tmp); }

  /* ---------- hareketli ışık: iki nokta (kıvılcım, patlama, kırmızı nabız) ---------- */
  const isiklar = [{ i: 0, t: 0, s: 1, g: 0 }, { i: 1, t: 0, s: 1, g: 0 }];
  /** Işık parlaması: konum, renk, güç, süre */
  function parla(i, p, renk, guc = 2, sn = .4, yay = 1.2) { const x = isiklar[i], P = i ? ortak.uP1 : ortak.uP0; P.value.set(p.x, p.y, p.z, yay); x.c = new THREE.Color(renk); x.g = guc; x.s = sn; x.t = sn; }
  let karart = 1, karartH = 1, titre = 0, tz = 0; const isikKare = dt => { karart = damp(karart, karartH, 7, dt); tz += dt; let k = karart; if (titre > 0) { titre = Math.max(0, titre - dt); k *= .72 + .28 * Math.abs(Math.sin(tz * 37) * Math.sin(tz * 23.7 + 1)); } const o = odalar[acik]; o?.isik(k); ortak.uK.value = k; hemi.intensity = taban.hemi * k; gun.intensity = taban.gun * k; arka.intensity = taban.arka * (.5 + .5 * k); for (const x of isiklar) { const c = x.i ? ortak.uC1.value : ortak.uC0.value; if (x.t > 0) { x.t -= dt; c.copy(x.c).multiplyScalar(x.g * clamp(x.t / x.s) ** 1.6); } else if (c.r || c.g || c.b) c.setRGB(0, 0, 0); } };

  /* ---------- Zarif Bey'in eldiveni ---------- */
  let el = null; const elYer = { p: new THREE.Vector3(), r: new THREE.Euler(), hp: new THREE.Vector3(), hr: new THREE.Vector3(), k: 6 };
  async function elYukle() { await ilk; const g = await loadGLTF(V + 'oda/el.glb'); const kok = new THREE.Group(), poz = {}; g.scene.updateMatrixWorld(true); const l = []; g.scene.traverse(m => m.isMesh && l.push(m)); for (const m of l) { const n = m.name.replace(/[._]?\d+$/, ''); m.matrixAutoUpdate = false; m.matrix.copy(m.matrixWorld); m.material = n === 'kol' ? esya({ renk: '#a8242e', parlak: .4 }) : esya({ renk: '#f3efe6', parlak: .22 }); if (n !== 'kol') { poz[n] = m; m.visible = n === 'acik'; } kok.add(m); } kok.visible = false; scene.add(kok); el = { kok, poz, sal: 0 }; }
  const eldiven = {
    get hazir() { return !!el; }, get kok() { return el?.kok; }, /** p, r: konum ve dönüş dizisi; poz: 'acik'|'isaret'|'tut'; ani */
    koy(p, r, poz, ani) { if (!el) return; elYer.hp.set(...p); elYer.hr.set(...r); if (poz) for (const k in el.poz) el.poz[k].visible = k === poz; if (ani || !el.kok.visible) { elYer.p.copy(elYer.hp); elYer.r.set(...r); } el.kok.visible = true; }, gizle() { if (el) { el.kok.visible = false; el.kok.scale.setScalar(1); } }, olcek(s) { el?.kok.scale.setScalar(s); },
  };
  const elKare = dt => { if (!el?.kok.visible) return; el.sal += dt; const k = 1 - Math.exp(-elYer.k * dt); elYer.p.lerp(elYer.hp, k); elYer.r.x += (elYer.hr.x - elYer.r.x) * k; elYer.r.y += (elYer.hr.y - elYer.r.y) * k; elYer.r.z += (elYer.hr.z - elYer.r.z) * k; el.kok.position.set(elYer.p.x, elYer.p.y + Math.sin(el.sal * 1.4) * .004, elYer.p.z); el.kok.rotation.set(elYer.r.x, elYer.r.y, elYer.r.z + Math.sin(el.sal * .9) * .012); };

  /* ---------- asansör: katlanır kapı, akan kuyu, kat ibresi ---------- */
  const as = { kapi: 1, kapiH: 1, akis: 0, hiz: 0, hizH: 0, ibre: 0, ibreH: 0, kok: new THREE.Group(), sars: 0 };
  function asansorKur() {
    const pir = esya({ renk: '#d3a146', parlak: .9 }), yari = []; for (const s of [-1, 1]) { const g = [], ek = (w, h, d, x, y, z, rz = 0) => { const b = new THREE.BoxGeometry(w, h, d); b.rotateZ(rz); b.translate(x, y, z); g.push(b); }; for (let i = 0; i <= 5; i++) ek(.013, 1.96, .02, i * .124, 1.0, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const L = Math.hypot(.124, .28), a = Math.atan2(.28, .124), y = .02 + j * .28 + .14; ek(L, .009, .008, i * .124 + .062, y, .008, a); ek(L, .009, .008, i * .124 + .062, y, -.008, -a); } ek(.03, .3, .035, 0.02, 1.0, .01); const m = new THREE.Mesh(mergeGeometries(g), pir), h = new THREE.Group(); m.scale.x = 1; h.add(m); h.position.set(s * .62, .02, .055); h.scale.x = -s; yari.push(h); as.kok.add(h); g.forEach(x => x.dispose()); }
    as.yari = yari; // kuyu duvarı: tuğla ve geçen kat ışıkları
    const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#17201f'; g.fillRect(0, 0, 128, 512); for (let y = 0; y < 512; y += 16) for (let x = -16; x < 128; x += 32) { const v = 22 + ((x * 7 + y * 13) % 17); g.fillStyle = `rgb(${v + 8},${v + 6},${v})`; g.fillRect(x + (y / 16 % 2) * 16 + 1, y + 1, 30, 14); } const gr = g.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(255,190,110,0)'); gr.addColorStop(.5, 'rgba(255,196,120,.95)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 380, 128, 132); g.fillStyle = '#2c2119'; g.fillRect(0, 436, 128, 18);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.0), new THREE.MeshBasicMaterial({ map: t, color: '#cbb9a0' })); m.position.set(0, 1.01, -.12); as.kuyu = m; as.tex = t; as.kok.add(m);
    const ib = new THREE.Group(), i1 = new THREE.Mesh(new THREE.BoxGeometry(.012, .27, .008), esya({ renk: '#3a1412', parlak: .3 })), i2 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .03, 20), pir); i1.position.y = .135; i2.rotation.x = Math.PI / 2; ib.add(i1, i2); ib.position.set(0, 2.10, .056); as.ibre3 = ib; as.kok.add(ib);
    const kol = new THREE.Group(), k1 = new THREE.Mesh(new THREE.CylinderGeometry(.009, .011, .19, 10), pir), k2 = new THREE.Mesh(new THREE.SphereGeometry(.032, 16, 12), esya({ renk: '#a3202f', parlak: .6 })); k1.position.y = .095; k2.position.y = .2; kol.add(k1, k2); kol.position.set(.79, 1.10, .11); kol.rotation.x = .5; as.kol = kol; as.kok.add(kol); as.kok.visible = false; scene.add(as.kok);
  }
  const asKare = dt => { if (!as.kok.visible) return; as.kapi = damp(as.kapi, as.kapiH, 5.5, dt); for (const h of as.yari) h.scale.x = Math.sign(h.scale.x) * (.13 + .87 * as.kapi); as.hiz = damp(as.hiz, as.hizH, 2.2, dt); as.akis += as.hiz * dt; as.tex.offset.y = -(as.akis % 1); as.kuyu.visible = as.kapali; as.ibre = damp(as.ibre, as.ibreH, 3, dt); as.ibre3.rotation.z = Math.PI / 2 - Math.PI * (.08 + .84 * as.ibre / 6); as.kol.rotation.x = damp(as.kol.rotation.x, as.hizH ? -.45 : .5, 7, dt); if (as.hiz > .05) { camera.position.y += Math.sin(as.akis * 19) * .0016 * as.hiz; camera.position.x += Math.sin(as.akis * 11) * .001 * as.hiz; } };
  const asansor = {
    /** Kabin içi: kapı kapalı, kuyu akıyor */ bin(kat) { goster('asansor'); as.kok.visible = true; as.kapali = true; as.kapi = as.kapiH = 1; as.hizH = 1; as.hiz = .2; as.ibreH = kat; kamera.git({ p: [0, 1.46, 2.12], h: [0, 1.36, 0], yat: 38, dik: 62 }, 0); },
    dur() { as.hizH = 0; }, kapi(ac) { as.kapali = false; as.kapiH = ac ? 0 : 1; }, yuru: sn => kamera.git({ p: [0, 1.5, -8.6], h: [0, 1.45, -12.4], yat: 34, dik: 56 }, sn, x => x * x * (3 - 2 * x)), gizle() { as.kok.visible = false; }, ibre(k, ani) { as.ibreH = k; if (ani) as.ibre = k; }, get kok() { return as.kok; },
  };

  /* ---------- pirinç levha: üstüne yazı ---------- */
  function levha(w, h, { zemin = '#0c2b29', yazi = '#e7c37a', px = 512 } = {}) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); return Object.assign(m, { yaz(a, b) { const W = c.width, H = c.height; g.fillStyle = zemin; g.fillRect(0, 0, W, H); g.strokeStyle = yazi; g.lineWidth = H * .025; g.strokeRect(H * .06, H * .06, W - H * .12, H - H * .12); g.fillStyle = yazi; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = (s, k, yy) => { let f = H * k; do { g.font = `${f}px Limelight, Georgia, serif`; f *= .94; } while (g.measureText(s).width > W * .88 && f > 8); g.fillText(s, W / 2, H * yy); }; if (b) { y(a, .30, .32); y(b, .38, .68); } else y(a, .52, .53); t.needsUpdate = true; } }); }
  const sonLevha = levha(.98, .30); sonLevha.position.set(0, 2.62, -12.36); let sonGrup;

  /* ---------- iki kahraman ---------- */
  const kisi = {}; const tur = r => KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl');
  const gorunus = r => { try { const l = store.get('isl/look/' + r) && lookOf(store, r, ctx.players[r].avatar); if (l) return l; } catch {} return lookFor(tur(r), tur(r) === 'boy' ? 'davet' : 'lila'); };
  async function kisiler() { await loadChibi([...new Set([tur('A'), tur('B')])]); if (olu) return; for (const r of 'AB') { const c = createChibi({ ...gorunus(r), rim: RENK[r], rimPower: .9 }); c.group.visible = false; scene.add(c.group); const g = blobShadow({ size: .85, opacity: .5 }); g.visible = false; scene.add(g); kisi[r] = Object.assign(c, { golge: g, rol: r }); } }
  /** Pijama giydir (çamaşırhane) / geri al */
  const pijama = (r, ac) => { const k = kisi[r], t = tur(r); if (!k) return; const c = r === 'A' ? '#3f6f8c' : '#a8506c'; ac ? k.setOutfit({ top: { type: 'gomlek', color: '#f3ead9', color2: c, pattern: 'cizgi', trim: c, accent: '#ffffff' }, bottom: { type: 'bol', color: c }, shoes: { type: 'babet', color: '#f3ead9' }, accessory: [] }) : k.setOutfit(gorunus(r)); void t; };
  const kisiKare = dt => { for (const r in kisi) { const k = kisi[r]; if (k.group.visible) k.update(dt); if (k.golge.visible) k.golge.position.set(k.group.position.x, k.group.position.y + .006, k.group.position.z); } };

  /* ---------- parçacıklar: kıvılcım, cam kırığı, duman, konfeti ---------- */
  const parca = { kiv: createParticles(stage, { max: 260, map: 'spark' }), cam: createParticles(stage, { max: 160, map: 'dot', additive: false }), duman: createParticles(stage, { max: 60, map: 'smoke', additive: false }), kon: createParticles(stage, { max: 200, map: 'petal', additive: false }) };
  for (const k in parca) parca[k].layers.enable(0);
  const isiltilar = []; /** Hafif hâle (lamba çevresi) */ const hale = (renk, boy = .3, op = .8) => { const s = glowSprite({ color: renk, size: boy, opacity: op }); isiltilar.push(s); return s; };

  let yavas = 1, ekKare = null; const kare = (dt, t) => { if (olu) return; kamKare(dt); asKare(dt); elKare(dt); kisiKare(dt); isikKare(dt); ekKare?.(dt * yavas, t); stage.render(dt); };
  /** Kat oyunlarının kullanabileceği bütün malzeme türlerini yüklerken derle: oyun sırasında derleme sıfır kalsın. Yeni bir tür gerekirse buraya ekle */
  async function programlar() {
    const kok = new THREE.Group(), g = new THREE.PlaneGeometry(.1, .1), gr = g.clone(), B = (o = {}) => new THREE.MeshBasicMaterial(o), t = beyaz, S2 = THREE.DoubleSide, ek = (m, o) => kok.add(o || new THREE.Mesh(g, m)), cok = (m, renkli) => { const x = new THREE.InstancedMesh(g, m, 1); x.setMatrixAt(0, new THREE.Matrix4()); if (renkli) x.setColorAt(0, new THREE.Color(1, 1, 1)); kok.add(x); }; gr.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3));
    for (const m of [esya({ renk: '#fffffe' }), esya({ doku: doku.palet, parlak: .99 })]) { ek(m); cok(m); cok(m, true); }
    for (const side of [THREE.FrontSide, S2]) for (const map of [null, t]) for (const transparent of [false, true]) { const m = B({ map, transparent, side, depthWrite: !transparent }); ek(m); if (side !== S2) { cok(m); cok(m, true); } }
    for (const map of [null, t]) for (const transparent of [false, true]) kok.add(new THREE.Mesh(gr, B({ map, transparent, vertexColors: true, side: S2 }))); ek(B({ map: t, alphaTest: .5, side: S2 }));
    for (const blending of [THREE.NormalBlending, THREE.AdditiveBlending]) kok.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, blending, depthWrite: false }))); kok.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial())); for (const c of kok.children) c.frustumCulled = false; kok.visible = false; scene.add(kok);
    // önce hepsini birden sürücüye ver (koşut derlenir, ana iş beklemez), hazır olunca tek tek çiz
    const r = stage.renderer, tm = r.toneMapping; try { r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(kucuk); const l = r.compile(scene, camera); r.setRenderTarget(null); r.toneMapping = tm; const t0 = performance.now(); while (l.size && !olu && performance.now() - t0 < 15000) { for (const m of l) { const p = r.properties.get(m).currentProgram; if (!p || p.isReady()) l.delete(m); } if (l.size) await new Promise(f => setTimeout(f, 12)); } } catch (e) { console.warn('derle', e); } finally { r.setRenderTarget(null); r.toneMapping = tm; }
    return isit(kok);
  }
  const api = {
    programlar, THREE, stage, scene, camera, kamera, esya, doku, oda, goster, get acik() { return acik; }, isit, asansor, eldiven, levha, sonLevha, kisi, pijama, parca, hale, parla, kare, mergeGeometries, blobShadow, renk: RENK,
    /** Oda ışığı: k hedefi (1 = tam); titre: sn boyunca titreşim */ isik(k, sn = 0) { karartH = k; if (sn) titre = sn; }, isikAni(k) { karart = karartH = k; }, titret(sn) { titre = Math.max(titre, sn); },
    /** Kahramanların ışığı: oda oda ayar */ kisiIsik(o = {}) { taban.hemi = o.hemi ?? 1.5; taban.gun = o.gun ?? 2.1; taban.arka = o.arka ?? 1.1; if (o.gunYer) gun.position.set(...o.gunYer); if (o.arkaYer) arka.position.set(...o.arkaYer); if (o.gunRenk) gun.color.set(o.gunRenk); if (o.anahtar) ortak.uKp.value.set(...o.anahtar); },
    ekran: v => stage.toScreen(v), /** assets/games/sonkat/<ad>.webp dokusu */ resim: (ad, o) => yukDoku(ad, o), kareBagla(f) { ekKare = f; }, yukleElKisi: () => Promise.all([elYukle(), kisiler()]), get olu() { return olu; }, disla() { olu = true; kucuk.dispose(); },
  };
  await ilk; asansorKur(); sonGrup = await oda('asansor'); if (olu || !sonGrup) return api; sonGrup.kok.add(sonLevha); sonLevha.yaz('SON KAT'); ctx.onCleanup(() => api.disla()); return api;
}
