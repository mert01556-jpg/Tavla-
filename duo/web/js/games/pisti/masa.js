// 3B masa: fon, elli iki kart, gölge/parıltı, pozlar ve yumuşak hareket. Kural bilmez; “şu kart şuraya” der.
import { THREE, createStage, loadTexture } from '../../shared/gfx3d.js';
import { clamp, damp, ease, hash } from '../../core/util.js';

const V = 'assets/games/pisti/', AT = [4096, 1760], CW = 312, CH = 436, PI = Math.PI;
export const ORTULER = ['yesil', 'bordo', 'gece'], SIRTLAR = ['lale', 'cini', 'kilim', 'kalp', 'gece'];
const CAM = [0, 12.2, 6.6], HED = [0, 0, .35], FOV = 38; // Blender'daki kamerayla aynı: tools dışı üretim betiği docs/oyunlar/pisti.md'de
const EGIM = Math.atan2(CAM[2] - HED[2], CAM[1]); // kameraya dönük kartın eğimi
export const MERKEZ = { x: 0, z: -.9 };

const ISIK = `const vec3 L=vec3(0.,8.6,-1.2); uniform vec3 havuz; float pool(vec2 p){ vec2 d=p-havuz.xy; return mix(.8,1.1,exp(-dot(d,d)*.075))*havuz.z; }`;
const KART_V = `uniform vec2 egri; varying vec2 u; varying vec3 n,w; void main(){ vec3 p=position; u=vec2(p.x+.5,p.z/1.4+.5); p.y+=egri.x*(p.z*p.z-.2)-egri.y*p.x*p.x; vec3 nn=normalize(vec3(2.*egri.y*p.x,1.,-2.*egri.x*p.z)); vec4 q=modelMatrix*vec4(p,1.); w=q.xyz; n=normalize(mat3(modelMatrix)*nn); gl_Position=projectionMatrix*viewMatrix*q; }`;
const KART_F = `uniform sampler2D yuzler,yuzM,sirtlar,sirtM; uniform vec2 hucre; uniform float sirt,zaman,karart,parla,opak; varying vec2 u; varying vec3 n,w; ${ISIK}
float rr(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
void main(){ vec2 c=u; bool on=gl_FrontFacing; vec3 N=normalize(n)*(on?1.:-1.); vec3 col; float au;
 if(on){ vec2 t=(hucre+c)*vec2(${CW}.,${CH}.)/vec2(${AT[0]}.,${AT[1]}.); col=texture2D(yuzler,t).rgb; au=texture2D(yuzM,t).r; } else { c.x=1.-c.x; vec2 t=vec2((sirt+c.x)/5.,c.y); col=texture2D(sirtlar,t).rgb; au=texture2D(sirtM,t).r; }
 float d=rr((c-.5)*vec2(1.,1.4),vec2(.5,.7),.062), aa=fwidth(d); float a=1.-smoothstep(-aa,aa*.2,d); if(a<.01) discard;
 vec3 l=normalize(L-w), v=normalize(cameraPosition-w), h=normalize(l+v); float nl=max(dot(N,l),0.), nh=max(dot(N,h),0.), P=pool(w.xz);
 vec3 is=vec3(1.05,1.,.93)*(.56+.47*nl); col*=is*mix(P,1.,.45); col*=1.-.3*smoothstep(-.022,0.,d);
 col+=vec3(1.,.95,.85)*pow(nh,60.)*.09;
 float bant=sin(dot(N,vec3(9.,2.,7.))*3.+c.x*5.+c.y*4.+zaman*.8); col+=au*vec3(1.,.78,.36)*(pow(nh,18.)*.5+max(0.,bant)*.2+parla*(.5+.5*bant)*.9);
 col=mix(col,col*vec3(.42,.44,.6),karart); gl_FragColor=vec4(col,a*opak); }`;
const GOLGE_V = `varying vec2 u; void main(){ u=position.xz; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`;
const GOLGE_F = `uniform vec4 b; uniform vec4 renk; varying vec2 u; void main(){ vec2 q=abs(u*b.xy)-vec2(.5*b.w,.7)+.06; float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.06; float a=1.-smoothstep(-b.z*.75,b.z,d); a*=a; if(a<.004) discard; gl_FragColor=vec4(renk.rgb,a*renk.a); }`;
const FON_V = `varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FON_F = `uniform sampler2D t; uniform vec4 dalga,dalga2; uniform vec3 dr; uniform float zaman; varying vec2 u; varying vec3 w; ${ISIK}
vec2 iter(vec4 D,vec2 p,inout float g){ vec2 q=p-D.xy; float r=length(q)+1e-4, x=(r-D.z)/.42; float k=exp(-x*x)*D.w; g+=k; return vec2(q.x,-q.y)/r*k*(x*.5+.35); }
void main(){ vec3 d=w-cameraPosition; vec2 p=(cameraPosition+d*(-cameraPosition.y/min(d.y,-.01))).xz; float g=0.; vec2 o=(iter(dalga,p,g)+iter(dalga2,p,g))*.022; vec3 c=texture2D(t,u+o).rgb; float P=pool(p); c*=P*1.04; c+=dr*g*.5*(.25+c*2.2); gl_FragColor=vec4(c,1.); }`;

/** Poz: x,y,z; eg (kameraya eğim), yaw, rul (0 yüz üstte, π sırt üstte), s (ölçek), bz/bx (kıvrım) */
const ALAN = ['x', 'y', 'z', 'eg', 'yaw', 'rul', 's', 'bz', 'bx'];
export const poz = (x, y, z, o = {}) => ({ x, y, z, eg: 0, yaw: 0, rul: 0, s: 1, bz: 0, bx: 0, ...o });

export function createMasa(ctx, { sirt = 'lale', ortu = 'yesil' } = {}) {
  const stage = createStage(ctx, { fov: FOV, bloom: .5, threshold: 1.02, shadows: false, near: 1, far: 60, vignette: .12 }), { scene, camera } = stage;
  camera.position.set(...CAM); camera.lookAt(...HED); camera.updateMatrixWorld();
  const U = { zaman: { value: 0 }, havuz: { value: new THREE.Vector3(0, -.6, 1) }, yuzler: { value: null }, yuzM: { value: null }, sirtlar: { value: null }, sirtM: { value: null }, sirt: { value: Math.max(0, SIRTLAR.indexOf(sirt)) } };
  const geo = new THREE.PlaneGeometry(1, 1.4, 5, 9).rotateX(-PI / 2), ggeo = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);
  // fon: bakış eksenine dik, kameranın 24 birim önünde; dikey görüşü tam doldurur
  const fonU = { t: { value: null }, dalga: { value: new THREE.Vector4(0, 0, 0, 0) }, dalga2: { value: new THREE.Vector4(0, 0, 0, 0) }, dr: { value: new THREE.Color('#ffce7a') }, havuz: U.havuz, zaman: U.zaman };
  const FD = 24, fh = 2 * FD * Math.tan(FOV * PI / 360) * 1.03, fon = new THREE.Mesh(new THREE.PlaneGeometry(fh * 1080 / 1688, fh), new THREE.ShaderMaterial({ uniforms: fonU, vertexShader: FON_V, fragmentShader: FON_F, depthTest: false, depthWrite: false }));
  fon.position.copy(camera.position).add(new THREE.Vector3(0, 0, -FD).applyQuaternion(camera.quaternion)); fon.quaternion.copy(camera.quaternion); fon.renderOrder = -10; fon.frustumCulled = false; scene.add(fon);
  const qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), qz = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  const KOYU = new THREE.Color('#02060c'), ALTIN = new THREE.Color('#ffc65a').multiplyScalar(1.7);

  const kartlar = Array.from({ length: 52 }, (_, k) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...U, hucre: { value: new THREE.Vector2(k % 13, k / 13 | 0) }, egri: { value: new THREE.Vector2() }, karart: { value: 0 }, parla: { value: 0 }, opak: { value: 1 } }, vertexShader: KART_V, fragmentShader: KART_F, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Mesh(ggeo, new THREE.ShaderMaterial({ uniforms: { b: { value: new THREE.Vector4(1, 1, .1, 1) }, renk: { value: new THREE.Vector4(0, 0, 0, .4) } }, vertexShader: GOLGE_V, fragmentShader: GOLGE_F, transparent: true, depthTest: false, depthWrite: false }));
    m.frustumCulled = g.frustumCulled = false; scene.add(g, m); const h = hash('k' + k);
    // p: şimdiki poz, h: hedef, sira: çizim sırası, zemin: altındaki yüzeyin yüksekliği, isik: altın parıltı, golge: gölge gücü
    return { k, m, g, p: poz(0, 0, 0), h: poz(0, 0, 0), tw: null, sira: k, zemin: 0, isik: 0, isikH: 0, karart: 0, karartH: 0, parla: 0, golge: 1, hiz: 13, titre: 0, tut: false, j: [((h & 255) / 255 - .5), ((h >> 8 & 255) / 255 - .5), ((h >> 16 & 255) / 255 - .5)] };
  });

  // ---------- hareket ----------
  /** Kartı hedefe uçur. o: {dur, delay, yay (tepe yüksekliği), ez, don (ek tur sayısı), onEnd, sira} → Promise */
  function git(c, h, { dur = .35, delay = 0, yay = 0, ez = ease.inOut, don = 0, sira, egil = 0 } = {}) {
    c.tw?.bit?.(); Object.assign(c.h, h); c.tut = false; const f = { ...c.p }; if (don) f.yaw -= don * 2 * PI; else { while (h.yaw - f.yaw > PI) f.yaw += 2 * PI; while (h.yaw - f.yaw < -PI) f.yaw -= 2 * PI; }
    return new Promise(res => { c.tw = { f, t: -delay, dur, yay, ez, egil, sira, ilk: true, bit: () => { c.tw = null; res(); } }; });
  }
  const koy = (c, h) => { c.tw?.bit?.(); Object.assign(c.h, h); Object.assign(c.p, h); };
  function adim(c, dt) {
    const t = c.tw; if (t) { t.t += dt * hiz; if (t.t >= 0) { if (t.ilk) { t.ilk = false; if (t.sira != null) c.sira = t.sira; } const q = clamp(t.t / t.dur), e = t.ez(q); for (const a of ALAN) c.p[a] = t.f[a] + (c.h[a] - t.f[a]) * e; if (t.yay) c.p.y += Math.sin(q * PI) * t.yay; if (t.egil) c.p.bz = c.h.bz + Math.sin(q * PI) * t.egil; if (q >= 1) t.bit(); } }
    else for (const a of ALAN) c.p[a] = damp(c.p[a], c.h[a], c.hiz, dt);
    c.isik = damp(c.isik, c.isikH, 9, dt); c.karart = damp(c.karart, c.karartH, 9, dt); c.parla = damp(c.parla, 0, 2.6, dt);
  }
  function ciz(c, T) {
    const p = c.p, u = c.m.material.uniforms, tx = c.titre ? Math.sin(T * 47 + c.k) * c.titre * .02 : 0; qx.setFromAxisAngle(X, p.eg); qy.setFromAxisAngle(Y, p.yaw + tx); qz.setFromAxisAngle(Z, p.rul);
    c.m.position.set(p.x + tx, p.y, p.z); c.m.quaternion.copy(qx).multiply(qy).multiply(qz); c.m.scale.setScalar(p.s); u.egri.value.set(p.bz * (Math.cos(p.rul) < 0 ? -1 : 1), p.bx); u.karart.value = c.karart; u.parla.value = c.parla; c.m.renderOrder = c.sira * 2 + 1; c.g.renderOrder = c.sira * 2;
    // gölge: masadaysa lambadan uzağa düşer; eldeyse kartın hemen altında durur
    const G = c.g, gu = G.material.uniforms, el = c.elde, yk = Math.max(0, p.y - c.zemin), gen = Math.max(.12, Math.abs(Math.cos(p.rul))), I = c.isik; let bl, al;
    if (el || Math.abs(p.eg) > .3) { G.quaternion.copy(qx).multiply(qy); t1.set(I > .02 ? 0 : -.035, -.02, I > .02 ? 0 : .03).applyQuaternion(G.quaternion).multiplyScalar(p.s); G.position.copy(c.m.position).add(t1); bl = .1 + I * .16; al = .42; }
    else { const k = yk / Math.max(2, 8.6 - yk) * 1.1; G.quaternion.setFromAxisAngle(Y, p.yaw); G.position.set(p.x + (p.x) * k, c.zemin + .002, p.z + (p.z + 1.2) * k); bl = .07 + yk * .2 + I * .16; al = .5 / (1 + yk * .75); }
    const b = 1 + bl; G.scale.set(p.s * b, 1, p.s * b); gu.b.value.set(b, b, bl, el || Math.abs(p.eg) > .3 ? 1 : gen); const r = gu.renk.value; r.x = KOYU.r + (ALTIN.r - KOYU.r) * I; r.y = KOYU.g + (ALTIN.g - KOYU.g) * I; r.z = KOYU.b + (ALTIN.b - KOYU.b) * I; r.w = (al + (.95 - al) * I) * (I > .02 ? 1 : c.golge); G.visible = r.w > .01;
  }

  // ---------- kamera, ışık, dalga ----------
  let hiz = 1, itis = 0, itisH = 0, dal = [{ t: 9, g: 0 }, { t: 9, g: 0 }], hv = { x: 0, z: -.6, g: 1 }, hvH = { x: 0, z: -.6, g: 1 }, saat = 0; const zam = new Set();
  const bak = new THREE.Vector3(...HED), kon = new THREE.Vector3(...CAM);
  function kare(dt) {
    saat += dt; U.zaman.value = saat % 600; for (const z of [...zam]) { z.t -= dt * hiz; if (z.t <= 0) { zam.delete(z); z.f(); } }
    for (const c of kartlar) { adim(c, dt); ciz(c, saat); }
    itis = damp(itis, itisH, itisH > itis ? 14 : 5, dt); camera.position.copy(kon).lerp(t2.set(MERKEZ.x, 0, MERKEZ.z), itis * .16); camera.lookAt(bak);
    for (const a of ['x', 'z', 'g']) hv[a] = damp(hv[a], hvH[a], 2.6, dt); U.havuz.value.set(hv.x + Math.sin(saat * .55) * .22, hv.z + Math.sin(saat * .4 + 1) * .14, hv.g);
    dal.forEach((d, i) => { d.t += dt; const v = i ? fonU.dalga2.value : fonU.dalga.value; v.set(d.x || 0, d.z || 0, d.t * 7.5, d.g * Math.max(0, 1 - d.t / .85)); }); stage.render(dt);
  }
  // ---------- ekran ↔ dünya ----------
  /** Ekrandaki (px,py) noktasından kameraya `u` uzaklığında dünya noktası */
  function nokta(px, py, u, out = {}) { const W = stage.width, H = stage.height, t = Math.tan(FOV * PI / 360); t1.set((px / W * 2 - 1) * t * W / H, (1 - py / H * 2) * t, -1).multiplyScalar(u).applyQuaternion(sabitQ).add(kon); out.x = t1.x; out.y = t1.y; out.z = t1.z; return out; }
  const sabitQ = camera.quaternion.clone();
  /** 1 birimlik (kart eni) nesnenin `gen` px görünmesi için kameraya uzaklık */
  const uzak = gen => stage.height / (2 * Math.tan(FOV * PI / 360)) / gen;
  /** Masa düzleminde z satırında görünen yarı genişlik */
  const yariEn = z => { const c = Math.cos(EGIM), s = Math.sin(EGIM); return (CAM[1] * c + (CAM[2] - z) * s) * Math.tan(FOV * PI / 360) * stage.width / stage.height; };
  /** Masa noktası → css px */
  const ekran = (x, y, z, o = {}) => stage.toScreen(t2.set(x, y, z), o);
  function masada(px, py, y0 = 0) { nokta(px, py, 1); const dx = t1.x - kon.x, dy = t1.y - kon.y, dz = t1.z - kon.z, k = (y0 - kon.y) / Math.min(-.01, dy); return { x: kon.x + dx * k, z: kon.z + dz * k }; }

  const api = {
    stage, kartlar, EGIM, git, koy, kare, nokta, uzak, yariEn, ekran, masada, poz,
    async preload() {
      const [a, b, c, d, e] = await Promise.all([loadTexture(V + 'deste.webp', { flipY: false, aniso: 8 }), loadTexture(V + 'deste-altin.webp', { flipY: false, srgb: false }), loadTexture(V + 'sirt.webp', { flipY: false, aniso: 8 }), loadTexture(V + 'sirt-altin.webp', { flipY: false, srgb: false }), loadTexture(V + `masa-${ORTULER.includes(ortu) ? ortu : 'yesil'}.webp`)]);
      U.yuzler.value = a; U.yuzM.value = b; U.sirtlar.value = c; U.sirtM.value = d; fonU.t.value = e; await stage.warm();
    },
    /** Sunum saatiyle bekle (sn); hız çarpanına uyar */ bekle: s => new Promise(f => zam.add({ t: s, f })),
    set hiz(v) { hiz = v; }, get hiz() { return hiz; },
    /** Kamera masaya eğilir */ yaklas(g) { itisH = g; },
    vurus(g) { itis = Math.min(1.4, itis + g); },
    /** Örtüde halka dalga */ dalga(x, z, g = 1, renk = '#ffce7a') { const d = dal.shift(); Object.assign(d, { x, z, g, t: 0 }); dal.push(d); fonU.dr.value.set(renk); },
    /** Işık havuzu: sıra kimdeyse ona doğru kayar */ isik(x, z, g = 1) { hvH = { x, z, g }; },
    sar(g, s) { stage.shake(g, s); }, dispose() { zam.clear(); stage.dispose(); },
  };
  return api;
}
